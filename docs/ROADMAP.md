# Roadmap

*(p)* = proposed, not yet confirmed. Requirement IDs refer to [requirements](REQUIREMENTS.md).

## Timeline
- **28 December 2026 to 28 January 2027:** build a working v1.
- **29 January to 28 March 2027:** test with PG students and professors, then fix what they find.

## Foundation
- [ ] Agree on users, requirements and release boundaries.
- [ ] Review data design and technology trade-offs.
- [x] Commit all ten Markdown files and verify the commit.

## First release

| Priority | Feature | What breaks without it, or the fallback |
|---|---|---|
| Must | FR01 Upload a PDF | There is nothing to check. |
| Must | FR02 List cited papers | Claims cannot be matched to sources. |
| Must | FR04 Check a citation and show the passage | The tool loses its main purpose. |
| Must | FR05 Trace the chain, one step back | Users cannot see where a meaning changed between papers. |
| Should | FR03 Paper score | The check still works. Users can look the figures up elsewhere. |
| Could | Export results | Users can read the results on screen. |
| Won't | Similarity index, Zotero plugin, scanned PDFs | See Later versions. |

Sign-in, private results and the monthly limit are also needed, because v1 stores users' uploads.

### One-minute demo
1. A researcher signs in and uploads a paper.
2. The cited papers appear in a list.
3. The tool checks every citation automatically. Verdicts appear as they finish, with a count of how many are left.
4. They open the claim "a few mice were tested". It is marked "Not supported", and the source passage says 50 animals.
5. They trace the citation one step back and see what the earlier paper says.
6. They open a citation whose source the tool could not read. It gives no verdict and asks for the PDF.

v1 is complete when this demo works on a real paper and the tests in the requirements have been run.

### Build order
1. Test the riskiest part first: do we find the right passage and verdict on 20 hand-checked citations *(p)*? Finding the passage passed on 30 December 2026 (D12). The first verdict test failed by one claim, 15 of 19. An improved prompt is waiting to be tested.
   - Built early: a page that checks one claim against one uploaded source. It is part of FR04 and shows the riskiest part working.
2. Upload and reference list (FR01, FR02).
3. Checking (FR04), then the chain (FR05).
4. Sign-in, limits, failure messages and screen sizes.
5. Paper score (FR03), only if time remains.

**Checkpoint, 14 January 2027 *(p)*:** if FR04 is not working on real papers, review the scope before adding anything else.

## Later versions

| Feature | User benefit | Evidence needed first |
|---|---|---|
| Similarity index | Find related papers | Test users ask for it after using the citation check. |
| Longer citation chains | Reach the original evidence | One step often stops before the original source. |
| Scanned PDFs | Check older papers | A count of failed uploads that were scans. |
| Zotero plugin | Check without leaving Zotero | Most test users already use Zotero. |
| Other research fields | More users | NFR02 is met in the first two fields. |
