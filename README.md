# Astral — Secure Learning Platform

Astral is a role-based course marketplace built with Next.js and SQLite for the **Cybersecurity Basics — Option 2** project. It includes registration, authentication, student and administrator roles, course management, enrollment data, and a controlled local security lab used to demonstrate vulnerabilities and their mitigations.

> The vulnerable routes are coursework-only, local-only routes. They are disabled by default and must never be deployed.

![Astral application architecture](outputs/astral-option2-architecture-with-privileges.png)

## Project goals

- Build a working web application with registration/login, at least two roles, a database, and input forms.
- Identify the application's valuable assets and map who can access them.
- Demonstrate two practical attacks in a controlled local environment:
  - SQL injection (SQLi)
  - Insecure Direct Object Reference (IDOR) / broken object-level authorization
- Apply server-side mitigations and record the before/after results.

## Features and roles

| Area | Student | Administrator |
| --- | --- | --- |
| Authentication | Register, sign in, sign out | Sign in, sign out |
| Courses | Browse published courses | Create, edit, publish, and delete courses |
| Learning data | Enroll and view only their own learning data | View operational enrollment data |
| Administration | No access | Dashboard, users, courses, enrollments |

### Main pages

| Page | Purpose | Access |
| --- | --- | --- |
| `/` | Astral landing page | Public |
| `/catalog` | Browse courses | Public |
| `/auth` | Registration and login | Public |
| `/my-learning` | Learner's enrolled courses | Authenticated Student |
| `/admin` | Administration dashboard | Admin |
| `/admin/courses` | Course management | Admin |
| `/admin/users` | User management view | Admin |
| `/admin/enrollments` | Enrollment management view | Admin |

## Assets to protect

| Asset | Security need | Control used |
| --- | --- | --- |
| Passwords and session cookies | Confidentiality and account integrity | bcrypt password hashes, signed HTTP-only JWT cookie |
| Enrollment records | A student must not view another student's learning data | Server-side ownership check, `403 Forbidden` on mismatch |
| Course and administration data | Only authorized administrators may modify it | Role guards on admin pages and API routes |
| SQLite data | Data confidentiality and integrity | Foreign keys, parameterized queries, input validation |

The two primary assets selected for the practical work were **session identity** and **enrollment records**.

## Technology

- Next.js 15 / React 19 / TypeScript
- SQLite via `better-sqlite3`
- `bcryptjs` for password hashing
- `jose` for signed JWT sessions
- Zod for request validation

## Run locally

### 1. Install dependencies

```bash
npm install
```

### 2. Create the local environment file

```bash
cp .env.example .env.local
```

Set a long value for `AUTH_SECRET`. Keep the lab disabled for ordinary development:

```dotenv
AUTH_SECRET=replace-with-a-long-random-secret
LAB_MODE=false
LAB_IDOR_MODE=secure
LAB_SQLI_MODE=secure
LAB_ADMIN_MODE=secure
LAB_SESSION_MODE=secure
LAB_PASSWORD_MODE=secure
LAB_INPUT_MODE=secure
```

You can generate a suitable secret with:

```bash
openssl rand -base64 32
```

### 3. Start Astral

```bash
npm run dev -- --port 3002
```

Open [http://localhost:3002](http://localhost:3002).

The database is created automatically at `data/astral.db` on the first request. A local demo administrator is seeded for development:

```text
Email:    admin@astral.local
Password: ChangeMe!2026
```

Change or remove this demo account before any real deployment.

## Security design

### Authentication

1. Passwords are hashed with bcrypt before being stored.
2. A successful login creates an eight-hour signed JWT session.
3. The session is kept in an HTTP-only, same-site cookie.
4. Protected pages and APIs read identity from the signed session on the server.

### Authorization

- Admin routes require the `ADMIN` role.
- Student learning routes require a valid `STUDENT` session.
- The enrollment route compares the requested resource owner with the authenticated session user. A mismatch returns `403 Forbidden`.

### Database safety

- Normal application queries use positional or named parameters.
- Database constraints protect roles, enrollment progress, foreign-key relationships, and duplicate enrollments.
- User-provided input is validated before use.

## Controlled local security lab

`LAB_MODE` exposes coursework routes only when all of the following are true:

- `LAB_MODE=true`
- `NODE_ENV` is not `production`
- the server is running locally

When `LAB_MODE=false`, each lab endpoint returns `404 Not Found`.

| Lab endpoint | Purpose |
| --- | --- |
| `/api/lab/dev-login?as=studentA` | Creates a local Student A session for a proxy recording |
| `/api/lab/dev-login?as=studentB` | Creates a local Student B session |
| `/api/lab/search?q=python` | SQLi demonstration route, controlled by `LAB_SQLI_MODE` |
| `/api/lab/enrollments?userId=5` | IDOR demonstration route, controlled by `LAB_IDOR_MODE` |
| `/api/lab/admin/courses` | Broken function-level authorization demonstration, controlled by `LAB_ADMIN_MODE` |
| `/api/lab/session` | Signed-session trust demonstration, controlled by `LAB_SESSION_MODE` |
| `/api/lab/password-policy` | Weak password-policy demonstration, controlled by `LAB_PASSWORD_MODE` |
| `/api/lab/input-validation` | Missing input-validation demonstration, controlled by `LAB_INPUT_MODE` |

See [LAB_TESTING.md](LAB_TESTING.md) for the full local test procedure and test accounts.

Every lab scenario defaults to `secure`. Set only one `LAB_*_MODE` variable to `vulnerable` while recording a local Before Security test, restart the server, then return it to `secure` and repeat the same test. The password-policy and input-validation scenarios do not create accounts or write data to SQLite.

## Before and after evidence

The following HAR captures were recorded through the local test host `lab.test:3002` using a Student A session.

| Stage | Request | Expected observation | Result |
| --- | --- | --- | --- |
| Before | `GET /api/lab/enrollments?userId=5` | Student A can view their own enrollment | `200 OK` |
| Before | `GET /api/lab/enrollments?userId=6` | **Vulnerable:** Student A receives Student B data | `200 OK` |
| After | `GET /api/lab/enrollments?userId=5` | Student A can still view their own enrollment | `200 OK` |
| After | `GET /api/lab/enrollments?userId=6` | **Protected:** cross-user request is rejected | `403 Forbidden` |

### IDOR: before security

In vulnerable mode, the local lab trusted the `userId` query parameter. An authenticated Student A could edit the URL from `userId=5` to `userId=6` and receive Student B's enrollment data.

**Impact:** unauthorized disclosure of private learning and purchase/progress information.

### IDOR: after security

In secure mode, the API checks that the `userId` from the request matches the user ID inside the signed session. The original learner's request still succeeds, while the altered request returns `403 Forbidden` and no other learner's data is disclosed.

**Mitigation:** enforce object ownership on the server. A UI restriction alone is not a security control.

### SQL injection: before security

The coursework-only search endpoint deliberately interpolated `q` into a SQL statement. Running sqlmap against the local endpoint confirmed boolean-based, time-based, and UNION-query injection techniques against SQLite.

```bash
sqlmap -u "http://127.0.0.1:3002/api/lab/search?q=python" \
  -p q --dbms=SQLite --level=5 --risk=3 --technique=BEUST --batch
```

**Impact:** an attacker could change query meaning, disclose records, or place unnecessary pressure on the local database.

### SQL injection: after security

With `LAB_SQLI_MODE=secure`, the local search route uses `LIKE ?` and binds the search text separately. The real Astral application also uses parameterized database statements and validated input. The vulnerable branch is accessible only while both `LAB_MODE=true` and `LAB_SQLI_MODE=vulnerable` are set locally.

**Mitigation:** bind user input as a query parameter. Do not concatenate user input into a SQL statement.

> For a final recording, show the vulnerable SQLi route only on your own local machine, switch `LAB_SQLI_MODE=secure`, restart, and re-run the same test. Finish by setting `LAB_MODE=false`. Never expose the route publicly.

## Reproduce the IDOR before/after recording

1. Add the local hostname once, if you want ZAP traffic to show `lab.test`:

   ```text
   127.0.0.1 lab.test
   ```

2. Set the local environment to vulnerable mode:

   ```dotenv
   LAB_MODE=true
   LAB_IDOR_MODE=vulnerable
   ```

3. Restart the server, then open this URL in the same browser configured to use OWASP ZAP or Burp:

   ```text
   http://lab.test:3002/api/lab/dev-login?as=studentA
   ```

4. Capture these requests:

   ```text
   http://lab.test:3002/api/lab/enrollments?userId=5
   http://lab.test:3002/api/lab/enrollments?userId=6
   ```

5. Change only the environment setting and restart:

   ```dotenv
   LAB_IDOR_MODE=secure
   ```

6. Repeat the exact two requests. Keep the `200` response for Student A's own record and the `403` response for the altered `userId`.

7. Finish by setting `LAB_MODE=false` and restarting the application.

## Evidence and submission checklist

- [x] Functional web application with registration/login, SQLite, roles, and forms
- [x] Asset and privilege map
- [x] SQL injection demonstration using sqlmap on a local lab route
- [x] IDOR before/after HAR evidence
- [x] Mitigations implemented in the application
- [ ] Add sanitized ZAP/Burp screenshots or report exports
- [ ] Add the short practical demonstration video link
- [ ] Add the final written report / repository link required by the course

Before committing HAR files to GitHub, remove any session-cookie, authorization, or personally identifying values. Keep the original captures privately for the coursework submission if required.

## Repository structure

```text
app/                Next.js pages and API routes
components/         Reusable UI components
lib/auth.ts         JWT session creation and verification
lib/db.ts           SQLite schema, seeds, and data access
lib/lab.ts          Local coursework-lab configuration and seed data
data/               Local SQLite database (not committed)
LAB_TESTING.md      Detailed local test instructions
outputs/            Architecture diagrams and project archive
```

## Important safety note

This repository may contain intentionally weak local routes for coursework demonstration. Keep `LAB_MODE=false` except during authorized local testing, never deploy the lab routes, and never run the supplied test commands against systems you do not own or have written permission to test.
