# TechniView Design Notebook

**Student:** Jason Bellerjeau
**Team:** Jason Bellerjeau, Derek Corniello, Ryan Sippy
**Advisor:** Professor William Hawkins III
**Role:** Data and analytics (User Data DB and Question DB design, problem dataset, analytics, privacy and ethics documents)
**Term:** Fall 2026, Weeks 1 to 14

---

## Week 1

**Worked on:** Team formation and first brainstorming sessions. Talked through several project ideas, including a study tool and a coding practice platform.
**Decisions:** Agreed to pursue an education-focused coding platform as our lead idea and to meet weekly.
**Hours:** 2.0
**Blockers:** None yet. Main uncertainty was whether the idea was big enough for a full capstone.

## Week 2

**Worked on:** Ideation. Refined the concept into a LeetCode-style platform where professors assign programming challenges to their classes. Compared what LeetCode, HackerRank, and course autograders already offer.
**Decisions:** Settled on two main user roles (student and professor) and on the twin goals of gauging class understanding and preparing students for technical interviews.
**Hours:** 2.5
**Blockers:** Unclear how to run student code safely. Parked the question until design.

## Week 3

**Worked on:** Ideation. Listed features and the data each would need: accounts, courses, memberships, problems, test cases, submissions, and progress. Split the system into components.
**Decisions:** Named the project TechniView. Took ownership of the data side (User Data DB and Question DB); Derek took the backend and code runner, Ryan the Web UI.
**Hours:** 2.5
**Blockers:** Waiting on the team to settle the feature list before I could size the data model.

## Week 4

**Worked on:** D0 high-level design. Drew and described the User Data DB and Question DB and helped write the diagram conventions (stick figures for users, cylinders for data stores, squares for interfaces, lined rectangles for servers).
**Decisions:** Chose a relational database (MySQL) over a document store because courses, memberships, problems, and submissions are strongly related and need joins.
**Hours:** 3.0
**Blockers:** Needed to know how code execution would report results before designing the submission records.

## Week 5

**Worked on:** Reviewed the first backend schema and Alembic migration setup with Derek and mapped each table to the D0 data stores. Drafted the list of fields needed for student progress.
**Decisions:** Kept test cases in their own table rather than a JSON column so they can be queried and marked public or hidden.
**Hours:** 3.5
**Blockers:** Local MySQL setup differed across our machines until everyone used the Docker Compose database.

## Week 6

**Worked on:** Searched for a problem dataset to seed the Question DB. Compared candidate sources on size, test case quality, and licensing, and mapped their fields to our problem and test case tables.
**Decisions:** Targeted about 500 Python problems with tests instead of writing our own catalog from scratch.
**Hours:** 4.0
**Blockers:** Several candidate datasets had unclear licenses or no usable test cases.

## Week 7

**Worked on:** Wrote the D1 Detailed Design: data model diagram, core grading and progress algorithms, build-versus-reuse decisions, API contract, and technology choices. Uploaded the problem dataset CSV to the repository (October 6).
**Decisions:** Treated the D0 User Data DB and Question DB as logical groups stored in one MySQL database, since cross-database joins were not worth the complexity. Documented MySQL against PostgreSQL as the passed-over alternative.
**Hours:** 4.5
**Blockers:** D1 draft ran far over the expected length and had to be cut while keeping every rubric item. The dataset's source and license were not yet recorded. Midterms and assignments in my other courses also limited my time this week.

## Week 8

**Worked on:** Question DB tasks from the task list: reviewed migrations for problems, test cases, and authoring (T7) and drafted the snapshot and withdrawal retention approach for the User Data DB (T6).
**Decisions:** Withdrawn students keep their historical records through a membership status instead of having rows deleted, so history is preserved while analytics can exclude them.
**Hours:** 3.5
**Blockers:** The exact retention period depends on UC IRB requirements, which we had not yet confirmed.

## Week 9

**Worked on:** Data collection planning for the student and professor dashboards (time to complete, retries, error types, hints used) and drafts of the student and instructor consent forms.
**Decisions:** Dashboard and research data would never affect grades, and research participation would be voluntary and separate from course use.
**Hours:** 3.5
**Blockers:** Open questions on the exact error-type list, when the time-to-complete clock starts, and whether IRB review was required.

## Week 10

**Worked on:** Reviewed the course overview analytics aggregation queries (T9) and planned tests for transactional integrity of problem drafting, copying, and publishing (T10).
**Decisions:** Compute course aggregates in SQL with filters by difficulty, tag, and assignment rather than in Python, and make published problems immutable so edits happen on copies.
**Hours:** 3.5
**Blockers:** Analytics results depended on the grading pipeline, which was changing as the team moved the runner to go-judge.

## Week 11

**Worked on:** Test plan work as case owner for assignments, access, and data: acceptance cases for assignment management (TC-04), access control and response projections (TC-05), and course membership (TC-06).
**Decisions:** Wrote cases so that student-facing responses must never include hidden tests or canonical solutions, and so that withdrawn members lose access.
**Hours:** 3.5
**Blockers:** Some cases depend on the target host and pilot, so they stay marked Not Run until spring.

## Week 12

**Worked on:** Document lead for the ethics statement: privacy summary, data items crossing the D0 to D2 boundaries, consent, storage, retention, and AI-use disclosure.
**Decisions:** Do not collect UC M-Numbers since the internal account ID already links activity. State plainly that IRB approval and the retention period are still pending rather than implying they are settled.
**Hours:** 3.5
**Blockers:** IRB status still pending, which limits what the pilot sections can promise.

## Week 13

**Worked on:** Presentation preparation with the team: timekeeper, the abstract and progress slides, and the data, privacy, and research questions in the run sheet. Reviewed the advisor feedback from November 16. Documented the dataset sources (APPS and APPS+) and their MIT licenses for the catalog (T8).
**Decisions:** Answer privacy and IRB questions by pointing to the documented controls and stating what is still pending.
**Hours:** 3.0
**Blockers:** End-of-term project deadlines in my other courses competed for time.

## Week 14

**Worked on:** Final report items: professional biography, this notebook, and my self-assessment. Lighter week due to Thanksgiving break.
**Decisions:** Listed spring priorities for the data side: confirm the retention period with IRB, run the TC-04 to TC-06 cases on the target host, and finalize the error-type list.
**Hours:** 2.5
**Blockers:** Holiday schedule limited team meetings.

---

**Total hours: 45.0**

## Summary

My work on TechniView this term focused on the data side of the system. The first three weeks were ideation, where the team shaped the idea into a coding practice platform for professors and I took ownership of the User Data DB and Question DB. I designed those stores in D0, wrote the D1 Detailed Design with the relational data model, found and uploaded the problem dataset, and worked through the task list items for retention, the Question DB, analytics, and authoring integrity. In the second half of the term I owned the assignment, access, and data test cases, led the ethics statement, and helped prepare the presentation. My course load this term was large and demanding, which made it difficult to give the project my full focus in some weeks and kept my weekly hours lower than I would have liked. The main open items for spring are confirming the retention period with IRB, executing my test cases on the target host, and finalizing the error-type list.
