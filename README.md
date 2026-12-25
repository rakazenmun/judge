# WNBase Judge

One Render web service runs the website and the API. Clerk handles sign-in. Supabase stores problems, submissions, labels and notes. Every submission and every problem build runs in its own Modal sandbox with no network. Submitted code never runs on the web service.

## Run it locally

Use Node 24.

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000. Without keys you can read problems and use offline mode. To sign in, copy `.env.example` to `.env`, fill it in, and run `node --env-file=.env server.js`. Without Supabase keys, data is kept in memory and lost on restart.

## Set up or update the live site

1. In Supabase, run all of `supabase.sql` in the SQL editor. It is safe to run again. Old submissions stay. Until you run a new version, the site shows a notice and keeps judging.
   To never do this by hand again, press **Connect** in Supabase, choose **Session pooler**, copy the string, put your database password in it, and save it in Render as `DATABASE_URL`. Then the server runs `supabase.sql` itself when the database is old. Write symbols like `@` or `#` in the password as `%40` or `%23`. If you do not know the password, reset it in the same window. Keep this string only in Render, because it gives full access to the database. If an update fails, the reason is in the Render log.
2. In Render, set the variables listed in `.env.example`. `DATABASE_URL` is optional. `PUBLIC_ORIGIN` must match the site address exactly, with no slash at the end.
3. Set `ADMIN_USER_ID` to your Clerk user ID. The Polygon page shows your ID until this is set. The admin approves problems, and can edit or delete every problem. The **Anyone can publish** switch on the Polygon page lets authors publish without approval.
4. Check `/health` for the site and `/health/db` for the database.

On start, the server adds the problems from `data/seeds` to the database. It updates them when the files change, but never touches a problem that someone edited in Polygon.

## Write a problem

Open Polygon and press New problem. You only need C++.

1. **Question:** write the story and what to print.
2. **Input:** add blocks line by line. `n = random number from 1 to 100`, `a = n random numbers from 1 to 1000`, random letters, or a grid. Limits can use earlier names, like `n-1` or `2n`. The blocks make the tests, check them, and write the input text for readers.
3. **Solution:** paste your C++ code. It makes the answers. You can also paste code that should fail, to see if your tests catch it.
4. **Tests:** choose how many tiny, random, big and extreme tests to make. Add examples, or your own ranges.
5. **Check:** runs everything in a sandbox. When it passes, publish.

**Use code instead of blocks** turns the blocks into testlib code. Then you can edit the generator, script, validator and checker yourself, and set the result you expect from each solution. You can switch back to blocks, which clears that code.

**Scoring:** every test must pass, points for each test, or subtasks. A subtask gives its points when all of its tests pass. With blocks, give a subtask smaller limits and it gets its own tests.

A problem can go to review only after its current version passes. Editing a published problem keeps the old version live until the new one is published. Authors can delete their own problems. Old submissions stay, and the number is not used again.

**API:** press **API keys** in Polygon to make a key for an AI agent or a script. It can write, check and publish your problems, but not delete them. A key of the admin publishes at once. Other keys follow the **Anyone can publish** setting. The guide for agents is `public/polygon-api.md`, live at `/polygon-api.md`. The database keeps only a hash of each key, in the settings table.

Limits: 100 tests, 8 MB per test, 24 MB in total, 10 seconds and 512 MB per run.

## Judging

- GNU C++23, `-O2`. Judging stops at the first failed test, unless the problem gives partial credit. The USACO problems give points for each hidden test.
- A crash of the sandbox is retried twice before the submission shows "Judging failed".
- The author of a submission sees its code, compiler output, and each test with input, output and answer. Long text is cut to 500 characters. Other people see only the verdict.
- Each user can have two submissions waiting and send 20 in ten minutes.
- **Small failing test** on the page of a wrong submission runs that code on tiny tests from the problem's own generator for up to 15 seconds and shows the smallest one that breaks it. It needs a connection.

## Practice contests

The Contest page picks three USACO problems you have not tried: one easy, one medium, one hard. You have four hours. Every hidden test gives points, 1000 in total, and the best submission counts. You can change the number of problems and hours, or swap a problem you know.

Until the end, the hint, the solution and the hidden tests of these problems stay closed. The result shows points, time, topic and rating. Contests are saved with your notes, so they show on all your devices. They also work offline.

## Contests with friends

On the Contest page, press New contest. Choose a name, a start time, a length and up to 10 problems, then send the link to your friends. They sign in, join with a name, and see the problems when the contest starts. The scoreboard updates while it runs.

You can use every published problem. You can also use your own Polygon problems that passed their check and are not published yet, if you are the admin or **Anyone can publish** is on. Such a problem gets its number at once but stays hidden until the start. Its hint, solution and hidden tests open for everybody when the contest ends. You can edit a contest until it starts, and delete it at any time.

Contests need a connection. They are stored in the settings table.

## Labels

Green means solved on your own, yellow with a hint, orange with the editorial, red not solved. A yellow, orange or red problem comes back two weeks after you label it. The Problemset and Guide pages link to the list, and the filter is called **Time to redo**. Label the problem again to restart the two weeks, or make it green to take it off the list. The Guide page shows for each topic how many problems you solved, on your own and with help.

## Offline mode

The switch in the menu downloads the problems, the tests and a C++ compiler (about 27 MB) into the browser. After that the site works without a connection. Code is compiled and run in the browser with no extra software. `bits/stdc++.h` works.

Differences from the online judge:

- Time limits are doubled, because code runs slower in a browser.
- `long` and `size_t` are 32-bit. Use `long long`.
- Exceptions (`try`, `throw`) do not compile.
- Recursion deeper than a few thousand calls can fail. The result says so.

Offline submissions stay on the device. Labels and notes are sent the next time you are online.

## Built-in problems

`data/cows.js`, `data/practice.json`, `data/guide/*.js` and `data/lab/*.js` hold the sources. After changing them, run `npm run seed` on Linux with g++ and Python 3. Add codes to build only those, like `npm run seed lab-001`. It builds every problem the same way Polygon does and writes `data/seeds`.

The list in `data/guide/list.json` comes from the [USACO Guide](https://usaco.guide), CC BY-NC-SA 4.0. The examples and limits match the original problems. The hidden tests are our own.

## Tests

`npm test` checks verdicts, sandbox isolation, builds, accounts, labels and the review flow. The full set needs Linux with g++ and Python 3. It uses a local sandbox and does not contact Modal, Clerk or Supabase.
