# Local Security Lab - controlled before/after recording

These coursework routes exist only when `LAB_MODE=true` and `NODE_ENV` is not production. They are for the Astral project team's own local environment only. Do not deploy them.

## Secure default configuration

Keep every lab scenario secure unless you are actively recording one approved Before Security test.

```dotenv
LAB_MODE=true
LAB_SQLI_MODE=secure
LAB_IDOR_MODE=secure
LAB_ADMIN_MODE=secure
LAB_SESSION_MODE=secure
LAB_PASSWORD_MODE=secure
LAB_INPUT_MODE=secure
```

Restart Next.js after changing any environment value.

## Test identities

- Student A: `lab.student.a@astral.local` / `StudentA!2026`
- Student B: `lab.student.b@astral.local` / `StudentB!2026`
- Admin: local seeded `admin@astral.local` / `ChangeMe!2026`

For a local proxy recording, use the shortcut in the proxied browser:

```text
http://lab.test:3002/api/lab/dev-login?as=studentA
```

The response shows the local user ID. Use `?as=admin` only when checking that legitimate admin access still works.

## Test matrix

| Asset and threat | Before Security mode | Test | Vulnerable result | Secure result |
| --- | --- | --- | --- | --- |
| SQLite data - SQL injection | `LAB_SQLI_MODE=vulnerable` | `GET /api/lab/search?q=python` with sqlmap | Raw SQL accepts injected input | `LAB_SQLI_MODE=secure` binds `LIKE ?`; sqlmap should not find an injection |
| Enrollment data - IDOR | `LAB_IDOR_MODE=vulnerable` | Student A changes `userId=5` to `userId=6` | `200`, Student B enrollment returned | `403`, no Student B data |
| Admin operations - broken function authorization | `LAB_ADMIN_MODE=vulnerable` | Student A requests `GET /api/lab/admin/courses` | `200`, admin course data returned | `403` for Student A; `200` for Admin |
| Account identity - untrusted client claim | `LAB_SESSION_MODE=vulnerable` | Send `X-Lab-User-Id` in ZAP | Header can select another local identity | Header is ignored; only signed cookie is accepted |
| Password policy - weak password acceptance | `LAB_PASSWORD_MODE=vulnerable` | POST `{ "password": "123" }` | `200`, weak password accepted | `400`, password rejected if fewer than 8 characters |
| Input handling - missing validation | `LAB_INPUT_MODE=vulnerable` | POST `{ "courseId": -1, "progress": 999 }` | `200`, malformed payload accepted | `400`, malformed values rejected |

The password-policy and input-validation labs do not create accounts or write test data to the database. They only demonstrate the validation decision.

## Recording workflow

1. Keep only one scenario in `vulnerable` mode at a time.
2. Restart the server.
3. Use OWASP ZAP or Burp in the browser/request tool configured for `http://lab.test:3002`.
4. Record the baseline or altered request and its response.
5. Set that scenario back to `secure`, restart, and repeat the exact request.
6. Save the before/after HAR, ZAP/Burp screenshot, or terminal output.
7. Return every variable to `secure`, then set `LAB_MODE=false` when recording is finished.

## Individual test instructions

### 1. SQL injection

Before:

```dotenv
LAB_SQLI_MODE=vulnerable
```

```bash
sqlmap -u "http://127.0.0.1:3002/api/lab/search?q=python" \
  -p q --dbms=SQLite --batch
```

After, set `LAB_SQLI_MODE=secure`, restart, and run the exact same command. The secure route uses a prepared statement with `LIKE ?`.

### 2. IDOR / broken object-level authorization

Before:

```dotenv
LAB_IDOR_MODE=vulnerable
```

Sign in as Student A, then capture:

```text
http://lab.test:3002/api/lab/enrollments?userId=5
http://lab.test:3002/api/lab/enrollments?userId=6
```

After, set `LAB_IDOR_MODE=secure` and repeat. The altered `userId=6` request must return `403 Forbidden`.

### 3. Admin authorization

Before:

```dotenv
LAB_ADMIN_MODE=vulnerable
```

While signed in as Student A, request:

```text
http://lab.test:3002/api/lab/admin/courses
```

It returns `200` in vulnerable mode. Set `LAB_ADMIN_MODE=secure`, restart, and repeat as Student A: it returns `403`. Then open `http://lab.test:3002/api/lab/dev-login?as=admin` and repeat to demonstrate that a legitimate Admin receives `200`.

### 4. Signed-session trust

Before:

```dotenv
LAB_SESSION_MODE=vulnerable
```

In ZAP Repeater, request `GET /api/lab/session` and add a header such as:

```text
X-Lab-User-Id: 1
```

In vulnerable mode, the lab reports that it trusted the header. Set `LAB_SESSION_MODE=secure`, restart, and repeat. The header is ignored; without a valid signed cookie the response is `401`, and with Student A's valid cookie the response still identifies Student A.

### 5. Password policy

Before, set `LAB_PASSWORD_MODE=vulnerable`, then send this request in ZAP Repeater:

```http
POST /api/lab/password-policy HTTP/1.1
Content-Type: application/json

{ "password": "123" }
```

The vulnerable response is `200`. In `LAB_PASSWORD_MODE=secure`, the same request returns `400`; an eight-character or longer value is accepted. No account is created in either mode.

### 6. Input validation

Before, set `LAB_INPUT_MODE=vulnerable`, then send:

```http
POST /api/lab/input-validation HTTP/1.1
Content-Type: application/json

{ "courseId": -1, "progress": 999 }
```

The vulnerable response is `200`. In `LAB_INPUT_MODE=secure`, the exact payload returns `400`. No database write occurs in either mode.

## Final state

Before packaging or demonstrating the normal application:

```dotenv
LAB_MODE=false
LAB_SQLI_MODE=secure
LAB_IDOR_MODE=secure
LAB_ADMIN_MODE=secure
LAB_SESSION_MODE=secure
LAB_PASSWORD_MODE=secure
LAB_INPUT_MODE=secure
```
