import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('cfgym-102951A', {
    legend: r`You are given $n$ points with integer coordinates. Look at the straight distance between two points, and find the largest one.`,
    output: 'Print the **square** of the largest distance.',
    lines: 'n:1..5000 | x[n]:-1000..1000 | y[n]:-1000..1000',
    gen: r`
int n = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(100, 500) : 5000, wide = kind == 0 ? 4 : 1000;
cout << n << '\n';
for (int k = 0; k < 2; k++) {
  vector<int> a(n);
  for (int &x : a) x = rnd.next(-wide, wide);
  println(a);
}`,
    runs: [8, 5, 2],
    samples: [['3\n0 3 1\n0 4 1', '25', r`The first two points are $(0, 0)$ and $(3, 4)$. Their distance is $5$.`]],
    hint: r`How many pairs of points are there for $n = 5000$?`,
    how: r`There are about $12.5$ million pairs, so try them all. Compare $dx^2 + dy^2$ and never take a square root.`,
    solution: r`
int n;
cin >> n;
vector<int> x(n), y(n);
for (int &v : x) cin >> v;
for (int &v : y) cin >> v;
int best = 0;
for (int i = 0; i < n; i++)
  for (int j = 0; j < i; j++) {
    int dx = x[i] - x[j], dy = y[i] - y[j];
    best = max(best, dx * dx + dy * dy);
  }
cout << best;`,
  }),
  bronze('usaco-615', {
    legend: r`Farmer John has a small pail for $x$ units of milk, a middle pail for $y$ units and a big pail for $m$ units. The big pail is empty.

He fills the small or the middle pail to the top and pours all of it into the big one. He can do this as often as he wants, but no milk may be spilled.

How much milk can be in the big pail at the end?`,
    output: 'Print the largest amount.',
    lines: 'x:1..998 y:x+1..999 m:y+1..1000',
    small: ['17 25 77', '6 9 1000', '998 999 1000', '2 4 7', '499 501 1000', '7 11 999'],
    samples: [['5 8 22', '21', r`He uses the small pail once and the middle pail twice: $5 + 8 + 8 = 21$.`]],
    hint: 'If you know how often he uses the small pail, what is best for the middle one?',
    how: r`Try every number of small and middle pails with a total of at most $m$, and keep the largest total.`,
    solution: r`
int x, y, m;
cin >> x >> y >> m;
int best = 0;
for (int a = 0; a <= m; a += x)
  for (int b = 0; a + b <= m; b += y) best = max(best, a + b);
cout << best;`,
    wrong: [r`
int x, y, m;
cin >> x >> y >> m;
cout << m / y * y + m % y / x * x;`],
  }),
  bronze('usaco-639', {
    legend: r`Bessie has $n$ diamonds. She wants to put some of them into a case. The sizes of any two diamonds in the case may differ by at most $k$.

How many diamonds can she put into it?`,
    output: 'Print the largest number of diamonds.',
    lines: 'n:1..1000 k:0..10000 | n* s:1..10000',
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : 1000, top = kind == 0 ? 9 : 10000;
cout << n << ' ' << rnd.next(0, kind == 0 ? 4 : kind == 1 ? 300 : 3000) << '\n';
while (n--) cout << rnd.next(1, top) << '\n';`,
    runs: [8, 4, 3],
    small: ['1 0\n5', '4 0\n3\n3\n2\n3'],
    samples: [['5 3\n1\n6\n4\n3\n1', '4', r`The diamonds with the sizes $1$, $4$, $3$ and $1$ fit.`]],
    hint: 'One diamond in the case is the smallest. Try each diamond for this.',
    how: r`Choose the smallest diamond $s$. Then every diamond with a size from $s$ to $s + k$ can go into the case. Count them for every choice of $s$.`,
    solution: r`
int n, k;
cin >> n >> k;
vector<int> size(n);
for (int &s : size) cin >> s;
int best = 0;
for (int s : size) {
  int count = 0;
  for (int t : size) count += s <= t && t <= s + k;
  best = max(best, count);
}
cout << best;`,
  }),
  bronze('usaco-1060', {
    legend: r`There are $n$ flowers in a row, and flower $i$ has $p_i$ petals. Bessie takes a photo of every group of flowers that stand next to each other, from flower $i$ to flower $j$ with $i \le j$.

A photo is nice if some flower in it has exactly as many petals as the average of all flowers in the photo. How many photos are nice?`,
    output: 'Print the number of nice photos.',
    lines: 'n:1..100 | p[n]:1..1000',
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : 100, top = kind == 0 ? 4 : kind == 1 ? 6 : 1000;
vector<int> p(n);
for (int &x : p) x = rnd.next(1, top);
if (kind == 3) sort(p.begin(), p.end());
cout << n << '\n';
println(p);`,
    runs: [7, 5, 2, 2],
    samples: [['4\n3 1 2 3', '6', r`Four photos show one flower. The photo with $3, 1, 2$ has the average $2$, and so does the photo with $1, 2, 3$.`]],
    hint: r`There are only about $5000$ photos. How do you check one of them?`,
    how: r`For each start $i$, move the end $j$ to the right and keep the sum. The average is a whole number if the sum can be divided by the number of flowers. Then look for a flower with this value.`,
    solution: r`
int n;
cin >> n;
vector<int> p(n);
for (int &x : p) cin >> x;
int nice = 0;
for (int i = 0; i < n; i++) {
  int sum = 0;
  for (int j = i; j < n; j++) {
    sum += p[j];
    int size = j - i + 1;
    bool found = false;
    for (int k = i; k <= j; k++) found |= p[k] * size == sum;
    nice += found;
  }
}
cout << nice;`,
  }),
  bronze('usaco-1228', {
    legend: r`Bessie hides at an integer position on a line, and it is $0$ or larger. Each of $n$ cows tells Farmer John something about it:

- \`G p\`: Bessie is at $p$ or to the right of it.
- \`L p\`: Bessie is at $p$ or to the left of it.

Some cows lie. What is the smallest possible number of liars?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 1000$).

Each of the next $n$ lines contains a letter \`G\` or \`L\` and an integer $p$ ($0 \le p \le 10^9$).`,
    output: 'Print the smallest number of liars.',
    lines: 'n:1..1000 | n* d<1>:GL p:0..10^9',
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : kind == 1 ? rnd.next(20, 100) : 1000;
int top = kind == 0 ? 6 : kind == 1 ? 60 : 1000000000, at = rnd.next(0, top), lies = rnd.any(vector<int>{0, 10, 50});
cout << n << '\n';
while (n--) {
  int p = rnd.next(0, top);
  bool right = (at >= p) != (rnd.next(100) < lies);
  cout << (right ? 'G' : 'L') << ' ' << p << '\n';
}`,
    runs: [8, 5, 4],
    samples: [['3\nG 4\nL 2\nG 3', '1', 'If Bessie is at $4$, only the second cow lies.']],
    hint: 'Which positions are worth a try? The answer only changes at the positions that the cows name.',
    how: r`Bessie can always stand at one of the named positions without more liars. So try each named position and count the cows that lie. This takes $n^2$ steps.`,
    solution: r`
int n;
cin >> n;
vector<char> d(n);
vector<int> p(n);
for (int i = 0; i < n; i++) cin >> d[i] >> p[i];
int best = n;
for (int at : p) {
  int lies = 0;
  for (int i = 0; i < n; i++) lies += d[i] == 'G' ? at < p[i] : at > p[i];
  best = min(best, lies);
}
cout << best;`,
  }),
  bronze('usaco-963', {
    legend: r`$n$ cows trained together $k$ times. Each time, they were ranked from best to worst.

A pair of cows is clear if one of them was better than the other one in all $k$ rankings. How many clear pairs are there?`,
    input: r`The first line contains two integers $k$ and $n$ ($1 \le k \le 10$, $1 \le n \le 20$).

Each of the next $k$ lines contains the numbers $1$ to $n$ in some order. The best cow comes first.`,
    output: 'Print the number of clear pairs.',
    lines: 'k:1..10 n:1..20 | k* a[n]~shuffle',
    gen: r`
int k = kind == 0 ? rnd.next(1, 3) : 10, n = kind == 0 ? rnd.next(1, 5) : 20;
auto a = rnd.perm(n, 1);
cout << k << ' ' << n << '\n';
while (k--) {
  auto b = a;
  for (int i = rnd.next(0, kind == 1 ? 6 : 1); i > 0 && n > 1; i--) {
    int j = rnd.next(0, n - 2);
    swap(b[j], b[kind == 1 ? j + 1 : rnd.next(0, n - 1)]);
  }
  println(b);
}`,
    runs: [7, 5, 4],
    samples: [['3 3\n1 2 3\n2 1 3\n1 3 2', '1', 'Only cow $1$ was better than cow $3$ every time.']],
    hint: r`There are at most $190$ pairs. How do you check one pair?`,
    how: r`Store the place of each cow in each ranking. Then count, for every pair, how often the first cow is better. The pair is clear if this number is $0$ or $k$.`,
    solution: r`
int k, n;
cin >> k >> n;
vector<vector<int>> place(k, vector<int>(n + 1));
for (auto &row : place)
  for (int i = 0; i < n; i++) {
    int cow;
    cin >> cow;
    row[cow] = i;
  }
int clear = 0;
for (int a = 1; a <= n; a++)
  for (int b = 1; b < a; b++) {
    int better = 0;
    for (auto &row : place) better += row[a] < row[b];
    clear += better == 0 || better == k;
  }
cout << clear;`,
  }),
  bronze('usaco-736', {
    legend: r`There are $n$ cows with spots and $n$ cows without spots. The genome of each cow is a text with $m$ letters, and every letter is \`A\`, \`C\`, \`G\` or \`T\`.

Farmer John looks at one position in all genomes. The position is good if it always tells him the kind of the cow: no letter there belongs to both a cow with spots and a cow without spots.

How many good positions are there?`,
    input: r`The first line contains two integers $n$ and $m$ ($1 \le n, m \le 100$).

The next $n$ lines contain the genomes of the cows with spots. After them, $n$ lines contain the genomes of the cows without spots.`,
    output: 'Print the number of good positions.',
    lines: 'n:1..100 m:1..100 | g<2n,m>:ACGT',
    gen: r`
int n = kind == 0 ? rnd.next(1, 4) : 100, m = kind == 0 ? rnd.next(1, 8) : 100;
vector<string> g(2 * n, string(m, 'A'));
for (int j = 0; j < m; j++) {
  string s = "ACGT";
  shuffle(s.begin(), s.end());
  int cut = rnd.next(1, 3), kindly = rnd.next(3);
  for (int i = 0; i < 2 * n; i++) g[i][j] = i < n ? s[rnd.next(0, cut - 1)] : s[rnd.next(cut, 3)];
  if (kindly) g[rnd.next(0, 2 * n - 1)][j] = rnd.any(s);
}
cout << n << ' ' << m << '\n';
for (string &s : g) cout << s << '\n';`,
    runs: [9, 6],
    samples: [['2 3\nACG\nACT\nGCA\nTCC', '2', r`At position $1$, the cows with spots have \`A\` and the others have \`G\` or \`T\`. Position $3$ is good too. At position $2$, all cows have \`C\`.`]],
    hint: 'Look at one position. Which letters do the cows with spots have there?',
    how: 'For each position, mark the letters of the cows with spots. The position is good if no cow without spots has a marked letter.',
    solution: r`
int n, m;
cin >> n >> m;
vector<string> g(2 * n);
for (string &s : g) cin >> s;
int good = 0;
for (int j = 0; j < m; j++) {
  set<char> spots;
  for (int i = 0; i < n; i++) spots.insert(g[i][j]);
  bool clean = true;
  for (int i = n; i < 2 * n; i++) clean &= !spots.count(g[i][j]);
  good += clean;
}
cout << good;`,
  }),
  bronze('usaco-1011', {
    legend: r`There are $n$ fence posts at different points. Farmer John wants to build a fence in the shape of a triangle with three of these posts as its corners. One side must go straight from left to right, and another side must go straight up.

What is the largest possible area?`,
    note: 'All points are different.',
    output: r`Print the largest area times two. If no such triangle exists, print $0$.`,
    lines: 'n:3..100 | n* x:-10000..10000 y:-10000..10000 ?seen.insert({x,y}).second',
    gen: r`
int n = kind == 0 ? rnd.next(3, 8) : 100, c = kind == 0 ? 4 : rnd.next(12, 30), top = kind == 0 ? 5 : 10000;
auto xs = rnd.distinct(c, -top, top), ys = rnd.distinct(c, -top, top);
set<pair<int, int>> points;
while (points.size() < n) points.insert({rnd.any(xs), rnd.any(ys)});
vector<pair<int, int>> list(points.begin(), points.end());
shuffle(list.begin(), list.end());
cout << n << '\n';
for (auto [x, y] : list) cout << x << ' ' << y << '\n';`,
    runs: [9, 6],
    small: ['3\n0 0\n1 1\n2 2', '4\n0 0\n5 0\n9 0\n3 0'],
    samples: [['4\n0 0\n0 3\n4 0\n5 5', '12', r`The corners $(0, 0)$, $(0, 3)$ and $(4, 0)$ give the area $6$.`]],
    hint: r`With $100$ points there are $10^6$ ways to choose three of them. Which one is the corner with the right angle?`,
    how: r`Try every point as the corner with the right angle, every point with the same $y$ and every point with the same $x$. Twice the area is the product of the two lengths.`,
    solution: r`
int n;
cin >> n;
vector<int> x(n), y(n);
for (int i = 0; i < n; i++) cin >> x[i] >> y[i];
long long best = 0;
for (int i = 0; i < n; i++)
  for (int j = 0; j < n; j++)
    for (int k = 0; k < n; k++)
      if (y[i] == y[j] && x[i] == x[k])
        best = max(best, 1LL * abs(x[i] - x[j]) * abs(y[i] - y[k]));
cout << best;`,
  }),
  bronze('usaco-784', {
    legend: r`There are $n$ lifeguards at a pool. Lifeguard $i$ works from time $a_i$ to time $b_i$. The pool is safe while at least one lifeguard works.

Farmer John must fire exactly one of them. For how long can the pool still be safe if he chooses well?`,
    note: r`All the times $a_1, \ldots, a_n, b_1, \ldots, b_n$ are different.`,
    output: 'Print the longest total time.',
    lines: 'n:1..100 | n* a:0..999 b:a+1..1000 ?seen.insert({a}).second&&seen.insert({b}).second',
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : 100;
auto t = rnd.distinct(2 * n, 0, kind == 0 ? 14 : 1000);
if (kind) sort(t.begin(), t.end());
if (kind == 2)
  for (int i = 1; i + 1 < 2 * n; i += 2) swap(t[i], t[i + 1]);
if (kind == 3)
  for (int i = 0; i < 2 * n; i++) swap(t[i], t[rnd.next(max(0, i - 6), i)]);
cout << n << '\n';
for (int i = 0; i < 2 * n; i += 2) cout << min(t[i], t[i + 1]) << ' ' << max(t[i], t[i + 1]) << '\n';`,
    runs: [9, 2, 2, 5],
    samples: [['3\n1 5\n4 8\n9 10', '7', r`If he fires the third lifeguard, the pool is safe from $1$ to $8$.`]],
    hint: 'Try to fire each lifeguard. How do you count the safe time then?',
    how: r`For each time unit, count the lifeguards who work. If you fire lifeguard $i$, you lose the time units where only $i$ works. Try every $i$.`,
    solution: r`
int n;
cin >> n;
vector<int> a(n), b(n), on(1000);
for (int i = 0; i < n; i++) {
  cin >> a[i] >> b[i];
  for (int t = a[i]; t < b[i]; t++) on[t]++;
}
int safe = 0, least = INT_MAX;
for (int x : on) safe += x > 0;
for (int i = 0; i < n; i++) {
  int alone = 0;
  for (int t = a[i]; t < b[i]; t++) alone += on[t] == 1;
  least = min(least, alone);
}
cout << safe - least;`,
  }),
  bronze('usaco-712', {
    legend: r`A road goes around a field in a circle. There are $26$ cows, and each of them crosses the field on a straight path. The two ends of her path are points on the road.

Farmer John walks once around the circle and writes down the letter of the cow at each point. So every letter from \`A\` to \`Z\` appears exactly twice.

How many pairs of cows have paths that cross?`,
    input: r`The only line contains $52$ uppercase letters. Each letter appears exactly twice.`,
    output: 'Print the number of pairs.',
    lines: 's<52>:A-Z',
    extra: r`for (char c = 'A'; c <= 'Z'; c++) ensuref(count(s.begin(), s.end(), c) == 2, "%c must appear twice", c);`,
    gen: r`
string a = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", b = a;
shuffle(a.begin(), a.end());
if (kind == 1) b = a;
if (kind == 2) b = string(a.rbegin(), a.rend());
string s = a + b;
if (kind == 0) shuffle(s.begin(), s.end());
if (kind == 3) for (int i = 0; i < 52; i++) swap(s[i], s[rnd.next(max(0, i - 3), i)]);
cout << s << '\n';`,
    runs: [9, 1, 1, 4],
    samples: [['ABACBCDDEEFFGGHHIIJJKKLLMMNNOOPPQQRRSSTTUUVVWWXXYYZZ', '2', r`The paths of \`A\` and \`B\` cross, and the paths of \`B\` and \`C\` cross.`]],
    hint: r`The paths of \`A\` and \`B\` cross if you see one \`B\` between the two \`A\`, and the other \`B\` outside.`,
    how: r`Find the two places of every letter. For each pair of letters, count how many places of the second letter are between the places of the first one. The paths cross if it is exactly one.`,
    solution: r`
string s;
cin >> s;
int pairs = 0;
for (char a = 'A'; a <= 'Z'; a++)
  for (char b = 'A'; b < a; b++) {
    int from = s.find(a), to = s.rfind(a);
    pairs += count(s.begin() + from, s.begin() + to, b) == 1;
  }
cout << pairs;`,
  }),
]
