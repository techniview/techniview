# TechniView

<img src="https://github.com/techniview/.github/blob/main/TechniView%20Logo.png" width="150" height="150" style="border-radius: 50%;" alt="TechniView Logo">

LeetCode-style practice problems with class tracking attached. Built so interview prep connects back to coursework instead of living in a separate tab.

# TechniView — Final Design Report

**Team:** Ryan Sippy, Jason Bellerjeau, and Derek Corniello
**Faculty advisor:** Professor William Hawkins III

## Table of contents

1. [Team names including the advisor, and a project abstract](#1-team-names-including-the-advisor-and-a-project-abstract)
2. [Project Description](#2-project-description)
3. [User Stories and Design Diagrams](#3-user-stories-and-design-diagrams)
4. [Project Tasks and Timeline](#4-project-tasks-and-timeline)
5. [ABET Concerns Essay](#5-abet-concerns-essay)
6. [PPT Slideshow](#6-ppt-slideshow)
7. [Self-Assessment Essays](#7-self-assessment-essays)
8. [Professional Biographies](#8-professional-biographies)
9. [Budget](#9-budget)
10. [Appendix](#10-appendix)

## 1. Team names including the advisor, and a project abstract

**Team:** Ryan Sippy, Jason Bellerjeau, Derek Corniello
**Advisor:** Professor William Hawkins III

**Abstract:** TechniView connects Python coding practice to college coursework. Students solve problems in a browser, receive sandboxed test results, and track progress. Professors curate problems, create assignments, and review class analytics. The team built a React and FastAPI application backed by MySQL and a separate code runner.

## 2. Project Description

TechniView is a course-linked coding practice platform for students and instructors. It brings programming exercises, assignment workflows, progress tracking, and course analytics into one web application. Students can browse a curated Python problem catalog, submit solutions for asynchronous evaluation, and review their results. Professors can manage courses, curate problems and question sets, publish assignments, and review student progress.

The application uses a React and TypeScript frontend, a FastAPI backend, and MySQL for application data. Submitted code runs through go-judge on a separate runner host. The runner boundary, operational assumptions, and known deployment risks are documented in the [deployment guide](docs/deployment.md) and [runner decision record](docs/runner-decision.md). The project does not claim that the pending accessibility, target-host capacity, privacy, or research gates have passed; see the [requirements](docs/design/requirements_document.md) and [test plan](docs/Test_Plan.md).

## 3. User Stories and Design Diagrams

### User stories

The project addresses these five user stories:

- **US-01 (student):** Access and run practice coding problems in a web environment without setting up a local development environment.
- **US-02 (student):** Track progress and performance to identify areas for improvement and monitor growth.
- **US-03 (professor):** Assign and manage coding problems to provide relevant practice and assess course understanding.
- **US-04 (problem management):** Create and curate coding problems to maintain a useful, high-quality catalog.
- **US-05 (university administrator):** Protect student information and submissions through privacy and security controls.

The primary stakeholders are students and professors; secondary and hidden stakeholders include the problem management and IT support teams, students with disabilities, regulators, and university administrators. The full [user stories and use cases](docs/design/User_Stories.md) and formal [requirements document](docs/design/requirements_document.md) provide detail.

### Design set and conventions

| Artifact | Purpose and conventions |
| --- | --- |
| [D0: High-level design](docs/design/D0_High_Level_Design.md) ([diagram PDF](docs/design/Consolidated_Design_Diagrams.pdf)) | Shows actors and the system boundary at a high level. Stick figures are users, cylinders are logical data stores, squares are interfaces, and lined rectangles are servers. The two database groups are logical groups now stored in one MySQL database. |
| [D1: Detailed design](docs/design/D1_Detailed_Design.md) ([data model PNG](docs/design/images/D1_Data_Model.png), [editable SVG](docs/design/images/D1_Data_Model.svg)) | Specifies core relational data and grading/progress algorithms. Boxes are tables; solid and dashed boxes distinguish user-data and question-data groups; labeled lines show foreign keys; PK, FK, UQ, and IX identify keys and indexes; crow's-foot notation shows cardinality. |
| [D2: Detailed design](docs/design/D2_Detailed_Design.md) | Describes current application components, interfaces, and grading error paths, and records gaps and open decisions. Rounded boxes represent browser/application components, rectangles represent services, cylinders represent persistent stores, and arrows show request/data flow or failures. Data-model notation follows D1. |

D0 through D2 are design snapshots. Where an older drawing shows an earlier runner architecture, the current boundary is the backend-to-go-judge runner described in the [technical specification](docs/design/technical_specification.md) and [deployment guide](docs/deployment.md).

#### D0 diagrams

![D0 system block diagram](docs/design/images/D0_Figure_1.png)

![D0 student interaction and execution flow](docs/design/images/D0_Figure_2.png)

![D0 backend and data-store flow](docs/design/images/D0_Figure_3.png)

#### D1 diagram

![D1 relational data model](docs/design/images/D1_Data_Model.png)

#### D2 diagram

![D2 grading and error paths](docs/design/images/D2_Grading_Error_Paths.png)

### Component purposes

| Component | Purpose |
| --- | --- |
| Browser clients / Web UI | Provides student and professor workflows, sends authenticated requests, and displays permitted results. |
| Authentication and course membership | Manages accounts and sessions, course rosters, roles, and membership withdrawal. |
| Problem catalog, authoring, and curriculum | Stores and presents practice problems; lets professors edit drafts and publish validated problems and question sets. |
| Assignment management | Creates assignments from published question sets, snapshots recipients, and enforces availability dates. |
| Submission grading and progress | Accepts code, tracks asynchronous case execution, finalizes scores, and updates progress records. |
| Analytics | Summarizes student progress and course outcomes subject to role and membership checks. |
| FastAPI runtime | Exposes the JSON API, validates requests, applies authorization, and coordinates persistence and execution. |
| MySQL persistence | Stores accounts, course data, problem content, assignments, submissions, and progress in relational tables. |
| go-judge runner | Executes untrusted Python jobs under per-job resource limits on a separate runner host. |
| Health and operations checks | Reports service/dependency health and supports deployment monitoring and recovery. |

### Traceability matrix

Each formal requirement maps to a design element and one or more test cases. Conversely, every numbered test case in the test plan is assigned below to at least one requirement or inherited constraint. Case status is maintained in the [test plan](docs/Test_Plan.md); cases marked “Not Run” there are plans, not completed evidence.

| Requirement ID | Design element(s) | Test case(s) |
| --- | --- | --- |
| REQ-01 | D0 Web UI and Backend; D1 Submission and SubmissionCaseResult; D2 submission API, worker, and runner | TC-01.1, TC-01.2, TC-01.3 |
| REQ-02 | D1 Submission and StudentAssignmentProgress; D2 grading finalization and progress service | TC-02.1, TC-02.2, TC-02.3, TC-02.4 |
| REQ-03 | D0 Web UI, Backend, and Question DB; D1 Problem and ProblemTestCase; D2 authoring and question-set components | TC-03.1, TC-03.2, TC-03.3 |
| REQ-04 | D0 Backend and logical data stores; D1 Assignment and AssignmentItem; D2 assignment management and recipients | TC-04.1, TC-04.2, TC-04.3 |
| REQ-05 | D0 Web UI and Backend; D1 User, CourseMembership, ProblemTestCase; D2 sessions, role checks, response projections, and analytics | TC-05.1, TC-05.2, TC-05.3 |
| REQ-06 | D1 CourseMembership and progress relations; D2 course and membership service | TC-06 |
| NFR-01 | D0 Backend and Code Runner; D2 submission queue, workers, runner, and deployment topology | TC-07.1, TC-07.2, TC-07.3 |
| NFR-02 | D0 Code Runner; D2 runner service, per-job limits, and separate host boundary | TC-08.1, TC-08.2, TC-08.3 |
| NFR-03 | D0 Web UI; D2 browser clients and core student/professor workflows | TC-09 |
| NFR-04 | D2 health endpoints and operations monitoring | TC-10.1, TC-10.2, TC-10.3 |
| CON-01 | D0 system deployment; D2 application/runner deployment and hosting assumptions | TC-11 |
| CON-02 | D0 Web UI and Backend; D2 HTTPS/session controls, role checks, network boundaries, and storage | TC-11 |
| CON-03 | D2 study process outside the application and consent gate | TC-12 |
| CON-04 | D1 CourseMembership; D2 voluntary study process and course workflow | TC-13 |

**Test-case coverage check:** TC-01.1–TC-01.3 map to REQ-01; TC-02.1–TC-02.4 to REQ-02; TC-03.1–TC-03.3 to REQ-03; TC-04.1–TC-04.3 to REQ-04; TC-05.1–TC-05.3 to REQ-05; TC-06 to REQ-06; TC-07.1–TC-07.3 to NFR-01; TC-08.1–TC-08.3 to NFR-02; TC-09 to NFR-03; TC-10.1–TC-10.3 to NFR-04; TC-11 to CON-01 and CON-02; TC-12 to CON-03; TC-13 to CON-04. This accounts for all cases in the [test plan](docs/Test_Plan.md).

The linked [requirements document](docs/design/requirements_document.md), [technical specification](docs/design/technical_specification.md), and [test plan](docs/Test_Plan.md) provide the full statements, interfaces, procedures, environments, acceptance criteria, and open gates.

## 4. Project Tasks and Timeline

The [project task list](docs/design/Tasklist.md) assigns the original design and implementation work across frontend, data/analytics, and backend/runner responsibilities. The [test plan milestones](docs/Test_Plan.md#7-test-milestones-and-activities) organize the remaining work around database/authentication, D1/D2 review, grading and sandbox checks, authoring and assignment workflows, target-host readiness, pilot validation, analytics, and final demonstration. The [repository commit history](https://github.com/techniview/techniview/commits/main/) provides a dated record of repository changes; it is not a time sheet.

## 5. ABET Concerns Essay

TechniView handles student accounts, course membership, submissions, and performance data. These records can affect privacy and educational relationships, so access is restricted by session, role, and course membership, and student-facing problem responses omit hidden tests and canonical solutions. Deployment is intended to use HTTPS and restricted network boundaries. The repository documents security controls and open questions, but does not establish a formal FERPA determination, retention schedule, or institutional approval. Those decisions require review by the institution before real student data is used.

The code runner executes untrusted programs. The design separates it from the application and applies CPU and memory limits, but the runner container requires privileged access for cgroup v2. This creates a material host-level risk and makes isolation testing on the target runner an acceptance gate. Cost and access to campus computing also shape the design: the requirements set a $0 UC resource assumption and a $200-per-semester AWS ceiling, both of which require validation against actual allocations and spend.

Research participation must be voluntary and independent of course grades. Before recruiting participants, the team must obtain the applicable UC IRB determination and use the approved consent process. Accessibility is also a professional responsibility: WCAG 2.1 AA is specified, but the audit remains to be completed. These limits are represented as explicit requirements and test cases rather than claims that compliance or approval has already been achieved. See [requirements and constraints](docs/design/requirements_document.md), [test gates](docs/Test_Plan.md), and the [pilot participation form (PDF)](docs/TECHNIVIEW_CONSENT_FORM.pdf).

## 6. PPT Slideshow

- [Final presentation (PowerPoint)](presentation/TechniView_Presentation.pptx)
- [Final presentation (PDF)](presentation/TechniView_Presentation.pdf)
- [Presentation run sheet and rehearsal record](presentation/Run_Sheet.md) ([PDF](presentation/Run_Sheet.pdf))
- [Advisor feedback and response](presentation/Advisor_Feedback.md) ([PDF](presentation/Advisor_Feedback.pdf))

## 7. Self-Assessment Essays

- Ryan Self-Assessment:

Over the course of the semester, I grew significantly in my ability to create and translate high-level requirements into an actual architecture.  I gained a lot of experience in creating design documents and user stories, which will be very helpful in a work environment. I also learned a lot about frontend development, which is something I did not have a lot of experience with before this.

One decision I am particulary proud of is the frontend decisions.  I was in charge of all of the design decisions including what statistics were shown, where, and how they were shown, along with how the user will interact with the platform.  I am very proud of how the whole frontend of the platform turned out.  One decision I would change would be to not procrastinate so much on polishing the frontend.  I put it off until near the end of the semester, which resulted in a large workload near the end of the semester.

The least certain part of our current design remains the robustness of the integration boundary between the frontend Code Runner and backend execution and data services under edge-case conditions.  This is something that we will have to test extensively as we progress next semester.

- Derek Self-Assessment:

This semester I learned how much work sits behind a simple "Run" button. I built FastAPI endpoints and account workflows, then spent more time on grading, retries, and the separate runner. The design documents helped me explain those choices to the rest of the team.

I am proud of the move from our internal Judge0 fork to standalone go-judge. It made the runner setup easier to understand, and we made uncertain job outcomes visible instead of quietly running them again. If I could revisit the schedule, I would get the target-host checks underway earlier. Local tests cannot tell us everything about isolation and capacity on the machine we will actually use.

The biggest open question is whether the runner behaves as expected on that host. Its container needs privileged cgroup access, so we still need to check the limits, network boundary, and load there before a pilot. That is the part I would focus on next semester.

- Jason Self-Assessment:
This semester I learned how much design work a coding platform needs before any code is written. I owned the data side of TechniView, starting with the User Data DB and Question DB in D0 and carrying them into the D1 data model. I also sourced the problem dataset and led the ethics statement. That work taught me to think about consent, retention, and what student data we should not collect, not just how to store it. My course load was heavy this term, which limited my time, but I delivered the pieces assigned to me.

I am proud of the decision to keep both logical data stores in a single MySQL database. It kept the joins between problems, submissions, and progress simple, and it is still the design the application runs on. If I could change one thing, I would record the dataset's source and license when I first added it to the repository. Leaving that undocumented created an open question in our design review that took time to resolve later.

The biggest open question is data retention for the pilot. Withdrawn students keep their records through a membership status so analytics stay accurate, but how long identifiable data can be kept depends on the UC IRB determination, which is still pending. That answer could change how we store and export student data, so it is the part I would focus on next semester.
## 8. Professional Biographies

- **Ryan Sippy** works on the React and TypeScript user experience, student and professor workflows, and browser accessibility. The [task list](docs/design/Tasklist.md) records frontend tasks assigned to Ryan. Here is his [Bio](docs/Biographies/RyanSippyProfessionalBiography.md)
- **Jason Bellerjeau** works on relational data, course and assignment workflows, problem catalog management, and analytics. The [task list](docs/design/Tasklist.md) records data and analytics tasks assigned to Jason. Here is his [Bio](docs/Biographies/JasonBellerjeauProfessionalBiography.md)
- **Derek Corniello** works on the FastAPI backend, asynchronous grading, runner isolation, and system validation. The [task list](docs/design/Tasklist.md) and [test plan](docs/Test_Plan.md) record backend, runner, and QA responsibilities. Here is his [Bio](docs/Biographies/DerekCornielloProfessionalBiography.md)


## 9. Budget

There have been no expenses so far in the project. UC loans a GPU host to university students for the project at no charge. Its value to the team is $0 in billed hosting costs; a market rental value has not been provided. The planned verification is [TC-11](docs/Test_Plan.md#4-test-cases).

## 10. Appendix

### References and repository links

- [Source repository](https://github.com/techniview/techniview)
- [Requirements document](docs/design/requirements_document.md)
- [Technical specification](docs/design/technical_specification.md)
- [Test and validation plan](docs/Test_Plan.md) ([submission PDF](docs/Test_Plan.pdf))
- [D0 high-level design](docs/design/D0_High_Level_Design.md), [D1 detailed design](docs/design/D1_Detailed_Design.md), and [D2 detailed design](docs/design/D2_Detailed_Design.md)
- [Consolidated design diagrams](docs/design/Consolidated_Design_Diagrams.pdf)
- [Course and account setup](docs/course-accounts.md), [backend reporting](docs/backend-reporting.md), [database recovery](docs/database-recovery.md), and [deployment guide](docs/deployment.md)
- [Runner decision and evidence](docs/runner-decision.md) and [testing workflow](docs/testing.md)
- [APPS catalog license](https://github.com/hendrycks/apps/blob/main/LICENSE) and [APPS+ catalog license](https://github.com/Ablustrund/APPS_Plus/blob/main/LICENSE)

### Meeting notes

- [Advisor review recorded in the technical specification](docs/design/technical_specification.md#record-of-advisor-review)
- [November 16, 2026 advisor feedback](presentation/Advisor_Feedback.md)
- [Signed advisor assessment](docs/Advisor_Assessment_Form.pdf)
- [November 16, 2026 presentation rehearsal](presentation/Run_Sheet.md#rehearsal-log)
- [Design peer review notes](docs/design/Peer_Review_Notes.md)

### Evidence of effort

[Ryan Project Notebood](docs/notebooks/sippy_notebook.md)

[Jason Project Notebook](docs/notebooks/bellerjeau_notebook.md) ([PDF](docs/notebooks/bellerjeau_notebook.pdf))

[Derek Project Notebook](docs/notebooks/corniello_notebook.md) ([PDF](docs/notebooks/corniello_notebook.pdf))

[Commit Log](https://github.com/techniview/techniview/commits/main/)


## Quick start

```
docker compose up -d --build
```

The development services publish their ports on `127.0.0.1` only. Change the
host ports in `.env` if needed; containers remain reachable to each other
through Compose.

- go-judge sandbox at http://localhost:5050 (private in production)
- Backend at http://localhost:8000/api/docs
- Frontend at http://localhost:5173
- Health check at http://localhost:8000/api/health

```
curl http://localhost:8000/api/health | jq
```

## What is in here

- docker-compose.yml - brings up go-judge, MySQL, the backend, and application workers
- compose.production.yml - production app stack, including private Prometheus and Grafana monitoring
- go-judge - pinned go-judge and Python sandbox image
- backend - FastAPI on Python 3.14
  - main.py
  - requirements.txt
  - app/core - configuration, database, sessions, permissions, and API errors
  - app/routers - auth, courses, problems, assignments, analytics, and submissions
  - app/services - response shaping and shared analytics formulas
  - app/models - SQLAlchemy application schema
  - migrations - Alembic schema revisions
  - app/worker - durable go-judge execution, recovery, and email delivery
- frontend - Vite + React + strict TypeScript, with login, student
  problem/statistics, and teacher class/problem/analytics routes. The problem list
  is paginated, statistics have charts, and the theme toggle saves your light or
  dark preference.
- [docs](docs/README.md) - technical, design, and test documentation
- [presentation](presentation/) - the edited TechniView slide deck and its PDF copy
- .githooks - versioned pre-commit hook
- pyproject.toml - backend dependencies and Ruff/pytest settings
- uv.lock - reproducible Python dependency lockfile

The [pilot participation form](docs/TECHNIVIEW_CONSENT_FORM.docx) also has a
[printable PDF](docs/TECHNIVIEW_CONSENT_FORM.pdf).

### Student pages

- **TechniView Trail:** Technique pools are open in any order. Open a pool's
  problem list in a dialog; progress and suggestions update from completed work.
- **All Problems:** Search the active catalog by title, filter by difficulty or
  technique, and sort by Trail order, title, or difficulty. Titles open problems.
- **Assignments:** Open a class to see published assignments, question numbers,
  due dates in your local time, and links to each problem. The problem page also
  shows its assignment context above the editor.
- **My Statistics:** Filter by difficulty and problem type to update the summary
  and charts. The theme toggle sits in the sidebar and the editor follows it.

Problem pages also let students run up to ten custom inputs with optional
expected outputs. Active runs show per-case progress. If checking a result or
complexity estimate fails, a retry button checks it again. The sidebar's
**Report an issue** link opens the project's GitHub issue form.

## Section 3: Design and test documents

- [Week 9 requirements draft](docs/design/requirements_document.md)
- [Week 9 technical specification draft](docs/design/technical_specification.md)
- [Test plan](docs/Test_Plan.md) ([PDF submission copy](docs/Test_Plan.pdf))

## Section 5: Ethics and attribution

- [Ethics statement](docs/Ethics_Statement.md) ([PDF submission copy](docs/Ethics_Statement.pdf))
- [Revised Assignment #7 constraints essay](docs/Assignment_7_Constraints_Essay.md) ([PDF](docs/Assignment_7_Constraints_Essay.pdf))

TechniView's code and team-created logo are [MIT licensed](LICENSE). The logo at
the top of this README was made by the TechniView team. No generated concept art
ships in the app. The interface uses system fonts and no separate icon pack.
The six D0-D2 diagrams in `docs/design/images/` are TechniView team documentation
assets under the project MIT license.
The team reports no tutorial or other-repository code snippets adapted into the
application beyond the attributed problem catalog.

The 500-problem catalog derives from [APPS](https://github.com/hendrycks/apps)
and [APPS+](https://github.com/Ablustrund/APPS_Plus). Those repositories identify
their datasets as MIT licensed. They collected coding problems from public
challenge sources. TechniView removed duplicate statements, selected problems,
reviewed tests, and retains source metadata and attribution per problem in
`backend/data/problem_catalog.json`. The raw curation scripts are not in this
repository. Source links inside problem statements may point to external media;
those links do not grant a license to redistribute the media.

Directly declared software dependencies and source links follow. Versions are
the ones pinned in `uv.lock` and `frontend/package-lock.json` as of this ethics
statement; production image versions are documented in [runner execution](#runner-execution).
Application libraries are permissively licensed. The separately deployed MySQL
and Grafana services are copyleft and remain under their own licenses. MIT and
BSD-3-Clause require notices to be retained; Apache-2.0 also requires notices
and change marking when applicable. Dependency license text remains with the
installed packages.

| Software and source | Version | SPDX license |
|---|---:|---|
| [FastAPI](https://github.com/fastapi/fastapi), [Alembic](https://github.com/sqlalchemy/alembic), [PyMySQL](https://github.com/PyMySQL/PyMySQL), [SQLAlchemy](https://github.com/sqlalchemy/sqlalchemy) | 0.141.1; 1.16.5; 1.2.0; 2.0.52 | MIT |
| [HTTPX](https://github.com/encode/httpx), [Uvicorn](https://github.com/encode/uvicorn) | 0.28.1; 0.52.4 | BSD-3-Clause |
| [React](https://github.com/facebook/react), [React DOM](https://github.com/facebook/react), [React Router](https://github.com/remix-run/react-router), [Monaco React](https://github.com/suren-atoyan/monaco-react) | 18.3.1; 18.3.1; 7.18.7; 4.7.0 | MIT |
| [ESLint JS](https://github.com/eslint/eslint), [ESLint](https://github.com/eslint/eslint), [ESLint Config Prettier](https://github.com/prettier/eslint-config-prettier) | 10.0.1; 10.10.0; 10.1.8 | MIT |
| [React Hooks ESLint](https://github.com/facebook/react), [React Refresh ESLint](https://github.com/ArnaudBarre/eslint-plugin-react-refresh) | 7.1.1; 0.5.6 | MIT |
| [Testing Library React](https://github.com/testing-library/react-testing-library), [React types](https://github.com/DefinitelyTyped/DefinitelyTyped), [React DOM types](https://github.com/DefinitelyTyped/DefinitelyTyped) | 16.3.3; 18.3.31; 18.3.7 | MIT |
| [Vite React plugin](https://github.com/vitejs/vite-plugin-react), [Vite](https://github.com/vitejs/vite), [Vitest](https://github.com/vitest-dev/vitest) | 5.2.0; 8.3.5; 5.0.5 | MIT |
| [jsdom](https://github.com/jsdom/jsdom), [Prettier](https://github.com/prettier/prettier), [globals](https://github.com/sindresorhus/globals), [typescript-eslint](https://github.com/typescript-eslint/typescript-eslint) | 27.4.0; 3.9.6; 17.12.0; 8.69.0 | MIT |
| [TypeScript](https://github.com/microsoft/TypeScript) | 6.0.3 | Apache-2.0 |
| [pip-audit](https://github.com/pypa/pip-audit), [pre-commit](https://github.com/pre-commit/pre-commit), [pytest](https://github.com/pytest-dev/pytest), [pytest-cov](https://github.com/pytest-dev/pytest-cov), [Ruff](https://github.com/astral-sh/ruff) | 2.10.1; 4.6.2; 9.1.1; 7.1.0; 0.13.3 | Apache-2.0; MIT; MIT; MIT; MIT |
| [go-judge](https://github.com/criyle/go-judge), [Caddy](https://github.com/caddyserver/caddy), [Prometheus](https://github.com/prometheus/prometheus) | 1.13.3; pinned image digest; 3.3.1 | MIT; Apache-2.0; Apache-2.0 |
| [MySQL Community](https://www.mysql.com/products/community/), [Grafana](https://github.com/grafana/grafana) | 8.0; 11.6.0 | GPL-2.0-only; AGPL-3.0-only |
| [Python](https://github.com/python/cpython), [Node.js](https://github.com/nodejs/node) | 3.14; pinned image digest | PSF-2.0; MIT |

## Config

Secrets live in `.env`, which is gitignored. Copy the template and change values:

```
cp .env.example .env
```

Compose works without `.env` too, it falls back to dev defaults.

go-judge executes Python 3.14 in a fresh sandbox for each case. The application
worker records each case attempt in MySQL before execution and stores the result
when go-judge returns. If a worker dies after dispatch, recovery records an
unknown outcome instead of running the case again. The runner needs Linux cgroup
v2 and a privileged container to create per-execution cgroups. go-judge uses
`-no-fallback`, so it stops if cgroup setup fails. Sandboxed programs run with
UID and GID 1536, no effective capabilities, the built-in seccomp filter, and
an isolated network namespace. See [runner decision and evidence](docs/runner-decision.md)
for the controls and the remaining privileged-container risk.

## Dev setup

The tracked hook in `.githooks` runs checks for the areas touched by staged
files. Install [uv](https://docs.astral.sh/uv/), then run `make install` after
cloning. It creates the locked Python environment, installs frontend
dependencies, and turns the hook on. Hooks do not install tools or rewrite
files. Run `make check` when you want the full local suite.

`make check` runs the local checks. `make verify` also builds the frontend and
runs the temporary MySQL/go-judge integration suite. The checks are:

- ruff check - lint backend and scripts
- ruff format --check - verify formatting for backend and scripts
- pytest - runs the backend test suite
- tsc --noEmit - strict typecheck for the frontend, no `any`, no unused vars
- eslint - strict TypeScript plus react-hooks rules for the frontend
- prettier --check - formatting for the frontend
- vitest - frontend unit tests, must pass

### Helpers

```
make fmt   # ruff fix + format, prettier --write
make check # lint and fast tests
make build # frontend production build
make verify # check + build + integration tests
make integration # disposable MySQL + go-judge integration stack (requires Docker)
make up    # docker compose up -d --build
make down  # docker compose down
```

Read [docs/testing.md](docs/testing.md) for the full contributor workflow, test
boundaries, CI jobs, and failure reproduction commands.

When a hook fails, the commit is blocked and the failing command's output is
shown. Run the matching `make` command above to reproduce it.

## Backend notes

Docker Compose applies the database migration and loads idempotent demo data before
starting the API and application worker. The local demo accounts are:

- `teacher@techniview.local` / `teacher-demo`
- `student@techniview.local` / `student-demo`

For a backend started outside Compose, run these commands from the repository root:

```
uv run alembic upgrade head
uv run python -m app.seed
```

The API uses an HTTP-only session cookie. Its OpenAPI contract is available at
`/api/docs`. Analytics use `difficulty`, `tag`, and, for course views,
`assignment_id` query filters.

Student submission requests return `202` with a submission ID. The application
worker executes cases through go-judge and persists results in MySQL.
`POST /api/problems/{id}/run` uses public cases and does not consume a graded
attempt. Submit uses all server-owned cases. Both POST routes require an
`Idempotency-Key`; the browser reuses the key after a network failure and clears
it after a successful response. Keys expire after 24 hours. A new key starts a
new run, even when the source code is unchanged. Keep `app_worker` running
alongside the API. Course enrollment, email verification, and password recovery
use an email outbox; local Compose captures messages in the worker at
`/tmp/techniview-mail`. For hosted delivery, set `EMAIL_DELIVERY_MODE=resend`,
`EMAIL_SIGNING_KEY`, `EMAIL_FROM`, `RESEND_API_KEY`, and `PUBLIC_APP_URL` on both
API and worker. See [course and account setup](docs/course-accounts.md).

Course summaries update with grading transactions. Set a stable
`RESEARCH_EXPORT_SECRET` of at least 32 bytes before producing a research CSV.
See [backend reporting](docs/backend-reporting.md) for export fields and the
offline progress rebuild procedure. The [database recovery guide](docs/database-recovery.md)
has the Compose backup and restore steps.

`make integration` runs migrations against a fresh MySQL database and executes
real Python cases through go-judge. The stack has no host ports or persistent
database storage, does not read `.env`, and removes its containers on exit.

For a hosted installation, use [the campus deployment guide](docs/deployment.md).
The GPU pilot uses `./scripts/gpu-deploy init` for first setup and
`./scripts/gpu-deploy deploy` for later updates. It serves the app at
`/techniview` behind the host's HTTPS proxy. The supported pilot runs the
privileged runner on the same host as the application and database; see the
deployment guide for the required host access restrictions.

Add a new endpoint by creating a file in backend/app/routers and including it in backend/main.py:

```
# create backend/app/routers/canvas.py
# then in main.py:
# app.include_router(canvas.router, prefix="/api")
```

### Professor authored content

Professors can create and copy problem drafts through `/api/problems`. Draft updates replace their ordered `test_cases` and `tags` collections. A draft needs a canonical Python solution that passes all cases before it can be published. Canonical solutions are stored for validation and are not returned by ordinary problem reads; hidden cases are likewise omitted from student-facing problem details. Published and archived problems are immutable; copy a problem to make a new editable draft.

Professors can also create private question sets at `/api/question-sets`, replace their ordered problem list with `PUT /api/question-sets/{id}/items`, and publish or archive the set. A set can include built-in published problems and the owner's custom problems. `POST /api/courses/{course_id}/assignments` creates a draft assignment from an owned published question set; the selected problem order is copied into assignment items. Publish it with `POST /api/courses/{course_id}/assignments/{assignment_id}/publish`.

### Built-in problem catalog

The built-in catalog combines APPS and APPS+ and removes duplicate statements.
The selected 500 problems include the 150-problem TechniView Trail and 350
additional practice problems. The raw datasets and curation scripts stay outside
this repository. The reviewed 500-problem import catalog is tracked at
`backend/data/problem_catalog.json`; it is loaded into MySQL and is not used as
the runtime store. Both dataset repositories identify their data as MIT licensed:
[APPS](https://github.com/hendrycks/apps/blob/main/LICENSE) and
[APPS+](https://github.com/Ablustrund/APPS_Plus/blob/main/LICENSE).

After applying migrations, import the reviewed catalog JSON with:

```
cd backend
uv run python -m scripts.import_problem_catalog data/problem_catalog.json
```

Run the importer again after catalog corrections. It refreshes the problem title,
statement, starter code, reference solution, and test cases on previously imported
problems without replacing their submissions or assignments.

When this replaces the earlier APPS+ catalog, the importer archives its old
problems and the seeded demo problems, then removes them from the active
curriculum. Existing assignments can still refer to those archived rows.

The importer checks catalog size, source version, unique source IDs, typed tags,
test metadata, and public/hidden test visibility before writing. The October 7
selection audit rebuilt all 150 Trail entries around interview patterns and
independently calculated test answers. All 500 catalog reference solutions passed
8,371 stored cases through the backend execution wrapper on the local Python
runtime; 5,156 of those cases cover the Trail. This is a local execution check,
not a Judge0 deployment test. Trail reference syntax was also checked for Python
3.8 compatibility. Source data, test generators, and audit results live outside
the repository in `~/.local/share/techniview/trail-audit-20261007/`.

Linked-list inputs use arrays that the execution wrapper converts to `ListNode`
objects. Binary-tree inputs use breadth-first arrays with `null` for missing
children. Tree parameters are identified from the stored starter's `TreeNode`
annotations, so removing annotations from a submission does not change its input
contract. Returned trees are serialized in the same format. The platform supplies
both node classes. Each adapted problem describes its calling convention.

Technique tags group problems into the tiered TechniView Trail. Each pool
includes its tier, tier name, whether it is an extension, and any prerequisite
pools. Prerequisites guide recommendations but do not block access. A pool
recommends its next problem after the student passes one problem in every
prerequisite pool. Within each pool, problems are ordered easy to hard. Browse
the Trail at `GET /api/curriculum`; use `?kind=problem_type` for the secondary
classification view. The response includes problem IDs and summaries; fetch a
full statement and public examples with `GET /api/problems/{problem_id}`.
Trail progression is defined by the technique pools and their tiers. Individual
problems do not have prerequisites; students can open any published practice
problem even when another pool is currently recommended.

`GET /api/recommendations` returns up to three distinct practice problems for
the student. It favors recent struggles, the next reachable Trail technique,
and techniques with little completed work. When only one technique is unlocked,
it fills the remaining spots with other problems from that technique. The same
recommendations appear on My Classes and at the top of the TechniView Trail.

## Runner execution

The [go-judge image](go-judge/Dockerfile) pins go-judge 1.13.3 and Python 3.14.8.
The application owns the submission queue, attempt records, grading, and recovery.
go-judge owns sandbox execution only. In the GPU pilot, its privileged container
shares the application host. The default is 16 go-judge execution
slots under a 24-CPU quota. Four application worker containers with four
processes each provide 16 application worker processes.
`GO_JUDGE_PARALLELISM` and `DIRECT_WORKER_PROCESSES` set those limits. CPU quota is
a ceiling, not an exclusive core reservation.

The app worker records each attempt before sending it to go-judge. If the worker
dies while a case may have run, recovery marks that case as an infrastructure
failure and never silently reruns it. The student can start a new submission.

See [runner decision and evidence](docs/runner-decision.md) for the benchmark
history and [testing](docs/testing.md) for integration checks.

## Appendix

The [test plan](docs/Test_Plan.md) maps the Week 9 requirements to runnable cases,
staging conditions, acceptance thresholds, and the spring pilot gates.
