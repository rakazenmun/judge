# WNBase Judge

A single Render web service serves both the website and submission API. Clerk handles identity. PostgreSQL stores the job queue and private results. Each online submission compiles and runs in its own Modal sandbox. Source code never runs on the web service.

## Local preview

Use Node 24 in this directory.

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000. Without credentials you can read all statements, browse the archive and send public examples to desktop CPH. Sign-in and judging are disabled. For local integration, copy .env.example to .env and run `node --env-file=.env server.js`. Use a Clerk development instance. With no Supabase credentials, local data is held in memory by PGlite and disappears on restart.

## Deploy on Render

1. Put the contents of this folder at the root of a private Git repository. Keep .env and node_modules out of the repository. Commit the lockfile. Only public/ is served to browsers. Keep the judge and test files private.
2. In Supabase, enable the Data API with the public schema and run the entire supabase.sql file once in SQL Editor. Set SUPABASE_URL to the project URL (https://PROJECT.supabase.co) and SUPABASE_SECRET_KEY to a new sb_secret_ key under Settings → API Keys. Store both on Render only. Never commit a real key. Remove DATABASE_URL. If switching from a different database, earlier records are not automatically copied. The migration reuses an existing wn_submissions table in the same project.
3. Set up a Clerk application for judge.wnbase.com. Enable the sign-in methods you want. Follow Clerk's domain verification instructions. Get the matching publishable and secret keys. Clerk's hosted UI is loaded from your instance domain.
4. Create a Modal API token at https://modal.com/settings/tokens for a workspace where you can create apps, images and sandboxes. Put MODAL_TOKEN_ID and MODAL_TOKEN_SECRET in the Render service environment. Remove all JUDGE0_* variables. No Modal CLI deployment is needed. On the first submission, the Node SDK creates the wnbase-judge app and builds a Python 3.13 / Debian trixie image with GNU g++. This first build may take extra time. Set a workspace budget before enabling submissions and limit Clerk registrations for private use. Do not paste credentials in source files, frontend config or logs.
5. In Render, create a Blueprint from render.yaml. Fill the secret values. The blueprint creates one web service only. The database and execution provider are external dependencies and may incur charges. For manual setup use Node 24, `npm ci --omit=dev`, `npm start`, and health path /health. PUBLIC_ORIGIN must match the browser origin exactly without a trailing slash, including when testing on an onrender.com URL.
6. In your DNS provider, set the judge CNAME to the hostname Render assigns. If judge already points elsewhere, review it before changing it. Verify the domain and TLS in Render. Use the production Clerk instance for the custom domain.
7. Verify /health (site) and /health/db (Supabase RPC), sign-in, CPH import, uploading a known local solution and history isolation with another account. Provider-specific size and compiler limits should be checked with a full run before opening registration. For private use, restrict sign-ups in Clerk. Configure rate and spending caps with the execution provider.

## Local workflow

Open a folder in VS Code with Competitive Programming Helper active. Choose C++ and click Send to CPH on either statement. Allow your browser's local network permission if prompted. The request only goes to 127.0.0.1 port 27121, with public samples, limits and problem metadata. Check the VS Code tab to confirm receipt. The browser cannot read the listener's reply. The VS Code page supplies a terminal fallback if local browser requests are blocked. No cph-submit fork is needed. Run samples locally and upload a saved .cpp, .cc or .cxx file on the website.

## Judge behavior

- No editor, sample runner or solution hints on the website. Only public samples leave through the CPH action.
- A signed-in user can queue up to two pending files and submit ten times per ten minutes per server process. The worker processes one submission at a time. One sandbox per submission compiles once, then runs up to 16 cases. A single verdict update follows the batch. Each process has a 256 MiB address-space limit, a 2-second CPU soft limit and a 5-second wall timeout. The sandbox has a 180-second lifetime cap. Outbound networking is blocked and the sandbox receives no credentials or reference answers. Some inputs are randomized per attempt. The judge sends source and test inputs to the configured provider. Check that provider's retention policy. The web database clears source after completion and retains the verdict. Stale running jobs expire after 35 minutes once the worker is awake.
- AC, WA, TLE, CE, RTE and Judge error. A compiler failure stops judging. The runner may group memory exhaustion under RTE. Infrastructure failures are separate from wrong answers. Hidden input, output and diagnostics are never returned. A free sleeping web service may delay queued work.
- Only public/ contains frontend code. Public problem data lives in public/problems.js. Scoring is in judge.js, Modal orchestration in modal-runner.js and the sandbox supervisor in sandbox.py. Adjust both if adding problems.

## Tests

`npm test` runs offline using Node 24, a temporary local database, ephemeral test signing keys and a simulated Modal SDK. On Linux with GNU g++ and Python 3 installed, the tests also run the sandbox supervisor against fixed trusted C++ fixtures locally. Tests cover the two scoring functions against brute force, all public samples, verdict handling, authorization, history isolation and the job queue. They do not contact a live judge or Clerk tenant.

## Airplane mode

Run `python3 offline.py` on the laptop. See START-HERE.txt. Only use trusted code. The offline process is loopback-only, separate from the hosted service, and does not require Clerk or npm. Do not deploy offline.py as a web service.

## Profile and status

The profile graph is Codeforces history, initially rakazen, with a saved snapshot for offline use. It does not assign a WNBase rating. Use Profile to look up a different public CF handle online. The solved count uses the last 100 personal submissions. Status shows the last 100 anonymized results to signed-in users. My submissions filters to the current user.

## Browser offline practice

Visit the deployed HTTPS site in a normal browser window and wait for “Ready offline”. Bookmark the same origin and try reopening /problems with Wi-Fi off before leaving. The service worker caches public resources only. Bump the cache version in public/sw.js when updating them. Clearing site data removes the offline copy and local drafts.

Run samples in VS Code with CPH. The VS Code tab includes a self-contained terminal command for localhost if the browser blocks the button. On Submit code, save a draft per problem on a trusted device. Drafts are browser-local and visible to other users of the same browser profile. After reconnecting, click Reconnect, sign in, open a draft and submit manually. For offline verdicts, open Submit code and save wnjudge.py beside your C++ file. Run `python3 wnjudge.py main.cpp` in VS Code with GNU g++ and Python 3.9+. Set CXX if necessary. Run trusted code only. Select the problem and choose main.cpp.wnresult under Check offline result. The cached page compares all 16 outputs and keeps the last 100 results on that device. They cannot count as online submissions. The runner uses a two-second wall timeout without sandboxing or a memory cap. Offline test data is inspectable by design. The online judge generates fresh random cases.

## Testing without login
Visit /problem/000 and download main.cpp. In Submit code, Test checker offline runs a known output file through the same local checker. To test compilation, download wnjudge.py and run `python3 wnjudge.py main.cpp` in a folder containing both. Select main.cpp.wnresult for problem 000. Expect AC 16/16.

A 401 from Supabase usually means the project URL and full secret key do not match. Verify those first. If /health/db returns a missing function error, run supabase.sql in that project. The public pages remain accessible while the database is unavailable. Set PUBLIC_ORIGIN to the site origin and verify the production Frontend API hostname in Clerk Domains.

## Flight practice
Problems 003–032 have estimated difficulty levels, a collapsible hint and a GNU C++23 solution. Their 16 fixed practice cases are identical online and offline. Click the first failing test number for input and expected output. For the hosted cached version download the updated wnjudge.py from Submit code, then run e.g. `python3 wnjudge.py main.cpp 003` and import the .wnresult. The local Python website also accepts direct .cpp uploads.
