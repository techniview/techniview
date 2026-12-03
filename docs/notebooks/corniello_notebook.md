# Derek Corniello - Project Notebook

These entries were reconstructed after the fact from the project files and Git history. Hours are estimates.

## Week 1 (reconstructed after the fact)
* **Hours Worked (estimated):** 3
* **Worked On:** Set up the project foundation and started shaping the backend and code execution approach. Early commits address Judge0 hardening and supported languages.
* **Decisions Made:** Keep code execution separate from the application backend and limit the supported language selection.
* **Blockers:** No specific blocker was found in the records.

## Week 2 (reconstructed after the fact)
* **Hours Worked (estimated):** 4
* **Worked On:** Started the backend data model and initial schema work.
* **Decisions Made:** Use relational tables as the base for users, problems, and submissions.
* **Blockers:** No specific blocker was found in the records.

## Week 3 (reconstructed after the fact)
* **Hours Worked (estimated):** 5
* **Worked On:** Implemented backend APIs and Judge0 result reporting, and improved the developer setup.
* **Decisions Made:** Return execution results through backend APIs and persist runner status for the application to use.
* **Blockers:** Integration details between the backend and runner required coordination.

## Week 4 (reconstructed after the fact)
* **Hours Worked (estimated):** 5
* **Worked On:** Added classroom join and roster workflows, staff submission inspection, late acceptance, problem authoring, and question sets.
* **Decisions Made:** Put authorization and workflow rules in the backend so user roles control access to these actions.
* **Blockers:** No specific blocker was found in the records.

## Week 5 (reconstructed after the fact)
* **Hours Worked (estimated):** 5
* **Worked On:** Continued backend and runner integration, account and assignment flows, and early design documentation.
* **Decisions Made:** Keep backend workflows behind defined API boundaries and document the data and execution responsibilities.
* **Blockers:** Frontend and backend integration depended on agreeing on data and API contracts.

## Week 6 (reconstructed after the fact)
* **Hours Worked (estimated):** 5
* **Worked On:** Finished backend workflows and account flows, and contributed to the D2 and consolidated design documentation.
* **Decisions Made:** Document the implementation and its gaps against earlier design snapshots.
* **Blockers:** No specific blocker was found in the records.

## Week 7 (reconstructed after the fact)
* **Hours Worked (estimated):** 3
* **Worked On:** Continued implementation, integration, or coordination between the recorded backend milestones. The repository has few specific Derek-related changes in this period.
* **Decisions Made:** No specific decision was recoverable from the records.
* **Blockers:** No specific blocker was recoverable from the records.

## Week 8 (reconstructed after the fact)
* **Hours Worked (estimated):** 9
* **Worked On:** Hardened infrastructure and runner retries, added idempotency, moved submissions to direct go-judge execution, removed the internal Judge0 fork, and worked on sandbox isolation, benchmarking, and operational metrics.
* **Decisions Made:** Use standalone go-judge with grouped execution and persistent workers. Represent uncertain runner outcomes explicitly and avoid silently rerunning work whose result is unknown.
* **Blockers:** Runner recovery and isolation edge cases required further validation.

## Week 9 (reconstructed after the fact)
* **Hours Worked (estimated):** 6
* **Worked On:** Worked on the test plan, runner image build and publishing flow, CI, performance workflow, and pilot consent materials.
* **Decisions Made:** Build and pin the runner image through a repeatable process; keep performance loads out of routine CI runs.
* **Blockers:** The runner image needed to work consistently across development, integration, and deployment workflows.

## Week 10 (reconstructed after the fact)
* **Hours Worked (estimated):** 3
* **Worked On:** Added the pilot ethics statement and aligned supporting documents.
* **Decisions Made:** Treat research approval and consent as prerequisites for recruitment, not as assumed approvals.
* **Blockers:** Applicable IRB determination and pilot readiness remained open items.

## Week 11 (reconstructed after the fact)
* **Hours Worked (estimated):** 4
* **Worked On:** Supported integration and project wrap-up work around the November UI update, consent materials, runbook, and presentation.
* **Decisions Made:** Record operational steps and advisor feedback so the project status and remaining work are clear.
* **Blockers:** No specific Derek-specific blocker was found in the records.

## Week 12 (reconstructed after the fact)
* **Hours Worked (estimated):** 2
* **Worked On:** Continued project coordination, validation, and cleanup not clearly represented by a Derek-specific commit.
* **Decisions Made:** No specific decision was recoverable from the records.
* **Blockers:** No specific blocker was recoverable from the records.

## Week 13 (reconstructed after the fact)
* **Hours Worked (estimated):** 5
* **Worked On:** Prepared GPU deployment and pilot study materials and cleaned up custom runs, UI styles, deployment, and CI.
* **Decisions Made:** Keep deployment and pilot assumptions documented and make cleanup changes before handoff.
* **Blockers:** Target-host capacity and isolation still needed validation.

## Week 14 (reconstructed after the fact)
* **Hours Worked (estimated):** 4
* **Worked On:** Prepared the final report materials, biography, self-assessment, and project notebook.
* **Decisions Made:** Summarize the work and keep unresolved runner and pilot checks visible in the final materials.
* **Blockers:** Weekly effort and hours could not be recovered directly from Git, so this record is estimated.

## Summary
Total Hours Worked (estimated): 63

I spent most of my time on the FastAPI backend and the code runner. Early on, I built API and account workflows; later, I worked through runner failures, isolation, and deployment. Moving to standalone go-judge was the biggest change. It made the execution setup clearer, but recovery and unknown outcomes needed careful handling. The runner still needs isolation and capacity checks on the target host. The hours above are my approved estimate, reconstructed from project records.
