# Project context

- **Users and problem:** Researchers in math and computational biology check citations by hand, which is slow and lets wrong citations through.
- **Stage:** Early development. Checking one claim against one uploaded source works (`server/` and `client/`). Uploading a whole paper does not exist yet.
- **First release:** A researcher uploads a paper, sees its cited papers, gets every citation checked automatically with the source passage as proof, and traces a citation one step back. See FR01, FR02, FR04 and FR05 in [requirements](docs/REQUIREMENTS.md). FR03 is added only if time remains.
- **Dates:** Working v1 by 28 January 2027, then testing and fixes until 28 March 2027.
- **Settled:** every decision in [decisions](docs/DECISIONS.md). The tool is free with a limit, gives no verdict on a source it cannot read, and has a fixed v1 scope.
- **Proposed:** Anything marked *(p)*, and tools not listed as chosen in the tech stack. Do not treat these as final.
- **Technologies:** React with Vite, Express, and MongoDB with Mongoose are chosen. Passages are found by keyword search plus search by meaning (D12). GROBID and the other tools are proposed. See [tech stack](docs/TECH_STACK.md).
- **Current task:** Measure the new verdict prompt, then build FR01 and FR02. See [progress](docs/PROGRESS.md).
- **Out of scope for v1:** Similarity index, book search, Zotero plugin, scanned PDFs, other research fields and automatic paywall access.

## Open questions

- Which model is accurate enough, and where will the app be hosted?
- Do other researchers face this problem often?

Read [progress](docs/PROGRESS.md) and [requirements](docs/REQUIREMENTS.md). Before editing, restate the task and flag missing information. Refresh this brief when priorities change.
