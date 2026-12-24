# WNBase Judge

A single Render web service serves both the website and submission API. Clerk handles identity. PostgreSQL stores the job queue and private results. A separate Judge0 CE-compatible service compiles and runs C++ submissions. Source code never runs on the web service.

## Local preview

Use Node 24 in this directory.

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000. Without credentials you can read both statements, browse the archive and send public examples to desktop CPH. Sign-in and judging are disabled. For local integration, copy .env.example to .env and run `node --env-file=.env server.js`. Use a Clerk development instance. With no Supabase credentials, local data is held in memory by PGlite and disappears on restart.

## Deploy on Render

1. Put the contents of this folder at the root of a private Git repository. Keep .env and node_modules out of the repository. Commit the lockfile. Only public/ is served to browsers. Keep the judge and test files private.
2. In Supabase, enable the Data API with the public schema and run the entire supabase.sql file once in SQL Editor. Set SUPABASE_URL to the project URL (https://PROJECT.supabase.co) and SUPABASE_SECRET_KEY to a new sb_secret_ key under Settings → API Keys. Store both on Render only. Never commit a real key. Remove DATABASE_URL. If switching from a different database, earlier records are not automatically copied. The migration reuses an existing wn_submissions table in the same project.
3. Set up a Clerk application for judge.wnbase.com. Enable the sign-in methods you want. Follow Clerk's domain verification instructions. Get the matching publishable and secret keys. Clerk's hosted UI is loaded from your instance domain.
4. Choose an isolated Judge0 CE-compatible endpoint for C++23. Check its /languages response and set JUDGE0_LANGUAGE_ID to its C++ compiler ID. The compiler must accept -std=gnu++23 -O2. The endpoint must support asynchronous submissions, disabled network, 256 MiB, two CPU seconds, and JSON payloads of at least 1.5 MB. JUDGE0_URL is the HTTPS base without /submissions. JUDGE0_TOKEN is sent as X-Auth-Token. For RapidAPI, remove the JUDGE0_TOKEN entry from the blueprint and add JUDGE0_RAPID_KEY instead. Never put provider credentials in browser code.
5. In Render, create a Blueprint from render.yaml. Fill the secret values. The blueprint creates one web service only. The database and execution provider are external dependencies and may incur charges. For manual setup use Node 24, `npm ci --omit=dev`, `npm start`, and health path /health. PUBLIC_ORIGIN must match the browser origin exactly without a trailing slash, including when testing on an onrender.com URL.
6. In your DNS provider, set the judge CNAME to the hostname Render assigns. If judge already points elsewhere, review it before changing it. Verify the domain and TLS in Render. Use the production Clerk instance for the custom domain.
7. Verify /health, sign-in, CPH import, uploading a known local solution and history isolation with another account. Provider-specific size and compiler limits should be checked with a full run before opening registration. For private use, restrict sign-ups in Clerk. Configure rate and spending caps with the execution provider.

## Local workflow

Open a folder in VS Code with Competitive Programming Helper active. Choose C++ and click Send to CPH on either statement. Allow your browser's local network permission if prompted. The request only goes to 127.0.0.1 port 27121, with public samples, limits and problem metadata. Check the VS Code tab to confirm receipt. The browser cannot read the listener's reply. The VS Code page supplies a terminal fallback if local browser requests are blocked. No cph-submit fork is needed. Run samples locally and upload a saved .cpp, .cc or .cxx file on the website.

## Judge behavior

- No editor, sample runner or solution hints on the website. Only public samples leave through the CPH action.
- A signed-in user can queue up to two pending files and submit ten times per ten minutes per server process. The worker processes one submission at a time. Each submission can use up to 16 remote compilations and executions. Some inputs are randomized per attempt. The judge sends source and test inputs to the configured provider. Check that provider's retention policy. The web database clears source after completion and retains the verdict. Stale running jobs expire after 35 minutes once the worker is awake.
- AC, WA, TLE, CE, RTE and Judge error. A compiler failure stops judging. The runner may group memory exhaustion under RTE. Infrastructure failures are separate from wrong answers. Hidden input, output and diagnostics are never returned. A free sleeping web service may delay queued work.
- Only public/ contains frontend code. Public problem data lives in public/problems.js. The private judge is in judge.js. Adjust both if adding problems.

## Tests

`npm test` runs offline using Node 24, a temporary local database, ephemeral test signing keys and a simulated Judge0 API. Tests cover the two scoring functions against brute force, all public samples, verdict handling, authorization, history isolation and the job queue. They do not contact a live judge or Clerk tenant.

## Airplane mode

Run `python3 offline.py` on the laptop. See START-HERE.txt. Only use trusted code. The offline process is loopback-only, separate from the hosted service, and does not require Clerk or npm. Do not deploy offline.py as a web service.

## Profile and status

The profile graph is Codeforces history, initially rakazen, with a saved snapshot for offline use. It does not assign a WNBase rating. Use Profile to look up a different public CF handle online. The solved count uses the last 100 personal submissions. Status shows the last 100 anonymized results to signed-in users. My submissions filters to the current user.

## Browser offline practice

Visit the deployed HTTPS site in a normal browser window and wait for “Ready offline”. Bookmark the same origin and try reopening /problems with Wi-Fi off before leaving. The service worker caches public resources only. Bump the cache version in public/sw.js when updating them. Clearing site data removes the offline copy and local drafts.

Run samples in VS Code with CPH. The VS Code tab includes a self-contained terminal command for localhost if the browser blocks the button. On Submit code, save a draft per problem on a trusted device. Drafts are browser-local and visible to other users of the same browser profile. After reconnecting, click Reconnect, sign in, open a draft and submit manually. For offline verdicts, open Submit code and save wnjudge.py beside your C++ file. Run `python3 wnjudge.py main.cpp` in VS Code with GNU g++ and Python 3.9+. Set CXX if necessary. Run trusted code only. Select the problem and choose main.cpp.wnresult under Check offline result. The cached page compares all 16 outputs and keeps the last 100 results on that device. They cannot count as online submissions. The runner uses a two-second wall timeout without sandboxing or a memory cap. Offline test data is inspectable by design. The online judge generates fresh random cases.
