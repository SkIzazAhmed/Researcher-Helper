# Citation Checker

*(working name)*

Researchers who write or review papers have to check citations by hand. Today they open each cited paper, often across several free sites, and look for the passage behind the claim. This is slow, so wrong citations get through: papers that do not exist, claims that misstate their source, and meanings that change as one paper cites another.

Citation Checker will let a researcher upload a paper and see whether each cited source supports the claim, with the passage as proof. If it cannot read a source, it will say so and ask for the PDF.

**First users:** researchers in math and computational biology.

**Still to verify:** the problem comes from a conversation with one researcher. We need to find out whether others face it often enough to use this tool.

## Example

Paper A says a study used "a few mice" and cites paper B. Paper B says the study used 50 different animals. The tool should mark the claim "Not supported" and show the passage from B.

## Project status

Planning. Only the documents are being written. There is no working code yet, so there is nothing to install or run.

## Start here

1. [Requirements](docs/REQUIREMENTS.md): what the tool must do, and how well
2. [Roadmap](docs/ROADMAP.md): what comes first and what waits
3. [Architecture](docs/ARCHITECTURE.md): how the parts work together
4. [Tech stack](docs/TECH_STACK.md): which tools we chose and why
5. [Best practices](docs/BEST_PRACTICES.md): the coding rules we follow
6. [Decisions](docs/DECISIONS.md): important choices and their reasons
7. [Progress](docs/PROGRESS.md): what is finished and what is next

Using an AI assistant? Give it [AI context](AI_CONTEXT.md) and [agent instructions](AGENTS.md) first.
