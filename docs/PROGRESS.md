# Progress log

Add the newest entry first. Keep planned work separate from completed work.

## 30 December 2026: first working code
- Completed: a server and page that check one claim against one uploaded source PDF. AI wrote the first version of the code. Izaz reviews it before committing.
- Tests: 21 automated tests pass. The page was tried at 375, 768 and 1440 px with a stand-in for the model's answer.
- Passage search in the new code: 16 of 18 on the first claim set and 14 of 15 on the second, both in the top 5.
- Verdict test with the first prompt, 19 claims, mark 80%: Haiku matched the expert on 15 (79%) and Sonnet on 13 (68%). Both failed. Neither called any of the 8 wrong claims "Supported", and neither called any of the 7 correct claims "Not supported".
- Changed because of that: the prompt now has rules for different numbers, similar names and claims that are only partly supported. It has not been measured yet.
- New verdicts: the expert is away for about a month. An AI model gave the verdicts for the 15 claims from the second paper, before any test model saw them. They show whether two AI models agree, not whether the tool is right.
- Next action: run `npm run evaluate -- <PDF folder> --verdicts`. Ask the expert to check the 15 verdicts, and claim 12 of the first set, when he is back.
- Related decisions: D11, D12

## 30 December 2026: passage search tested
- Completed: tested how often the right source passage is found. Izaz set the pass mark at 83.5% before seeing the full results.
- Test 1, 18 usable claims: keywords alone found 13 in the top 3. Keywords plus meaning found 12. Both failed. In the top 5, keywords plus meaning found 16.
- Test 2, 10 new citations from a second paper: keywords plus meaning found 10 in the top 5. Keywords alone found 5. The script and the right passages were fixed before this run.
- Left out of test 1: one claim its source never mentions, and one source we could not get.
- Evidence: scripts, claims and results in the `citation-test` folder, kept outside this repository because it holds the papers.
- Still untested: whether the model gives the right verdict. Test 2 is small, has no claims about exact numbers, and AI picked its right passages. No expert has checked the scoring, and claims 4 and 10 are looser matches.
- Next action: get a Claude API key, then compare Haiku and Sonnet verdicts with the expert's on the 20 citations.
- Related decisions: D11, D12

## 28 December 2026: 20-citation test set checked
- Completed: 20 test citations from one computational biology paper, 15 real and 5 deliberately changed. AI drafted the verdicts and an expert reviewer gave the final ones: 7 Supported, 9 Not supported, 4 Unclear.
- Result: the reviewer agreed with 13 of 20 drafts at first, before reading the verdict guide. We queried four verdicts. After reading the guide, he checked again and changed those four, making 17 of 20. Report both figures with this explanation.
- Lesson: show reviewers the verdict guide before they start.
- Also changed: added verdict explanations to FR04, and a rule for claims that are not found (D11).
- Evidence: the "Citation test set" sheet, kept outside this repository.
- Still untested: the tool itself. The drafts were visible in the sheet, some were based on abstracts only, and one paper is a small sample.
- Next action: Izaz replaces the shortened claims with the exact sentences, then runs the first passage search experiment.
- Related decisions: D02, D05, D11

## 28 December 2026: planning files committed
- Completed: committed all ten planning files and pushed them to GitHub. Named the project Researcher Helper.
- Evidence: commit [3bd6ccc](https://github.com/SkIzazAhmed/Researcher-Helper/commit/3bd6ccc). The files on GitHub match the local ones.
- Still untested: every technology choice, cost estimate and quality target. No code exists.
- Next action: Izaz picks one open-access paper and checks 20 of its citations by hand.
- Related decisions: none

## 28 December 2026: open decisions settled
- Completed: accepted React with Vite (D04), keyword search (D05) and separate score figures (D07). Added the count of citations left and the confirmation for papers with more than 100 citations (D10).
- Evidence: the files in this folder. There is no commit yet.
- Still untested: every technology choice, cost estimate and quality target. No code exists.
- Next action: Izaz reviews all ten files, then makes the first commit.
- After that: prepare 20 hand-checked citations for the first experiment.
- Related decisions: D04, D05, D07, D10

## 28 December 2026: backend, database and checking changed
- Completed: chose Express and MongoDB (D08) and automatic checking of every citation (D09). Updated the requirements, architecture, tech stack, roadmap and AI context to match.
- Evidence: the files in this folder. There is no commit yet.
- Still untested: every technology choice, cost estimate and quality target. No code exists.
- Open questions for Izaz: accept or change D05, D07 and React with Vite (D04). Answered in the entry above.
- Next action: Izaz reviews all ten files, then makes the first commit.
- Related decisions: D04 to D09

## 28 December 2026: planning documents drafted
- Completed: drafted the roadmap, tech stack, architecture, practices and decisions. Updated the requirements and AI context to match.
- Evidence: the files in this folder. There is no commit yet.
- Still untested: every technology choice, cost estimate and quality target. No code exists.
- Open questions for Izaz: accept or change D04 to D07 (D04 and D06 answered in the entry above).
- Next action: Izaz reviews all ten files, then makes the first commit.
- After that: prepare 20 hand-checked citations for the first experiment.
- Related decisions: D01 to D07

## 23 December 2026: problem and requirements
- Completed: wrote the problem statement, FR01 to FR05 and the quality targets.
- Evidence: [README](../README.md) and [requirements](REQUIREMENTS.md).
- Still untested: whether other researchers face this problem often. We have spoken to one.
- Next action: Izaz asks PG students about their last citation check.
- Related decisions: D01, D02
