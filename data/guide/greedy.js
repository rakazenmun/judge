import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('usaco-1012', {
    legend: r`Farmer John has a row of $n$ cows, each one a Holstein (\`H\`) or a Guernsey (\`G\`). He wants the row $a$, but he got the row $b$.

He has a machine that can change cows. In one step he chooses some cows next to each other, and each of them changes: every \`H\` becomes a \`G\`, and every \`G\` becomes an \`H\`.

How many steps does he need to turn $b$ into $a$?`,
    output: 'Print the smallest number of steps.',
    lines: 'n:1..1000 | a<n>:GH | b<n>:GH',
    gen: r`
int n = kind == 0 ? rnd.next(1, 9) : 1000, wide = kind == 0 ? 2 : rnd.any(vector<int>{1, 5, 60});
string a, b;
for (int i = 0; i < n; i++) a += rnd.any(string("GH"));
b = a;
for (int i = rnd.next(0, wide); i < n; i += rnd.next(2, 3 * wide))
  for (int k = rnd.next(1, wide); k > 0 && i < n; k--, i++) b[i] = b[i] == 'G' ? 'H' : 'G';
cout << n << '\n' << a << '\n' << b << '\n';`,
    runs: [9, 6],
    own: [['6\nHHGHGG\nHGHHGH', '2', r`He changes the cows $2$ and $3$ together, and then the last cow.`]],
    hint: 'Mark the places where the two rows are different. What does one step do with a group of marks?',
    how: r`Look at the places where $a$ and $b$ are different. One step can repair one group of such places next to each other, and it can never repair two groups. So count the groups: a group starts at a different place that has no different place directly before it.`,
    solution: r`
int n;
string a, b;
cin >> n >> a >> b;
int steps = 0;
for (int i = 0; i < n; i++)
  if (a[i] != b[i] && (i == 0 || a[i - 1] == b[i - 1])) steps++;
cout << steps;`,
  }),
  bronze('usaco-1301', {
    legend: r`Bessie wants to watch videos on Mooloo on $n$ days, $d_1 < d_2 < \ldots < d_n$. She needs a subscription on each of these days.

A subscription for $x$ days in a row costs $x + k$. She can start one on any day and buy as many as she wants. How much must she pay at least?`,
    input: r`The first line contains two integers $n$ and $k$ ($1 \le n \le 10^5$, $1 \le k \le 10^9$).

The second line contains $n$ integers $d_1 < d_2 < \ldots < d_n$ ($1 \le d_i \le 10^{14}$).`,
    output: 'Print the smallest total price.',
    valid: r`
int n = inf.readInt(1, 100000, "n");
inf.readSpace();
inf.readInt(1, 1000000000, "k");
inf.readEoln();
long long last = 0;
for (int i = 0; i < n; i++) {
  if (i) inf.readSpace();
  last = inf.readLong(last + 1, 100000000000000LL, "d");
}
inf.readEoln();`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : kind == 1 ? rnd.next(100, 1000) : 100000;
long long k = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(1, 1000000000) : 9, d = kind == 1 ? rnd.next(1, 1000) : 0;
cout << n << ' ' << k << '\n';
for (int i = 0; i < n; i++) {
  d += rnd.next(1LL, kind == 0 ? 10LL : kind == 1 ? min(2 * k + 2, 90000000000LL) : 14LL);
  cout << d << (i + 1 < n ? ' ' : '\n');
}`,
    runs: [9, 5, 1],
    small: ['1 1000000000\n100000000000000', '2 1\n1 100000000000000', '3 2\n1 4 7', '3 3\n1 4 8'],
    own: [['3 4\n1 3 20', '12', r`She buys the days $1$ to $3$ for $3 + 4$ and the day $20$ for $1 + 4$.`]],
    hint: 'Look at two days that follow each other in the list. She can keep the subscription, or stop and start a new one. What does each choice cost?',
    how: r`The first day costs $1 + k$. For each next day, she either keeps the subscription and pays for all days since the last one, $d_i - d_{i-1}$, or she starts a new one for $1 + k$. The choices do not change each other, so add the smaller price each time.`,
    solution: r`
long long n, k;
cin >> n >> k;
long long total = 0, last = -1e18;
for (int i = 0; i < n; i++) {
  long long d;
  cin >> d;
  total += min(d - last, k + 1);
  last = d;
}
cout << total;`,
  }),
  bronze('usaco-689', {
    legend: r`Cows stand on a field with $n$ rows and $n$ columns. Some of them were tipped over: $1$ is a tipped cow, and $0$ is a cow that stands.

Farmer John has a machine. In one step he chooses a rectangle that starts in the upper left corner of the field, and the machine changes every cow in it: tipped cows stand up, and standing cows are tipped over.

How many steps does he need until all cows stand?`,
    output: 'Print the smallest number of steps.',
    lines: 'n:1..10 | g<n,n>:01',
    gen: r`
int n = kind == 0 ? rnd.next(1, 4) : 10, part = rnd.any(vector<int>{5, 50, 95});
cout << n << '\n';
for (int i = 0; i < n * n; i++) cout << (rnd.next(100) < part ? 1 : 0) << (i % n == n - 1 ? "\n" : "");`,
    runs: [9, 8],
    small: ['1\n1', '1\n0', '3\n001\n111\n111'],
    own: [['2\n11\n10', '3', r`First he changes the first row, and then the first column. Now only the upper left cow is tipped over, and the last step repairs her.`]],
    hint: 'Look at the cow in the lower right corner. Which rectangle changes her?',
    how: r`Only one rectangle has the cow in the last row and the last column: the whole field. So you know if you must use it. Then the next cow has only one rectangle left, and so on. Go from the lower right corner back to the start. Whenever a cow is tipped over, change the rectangle that ends at her and count one step.`,
    solution: r`
int n;
cin >> n;
vector<string> g(n);
for (string &s : g) cin >> s;
int steps = 0;
for (int i = n - 1; i >= 0; i--)
  for (int j = n - 1; j >= 0; j--) {
    if (g[i][j] == '0') continue;
    steps++;
    for (int x = 0; x <= i; x++)
      for (int y = 0; y <= j; y++) g[x][y] = g[x][y] == '0' ? '1' : '0';
  }
cout << steps;`,
  }),
  bronze('usaco-1084', {
    legend: r`Each of $n$ cows has a number. Farmer John puts all cows into groups for a photo. For each group, he adds up the numbers of its cows. The groups stand in a row, and the sums must be even, odd, even, odd, and so on. The first sum must be even.

How many groups can he make?`,
    note: 'There is always at least one way.',
    output: 'Print the largest number of groups.',
    lines: 'n:2..1000 | a[n]:1..100',
    gen: r`
int n = kind == 0 ? rnd.next(2, 9) : 1000, part = rnd.any(vector<int>{0, 20, 50, 80, 100});
vector<int> a(n);
for (int &x : a) x = rnd.next(1, 50) * 2 - (rnd.next(100) < part);
if (all_of(a.begin(), a.end(), [](int x) { return x % 2; }) && n == 1) a[0]++;
cout << n << '\n';
println(a);`,
    runs: [16, 8],
    small: ['2\n1 1', '2\n1 2', '2\n2 2', '3\n1 1 1', '4\n1 1 1 1', '5\n1 1 1 1 1', '6\n1 1 1 1 1 1', '3\n2 2 1'],
    own: [['4\n1 3 5 2', '3', r`One way is $2$, then $1$, then $3$ and $5$ together.`]],
    hint: 'Only even and odd matters. What can you do if there are too many even numbers? And if there are too many odd ones?',
    how: r`Count the even and the odd numbers. If there are more odd ones, put two of them together: they make one even number. Do this until there are not more odd than even ones. If there are too many even ones, just put them together into one group. So the answer is two times the number of odd ones, plus one if there are more even ones.`,
    solution: r`
int n;
cin >> n;
int even = 0, odd = 0;
while (n--) {
  int a;
  cin >> a;
  if (a % 2) odd++;
  else even++;
}
while (odd > even) {
  odd -= 2;
  even++;
}
cout << 2 * odd + (even > odd);`,
  }),
  bronze('usaco-785', {
    legend: r`$n$ cows stood in a row, sorted by height. Some cows can have the same height. Then Bessie left her place and went to another one. The other cows moved a little, so that there is no gap.

Farmer John sorts them again. In one step he swaps two cows, and they can stand anywhere. How many steps does he need?`,
    input: r`The first line contains one integer $n$ ($2 \le n \le 100$).

Each of the next $n$ lines contains one integer from $1$ to $10^6$: the height of a cow, from the first place to the last one.`,
    output: 'Print the smallest number of swaps.',
    lines: 'n:2..100 | n* h:1..10^6',
    gen: r`
int n = kind == 0 ? rnd.next(2, 8) : 100, top = kind == 0 ? 5 : rnd.any(vector<int>{9, 60, 1000000});
vector<int> h(n);
for (int &x : h) x = rnd.next(1, top);
sort(h.begin(), h.end());
int i = rnd.next(0, n - 1), j = rnd.next(0, n - 1), x = h[i];
h.erase(h.begin() + i);
h.insert(h.begin() + j, x);
cout << n << '\n';
for (int x : h) cout << x << '\n';`,
    runs: [12, 9],
    own: [['5\n1\n5\n2\n2\n3', '2', r`Swap $5$ with $3$. The row is $1, 3, 2, 2, 5$. Then swap $3$ with the last $2$.`]],
    hint: 'Compare the row with the sorted row. At how many places are they different?',
    how: r`Sort a copy and count the places where the two rows are different. Each swap can repair one place, and the last swap repairs two. So the answer is this number minus one, or $0$ if there is no difference. Cows with the same height never need a swap with each other.`,
    solution: r`
int n;
cin >> n;
vector<int> h(n);
for (int &x : h) cin >> x;
auto sorted = h;
sort(sorted.begin(), sorted.end());
int different = 0;
for (int i = 0; i < n; i++) different += h[i] != sorted[i];
cout << max(0, different - 1);`,
  }),
  bronze('usaco-1467', {
    legend: r`Bessie took two photos of the sky, each with $n \times n$ pixels. Between the photos, every star moved $a$ pixels to the right and $b$ pixels down. Some stars disappeared: they left the picture, or a cloud came. No new stars appeared.

Then she put the two photos on top of each other. A pixel is

- \`W\` (white) if no photo has a star there,
- \`G\` (gray) if exactly one photo has a star there,
- \`B\` (black) if both photos have a star there.

She lost the photos. How many stars were there at least in the first one?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 1000$), the number of test cases.

Each test case starts with a line with three integers $n$, $a$ and $b$ ($1 \le n \le 1000$, $0 \le a, b \le n$). Each of the next $n$ lines contains $n$ letters: the picture with both photos.

The sum of $n^2$ over all test cases is at most $10^7$.`,
    output: r`For each test case, print the smallest number of stars in the first photo, or $-1$ if the picture is not possible.`,
    valid: r`
int t = inf.readInt(1, 1000, "t"), all = 0;
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 1000, "n");
  inf.readSpace();
  inf.readInt(0, n, "a");
  inf.readSpace();
  inf.readInt(0, n, "b");
  inf.readEoln();
  ensuref((all += n * n) <= 10000000, "the pictures are too large");
  for (int i = 0; i < n; i++) {
    ensuref((int)inf.readToken("[WGB]{1,1000}", "row").size() == n, "a row has a wrong length");
    inf.readEoln();
  }
}`,
    gen: r`
int t = kind == 0 ? 300 : kind == 1 ? 12 : 1;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 5) : kind == 1 ? rnd.next(20, 100) : 500;
  int a = rnd.next(0, kind == 0 ? min(n, 2) : 4), b = rnd.next(0, kind == 0 ? min(n, 2) : 4), part = rnd.next(20, 95), stay = rnd.next(50, 100);
  vector<vector<int>> count(n, vector<int>(n));
  for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) {
      if (rnd.next(100) >= part) continue;
      count[i][j]++;
      if (i + b < n && j + a < n && rnd.next(100) < stay) count[i + b][j + a]++;
    }
  if (rnd.next(3) == 0) count[rnd.next(0, n - 1)][rnd.next(0, n - 1)] = rnd.next(0, 2);
  cout << n << ' ' << a << ' ' << b << '\n';
  for (auto &row : count) {
    for (int x : row) cout << "WGB"[x];
    cout << '\n';
  }
}`,
    runs: [7, 5, 1],
    own: [['3\n3 1 0\nGBG\nWWW\nWWG\n2 0 0\nWB\nBG\n2 0 1\nWW\nWB', '3\n3\n-1', r`In the first test case, the first two pixels of row $1$ had a star, and one star was in row $3$. In the second one the stars do not move, so every pixel that is not white had a star. In the last one, no star could move to the black pixel.`]],
    hint: r`A star only moves along one line: from a pixel to the pixel $a$ to the right and $b$ down. When can a gray pixel be a star of the second photo?`,
    how: r`Go through the pixels from the upper left to the lower right. For each one, find the smallest number of stars on its line so far, once if the first photo has a star here and once if not. A star in the second photo needs a star of the first photo one step back. A black pixel has a star in both photos. A gray one has a star in the first photo only, or in the second photo only. At the end, add up the best numbers of all lines. If $a = b = 0$, count all pixels that are not white.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int n, a, b;
  cin >> n >> a >> b;
  vector<string> g(n);
  for (string &s : g) cin >> s;
  const int no = 1e9;
  vector<vector<int>> with(n, vector<int>(n)), without = with;
  long long total = 0;
  for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) {
      if (a == 0 && b == 0) {
        total += g[i][j] != 'W';
        continue;
      }
      int yes = no, free = 0;
      if (i >= b && j >= a) yes = with[i - b][j - a], free = without[i - b][j - a];
      int best = min(yes, free);
      if (g[i][j] == 'W') with[i][j] = no, without[i][j] = best;
      if (g[i][j] == 'G') with[i][j] = min(no, best + 1), without[i][j] = yes;
      if (g[i][j] == 'B') with[i][j] = min(no, yes + 1), without[i][j] = no;
      if (i + b >= n || j + a >= n) total += min(with[i][j], without[i][j]);
    }
  cout << (total >= no ? -1 : total) << '\n';
}`,
  }),
  bronze('usaco-1565', {
    legend: r`Farmer John needs milk, and the shop has $n$ offers. Offer $i$ is $2^{i-1}$ buckets of milk for $a_i$ dollars. So the offers have $1, 2, 4, 8, \ldots$ buckets. He can take each offer as often as he wants.

There are $q$ questions. In each one, he needs at least $x$ buckets. What is the smallest price?`,
    input: r`The first line contains two integers $n$ and $q$ ($1 \le n \le 10^5$, $1 \le q \le 10^4$).

The second line contains $n$ integers $a_1 < a_2 < \ldots < a_n$ ($1 \le a_i \le 10^9$).

Each of the next $q$ lines contains one integer $x$ ($1 \le x \le 10^9$).`,
    output: 'Print the answer to each question on its own line. It can be larger than an `int`.',
    valid: r`
int n = inf.readInt(1, 100000, "n");
inf.readSpace();
int q = inf.readInt(1, 10000, "q");
inf.readEoln();
int last = 0;
for (int i = 0; i < n; i++) {
  if (i) inf.readSpace();
  last = inf.readInt(last + 1, 1000000000, "a");
}
inf.readEoln();
while (q--) {
  inf.readInt(1, 1000000000, "x");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : kind == 1 ? rnd.next(5, 31) : 31, q = kind == 0 ? 40 : kind == 1 ? 1000 : 10000;
vector<int> a;
long long at = rnd.next(1, 20);
if (kind == 3) n = 50000;
for (int i = 0; i < n; i++) {
  a.push_back(at);
  long long more = rnd.next(3) == 0 ? 3 * at : kind == 1 && rnd.next(2) ? at / 4 : at;
  at += rnd.next(1LL, max(1LL, more));
  if (kind == 3) at = a.back() + 1;
  at = min(at, 1000000000LL - 31 + i);
  at = max(at, (long long)a.back() + 1);
}
cout << n << ' ' << q << '\n';
println(a);
while (q--) cout << (kind == 0 ? rnd.next(1, 60) : rnd.wnext(1, 1000000000, rnd.next(-3, 0))) << '\n';`,
    runs: [9, 6, 1, 1],
    small: ['1 2\n1000000000\n1000000000\n1', '3 3\n1 100 101\n2\n3\n4'],
    own: [['3 2\n10 12 20\n3\n5', '20\n30', r`For $3$ buckets, the offer with $4$ buckets is the cheapest way. For $5$ buckets, he takes $4$ and $1$.`]],
    hint: r`First find the best price for exactly $2^i$ buckets. Two offers with $2^{i-1}$ buckets can be cheaper. Then think about the binary digits of $x$.`,
    how: r`First make the prices better: $a_{i+1}$ can never be worse than $2 a_i$. Do this for all powers up to $2^{31}$. Larger offers never help. Then go through the binary digits of $x$ from the lowest to the highest and keep the best price for the digits so far. If a digit is $1$, add the price of this power. After each digit, compare with buying one offer of the next power instead of everything below it.`,
    solution: r`
int n, q;
cin >> n >> q;
vector<long long> a(32, 1e18);
for (int i = 0; i < n; i++) {
  long long price;
  cin >> price;
  if (i < 32) a[i] = price;
}
for (int i = 1; i < 32; i++) a[i] = min(a[i], 2 * a[i - 1]);
while (q--) {
  int x;
  cin >> x;
  long long price = 0;
  for (int i = 0; i < 31; i++) {
    if (x >> i & 1) price += a[i];
    price = min(price, a[i + 1]);
  }
  cout << price << '\n';
}`,
  }),
  bronze('usaco-832', {
    legend: r`Farmer John milks $n$ cows every morning, one after another. Some of them have a fixed order: there is a list of $m$ cows, and they must be milked in the order of the list. Other cows can come between them. Also, $k$ cows must be milked at a fixed place, for example "cow $5$ is the second one".

Cow $1$ is ill, and he wants to milk her as early as possible. At which place can she be?`,
    input: r`The first line contains three integers $n$, $m$ and $k$ ($2 \le n \le 100$, $1 \le m, k < n$).

The second line contains $m$ different cows: the list with the fixed order.

Each of the next $k$ lines contains two integers $c$ and $p$: cow $c$ must be milked at place $p$. All these cows are different, and all places are different.

There is always an order that follows all rules.`,
    output: r`Print the earliest place for cow $1$.`,
    valid: r`
int n = inf.readInt(2, 100, "n");
inf.readSpace();
int m = inf.readInt(1, n - 1, "m");
inf.readSpace();
int k = inf.readInt(1, n - 1, "k");
inf.readEoln();
auto list = inf.readInts(m, 1, n, "list");
inf.readEoln();
ensuref((int)set<int>(list.begin(), list.end()).size() == m, "a cow is twice in the list");
set<int> cows, places;
while (k--) {
  ensuref(cows.insert(inf.readInt(1, n, "c")).second, "a cow has two places");
  inf.readSpace();
  ensuref(places.insert(inf.readInt(1, n, "p")).second, "a place has two cows");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(2, 7) : 100;
int m = rnd.next(1, n - 1), k = rnd.next(1, kind == 2 ? n - 1 : max(1, n / 3));
auto order = rnd.perm(n, 1);
auto list = rnd.distinct(m, 0, n - 1), fixed = rnd.distinct(k, 0, n - 1);
sort(list.begin(), list.end());
cout << n << ' ' << m << ' ' << k << '\n';
for (int i = 0; i < m; i++) cout << order[list[i]] << (i + 1 < m ? ' ' : '\n');
for (int p : fixed) cout << order[p] << ' ' << p + 1 << '\n';`,
    runs: [14, 6, 6],
    own: [['4 2 1\n2 3\n2 1', '2', r`Cow $2$ must be the first one. Then cow $1$ can come.`]],
    hint: r`There are only $100$ places for cow $1$. How do you check one of them?`,
    how: r`Try the places from $1$ to $n$ for cow $1$. For each one, check if the list still fits: go through the list and give each cow the first possible place after the cow before her. If a cow has a fixed place, it must be after the last one. The first place that works is the answer.`,
    solution: r`
int main() {
  int n, m, k;
  cin >> n >> m >> k;
  vector<int> list(m), at(n + 1), who(n + 1);
  for (int &c : list) cin >> c;
  while (k--) {
    int c, p;
    cin >> c >> p;
    at[c] = p;
    who[p] = c;
  }
  if (at[1]) {
    cout << at[1];
    return 0;
  }
  for (int p = 1; p <= n; p++) {
    if (who[p]) continue;
    auto place = at, cow = who;
    place[1] = p;
    cow[p] = 1;
    int last = 0;
    bool good = true;
    for (int c : list) {
      if (place[c]) {
        good &= place[c] > last;
        last = place[c];
      } else {
        last++;
        while (last <= n && cow[last]) last++;
        good &= last <= n;
      }
    }
    if (good) {
      cout << p;
      return 0;
    }
  }
}`,
  }),
  bronze('usaco-1227', {
    legend: r`$n$ cows stand in a row, and $n$ is even. Each one is a Guernsey (\`G\`) or a Holstein (\`H\`). Farmer John wants as many Guernseys as possible at the even places $2, 4, 6, \ldots$

In one step, he chooses an even number $k$ and turns around the order of the first $k$ cows. How many steps does he need to get the best possible row?`,
    input: r`The first line contains one even integer $n$ ($2 \le n \le 2 \cdot 10^5$).

The second line contains $n$ letters, \`G\` or \`H\`.`,
    output: 'Print the smallest number of steps.',
    lines: 'n:2..200000 ?n%2==0 | s<n>:GH',
    gen: r`
int n = 2 * (kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(50, 500) : 100000), run = kind == 0 ? 2 : rnd.next(1, 12);
string s;
while (s.size() < n) {
  string pair = rnd.any(vector<string>{"GH", "HG", "GG", "HH"});
  for (int k = rnd.next(1, run); k > 0 && s.size() < n; k--) s += pair;
}
if (kind == 3) for (int i = 0; i < n; i += 2) s[i] = i % 4 ? 'G' : 'H', s[i + 1] = i % 4 ? 'H' : 'G';
cout << n << '\n' << s << '\n';`,
    runs: [12, 5, 2, 1],
    small: ['2\nGH', '2\nHG', '2\nGG', '8\nGGGHHGHH', '4\nHHGG'],
    own: [['6\nGHHGHG', '1', r`Turn around the first two cows. The row becomes \`HGHGHG\`.`]],
    hint: r`Look at the row as pairs: places $1$ and $2$, places $3$ and $4$, and so on. Which pairs matter?`,
    how: r`A pair \`GG\` or \`HH\` never matters. A pair \`HG\` is good and \`GH\` is bad. If you turn around the first $k$ cows, every pair in this part changes from good to bad or from bad to good. So forget the pairs that do not matter, and write down groups of equal pairs. Each step can remove one border between a good and a bad group, and a bad group at the end needs one more step. So count the borders, and add $1$ if the last pair that matters is bad.`,
    solution: r`
int n;
string s;
cin >> n >> s;
int steps = 0;
char last = 'H';
for (int i = n - 2; i >= 0; i -= 2) {
  if (s[i] == s[i + 1]) continue;
  if (s[i] != last) steps++;
  last = s[i];
}
cout << steps;`,
  }),
  bronze('usaco-1323', {
    legend: r`Bessie and Elsie write a text together. Bessie writes only \`B\`, and Elsie writes only \`E\`. The fun of a text is the number of places where two equal letters stand next to each other. For example, \`BBEEE\` has the fun $3$.

Farmer John looks at the text and can not read some letters. He writes \`F\` for each of them, and it can be a \`B\` or an \`E\`. Which numbers for the fun are possible?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 2 \cdot 10^5$).

The second line contains $n$ letters: \`B\`, \`E\` or \`F\`.`,
    output: 'First print how many different numbers are possible. Then print these numbers from the smallest to the largest, one per line.',
    lines: 'n:1..200000 | s<n>:BEF',
    gen: r`
int n = kind == 0 ? rnd.next(1, 9) : kind == 1 ? rnd.next(100, 1000) : 200000, gap = kind == 0 ? 3 : rnd.any(vector<int>{2, 9, 60});
string s;
while (s.size() < n) {
  s += string(rnd.next(0, gap), 'F');
  for (int k = rnd.next(1, 3); k > 0; k--) s += rnd.any(string("BE"));
}
s.resize(n);
if (kind == 0 && rnd.next(2)) s[0] = 'F';
cout << n << '\n' << s << '\n';`,
    runs: [14, 6, 1],
    small: ['1\nF', '1\nB', '4\nFFFF', '5\nBFFFE', '5\nBFFFB', '4\nBFFE', '4\nBFFB', '3\nFFB', '6\nFBFFEF', '2\nBE'],
    own: [['3\nBFE', '1\n1', r`The text is \`BBE\` or \`BEE\`. Both have the fun $1$.`]],
    hint: r`Look at one group of \`F\` between two known letters. What are the smallest and the largest fun there? Which numbers between them are possible?`,
    how: r`Look at a group of $k$ letters \`F\`. At the start or at the end of the text, it can add every number from $0$ to $k$. Between two known letters, there are $k + 1$ places. The largest number is $k + 1$ if the two letters are equal, and $k$ if not. Changing one letter always changes the fun by $0$ or $2$, so every second number down to $0$ or $1$ is possible. Add up the smallest and the largest numbers. If there is a group at the start or at the end, all numbers between them are possible, otherwise every second one. If all letters are \`F\`, the answer is $0$ to $n - 1$.`,
    solution: r`
int main() {
  int n;
  string s;
  cin >> n >> s;
  int first = s.find_first_not_of('F'), low = 0, high = 0, step = 2;
  if (first == -1) {
    high = n - 1;
    step = 1;
  } else {
    int last = first;
    for (int i = first + 1; i < n; i++) {
      if (s[i] == 'F') continue;
      int k = i - last - 1, most = s[i] == s[last] ? k + 1 : k;
      high += most;
      low += most % 2;
      last = i;
    }
    int ends = first + n - 1 - last;
    high += ends;
    if (ends) step = 1;
  }
  cout << (high - low) / step + 1 << '\n';
  for (int x = low; x <= high; x += step) cout << x << '\n';
}`,
  }),
  bronze('usaco-989', {
    legend: r`Bessie runs a race of $k$ meters. She starts with the speed $0$. In each second she can first make her speed larger by $1$, make it smaller by $1$, or keep it. Then she runs for one second with this speed. Her speed can never be below $0$.

She needs a whole number of seconds until she has run at least $k$ meters. When she reaches the finish, her speed must be at most $x$. How many seconds does she need? There are $n$ questions with different values of $x$.`,
    input: r`The first line contains two integers $k$ and $n$ ($1 \le k \le 10^9$, $1 \le n \le 1000$).

Each of the next $n$ lines contains one integer $x$ ($1 \le x \le 10^5$).`,
    output: 'For each question, print the smallest number of seconds on its own line.',
    lines: 'k:1..10^9 n:1..1000 | n* x:1..100000',
    gen: r`
int k = kind == 0 ? rnd.next(1, 30) : kind == 1 ? rnd.next(1000, 1000000) : 1000000000 - rnd.next(0, 9), n = kind == 0 ? 8 : kind == 1 ? 100 : 1000;
cout << k << ' ' << n << '\n';
while (n--) cout << rnd.next(1, kind == 0 ? 7 : kind == 1 ? 1200 : rnd.any(vector<int>{50, 40000, 100000})) << '\n';`,
    runs: [10, 5, 2],
    own: [['6 2\n1\n3', '4\n3', r`With $x = 1$ she runs $1$, $2$, $2$ and $1$ meters. With $x = 3$ she runs $1$, $2$ and $3$ meters.`]],
    hint: 'She gets faster first, and then slower if she has to. What does her speed look like, second by second?',
    how: r`Build the race from both ends. The start has the speeds $1, 2, 3, \ldots$ The end has the speeds $x, x + 1, \ldots$ when you look at it from the back. Go through the speeds $s = 1, 2, \ldots$ and add $s$ to the start part. If $s \ge x$, add $s$ to the end part too. Each speed that you add is one second. Stop as soon as both parts together have $k$ meters. This takes at most about $45\,000$ steps, because the sum grows like $s^2 / 2$.`,
    solution: r`
int k, n;
cin >> k >> n;
while (n--) {
  int x;
  cin >> x;
  long long way = 0;
  int time = 0;
  for (int s = 1; way < k; s++) {
    way += s;
    time++;
    if (s >= x && way < k) {
      way += s;
      time++;
    }
  }
  cout << time << '\n';
}`,
  }),
]
