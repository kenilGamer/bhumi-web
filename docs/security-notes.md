# Security notes — legacy repository review (2026-11-29)

Reviewed `Bhumi-old` (remote: GitHub `kenilGamer/Bhumi-interior-solution`). Values were inspected masked; none were copied into this project.

| Finding | Severity | Action |
| --- | --- | --- |
| `docker-compose.yml` (tracked, on `origin/main`) contains a hard-coded MongoDB admin username/password in `MONGODB_URI`. The host is the compose-internal `mongodb` service. | **High** if that password was used on any deployed or reachable MongoDB; low if only ever local. | **Rotate** that password wherever it was used; move it to an env file; treat it as public (it stays in Git history). |
| The local checkout is **6 commits behind `origin/main`**, including "add password reset script for admin user". Those commits were not reviewed. | Unknown | Pull and review them (or let me) before treating this review as complete. |
| `backend/.env` holds `MONGO_URI`, `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `FRONTEND_URL`. Not tracked by Git (ignored by `backend/.gitignore`). `JWT_SECRET` / `EMAIL_*` appear to be template placeholders ("your…"). | Medium | If the real `MONGO_URI` credentials were ever shared or deployed (e.g. Vercel env), rotate them. Do not reuse `JWT_SECRET` anywhere. |
| `frontend/.env` is tracked in Git. Contains only `REACT_APP_API_URL`. | Low (not a secret) | Untrack it in the old repo (`git rm --cached frontend/.env`) for hygiene. |
| Old site uses a Gmail address for password-reset email; app passwords may exist on that account. | Unknown | Review Google account → Security → App passwords; revoke any created for the old backend. |

Rotation has to be done by the account owner (MongoDB host, Google account). It could not be done from this workspace.

## New application (`bhumi-web`)

- `.env*` is git-ignored; only `.env.example` (no values) is committed.
- Server secrets (database URL, mail API keys, session secret) are read only in server code — never `NEXT_PUBLIC_*`.
- No credentials from the legacy project are reused.
