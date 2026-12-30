# Researcher Helper

Researchers who write or review papers have to check citations by hand. Today they open each cited paper, often across several free sites, and look for the passage behind the claim. This is slow, so wrong citations get through: papers that do not exist, claims that misstate their source, and meanings that change as one paper cites another.

Researcher Helper will let a researcher upload a paper and see whether each cited source supports the claim, with the passage as proof. If it cannot read a source, it will say so and ask for the PDF.

**First users:** researchers in math and computational biology.

**Still to verify:** the problem comes from a conversation with one researcher. We need to find out whether others face it often enough to use this tool.

## Example

Paper A says a study used "a few mice" and cites paper B. Paper B says the study used 50 different animals. The tool should mark the claim "Not supported" and show the passage from B.

## Project status

Early development. You can check one claim against one source: paste a sentence, add the PDF of the paper it cites, and get a verdict with the passage and page number.

**Not built yet:** uploading a whole paper, listing its references, tracing the citation chain, saving results and sign-in.

## Run it

You need Node.js 22.13 or newer. Open two terminals.

```bash
cd server
npm install
cp .env.example .env    # add your Claude API key here, never in the code
npm start
```

```bash
cd client
npm install
npm run dev
```

Then open http://localhost:5173. The first check downloads a small language model (about 130 MB). Without an API key you still see the closest passages, but no verdict.

Run it on your own computer only. There is no sign-in yet, and every check uses your API credit.

## How well it works

| Test | Result | Pass mark |
|---|---|---|
| Right passage in the top five, 18 claims used while choosing the search | 16 of 18 | 83.5% |
| Right passage in the top five, 15 claims from a second paper | 14 of 15 | 83.5% |
| Same verdict as an expert, 19 claims, first prompt | 15 of 19 | 80%, so it **failed** by one |

In that verdict test, none of the 8 wrong claims was called "Supported". The prompt has changed since then and has not been measured again. These are small tests on two papers. Five of the 15 claims in the second row are altered copies of the other ten. See [progress](docs/PROGRESS.md) for the limits.

```bash
cd server
npm test                                   # free, needs no key or papers
npm run evaluate -- <folder with the PDFs> # the first two rows above
```

## Start here

1. [Requirements](docs/REQUIREMENTS.md): what the tool must do, and how well
2. [Roadmap](docs/ROADMAP.md): what comes first and what waits
3. [Architecture](docs/ARCHITECTURE.md): how the parts work together
4. [Tech stack](docs/TECH_STACK.md): which tools we chose and why
5. [Best practices](docs/BEST_PRACTICES.md): the coding rules we follow
6. [Decisions](docs/DECISIONS.md): important choices and their reasons
7. [Progress](docs/PROGRESS.md): what is finished and what is next
8. [Code guide](docs/CODE_GUIDE.md): how the code works, step by step

Using an AI assistant? Give it [AI context](AI_CONTEXT.md) and [agent instructions](AGENTS.md) first.
