# Decision log

Keep previous entries when a decision changes, and link the new entry to the old one.

## D01: Free, with a monthly limit
- Date and owner: 23 December 2026, Izaz
- Status: accepted
- Context: researchers should not have to pay, but each check costs us money (NFR03).
- Alternatives: paid plans, or free without a limit.
- Choice and reason: up to 100 users with 10 free checks each per month, so use cannot exceed 1,000 checks.
- Consequences: costs stay predictable. Heavy users will run out.
- Revisit when: test users regularly reach the limit.

## D02: No verdict without a readable source
- Date and owner: 23 December 2026, Izaz
- Status: accepted
- Context: some cited papers are not free to read (FR04).
- Alternatives: judge from the abstract, or guess from the title.
- Choice and reason: say the source could not be read and ask for its PDF. A wrong verdict would cost users' trust.
- Consequences: results are safer, but users do extra work.
- Revisit when: tests show how many sources are unreadable.

## D03: Scope and timeline of v1
- Date and owner: 28 December 2026, Izaz
- Status: accepted
- Context: one month to build a working version.
- Alternatives: include the paper score as required, trace two steps back, or build for three months before testing.
- Choice and reason: FR01, FR02, FR04 and FR05 are required, with the chain limited to one step. FR03 is added if time remains. One month of building is followed by two months of testing and fixes.
- Consequences: feedback comes sooner. v1 may have no score, and some chains will stop early.
- Revisit when: the 14 January checkpoint in the [roadmap](ROADMAP.md).

## D04: React with Vite, FastAPI and PostgreSQL
- Date and owner: 28 December 2026, Izaz
- Status: superseded by D08 for the backend and database. React with Vite is accepted.
- Context: private screens, heavy text processing and linked records.
- Alternatives: Next.js, Express and MongoDB.
- Choice and reason: see the comparison in [tech stack](TECH_STACK.md).
- Consequences: Python has strong PDF and text tools, but the project uses two languages.
- Revisit when: text processing moves out of our backend, or public pages become important.

## D05: Keyword search before a vector database
- Date and owner: 28 December 2026, Izaz
- Status: superseded by D12
- Context: we search inside one source at a time, not across millions of papers.
- Alternatives: a vector database, or both together.
- Choice and reason: keyword search is simpler and can be tested now.
- Consequences: it may miss passages that use different words.
- Revisit when: the right passage is often missing from the top 3 in the 20-citation test.

## D06: Check citations on request, up to 20 per upload
- Date and owner: 28 December 2026, Izaz
- Status: superseded by D09
- Context: one check means one uploaded PDF, but a paper can have many citations and each one costs money.
- Alternatives: check every citation automatically, or count each citation against the limit.
- Choice and reason: the user picks which citations to check. This keeps the estimated cost within the figures in [tech stack](TECH_STACK.md).
- Consequences: costs are capped, but long papers cannot be checked fully.
- Revisit when: real costs are measured or test users ask for full checks.

## D07: Show score figures separately
- Date and owner: 28 December 2026, Izaz
- Status: accepted
- Context: FR03 needs a clear basis.
- Alternatives: one combined score.
- Choice and reason: show citation count, author h-index and a journal citation average side by side. A single number would hide what it is made of. Official impact factors are licensed, so the journal figure would be an estimate.
- Consequences: honest figures, but users must compare them themselves. They never affect a verdict.
- Revisit when: test users say the figures are confusing.

## D08: Express and MongoDB
- Date and owner: 28 December 2026, Izaz
- Status: accepted. Replaces the backend and database parts of D04.
- Context: the backend must be something we understand and can explain, and v1 is due in one month.
- Alternatives: FastAPI and PostgreSQL (D04).
- Choice and reason: Express is familiar and uses JavaScript like the frontend. MongoDB fits this JavaScript setup.
- Consequences: one language for the whole project. MongoDB does not enforce links between records, so our code must check them and delete related records together. We use Mongoose to define what each record must contain.
- Revisit when: GROBID is not enough to read our papers, or broken links between records keep appearing.

## D09: Check every citation automatically
- Date and owner: 28 December 2026, Izaz
- Status: accepted. Replaces D06.
- Context: researchers want the wrong citations found for them, without choosing which ones to check.
- Alternatives: check on request, up to 20 per upload (D06).
- Choice and reason: every citation is checked after upload, so none is missed.
- Consequences: less work for users. Results take longer, and estimated costs double to the figures in [tech stack](TECH_STACK.md). Long papers cost the most, so D10 adds a confirmation.
- Revisit when: the first real papers show the cost and time per upload.

## D10: Ask before checking more than 100 citations
- Date and owner: 28 December 2026, Izaz
- Status: accepted
- Context: every citation is checked automatically (D09), and one long review paper could use a large part of the AI budget.
- Alternatives: no limit; refuse long papers; check only the first 100.
- Choice and reason: show the number and ask the user to confirm. Long papers still work, but not by accident.
- Consequences: one extra step for long papers. The cost is not capped, because users can still confirm.
- Revisit when: real costs per upload are known.

## D11: Show the closest passage when a claim is not found
- Date and owner: 28 December 2026, Izaz
- Status: accepted
- Context: every verdict needs a passage (FR04), but a source may never mention the claim. The 20-citation test set has a real example.
- Alternatives: show no passage; give no verdict; mark it "Unclear".
- Choice and reason: mark it "Not supported", show the closest passage and say we did not find the claim. The user still has something to check.
- Consequences: honest results. If the search misses a passage, a correct citation may be marked "Not supported".
- Revisit when: the search misses the right passage on more real papers. In the first tests, the final setup found it for 26 of 28 claims (D12).

## D12: Combine keyword search with search by meaning
- Date and owner: 30 December 2026, Izaz
- Status: accepted, supersedes D05
- Context: keyword search alone found the right passage in the top 3 for 13 of 18 claims (72%). The pass mark was 83.5%.
- Alternatives: keyword search alone, search by meaning alone, or a vector database.
- Choice and reason: rank passages by keywords and by meaning, combine the two rankings, and give the model the top five. This found 10 of 10 on new citations. Keywords alone found 5.
- Consequences: the server must run a small language model and needs more memory. There is no fee per search. No vector database is needed, because we search one source at a time.
- Revisit when: the right passage is outside the top 5 for more than 16.5% of claims on more papers, or claims about exact numbers are often missed.
