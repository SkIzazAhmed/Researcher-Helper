# Technology choices

React with Vite (D04), keyword search plus search by meaning (D12), and Express and MongoDB (D08) are chosen. Every other choice is **proposed**. The passage search and the first verdict prompt have been tested. Express, React with Vite and the passage search are in use. MongoDB and GROBID are not yet. Reasons are recorded in [decisions](DECISIONS.md).

| Layer | Requirement | Options | Choice | Trade-off |
|---|---|---|---|---|
| Frontend | Private screens that update while a check runs | React with Vite vs Next.js | React with Vite | Weaker for public, searchable pages. We have almost none. |
| Backend | Process PDFs and text, enforce access and limits | Express (Node.js) vs FastAPI (Python) | Express | Fewer PDF and text libraries than Python, so we rely on GROBID. |
| Database | Uploads, references and checks are linked | MongoDB vs PostgreSQL | MongoDB with Mongoose | It does not enforce links between records, so our code must. |
| Reading source PDFs | Get the text and page numbers of a cited paper | pdf.js vs pdftotext | pdf.js *(p)* | Works inside Node.js with nothing extra to install. Tables and columns can come out in the wrong order. |
| Reading uploaded papers | Link each citation to its sentence and reference | GROBID vs PyMuPDF with our own rules | GROBID | A separate service that needs about 4 GB of memory. |
| Finding papers | Match a reference to a real paper | OpenAlex vs Crossref | OpenAlex | Needs a key, and its PDF downloads cost money. |
| Finding the passage | Search inside one source | Keyword search, search by meaning, or both | Both, top five passages | The server must also run a small language model (bge-small-en-v1.5, about 130 MB). |
| Verdict | Compare a claim with a passage | Claude Haiku 5.5 vs Claude Sonnet 5.6 | Decide by test | Haiku is cheaper. Its accuracy here is unknown. |
| Sign-in | Users see only their own work | Google sign-in vs our own passwords | Google sign-in | Users need a Google account. |
| Slow work | Checks take longer than one request | Jobs collection in MongoDB vs Redis queue | Jobs collection | Slower if usage grows a lot. |
| File storage | Keep uploaded PDFs private | Server disk vs cloud storage | Server disk | Needs backups and a move if we use several servers. |
| Hosting | Run the app and GROBID | One server vs separate managed services | Open question | Compare prices before choosing. |

**Deferred:** Redis, WebSockets, vector database, microservices, Redux and GraphQL. The page asks for progress every few seconds instead of holding a live connection.

## Backend comparison

Our own ratings, from 1 (poor fit) to 5 (strong fit). They are estimates.

| Criterion | Weight | FastAPI | Express |
|---|---|---|---|
| PDF and text libraries | 40% | 5 | 3 |
| Familiarity | 30% | 2 | 4 |
| Deployment simplicity | 20% | 4 | 4 |
| Same language as the frontend | 10% | 2 | 5 |
| **Weighted score** | 100% | **3.6** | **3.7** |

The scores are very close. Express rates 3 for libraries because GROBID, a separate service, does the hardest PDF work for either backend. FastAPI rates 2 for familiarity because it is new to us.

**Does the choice survive?** If libraries rise to 50% and familiarity drops to 20%, FastAPI scores 3.9 and Express 3.6, so the result flips. Express is right only while GROBID does the heavy PDF work.

## Evidence

Prices and limits checked on 28 December 2026.

- **OpenAlex:** a free key gives $1 of use per day. Each PDF download costs $0.01, so about 100 per day are free. ([pricing](https://developers.openalex.org/api-reference/authentication), [downloads](https://developers.openalex.org/download/full-text-pdfs.md))
- **OpenAlex searches:** $0.001 each, so about 1,000 per day are free. 1,000 uploads a month with 40 references each (a guess) need about 1,300 per day. Look papers up by DOI first and search only when there is none.
- **arXiv:** at most one request every three seconds, one connection at a time. ([terms](https://info.arxiv.org/help/api/tou.html))
- **GROBID:** its documentation reports about 4 GB of memory for full PDF processing, and .76 to .91 F1 for linking citations to references, depending on the test set. Some links will be wrong. ([memory](https://grobid.readthedocs.io/en/latest/Introduction/), [accuracy](https://raw.githubusercontent.com/kermitt2/grobid/master/Readme.md))
- **Claude:** per million tokens, Haiku 5.5 costs $0.10 in and $0.50 out for prompts up to 100,000 tokens. Sonnet 5.6 costs $2 in and $10 out. ([pricing](https://platform.claude.com/docs/en/about-claude/pricing))

### Monthly cost at full use

Assumes 1,000 uploads, 40 citations per paper, all checked automatically (D09), and about 2,000 tokens in and 300 out per citation. The citation and token counts are guesses. Chain steps and hosting are extra.

| Item | Calculation | Cost |
|---|---|---|
| Haiku 5.5 | 40,000 × $0.00035 | about $14. The 19-claim test cost more per claim, which gives about $19. |
| Sonnet 5.6 | 40,000 × $0.007 | about $280. The 19-claim test gives about $326. |
| OpenAlex PDFs, worst case | 40,000 × $0.01, before the free allowance | up to $400 |

To keep this low, use a free copy from arXiv or the publisher first, use OpenAlex downloads last, and never fetch the same source twice.

## Planned experiments

| Question | Test | Reject our choice if | Result |
|---|---|---|---|
| Does GROBID link citations correctly? | 100 references against a hand-checked list (NFR02) | Fewer than 90 match | Untested |
| Does it cope with math papers? | 5 math and 5 computational biology papers | Formulas make claims unreadable | Untested |
| Is keyword search enough? | 18 usable claims from the 20-citation set | The right passage is in the top 3 for less than 83.5% | **Rejected:** 13 of 18 (72%) |
| Is keyword search plus meaning enough? | Same 18 claims | Same as above | **Rejected at top 3:** 12 of 18 (67%). Top 5 found 16 of 18. |
| Does the top 5 hold up on new citations? | 10 new citations from a second paper, script fixed first | The right passage is in the top 5 for less than 83.5% | **Passed:** 10 of 10. Keywords alone found 5. |
| Which model is good enough? | Same 20 citations on both models | Haiku calls wrong claims "Supported" more often than Sonnet | **Haiku is not rejected.** Neither called any of the 8 wrong claims "Supported". Haiku matched the expert on 15 of 19 and Sonnet on 13. Both missed the 80% mark. |
| Are enough sources free to read? | Count readable sources in 5 real papers | Fewer than half are readable | Untested |
