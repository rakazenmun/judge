import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('usaco-1204', {
    legend: r`$n$ cows stand in a row for a photo, in the order $a_1, a_2, \ldots, a_n$. Farmer John wants the order $b_1, b_2, \ldots, b_n$.

In one step he chooses a cow and moves her to the left by as many places as he wants. The cows that she passes move one place to the right.

How many steps does he need?`,
    output: 'Print the smallest number of steps.',
    lines: 'n:1..10^5 | a[n]~shuffle | b[n]~shuffle',
    gen: r`
int n = kind == 0 ? rnd.next(1, 8) : kind == 1 ? rnd.next(50, 500) : 100000;
vector<int> a = kind == 2 ? vector<int>(n) : rnd.perm(n, 1);
if (kind == 2) iota(a.begin(), a.end(), 1);
auto b = a;
for (int k = kind == 0 ? rnd.next(0, 4) : rnd.next(1, 40); k > 0; k--) {
  int i = rnd.next(0, n - 1), j = rnd.next(0, i);
  rotate(b.begin() + j, b.begin() + i, b.begin() + i + 1);
}
if (kind == 3) reverse(b.begin(), b.end());
cout << n << '\n';
println(a);
println(b);`,
    runs: [10, 5, 1],
    small: ['1\n1\n1', '5\n1 2 3 4 5\n5 4 3 2 1', '5\n1 2 3 4 5\n2 3 4 5 1', '6\n1 2 3 4 5 6\n1 2 3 4 5 6'],
    samples: [['4\n1 2 3 4\n3 1 2 4', '1', r`Move cow $3$ to the front.`]],
    hint: r`Look at the first cow in $b$. If she is not the first one in the row, what must happen?`,
    how: r`Go through $b$ from left to right and keep a pointer into $a$. Skip all cows in $a$ that you have already moved. If the next cow in $a$ is the one that $b$ wants, she can stay, so go on with both. If not, the cow that $b$ wants must move to the left: count one step and mark her.`,
    solution: r`
int n;
cin >> n;
vector<int> a(n), b(n);
for (int &x : a) cin >> x;
for (int &x : b) cin >> x;
vector<bool> moved(n + 1);
int steps = 0, i = 0;
for (int cow : b) {
  while (moved[a[i]]) i++;
  if (a[i] == cow) i++;
  else {
    moved[cow] = true;
    steps++;
  }
}
cout << steps;`,
  }),
  bronze('usaco-1539', {
    legend: r`Bessie has $a$ chips of type A and $b$ chips of type B. As often as she likes, she can exchange $c_b$ chips of type B for $c_a$ chips of type A.

Now she gets $x$ more chips. She can not choose their types: any mix of A and B is possible. In the end she wants at least $f$ chips of type A.

Find the smallest $x$ that is always enough, no matter which chips she gets.`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 10^4$), the number of test cases.

Each of the next $t$ lines contains five integers $a$, $b$, $c_a$, $c_b$ and $f$ ($0 \le a, b, f \le 10^9$, $1 \le c_a, c_b \le 10^9$).`,
    output: 'For each test case, print the answer on its own line. It can be larger than an `int`.',
    valid: r`
int t = inf.readInt(1, 10000, "t");
inf.readEoln();
while (t--) {
  inf.readInt(0, 1000000000, "a");
  inf.readSpace();
  inf.readInt(0, 1000000000, "b");
  inf.readSpace();
  inf.readInt(1, 1000000000, "ca");
  inf.readSpace();
  inf.readInt(1, 1000000000, "cb");
  inf.readSpace();
  inf.readInt(0, 1000000000, "f");
  inf.readEoln();
}`,
    gen: r`
int t = kind == 0 ? 500 : 2000, top = kind == 0 ? 6 : kind == 1 ? 60 : 1000000000;
cout << t << '\n';
while (t--) {
  int ca = rnd.next(1, top), cb = rnd.next(1, top);
  if (kind == 2 && rnd.next(2)) ca = rnd.next(1, 100), cb = rnd.next(1, 100);
  if (rnd.next(5) == 0) ca = cb;
  cout << rnd.next(0, rnd.next(2) ? top : top / 9) << ' ' << rnd.next(0, rnd.next(2) ? top : top / 9) << ' ' << ca << ' ' << cb << ' ' << rnd.next(0, kind == 0 ? 15 : kind == 1 ? 300 : top) << '\n';
}`,
    runs: [5, 4, 3],
    small: ['3\n0 0 1 1000000000 1000000000\n0 0 1000000000 1 1000000000\n1000000000 1000000000 1 1 1000000000'],
    samples: [
      ['3\n1 0 2 3 4\n0 5 1 1 5\n0 2 5 3 6', '6\n0\n6', r`In the first test case, $5$ more chips are not enough: with $5$ chips of type B, she can exchange only once and has $1 + 2 = 3$ chips of type A. In the last one, all new chips can be of type A, and then she needs $6$ of them.`],
    ],
    hint: r`First exchange all the chips of type B that she has. Then think like an enemy: which chips would you give her?`,
    how: r`First exchange as much as possible. Now she has fewer than $c_b$ chips of type B, and she still needs some number $d$ of chips of type A. If $c_a \ge c_b$, a full exchange is good for her. So the worst chips are first as many B as possible without a new exchange, $c_b - 1 - b$ of them, and then only A: the answer is $c_b - 1 - b + d$. If $c_a < c_b$, an exchange is bad for her, so the worst chips are all of type B. She needs $\lceil d / c_a \rceil$ exchanges, so $x = \lceil d / c_a \rceil \cdot c_b - b$ chips. But the enemy can also stop the last exchange and give her chips of type A instead.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  long long a, b, ca, cb, f;
  cin >> a >> b >> ca >> cb >> f;
  a += b / cb * ca;
  b %= cb;
  long long need = f - a;
  if (need <= 0) cout << 0 << '\n';
  else if (ca >= cb) cout << cb - 1 - b + need << '\n';
  else {
    long long times = (need - 1) / ca;
    cout << times * cb + cb - 1 - b + need - times * ca << '\n';
  }
}`,
  }),
  bronze('usaco-1541', {
    legend: r`$n^2$ cows stand on a field with $n$ rows and $n$ columns. Farmer John will take a photo of a square with $k$ rows and $k$ columns. The value of a photo is the sum of the beauty of all cows in it.

At first every cow has the beauty $0$. Then there are $q$ updates. Each one gives one cow a new beauty, and it is always larger than her old one.

After each update, find the largest possible value of a photo.`,
    input: r`The first line contains two integers $n$ and $k$ ($1 \le n \le 500$, $1 \le k \le \min(n, 25)$).

The second line contains one integer $q$ ($1 \le q \le 3 \cdot 10^4$).

Each of the next $q$ lines contains three integers $r$, $c$ and $v$ ($1 \le r, c \le n$, $1 \le v \le 10^6$): the cow in row $r$ and column $c$ now has the beauty $v$.`,
    output: 'After each update, print the largest value on its own line.',
    valid: r`
int n = inf.readInt(1, 500, "n");
inf.readSpace();
inf.readInt(1, min(n, 25), "k");
inf.readEoln();
int q = inf.readInt(1, 30000, "q");
inf.readEoln();
map<pair<int, int>, int> now;
while (q--) {
  int r = inf.readInt(1, n, "r");
  inf.readSpace();
  int c = inf.readInt(1, n, "c");
  inf.readSpace();
  int &old = now[{r, c}];
  old = inf.readInt(old + 1, 1000000, "v");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : kind == 1 ? rnd.next(20, 60) : 500, k = kind == 0 ? rnd.next(1, n) : kind == 1 ? rnd.next(1, 20) : 25, q = kind == 0 ? rnd.next(1, 9) : kind == 1 ? 500 : 30000;
cout << n << ' ' << k << '\n' << q << '\n';
map<pair<int, int>, int> now;
int room = kind == 2 ? 60 : n;
while (q--) {
  int r = rnd.next(1, room), c = rnd.next(1, room);
  int &v = now[{r, c}];
  v = rnd.next(v + 1, min(1000000, v + (kind == 0 ? 5 : 200)));
  cout << r << ' ' << c << ' ' << v << '\n';
}`,
    runs: [10, 5, 1],
    samples: [['3 2\n4\n1 1 5\n3 3 6\n2 2 1\n1 1 7', '5\n6\n7\n8', r`After the third update, the photo with the rows $2, 3$ and the columns $2, 3$ has the value $6 + 1$. After the last one, the photo in the upper left corner has $7 + 1$.`]],
    hint: 'Which photos change after an update? How many are there at most?',
    how: r`Store the value of every photo by its upper left corner. An update changes only the photos that contain this cow, at most $k^2 = 625$. Add the difference to each of them. The values never get smaller, so the best value is the old best one or one of the new values.`,
    solution: r`
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, k, q;
  cin >> n >> k >> q;
  vector<vector<int>> beauty(n, vector<int>(n)), photo(n, vector<int>(n));
  int best = 0;
  while (q--) {
    int r, c, v;
    cin >> r >> c >> v;
    r--, c--;
    int more = v - beauty[r][c];
    beauty[r][c] = v;
    for (int i = max(0, r - k + 1); i <= min(r, n - k); i++)
      for (int j = max(0, c - k + 1); j <= min(c, n - k); j++) {
        photo[i][j] += more;
        best = max(best, photo[i][j]);
      }
    cout << best << '\n';
  }
}`,
  }),
  bronze('usaco-892', {
    legend: r`$n$ cows stand in a line, and Farmer John wants to sort them by their numbers. In one step, he can only talk to the first cow. She then walks past some cows, at least one, and stands between two cows or at the end of the line.

How many steps does he need?`,
    output: 'Print the smallest number of steps.',
    lines: 'n:1..100 | p[n]~shuffle',
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : 100, keep = rnd.next(1, n);
auto p = rnd.perm(n, 1);
sort(p.end() - keep, p.end());
cout << n << '\n';
println(p);`,
    runs: [9, 7],
    small: ['1\n1', '2\n2 1', '4\n1 2 3 4', '4\n4 3 2 1', '4\n2 3 4 1'],
    samples: [['5\n3 1 2 4 5', '1', r`The first cow walks to the place between $2$ and $4$.`]],
    hint: 'Which cows at the end of the line never have to move?',
    how: r`The last cows of the line can stay if they are already in the right order to each other. Every cow before them must move once, and she can go directly to her place in the sorted part. So count from the end while the numbers get smaller. All other cows are the answer.`,
    solution: r`
int n;
cin >> n;
vector<int> p(n);
for (int &x : p) cin >> x;
int i = n - 1;
while (i > 0 && p[i - 1] < p[i]) i--;
cout << i;`,
  }),
  bronze('usaco-809', {
    legend: r`The cows break out of the barn from time to time. A counter shows how many days ago the last breakout was. On the day of a breakout it shows $0$, and then $1$, $2$, and so on until the next breakout. On the first day of the book, there was a breakout.

Farmer John wrote down the counter for $n$ days in a row, but some numbers are lost. How many breakouts can there be at least, and how many at most?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 100$).

The second line contains $n$ integers from $-1$ to $99$: the counter on each day. The number $-1$ means that it is lost.`,
    output: r`Print the smallest and the largest possible number of breakouts. If the numbers do not fit together, print only $-1$.`,
    lines: 'n:1..100 | a[n]:-1..99',
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : 100, often = rnd.next(2, 12);
vector<int> a(n);
for (int i = 1; i < n; i++) a[i] = rnd.next(often) ? a[i - 1] + 1 : 0;
for (int &x : a) if (rnd.next(100) < (kind == 0 ? 55 : rnd.any(vector<int>{30, 95}))) x = -1;
if (rnd.next(4) == 0) a[rnd.next(0, n - 1)] = rnd.next(0, min(3, n));
cout << n << '\n';
println(a);`,
    runs: [16, 8],
    small: ['1\n-1', '1\n0', '1\n1', '4\n-1 -1 -1 -1', '4\n-1 -1 -1 3', '4\n-1 -1 -1 4', '3\n-1 1 1', '5\n0 1 2 3 4'],
    samples: [['6\n-1 0 1 -1 -1 1', '3 4', r`There were breakouts on day $1$, on day $2$, and on day $5$, because day $6$ shows $1$. On day $4$ there can be one more.`]],
    hint: r`A counter with the value $v$ on day $i$ tells you something about the $v$ days before it. What exactly?`,
    how: r`If day $i$ shows $v$, then day $i - 1$ shows $v - 1$, and so on down to $0$. Go from the last day to the first one and fill in these numbers. If a known number is different, or if the first day is not $0$, print $-1$. Every $0$ is a breakout for sure. Every day that is still unknown can have a breakout or not.`,
    solution: r`
int main() {
  int n;
  cin >> n;
  vector<int> a(n);
  for (int &x : a) cin >> x;
  bool good = a[0] <= 0;
  a[0] = 0;
  for (int i = n - 1; i > 0; i--) {
    if (a[i] <= 0) continue;
    if (a[i - 1] != -1 && a[i - 1] != a[i] - 1) good = false;
    a[i - 1] = a[i] - 1;
  }
  if (a[0] != 0) good = false;
  int sure = count(a.begin(), a.end(), 0), open = count(a.begin(), a.end(), -1);
  if (good) cout << sure << ' ' << sure + open;
  else cout << -1;
}`,
  }),
  bronze('usaco-1540', {
    legend: r`A string is a *square* if it is a shorter string written twice, like \`COWCOW\` or \`CC\`.

You have a string $s$ with $3n$ letters. It is made of $n$ blocks, and each block is \`COW\`, \`OWC\` or \`WCO\`. In one operation, you choose some letters of the string that form a square when you read them from left to right, and delete them. They do not have to be next to each other.

Delete the whole string with as few operations as possible. Let $m$ be the smallest number of operations. If $k = 1$, you may also use $m + 1$ operations.`,
    input: r`The first line contains two integers $t$ and $k$ ($1 \le t \le 10^4$, $0 \le k \le 1$): the number of test cases, and the number from the story.

Each test case has two lines. The first one contains one integer $n$ ($1 \le n \le 10^5$). The second one contains the string $s$ with $3n$ letters.

The sum of $n$ over all test cases is at most $10^5$.`,
    output: r`If you can not delete the whole string, print $-1$. Otherwise print two lines. The first one has the number of operations. The second one has $3n$ integers: for each letter, the number of the operation that deletes it, starting with $1$. If there is more than one answer, print any of them.`,
    valid: r`
int t = inf.readInt(1, 10000, "t"), all = 0;
inf.readSpace();
inf.readInt(0, 1, "k");
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 100000, "n");
  inf.readEoln();
  ensuref((all += n) <= 100000, "the strings are too long");
  string s = inf.readToken("[COW]{3,300000}", "s");
  inf.readEoln();
  ensuref((int)s.size() == 3 * n, "the length is wrong");
  for (int i = 0; i < 3 * n; i += 3) {
    string b = s.substr(i, 3);
    ensuref(b == "COW" || b == "OWC" || b == "WCO", "a block is wrong");
  }
}`,
    gen: r`
int t = kind == 0 ? 200 : kind == 1 ? 20 : 2;
vector<string> blocks = {"COW", "OWC", "WCO"};
cout << t << ' ' << rnd.next(0, 1) << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(50, 100) * 2 : 40000;
  string s;
  for (int i = 0; i < n; i++) s += rnd.any(blocks);
  if (n % 2 == 0 && rnd.next(3) == 0) s = s.substr(0, 3 * n / 2) + s.substr(0, 3 * n / 2);
  cout << n << '\n' << s << '\n';
}`,
    runs: [5, 4, 1],
    samples: [
      ['3 0\n1\nCOW\n2\nOWCOWC\n4\nCOWOWCOWCCOW', undefined, r`One block has three letters, and a square always has an even number of them. The second string is a square. The third one needs two operations.`],
    ],
    checker: r`
int t = inf.readInt(), k = inf.readInt();
for (int test = 1; test <= t; test++) {
  int n = inf.readInt();
  string s = inf.readToken();
  int best = ans.readInt();
  if (best != -1) for (int i = 0; i < 3 * n; i++) ans.readInt();
  int m = ouf.readInt();
  if ((m == -1) != (best == -1)) quitf(_wa, "test case %d: expected %d, found %d", test, best, m);
  if (m == -1) continue;
  if (m < 1 || m > best + k) quitf(_wa, "test case %d: %d operations", test, m);
  vector<string> part(m);
  for (char c : s) part[ouf.readInt(1, m) - 1] += c;
  for (string &p : part) {
    int half = p.size() / 2;
    if (p.size() % 2 || p.substr(0, half) != p.substr(half)) quitf(_wa, "test case %d: an operation is not a square", test);
  }
}
quitf(_ok, "correct");`,
    hint: r`When is there no answer? When is one operation enough? Then compare the first half with the second half, block by block.`,
    how: r`A square has an even number of letters, so $n$ must be even. If the two halves of $s$ are equal, one operation is enough. Otherwise two are enough: compare block $i$ of the first half with block $i$ of the second half. Two different blocks always share two letters in the same order, like \`OW\` in \`COW\` and \`OWC\`. Put these two letters into operation $2$ and the third one into operation $1$. Then both halves give the same letters to each operation, so both are squares.`,
    solution: r`
int t, k;
cin >> t >> k;
while (t--) {
  int n;
  string s;
  cin >> n >> s;
  if (n % 2) {
    cout << "-1\n";
    continue;
  }
  int half = 3 * n / 2;
  vector<int> op(3 * n, 1);
  bool same = true;
  for (int i = 0; i < half; i += 3) {
    int j = half + i;
    if (s[i] == s[j]) continue;
    same = false;
    if (s[i + 1] == s[j]) op[i + 1] = op[i + 2] = op[j] = op[j + 1] = 2;
    else op[i] = op[i + 1] = op[j + 1] = op[j + 2] = 2;
  }
  cout << (same ? 1 : 2) << '\n';
  for (int x : op) cout << x << ' ';
  cout << '\n';
}`,
  }),
]
