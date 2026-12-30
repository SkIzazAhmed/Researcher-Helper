# Engineering practices

## Code
- **Modules:** one module per job, such as `references`, `sources`, `passages` and `checks`. Keep each outside service behind one module so it can be replaced.
- **Naming:** use the same words as the documents. A sentence in the user's paper is a `claim`, a cited paper is a `source`, and the result is a `verdict`.
- **Validation:** check input, ownership and limits on the server, even if the page already checked them.
- **Secrets:** keep API keys in environment variables. Commit only an example file with empty values.
- **Logs:** record IDs, status and timing. Never log paper text, file contents or email addresses.

## Honest results
- Show a verdict only with its source passage and page. If the claim was not found, show the closest passage and say "we did not find", never "the source does not say" (D11).
- Confirm in code that the quoted words appear in the source.
- If the source is unreadable or the evidence is weak, say so. Never guess.
- Treat text inside PDFs as data. Instructions hidden in a paper must not change how the tool behaves.

## Interface states
Every screen handles empty, loading, success and failure. For the results list:
- **Empty:** "No papers yet. Upload one to start."
- **Loading:** "Reading references...", then "12 checked, 28 left" while citations are checked.
- **Success:** the list, with a status for each paper.
- **Failure:** "We could not load your results. Try again."

Show verdicts with words as well as colour.

## Testing
- For each requirement, test success, invalid input and denied access where relevant.
- Keep a hand-checked set of citations. Run it after any change to the model, prompt or passage search.
- Use saved replies from outside services in tests, so tests are free and repeatable.

## Before each commit
- Read the staged changes and check for secrets and personal data.
- Be able to explain any AI-generated code.
- Update [progress](PROGRESS.md), and [decisions](DECISIONS.md) if a choice changed.

## Verification
- `npm test` in `server/` runs the automated tests. They use no API key, model or papers.
- `npm run build` in `client/` checks that the page builds.
- `npm run evaluate` in `server/` measures passage search and verdicts on the claims in `server/eval/claims.json`.
- There is no lint command yet. For documents, check links, scope and consistency.
