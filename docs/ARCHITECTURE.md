# Architecture and data

Proposed design for v1. **Built so far:** steps 2 and 3 of "Checking every citation", for one claim and one uploaded source, through `POST /api/checks`. There is no database, worker, GROBID or sign-in yet. The [code guide](CODE_GUIDE.md) describes the code that exists. Tools are compared in [tech stack](TECH_STACK.md).

## User journey
Researcher wants to check a paper → uploads the PDF → sees the list of cited papers → every citation is checked automatically → reads each verdict beside its source passage → traces it one step back → returns later to the saved results.

## Parts

| Part | Responsibility |
|---|---|
| Browser (React) | Upload form, results and progress. Catches simple mistakes early. |
| API (Express) | Checks identity, ownership, input and limits. |
| Worker (Node.js) | Runs slow jobs: reading PDFs, finding sources, searching for passages, checking claims. Also runs the small language model used for search by meaning. |
| GROBID | Turns a PDF into sentences, citations and references. |
| MongoDB | Stores users, references, claims, checks and jobs. |
| Private file storage | Holds uploaded PDFs. |
| Outside services | OpenAlex and arXiv find papers. The Claude API compares a claim with a passage. |

## Request path: upload a paper (FR01, FR02)
1. **Client:** sends the PDF and a request ID to `POST /uploads`. Shows "Uploading" and keeps the chosen file if sending fails.
2. **API:** checks the session, file type, size and monthly limit.
3. **Storage:** saves the upload, its job and the monthly count in one transaction.
4. **Response:** `202` with the upload ID. The page asks `GET /uploads/{id}` for progress every few seconds.
5. **Worker:** GROBID extracts the references, OpenAlex matches them, and the list appears. The worker then adds a check job for every citation.
6. **Long papers:** if there are more than 100 citations, the upload waits as `needs_confirmation` and no check jobs are added. The page shows the number, and `POST /uploads/{id}/confirm` starts the checking. Cancelling gives the monthly check back *(p)*.

## Checking every citation (FR04)
1. **Worker:** takes the check jobs a few at a time, without any click from the user.
2. **Passage and verdict:** gets the source, finds the five best passages by combining keyword search with search by meaning (D12), and asks the model for a verdict and the exact words it relied on.
3. **Quote check:** our code confirms that those words appear in the source. If not, the verdict becomes "Unclear". If the model finds no passage about the claim, the verdict is "Not supported", marked as claim not found. It then shows the best-matching passage, labelled as the closest one and not as proof (D11).
4. **Client:** keeps asking `GET /uploads/{id}`. It shows how many citations are left, such as "12 checked, 28 left", and each verdict, passage and page number as it finishes.
5. **Unreadable source:** no verdict. The user uploads the PDF with `POST /references/{id}/source`, and the citations to that source are checked again.

The chain (FR05) runs only when the user asks. `POST /checks/{id}/chain` confirms that the user owns the result, then repeats steps 2 and 3 for the paper cited in that passage. It stops after one step.

## Failures and recovery

| Situation | System behaviour | What the user sees |
|---|---|---|
| Signed out | `401` | Sign-in prompt |
| Another user's result | `404`, so we do not reveal that it exists | "Result not found" |
| Wrong type, unreadable or too large | `415`, `422` or `413`, no check used | The reason, and what to upload instead |
| Monthly limit reached | `429` | The date the limit resets |
| Lost reply, then a retry | Same request ID returns the first upload | The original upload, with one check used |
| Source cannot be read | No verdict saved | "Could not read this source. Upload its PDF." |
| Outside service is down | Retry, then mark the job failed | "Could not finish. Try again." |
| PDF processing fails | Mark it failed and give the check back | The reason, and a retry button |

A failed upload saves nothing. A lost reply may hide a successful one, so the page retries with the same request ID.

## Data model

Each entity is a MongoDB collection. "Foreign keys" are IDs stored as references. MongoDB does not check that they exist, so our code must. Mongoose defines the fields and rules for each collection.

| Entity | Primary key | Foreign keys | Constraints |
|---|---|---|---|
| users | id | | Google account ID is required and unique. Role is user or admin. |
| monthly_usage | id | user_id | (user_id, month) is unique. Count is between 0 and 10. |
| uploads | id | user_id | (user_id, request_id) is unique. Status is required. |
| sources | id | | OpenAlex ID is unique, but can be empty. |
| cited_references | id | upload_id, source_id | (upload_id, position) is unique. source_id is empty if no paper matched. |
| claims | id | upload_id, reference_id | Sentence is required. Page can be empty. |
| checks | id | upload_id, claim_id, source_id, parent_check_id | parent_check_id is set only for a chain step. "Supported" and "Not supported" require a passage. claim_found is true or false, and "Supported" requires true. |
| source_files | id | user_id, source_id | Visible only to the user who uploaded it. |
| jobs | id | upload_id, check_id | Status and attempt count are required. check_id is empty for upload jobs. |

One user has many uploads. One upload has many references and claims. One reference can support many claims. Many references can point to the same source.

## Rules that must always hold
- **Limit:** add one to the monthly count only if it is below 10, in the same MongoDB transaction as the upload. Transactions need MongoDB to run as a replica set. Two uploads sent together cannot both take the last check.
- **Deletion:** deleting an upload removes its file, references, claims, checks and jobs together. MongoDB does not do this for us, so our code deletes them in one transaction. The monthly count stays, so deleting cannot reset the limit.
- **Privacy:** every query for an upload or result includes the user's ID. Admins see usage counts only.
- **Outside services:** claims and passages are sent to the Claude API. The upload page must say so, and must ask users not to upload papers they are reviewing in confidence.

## Example record
Upload 12 belongs to user 7. Reference 3 in that upload points to source 40. Claim 88, "a few mice were tested", cites reference 3. Check 91 on claim 88 is "Not supported", with the passage about 50 animals and its page number. Check 92 has parent 91 and shows the paper one step back.
