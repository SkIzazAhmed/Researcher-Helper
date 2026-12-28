# Requirements

*(p)* = proposed, not yet confirmed.

## Problem
Researchers who write or review papers (first: math and computational biology) check citations by hand, opening each cited paper across several free sites. This is slow, and wrong citations get through.

- **Observed** (one talk with a researcher): the problem comes up when both writing and reviewing. Some cited papers do not exist, some claims misstate the source, and meaning gets distorted along a chain (A cites B, B cites C).
- **Assumed:** other researchers face this often, enough cited papers are free to read, and users will trust a result that shows its source passage.

## Functional requirements (FR)

**FR01: Upload PDF**
- As a researcher, I want to upload a paper so that its citations can be checked.
- Given the upload page, when I upload a readable PDF, then its references start to load.
- Failure case: a non-PDF, unreadable or over 20 MB *(p)* file shows an error and creates no check.

**FR02: List cited papers**
- As a researcher, I want to see all cited papers so that I can review them in one place.
- Given a processed PDF, when I open the results, then every reference shows its title, authors, year and status.
- Failure case: an unmatched reference stays listed as "Not found, check manually".

**FR03: Score each paper** (only if time remains in v1)
- As a researcher, I want a score for each cited paper so that I can judge its importance.
- Given the list, when a paper is found, then its citation count, author h-index and journal citation average appear.
- Failure case: missing data shows "Score not available", not zero.

**FR04: Check a citation**
- As a researcher, I want to know if a cited paper supports the claim so that I can catch wrong citations.
- Given an uploaded paper, when its references have loaded, then every citation is checked automatically and shows Supported, Not supported or Unclear, with the source passage.
- Given a verdict is showing, when I read it, then a one-line explanation appears with it:
  - Supported: "The source says the same thing."
  - Not supported: "The source says something different or weaker."
  - Not supported, claim not found: "We did not find this claim in the source. This is the closest passage."
  - Unclear: "The source covers this topic but does not settle the claim."
- Given a check is running, when I look at the page, then I see how many citations are checked and how many are left.
- Given a paper has more than 100 citations, when its references have loaded, then I see the number and must confirm before checking starts.
- Failure case: an unreadable source gets no verdict, and I am asked to upload its PDF.

**FR05: Follow the citation chain**
- As a researcher, I want to trace a claim back so that I can see where its meaning changed.
- Given A cites B and B cites C, when I open the chain, then I see what A, B and C say, in order. v1 stops at C.
- Failure case: the chain stops at an unreadable paper and offers a PDF upload.

## Quality and access (NFR)
- NFR01 Speed: 95% *(p)* of quick searches finish within 5 s with 10 users at once *(p)*; load test of 100 searches. Full PDF checks are excluded and show progress.
- NFR02 Reliability: 90% *(p)* of references match the correct paper; 100 references compared with a hand-checked list.
- NFR03 Capacity: 1,000 checks per month (one check = one uploaded PDF, with every citation in it checked), 99% *(p)* without a system error; test run of 1,000 checks.
- NFR04 Screens: FR01 to FR05 work on mobile, tablet and desktop; tested at 375, 768 and 1440 px.
- NFR05 Errors: every failure case says what went wrong and what to do next; each one triggered once.
- Access *(p)*: users can read and delete only their own uploads and results; admins see usage counts only. Test: user B opens user A's result link and is refused.

## Scope
- Required for v1: FR01, FR02, FR04 and FR05 (chain limited to one step back), up to 100 users with a free limit of 10 checks each per month (100 × 10 = the 1,000 checks in NFR03), all three screen sizes.
- If time remains: FR03, then exporting results. See the [roadmap](ROADMAP.md).
- Deferred: similarity index (not needed for the citation check *(p)*), book search (project moved to citation checking), other fields (prove accuracy in these two first *(p)*), automatic paywall access (users upload the PDF instead).
