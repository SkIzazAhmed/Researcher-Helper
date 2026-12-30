# Code guide

How the code works, in the order a request passes through it. For the reasons behind each choice, see [decisions](DECISIONS.md).

## What happens when you click "Check claim"

1. **`client/src/App.jsx`** sends the form to `POST /api/checks`. It shows one of four states: empty, loading, success or failure.
2. **`server/src/app.js`** checks the input. A bad request stops here with a clear message, before any paid call.
3. **`server/src/checks.js`** runs the steps below. It remembers the last five PDFs in memory, so a second claim on the same paper is quick.
4. **`server/src/passages/`** reads the PDF and picks five passages:
   - `pdfText.js` gets the text of each page.
   - `text.js` removes page headers and the reference list, splits the text into sentences, and groups them into passages of three.
   - `keywordSearch.js` scores passages by shared words (BM25).
   - `meaningSearch.js` scores passages by meaning. A small language model turns each text into a list of numbers, called a vector.
   - `index.js` combines the two rankings and skips passages that overlap.
5. **`server/src/verdicts/`** gets the verdict:
   - `prompt.js` holds the instructions and the shape of the answer.
   - `claude.js` calls the Claude API and tries again if it is busy.
   - `rules.js` checks that the quoted words are really in the source. If not, the verdict becomes "Unclear".

## Ideas worth understanding

- **BM25:** a word counts for more if it is rare in the paper. Repeating it helps less each time, and long passages get no unfair advantage.
- **Why combine ranks, not scores:** the two searches use different scales, so adding scores would let one drown out the other. Reciprocal rank fusion adds `1 / (60 + rank)` from each.
- **Why passages overlap:** with fixed blocks, a claim could be split across two of them.
- **Why check the quote in code:** a language model can invent a quote. Code cannot be talked into accepting one.
- **Why pass in the searches and the model:** tests swap them for simple stand-ins, so they are free, fast and give the same result every time.

## What is weak today

- Search by meaning is poor at exact numbers. Keyword search covers for it.
- Scanned PDFs have no text, so they are refused.
- Two-column pages and tables can come out in the wrong order.
- The server reads one paper at a time. A long paper can take a minute or two.
- There is no sign-in, so the server only accepts connections from the same computer.
