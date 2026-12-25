# Polygon API

Make problems for WNBase Judge from a script or an AI agent.

Base URL: `https://judge.wnbase.com/api`

Send the key with every request:

```
Authorization: Bearer wnj_...
Content-Type: application/json
```

A key can list, read, create, change, check and publish the problems of its owner. It cannot delete problems, submit code or touch the problems of other people. Keep the key secret. Do not put it in a problem, a file or a repository.

## Steps

1. `POST /polygon` with `{"draft": {...}}`. The answer is `{"id": 12}`.
2. `POST /polygon/12/build` starts the check.
3. `GET /polygon/12` every 3 seconds until `build` is `ok` or `failed`.
4. If it failed, read `report.errors`, send the fix with `PUT /polygon/12` and `{"draft": {...}}`, then start the check again. You only need to send the fields that change. A list, such as `tests`, replaces the old list.
5. When it passes, read the draft once more, then send `POST /polygon/12/review`. If `state` in the answer is `published`, the problem is live at `https://judge.wnbase.com/problem/<code>`. If it is `pending`, an admin must approve it first.
6. Tell the owner the name and the link.

A changed problem keeps its old version live until you check and publish the new one.

`GET /polygon` lists the problems. Use it to avoid making the same problem twice.

## Draft

Fields you leave out of a new draft get the default.

| Field | Meaning | Default |
| --- | --- | --- |
| `name` | up to 80 characters | `New problem` |
| `rating` | whole number from 800 to 3500, or null | 800 |
| `time` | time limit in ms, 250 to 10000 | 2000 |
| `memory` | memory limit in MB, 16 to 512 | 256 |
| `legend` | the statement | empty |
| `input`, `output` | the input and output format, with all limits | empty |
| `hint`, `editorial` | hint and solution text | empty |
| `tests` | tests typed by hand: `{"input", "sample", "explain"}` | none |
| `generators` | testlib programs: `{"name", "source"}` | none |
| `script` | one generated test per line: generator name, then arguments | empty |
| `validator` | testlib program that checks every input | empty |
| `checker` | `{"kind", "source"}` | `tokens` |
| `solutions` | `{"name", "source", "expect"}` | none |
| `scoring` | `all`, `tests` or `parts` | `all` |
| `parts` | subtasks: `{"points", "text", "tests"}` | none |

- Text fields use Markdown, with math between `$` signs.
- All programs are C++23. Generators, validators and checkers can include `testlib.h`.
- Do not send answers. The main solution makes them.
- `sample: true` shows a test in the statement as an example. `explain` is the text under it.
- Checker kinds: `tokens`, `nocase`, `lines`, `float` (error up to 1e-6) and `custom`. Only `custom` needs `source`.
- `expect` is `main` for the one main solution, `AC` for others that must pass, `fail` for one that must fail, or an exact result: `WA`, `TLE`, `MLE`, `RTE`.
- With `parts`, the `tests` of a subtask are numbers like `"3-7,9"`. Tests count from 1: typed tests first, then script lines. Every test that is not an example must be in a subtask.
- Changing a problem made with blocks turns it into code.

## Example

```json
{
  "draft": {
    "name": "Largest Number",
    "rating": 800,
    "legend": "You get $n$ numbers. Print the largest one.",
    "input": "The first line has $n$ ($1 \\le n \\le 10^5$). The second line has $n$ numbers from $1$ to $10^9$.",
    "output": "Print the largest number.",
    "hint": "Keep the best number so far.",
    "editorial": "Go through the numbers once and keep the maximum. This takes $O(n)$ time.",
    "tests": [
      { "input": "3\n4 9 2", "sample": true, "explain": "9 is larger than 4 and 2." },
      { "input": "1\n1", "sample": false }
    ],
    "generators": [
      { "name": "gen", "source": "#include \"testlib.h\"\nusing namespace std;\nint main(int argc, char **argv) {\n    registerGen(argc, argv, 1);\n    int n = atoi(argv[1]), top = atoi(argv[2]);\n    println(n);\n    for (int i = 0; i < n; i++) printf(\"%d%c\", rnd.next(1, top), i + 1 < n ? ' ' : '\\n');\n}" }
    ],
    "script": "gen 5 10 1\ngen 5 10 2\ngen 1000 1000000000 1\ngen 100000 1000000000 1",
    "validator": "#include \"testlib.h\"\nint main(int argc, char **argv) {\n    registerValidation(argc, argv);\n    int n = inf.readInt(1, 100000, \"n\");\n    inf.readEoln();\n    inf.readInts(n, 1, 1000000000, \"a\");\n    inf.readEoln();\n    inf.readEof();\n}",
    "solutions": [
      { "name": "main.cpp", "expect": "main", "source": "#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    int n, x, best = 0;\n    cin >> n;\n    while (n--) cin >> x, best = max(best, x);\n    cout << best;\n}" },
      { "name": "wrong.cpp", "expect": "fail", "source": "#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    int n, x;\n    cin >> n >> x;\n    cout << x;\n}" }
    ]
  }
}
```

## A good problem

- The story and the task are original. Do not copy a problem from another site.
- The input text gives a limit for every value, and the validator checks the same limits.
- There are 2 or 3 examples, each with an explanation.
- There are at least 15 tests: tiny, random, edge cases and the largest size. The last argument of a script line can be a number that only changes the random values.
- There is a main solution, a slow and simple solution with `AC` if it fits the time limit, and at least one common mistake with `fail`.

## Limits and errors

- 100 tests, 8 MB per test and 24 MB in total. One request can have 12 MB.
- 30 unpublished problems. In ten minutes: 30 new problems and 30 checks. Two problems can be in the check at the same time.
- An error answer has the reason in `error`. 400: the draft is wrong. 401: the key is wrong or deleted. 403: a key cannot do this. 409: wait, or read the problem again. 429: too many requests.
