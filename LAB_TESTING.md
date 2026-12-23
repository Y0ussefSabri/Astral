# Local security lab - before-security recording

These routes exist only when `LAB_MODE=true` and `NODE_ENV` is not production. They must not be deployed.

## Test accounts

- Student A: `lab.student.a@astral.local` / `StudentA!2026`
- Student B: `lab.student.b@astral.local` / `StudentB!2026`

Opening either lab endpoint seeds the accounts and their distinct course enrollments.

## Dev-login shortcut

For the Burp/ZAP recording, open this URL in the same browser you configured as the proxy:

```text
http://127.0.0.1:3002/api/lab/dev-login?as=studentA
```

It creates an HTTP-only session cookie for Student A (the endpoint is local-lab-only). Then open:

```text
http://127.0.0.1:3002/api/lab/enrollments?userId=5
```

In the default `LAB_IDOR_MODE=secure`, changing `userId=5` to `userId=6` must return `403 Forbidden`.

## Route 1: SQL injection test

Normal request:

```text
GET /api/lab/search?q=python
```

Record the normal response, then use sqlmap against your local server only:

```bash
sqlmap -u "http://127.0.0.1:3002/api/lab/search?q=python" -p q --dbms=SQLite --batch
```

Save the terminal output and your ZAP before-scan report.

## Route 2: IDOR / broken access-control test

1. Log in as Student A in the browser.
2. Visit `/api/lab/enrollments?userId=<Student A ID>` to show the legitimate enrollment.
3. Intercept that request with Burp Suite or OWASP ZAP.
4. To record the Before Security behavior, set `LAB_IDOR_MODE=vulnerable` in `.env.local` and restart the server. Change the `userId` parameter to Student B's ID and forward it.
5. Record the response containing Student B's enrollment.
6. Set `LAB_IDOR_MODE=secure`, restart the server, and repeat the exact intercepted request. Record the `403 Forbidden` response as the After Security proof.

## After recording

Replace the unsafe search query with a parameterized query, and ignore `userId` in favor of `session.userId` in the enrollment route. Run the same ZAP, Burp, and sqlmap checks again and record that access/injection is blocked.
