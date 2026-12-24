import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('usaco-893', {
    legend: r`Bessie thinks of one of $n$ animals, and Elsie must guess it. She asks questions like "Does it have fur?", and each question is about one feature. She knows the features of all animals.

Elsie stops as soon as only one animal is possible. So after her last question, exactly one animal is left. She never asks about the same feature twice. What is the largest number of times that Bessie can answer "yes"?`,
    input: r`The first line contains one integer $n$ ($2 \le n \le 100$).

Each of the next $n$ lines describes an animal: its name, an integer $k$ ($1 \le k \le 100$), and then $k$ different features. Names and features have from $1$ to $20$ lowercase letters.

All names are different. No two animals have exactly the same features.`,
    output: 'Print the largest number of "yes" answers.',
    valid: r`
int n = inf.readInt(2, 100, "n");
inf.readEoln();
set<string> names;
set<set<string>> animals;
while (n--) {
  ensuref(names.insert(inf.readToken("[a-z]{1,20}", "name")).second, "two animals have the same name");
  inf.readSpace();
  int k = inf.readInt(1, 100, "k");
  set<string> all;
  while (k--) {
    inf.readSpace();
    ensuref(all.insert(inf.readToken("[a-z]{1,20}", "feature")).second, "the same feature twice");
  }
  ensuref(animals.insert(all).second, "two animals are the same");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(2, 5) : kind == 1 ? 30 : 100, all = kind == 0 ? 5 : kind == 1 ? 12 : 105;
set<string> words;
while (words.size() < n + all) words.insert(rnd.next("[a-z]{2,4}"));
vector<string> w(words.begin(), words.end());
shuffle(w.begin(), w.end());
set<vector<int>> used;
cout << n << '\n';
while (used.size() < n) {
  auto pick = rnd.distinct(kind == 2 ? rnd.next(85, 100) : rnd.next(1, all - 1), 0, all - 1);
  sort(pick.begin(), pick.end());
  if (!used.insert(pick).second) continue;
  shuffle(pick.begin(), pick.end());
  cout << w[used.size() - 1] << ' ' << pick.size();
  for (int x : pick) cout << ' ' << w[n + x];
  cout << '\n';
}`,
    runs: [8, 5, 2],
    samples: [
      ['3\ncat 2 furry small\ndog 3 furry loud small\nfish 1 wet', '3', 'Elsie asks about \\`furry\\`, \\`small\\` and \\`loud\\`, and Bessie always says yes. After two answers it can still be the cat or the dog. The third answer decides.'],
    ],
    hint: 'Before the last question, at least two animals are still possible. What do they have in common?',
    how: 'Before the last "yes", two animals are still possible, so every "yes" so far is about a feature that both have. The last question can add one more. So find the pair of animals with the most common features and add $1$.',
    solution: r`
int n;
cin >> n;
vector<set<string>> has(n);
for (auto &s : has) {
  string word;
  int k;
  cin >> word >> k;
  while (k--) {
    cin >> word;
    s.insert(word);
  }
}
int best = 0;
for (int i = 0; i < n; i++)
  for (int j = 0; j < i; j++) {
    int both = 0;
    for (auto &word : has[i]) both += has[j].count(word);
    best = max(best, both);
  }
cout << best + 1;`,
  }),
  bronze('usaco-739', {
    legend: r`There are $n$ cows with spots and $n$ cows without spots. The genome of each cow is a text with $m$ letters, and every letter is \`A\`, \`C\`, \`G\` or \`T\`.

Farmer John chooses three different positions and reads the three letters there. The choice is good if they always tell him the kind of the cow: no cow with spots has the same three letters as a cow without spots.

How many ways are there to choose three good positions?`,
    input: r`The first line contains two integers $n$ and $m$ ($1 \le n \le 500$, $3 \le m \le 50$).

The next $n$ lines contain the genomes of the cows with spots. After them, $n$ lines contain the genomes of the cows without spots.`,
    output: 'Print the number of good choices. The order of the positions does not matter.',
    lines: 'n:1..500 m:3..50 | g<2n,m>:ACGT',
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : 500, m = kind == 0 ? rnd.next(3, 8) : 50;
auto spot = rnd.distinct(3, 0, m - 1);
vector<string> all[2];
int step = rnd.next(1, 3);
while (all[0].size() < n || all[1].size() < n) {
  string s;
  for (int i = 0; i < m; i++) s += "ACGT"[rnd.next(0, 3)];
  int sum = 0;
  for (int i : spot) sum = sum * step + (s[i] == 'A' ? 0 : s[i] == 'C' ? 1 : s[i] == 'G' ? 2 : 3);
  if (all[sum % 2].size() < n) all[sum % 2].push_back(s);
}
cout << n << ' ' << m << '\n';
for (auto &list : all)
  for (string &s : list) cout << s << '\n';`,
    runs: [9, 4],
    samples: [['2 3\nAAA\nCCC\nAAC\nCCA', '1', r`There is only one way to choose three positions. The cows with spots have \`AAA\` and \`CCC\`, and the others have \`AAC\` and \`CCA\`.`]],
    hint: r`There are at most $19\,600$ ways to choose the positions. How fast must one check be?`,
    how: r`Three letters give only $64$ different codes. For each choice, mark the codes of the cows with spots, and look if a cow without spots has a marked code. That is about $20$ million steps.`,
    solution: r`
int n, m;
cin >> n >> m;
vector<string> g(2 * n);
for (string &s : g) {
  cin >> s;
  for (char &c : s) c = string("ACGT").find(c);
}
int good = 0;
for (int a = 0; a < m; a++)
  for (int b = a + 1; b < m; b++)
    for (int c = b + 1; c < m; c++) {
      bool spots[64] = {}, clean = true;
      for (int i = 0; i < 2 * n; i++) {
        int code = g[i][a] * 16 + g[i][b] * 4 + g[i][c];
        if (i < n) spots[code] = true;
        else clean &= !spots[code];
      }
      good += clean;
    }
cout << good;`,
  }),
  bronze('usaco-617', {
    legend: r`There are $n$ cows on a map. The coordinates of every cow are odd numbers from $1$ to $b$.

Farmer John builds two long fences: one from the bottom to the top at $x = p$, and one from left to right at $y = q$. Both $p$ and $q$ are even, so no cow is on a fence. The fences split the map into four parts.

Let $m$ be the number of cows in the fullest part. Make $m$ as small as possible.`,
    output: r`Print the smallest possible $m$.`,
    lines: 'n:1..100 b:1..10^6 | n* x:1..b y:1..b ?x%2==1&&y%2==1',
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : 100, b = kind == 0 ? 11 : kind == 1 ? 31 : 1000000;
cout << n << ' ' << b << '\n';
while (n--) {
  int x = rnd.next(0, (b - 1) / 2) * 2 + 1, y = rnd.next(0, (b - 1) / 2) * 2 + 1;
  if (kind == 3) y = (x + rnd.next(0, 2000)) % 500000 * 2 + 1;
  cout << x << ' ' << y << '\n';
}`,
    runs: [9, 4, 2, 2],
    samples: [['4 10\n1 1\n3 5\n7 3\n9 9', '1', r`With $x = 6$ and $y = 4$, every part has one cow.`]],
    hint: 'A fence can move until it is right next to a cow. How many places are left to try?',
    how: r`It is enough to try the fences $p = x_i + 1$ and $q = y_j + 1$. For each of the $n^2$ choices, count the cows in the four parts. That is $n^3 = 10^6$ steps.`,
    solution: r`
int n, b;
cin >> n >> b;
vector<int> x(n), y(n);
for (int i = 0; i < n; i++) cin >> x[i] >> y[i];
int best = n;
for (int p : x)
  for (int q : y) {
    int part[4] = {};
    for (int i = 0; i < n; i++) part[(x[i] > p) * 2 + (y[i] > q)]++;
    best = min(best, *max_element(part, part + 4));
  }
cout << best;`,
  }),
  bronze('usaco-619', {
    legend: r`There are $n$ cows on a map. The coordinates of every cow are odd numbers.

Farmer John builds two long fences: one from the bottom to the top at $x = p$, and one from left to right at $y = q$. Both $p$ and $q$ are even, so no cow is on a fence. The fences split the map into four parts.

Let $m$ be the number of cows in the fullest part. Make $m$ as small as possible. This is the harder version: there are up to $1000$ cows.`,
    output: r`Print the smallest possible $m$.`,
    lines: 'n:1..1000 | n* x:1..10^6 y:1..10^6 ?x%2==1&&y%2==1',
    gen: r`
int n = kind == 0 ? rnd.next(1, 9) : 1000, top = kind == 0 ? 5 : kind == 1 ? 40 : 499999;
cout << n << '\n';
while (n--) {
  int x = rnd.next(0, top), y = rnd.next(0, top);
  if (kind == 3) y = (x + rnd.next(0, 9000)) % 500000;
  cout << 2 * x + 1 << ' ' << 2 * y + 1 << '\n';
}`,
    runs: [9, 4, 3, 2],
    samples: [['5\n1 1\n3 3\n5 5\n7 7\n9 1', '2', r`With $x = 6$ and $y = 4$, the parts have $2$, $1$, $1$ and $1$ cows.`]],
    hint: r`Fix the fence $y = q$. What changes when the other fence moves to the right past one cow?`,
    how: r`Sort the cows by $x$. For each fence $q = y_j + 1$, count the cows above and below it. Then move the other fence from left to right and move each cow that it passes from the right side to the left side. This takes $n^2$ steps in total. Cows with the same $x$ must move together.`,
    solution: r`
int n;
cin >> n;
vector<pair<int, int>> cows(n);
for (auto &[x, y] : cows) cin >> x >> y;
sort(cows.begin(), cows.end());
int best = n;
for (auto [skip, q] : cows) {
  int left[2] = {}, right[2] = {};
  for (auto [x, y] : cows) right[y > q]++;
  for (int i = 0; i < n; i++) {
    auto [x, y] = cows[i];
    left[y > q]++;
    right[y > q]--;
    if (i + 1 < n && cows[i + 1].first == x) continue;
    best = min(best, max({left[0], left[1], right[0], right[1]}));
  }
}
cout << best;`,
    wrong: [r`
int n;
cin >> n;
vector<int> x(n), y(n);
for (int i = 0; i < n; i++) cin >> x[i] >> y[i];
sort(x.begin(), x.end());
sort(y.begin(), y.end());
cout << (n + 3) / 4;`],
  }),
  bronze('usaco-1203', {
    legend: r`Bessie sleeps in class. The list $a_1, a_2, \ldots, a_n$ says how many hours she slept in each of $n$ classes.

Elsie wants to change the list so that all numbers in it are equal. In one step she can take two numbers next to each other and replace them with their sum. How many steps does she need?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 10$), the number of test cases.

Each test case has two lines. The first one contains one integer $n$ ($1 \le n \le 10^5$). The second one contains $n$ integers $a_1, \ldots, a_n$ ($0 \le a_i \le 10^6$).

In each test case, the sum of all $a_i$ is at most $10^6$. The sum of $n$ over all test cases is at most $10^5$.`,
    output: 'For each test case, print the smallest number of steps on its own line.',
    valid: r`
int t = inf.readInt(1, 10, "t"), all = 0;
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 100000, "n");
  inf.readEoln();
  auto a = inf.readInts(n, 0, 1000000, "a");
  inf.readEoln();
  ensuref(accumulate(a.begin(), a.end(), 0LL) <= 1000000, "the sum is too large");
  ensuref((all += n) <= 100000, "the lists are too long");
}`,
    gen: r`
int t = kind == 2 ? 2 : 10;
cout << t << '\n';
while (t--) {
  int goal = kind == 0 ? rnd.next(0, 5) : kind == 1 ? rnd.next(1, 60) : rnd.next(5, 40);
  int blocks = kind == 0 ? rnd.next(1, 4) : kind == 1 ? rnd.next(1, 150) : 8000;
  vector<int> a;
  while (blocks--) {
    int left = goal;
    while (left > 0) {
      int x = rnd.next(0, min(left, rnd.next(1, goal)));
      a.push_back(x);
      left -= x;
    }
    if (rnd.next(4) == 0) a.push_back(0);
  }
  if (a.empty()) a.push_back(0);
  if (a.size() > 50000) a.resize(50000);
  if (kind == 0 && rnd.next(3) == 0) a[rnd.next(0, (int)a.size() - 1)]++;
  cout << a.size() << '\n';
  println(a);
}`,
    runs: [9, 5, 2],
    small: ['3\n1\n0\n4\n0 0 0 0\n1\n7', '2\n5\n1 1 1 1 1\n3\n1 2 4', '2\n3\n0 0 5\n4\n0 5 0 5'],
    samples: [['2\n4\n1 2 3 3\n3\n5 5 5', '1\n0', r`Replace $1$ and $2$ with $3$. The second list is already fine.`]],
    hint: r`If $k$ numbers are left at the end, how large is each of them? How many steps did it take?`,
    how: r`At the end there are $k$ equal numbers, so each one is $s / k$, where $s$ is the sum of the list, and it takes $n - k$ steps. Try $k = n, n - 1, \ldots$ but only if $k$ divides $s$. To check a value, go through the list and add up numbers until you reach it exactly. A number up to $10^6$ has at most $240$ divisors, so this is fast enough.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int n, sum = 0;
  cin >> n;
  vector<int> a(n);
  for (int &x : a) {
    cin >> x;
    sum += x;
  }
  for (int k = n; k >= 1; k--) {
    if (sum % k) continue;
    int goal = sum / k, now = 0;
    bool good = true;
    for (int x : a) {
      now += x;
      if (now > goal) {
        good = false;
        break;
      }
      if (now == goal) now = 0;
    }
    if (good) {
      cout << n - k << '\n';
      break;
    }
  }
}`,
  }),
  bronze('usaco-1469', {
    legend: r`There are $n$ cows in a row, and the cow in place $i$ has the species $a_i$. A vet will check them, and in place $i$ she only checks a cow if its species is $b_i$.

Before that, Farmer John chooses two places $l \le r$ and turns the part from $l$ to $r$ around, so the cows there stand in the opposite order. He does this exactly once.

For each number $c$ from $0$ to $n$, find how many ways to choose $l$ and $r$ lead to exactly $c$ checked cows.`,
    output: r`Print $n + 1$ lines: the number of ways for $c = 0, 1, \ldots, n$.`,
    lines: 'n:1..7500 | a[n]:1..n | b[n]:1..n',
    gen: r`
int n = kind == 0 ? rnd.next(1, 8) : kind == 1 ? rnd.next(50, 300) : 7500, top = min(n, rnd.next(1, 4));
vector<int> a(n), b(n);
for (int i = 0; i < n; i++) a[i] = rnd.next(1, top), b[i] = kind == 2 && rnd.next(3) ? a[i] : rnd.next(1, top);
cout << n << '\n';
println(a);
println(b);`,
    runs: [9, 5, 2],
    samples: [['3\n1 2 3\n3 2 1', '2\n3\n0\n1', r`If he turns the whole row around, all three cows are checked. If $l = r$, nothing moves and one cow is checked. The other two ways lead to $0$.`]],
    hint: r`Look at two parts with the same middle, from $l$ to $r$ and from $l - 1$ to $r + 1$. How many cows stand in a different place?`,
    how: r`First count the checked cows without any change. Then take every possible middle and make the part wider step by step. Each step moves only the two cows at its ends: the cow from $l$ goes to $r$ and the cow from $r$ goes to $l$. So the count changes only at these two places. There are about $n^2 / 2$ parts, and each one takes a constant time.`,
    solution: r`
int n;
cin >> n;
vector<int> a(n), b(n), ways(n + 1);
for (int &x : a) cin >> x;
for (int &x : b) cin >> x;
int start = 0;
for (int i = 0; i < n; i++) start += a[i] == b[i];
for (int middle = 0; middle < 2 * n - 1; middle++) {
  int l = middle / 2, r = (middle + 1) / 2, now = start;
  while (l >= 0 && r < n) {
    now += (a[l] == b[r]) + (a[r] == b[l]) - (a[l] == b[l]) - (a[r] == b[r]);
    ways[now]++;
    l--, r++;
  }
}
for (int x : ways) cout << x << '\n';`,
    wrong: [r`
int n;
cin >> n;
vector<int> a(n), b(n), ways(n + 1);
for (int &x : a) cin >> x;
for (int &x : b) cin >> x;
for (int l = 0; l < n; l++)
  for (int r = l; r < n; r++) {
    int now = 0;
    for (int i = 0; i < n; i++) now += (i < l || i > r ? a[i] : a[l + r - i]) == b[i];
    ways[now]++;
  }
for (int x : ways) cout << x << '\n';`],
  }),
  bronze('usaco-569', {
    legend: r`$n$ friends were at a party with $m$ kinds of milk. Exactly one kind was bad. Everybody who drinks it gets sick later, but not at the same moment.

You know who drank what and when, and you know when some friends got sick. If a friend got sick at time $t$, then she drank the bad milk before time $t$.

Farmer John buys medicine for everybody who drank the bad milk, also for the friends who are not sick yet. But he does not know which milk is bad. How many portions does he need to be safe?`,
    input: r`The first line contains four integers $n$, $m$, $d$ and $s$ ($1 \le n, m \le 50$, $1 \le d \le 1000$, $1 \le s \le n$).

Each of the next $d$ lines contains three integers $p$, $k$ and $t$: friend $p$ drank milk $k$ at time $t$ ($1 \le t \le 100$).

Each of the next $s$ lines contains two integers $p$ and $t$: friend $p$ got sick at time $t$ ($1 \le t \le 100$). Every friend is in this list at most once.

At least one kind of milk fits all the facts.`,
    output: 'Print the number of portions.',
    lines: 'n:1..50 m:1..50 d:1..1000 s:1..n | d* p:1..n k:1..m t:1..100 | s* q:1..n u:1..100 ?seen.insert({q}).second',
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : 50, m = kind == 0 ? rnd.next(1, 4) : kind == 1 ? 50 : 8, d = kind == 0 ? rnd.next(1, 12) : kind == 1 ? 1000 : 200;
int bad = rnd.next(1, m);
map<int, int> first;
vector<array<int, 3>> drinks(d);
for (int i = 0; i < d; i++) {
  int p = rnd.next(1, n), k = i ? rnd.next(1, m) : bad, t = rnd.next(1, i ? 100 : 60);
  drinks[i] = {p, k, t};
  if (k == bad && t < 100) first[p] = first.count(p) ? min(first[p], t) : t;
}
shuffle(drinks.begin(), drinks.end());
vector<pair<int, int>> sick(first.begin(), first.end());
shuffle(sick.begin(), sick.end());
sick.resize(rnd.next(1, min((int)sick.size(), kind == 1 ? 50 : 3)));
cout << n << ' ' << m << ' ' << d << ' ' << sick.size() << '\n';
for (auto [p, k, t] : drinks) cout << p << ' ' << k << ' ' << t << '\n';
for (auto [p, t] : sick) cout << p << ' ' << rnd.next(t + 1, min(100, t + 20)) << '\n';`,
    runs: [9, 3, 5],
    samples: [['3 2 4 1\n1 1 1\n1 2 5\n2 1 3\n3 2 4\n1 2', '2', r`Friend $1$ got sick at time $2$. Before that, she drank only milk $1$. Friends $1$ and $2$ drank it.`]],
    hint: 'Try each kind of milk. Can it be the bad one?',
    how: 'A kind of milk can be bad if every sick friend drank it before she got sick. For each such kind, count the different friends who drank it. The answer is the largest count.',
    solution: r`
int n, m, d, s;
cin >> n >> m >> d >> s;
vector<vector<int>> first(n + 1, vector<int>(m + 1, 1000));
while (d--) {
  int p, k, t;
  cin >> p >> k >> t;
  first[p][k] = min(first[p][k], t);
}
vector<bool> bad(m + 1, true);
while (s--) {
  int p, t;
  cin >> p >> t;
  for (int k = 1; k <= m; k++)
    if (first[p][k] >= t) bad[k] = false;
}
int most = 0;
for (int k = 1; k <= m; k++) {
  int drank = 0;
  for (int p = 1; p <= n; p++) drank += first[p][k] < 1000;
  if (bad[k]) most = max(most, drank);
}
cout << most;`,
  }),
  bronze('usaco-1037', {
    legend: r`An illness goes around on a farm with $n$ cows. At first, exactly one cow is ill: patient zero. When an ill cow shakes hands with a healthy one, the healthy cow becomes ill. But after an ill cow has shaken hands $k$ times, she can not make anybody ill any more. She still counts as ill. The handshake that made her ill does not count for her.

Farmer John knows all handshakes, and he knows who is ill at the end. He does not know patient zero, and he does not know $k$. The number $k$ is the same for all cows, and it can be $0$.`,
    input: r`The first line contains two integers $n$ and $t$ ($2 \le n \le 100$, $1 \le t \le 250$).

The second line contains $n$ characters. Character $i$ is \`1\` if cow $i$ is ill at the end, and \`0\` if not.

Each of the next $t$ lines contains three integers $d$, $x$ and $y$: at time $d$, the cows $x$ and $y$ shook hands ($1 \le d \le 250$, $1 \le x, y \le n$, $x \ne y$). All times are different, but the lines are in no special order.

At least one choice of patient zero and $k$ fits.`,
    output: r`Print three things in one line: how many cows can be patient zero, the smallest possible $k$, and the largest possible $k$. If $k$ can be as large as you want, print \`Infinity\` for the last one.`,
    lines: 'n:2..100 t:1..250 | s<n>:01 | t* d:1..250 x:1..n y:1..n ?x!=y&&seen.insert({d}).second',
    gen: r`
int n = kind == 0 ? rnd.next(2, 5) : 100, t = kind == 0 ? rnd.next(1, 7) : 250;
int k = kind == 0 ? rnd.next(0, 3) : rnd.any(vector<int>{0, 1, 2, 3, 5, 300}), group = kind == 2 ? 15 : n;
auto days = rnd.distinct(t, 1, kind == 0 ? 9 : 250);
sort(days.begin(), days.end());
string ill(n, '0');
vector<int> used(n);
vector<array<int, 3>> list;
ill[rnd.next(0, group - 1)] = '1';
for (int d : days) {
  int x = rnd.next(0, group - 1), y = rnd.next(0, group - 1);
  while (x == y) y = rnd.next(0, group - 1);
  list.push_back({d, x + 1, y + 1});
  bool a = ill[x] == '1', b = ill[y] == '1';
  if (a && ++used[x] <= k) ill[y] = '1';
  if (b && ++used[y] <= k) ill[x] = '1';
}
shuffle(list.begin(), list.end());
cout << n << ' ' << t << '\n' << ill << '\n';
for (auto [d, x, y] : list) cout << d << ' ' << x << ' ' << y << '\n';`,
    runs: [10, 5, 5],
    samples: [['3 2\n110\n1 1 2\n2 2 3', '1 1 1', r`Cow $1$ is patient zero and makes cow $2$ ill. Then cow $1$ has shaken hands once. With $k = 1$, cow $2$ would make cow $3$ ill at time $2$.`]],
    hint: r`Only $250$ handshakes are possible, so a $k$ above $250$ is the same as a $k$ without a limit. How many pairs of a cow and a $k$ are there?`,
    how: r`Try every cow as patient zero and every $k$ from $0$ to $251$. Go through the handshakes in the order of time, and compare the result with the list of ill cows. This is $100 \cdot 252 \cdot 250$ steps. If $k = 251$ fits, then every larger $k$ fits too.`,
    solution: r`
int main() {
  int n, t;
  string end;
  cin >> n >> t >> end;
  vector<array<int, 3>> list(t);
  for (auto &[d, x, y] : list) cin >> d >> x >> y;
  sort(list.begin(), list.end());
  set<int> zero, good;
  for (int p = 0; p < n; p++)
    for (int k = 0; k <= 251; k++) {
      string ill(n, '0');
      vector<int> used(n);
      ill[p] = '1';
      for (auto [d, x, y] : list) {
        bool a = ill[x - 1] == '1', b = ill[y - 1] == '1';
        if (a && ++used[x - 1] <= k) ill[y - 1] = '1';
        if (b && ++used[y - 1] <= k) ill[x - 1] = '1';
      }
      if (ill == end) {
        zero.insert(p);
        good.insert(k);
      }
    }
  int most = *good.rbegin();
  cout << zero.size() << ' ' << *good.begin() << ' ' << (most == 251 ? "Infinity" : to_string(most));
}`,
  }),
  bronze('usaco-640', {
    legend: r`A glass figure broke into two pieces, and they were mixed with other pieces. There are $k$ pieces now. Find the two that belong to the figure.

You know a picture of the figure and a picture of each piece. All pictures have $n$ rows and $n$ columns, with \`#\` for glass and \`.\` for nothing. You may move a piece up, down, left and right, but you can not turn it, and no part of it may leave the picture. The two pieces together must be exactly the figure, and they must not lie on top of each other.`,
    input: r`The first line contains two integers $n$ and $k$ ($3 \le n \le 8$, $3 \le k \le 10$).

The next $n$ lines contain the picture of the figure. After it come the pictures of the $k$ pieces, each with $n$ lines.

Every picture has at least one \`#\`. Exactly one pair of pieces is right.`,
    output: r`Print the numbers of the two pieces, the smaller one first. The pieces have the numbers $1$ to $k$ in the order of the input.`,
    lines: 'n:3..8 k:3..10 | g<n*k+n,n>:#.',
    gen: r`
int n = kind == 0 ? rnd.next(3, 4) : 8, k = kind == 0 ? rnd.next(3, 5) : 10;
typedef unsigned long long Mask;
auto moved = [&](Mask p, bool strict) {
  vector<Mask> all;
  for (int dx = 1 - n; dx < n; dx++)
    for (int dy = 1 - n; dy < n; dy++) {
      Mask q = 0;
      bool inside = true;
      for (int i = 0; i < n * n; i++)
        if (p >> i & 1) {
          int x = i / n + dx, y = i % n + dy;
          if (x < 0 || y < 0 || x >= n || y >= n) inside = false;
          else q |= 1ULL << (x * n + y);
        }
      if (inside || !strict) all.push_back(q);
    }
  return all;
};
auto blob = [&](Mask room, int size) {
  vector<int> cells;
  for (int i = 0; i < n * n; i++)
    if (room >> i & 1) cells.push_back(i);
  Mask p = 1ULL << rnd.any(cells);
  for (int tries = 0; tries < 400 && __builtin_popcountll(p) < size; tries++) {
    int i = rnd.any(cells);
    for (int j = 0; j < n * n; j++)
      if ((p >> j & 1) && abs(i / n - j / n) + abs(i % n - j % n) == 1) p |= 1ULL << i;
  }
  return p;
};
Mask full = n == 8 ? ~0ULL : (1ULL << n * n) - 1, goal;
vector<Mask> pieces;
while (true) {
  goal = blob(full, rnd.next(4, n * n * 2 / 3));
  if (__builtin_popcountll(goal) < 4) continue;
  Mask a = blob(goal, rnd.next(1, __builtin_popcountll(goal) - 1)), b = goal & ~a;
  if (!b) continue;
  pieces = {rnd.any(moved(a, true)), rnd.any(moved(b, true))};
  while (pieces.size() < k) {
    Mask p = rnd.next(2) ? blob(full, rnd.next(1, n * n / 2)) : pieces[rnd.next(0, 1)] ^ (1ULL << rnd.next(0, n * n - 1));
    if (p) pieces.push_back(p);
  }
  shuffle(pieces.begin(), pieces.end());
  int pairs = 0;
  for (int i = 0; i < k; i++)
    for (int j = 0; j < i; j++) {
      auto one = moved(pieces[i], false), two = moved(pieces[j], false);
      set<Mask> have(two.begin(), two.end());
      bool fits = false;
      for (Mask p : one) fits |= p && !(p & ~goal) && p != goal && have.count(goal ^ p);
      pairs += fits;
    }
  if (pairs == 1) break;
}
cout << n << ' ' << k << '\n';
pieces.insert(pieces.begin(), goal);
for (Mask p : pieces)
  for (int i = 0; i < n * n; i++) cout << (p >> i & 1 ? '#' : '.') << (i % n == n - 1 ? "\n" : "");`,
    runs: [10, 8],
    samples: [['3 3\n##.\n#..\n#..\n##.\n...\n...\n.#.\n.#.\n...\n###\n...\n...', '1 2', 'The first piece is already in its place. Move the second piece one step down and one step to the left.']],
    hint: 'How many ways are there to move one piece? Try all of them for both pieces.',
    how: r`Make a list of all pictures that you get when you move a piece. There are at most $15 \cdot 15$ of them. For two pieces, take each picture of the first one. If it lies inside the figure, the second piece must be exactly the rest of the figure. Look for this rest among the pictures of the second piece.`,
    solution: r`
int main() {
  int n, k;
  cin >> n >> k;
  auto read = [&] {
    string all, row;
    for (int i = 0; i < n; i++) {
      cin >> row;
      all += row;
    }
    return all;
  };
  string goal = read();
  vector<set<string>> looks(k);
  for (auto &look : looks) {
    string piece = read();
    for (int dx = 1 - n; dx < n; dx++)
      for (int dy = 1 - n; dy < n; dy++) {
        string now(n * n, '.');
        bool inside = true;
        for (int i = 0; i < n * n; i++) {
          int x = i / n + dx, y = i % n + dy;
          if (piece[i] != '#') continue;
          if (x < 0 || y < 0 || x >= n || y >= n) inside = false;
          else now[x * n + y] = '#';
        }
        if (inside) look.insert(now);
      }
  }
  for (int i = 0; i < k; i++)
    for (int j = i + 1; j < k; j++)
      for (string a : looks[i]) {
        string rest = goal;
        bool good = true;
        for (int c = 0; c < n * n; c++)
          if (a[c] == '#') {
            good &= goal[c] == '#';
            rest[c] = '.';
          }
        if (good && looks[j].count(rest)) {
          cout << i + 1 << ' ' << j + 1;
          return 0;
        }
      }
}`,
  }),
  bronze('usaco-1324', {
    legend: r`The cows speak their own language, Moo. It has four kinds of words: nouns, transitive verbs, intransitive verbs and conjunctions. These are the rules:

- A sentence is a noun and an intransitive verb, or a noun, a transitive verb and at least one more noun.
- After a transitive verb there can be more than one noun. Then there is a comma after each of these nouns, but not after the last one.
- A conjunction can join two sentences into one longer sentence. A longer sentence can not be joined again.
- Every sentence ends with a period. In a longer sentence, only the end has a period.

Farmer John has $n$ words, $c$ commas and $p$ periods. He can use each of them at most once. Write a text with as many words as possible.`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 100$), the number of test cases.

Each test case starts with a line with three integers $n$, $c$ and $p$ ($1 \le n \le 1000$, $0 \le c \le n$, $1 \le p \le n$). Each of the next $n$ lines contains a word and its kind: \`noun\`, \`transitive-verb\`, \`intransitive-verb\` or \`conjunction\`. A word has from $1$ to $10$ lowercase letters.

All words of a test case are different. The sum of $n$ over all test cases is at most $2000$.`,
    output: r`For each test case, print two lines. The first one has the largest number of words. The second one has a text with this many words. Put commas and periods directly after a word. If no sentence is possible, print $0$ and an empty line.

If there is more than one answer, print any of them.`,
    valid: r`
int t = inf.readInt(1, 100, "t"), all = 0;
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 1000, "n");
  inf.readSpace();
  inf.readInt(0, n, "c");
  inf.readSpace();
  inf.readInt(1, n, "p");
  inf.readEoln();
  ensuref((all += n) <= 2000, "there are too many words");
  set<string> words;
  while (n--) {
    ensuref(words.insert(inf.readToken("[a-z]{1,10}", "word")).second, "a word appears twice");
    inf.readSpace();
    inf.readToken("noun|transitive-verb|intransitive-verb|conjunction", "kind");
    inf.readEoln();
  }
}`,
    gen: r`
int t = kind == 0 ? 60 : kind == 1 ? 10 : 2;
vector<string> kinds = {"noun", "transitive-verb", "intransitive-verb", "conjunction"};
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 9) : kind == 1 ? rnd.next(10, 60) : 1000;
  vector<string> bag = {kinds[0]};
  for (string &s : kinds) bag.insert(bag.end(), rnd.next(0, 4), s);
  int c = rnd.next(0, rnd.any(vector<int>{0, n / 5, n})), p = rnd.next(1, rnd.any(vector<int>{max(1, n / 8), n}));
  cout << n << ' ' << c << ' ' << p << '\n';
  set<string> words;
  while (words.size() < n) words.insert(rnd.next("[a-z]{2,4}"));
  vector<string> list(words.begin(), words.end());
  shuffle(list.begin(), list.end());
  for (string &w : list) cout << w << ' ' << rnd.any(bag) << '\n';
}`,
    runs: [6, 5, 4],
    samples: [
      ['2\n6 1 2\nbessie noun\nfarmer noun\nsees transitive-verb\ngrass noun\nruns intransitive-verb\nand conjunction\n1 0 1\nmoo noun', undefined, r`In the first test case, all six words fit into one sentence, for example \`bessie runs and farmer sees grass.\`. In the second one there is no verb, so there is no sentence.`],
    ],
    checker: r`
int t = inf.readInt();
regex good("(ni|ntn(,n)*)(c(ni|ntn(,n)*))?");
while (t--) {
  int n = inf.readInt(), commas = inf.readInt(), periods = inf.readInt();
  map<string, char> kind;
  while (n--) {
    string word = inf.readToken();
    kind[word] = inf.readToken()[0];
  }
  int want = ans.readInt(), got = ouf.readInt();
  if (got != want) quitf(_wa, "expected %d words, found %d", want, got);
  for (int i = 0; i < want; i++) ans.readToken();
  set<string> used;
  string now;
  for (int i = 0; i < got; i++) {
    string word = ouf.readToken();
    char end = word.back();
    if (end == ',' || end == '.') word.pop_back();
    if (!kind.count(word)) quitf(_wa, "there is no word %s", word.c_str());
    if (!used.insert(word).second) quitf(_wa, "the word %s is used twice", word.c_str());
    now += kind[word];
    if (end == ',') now += ',', commas--;
    if (end != '.') continue;
    periods--;
    if (!regex_match(now, good)) quitf(_wa, "a sentence breaks the rules");
    now = "";
  }
  if (!now.empty()) quitf(_wa, "the last sentence has no period");
  if (commas < 0 || periods < 0) quitf(_wa, "too many commas or periods");
}
quitf(_ok, "correct");`,
    hint: 'Choose how many sentences of each kind you want. Then all other numbers are clear.',
    how: r`Try every number $a$ of sentences with a transitive verb and $b$ with an intransitive one. They need $2a + b$ nouns. With $q$ conjunctions, you need $a + b - q$ periods, and $q$ is at most half of the sentences. More conjunctions are always better: each one is a word and saves a period. If $a > 0$, put as many left nouns as you have commas after one transitive verb. Take the best choice and build the text.`,
    solution: r`
int main() {
  int t;
  cin >> t;
  while (t--) {
    int n, c, p;
    cin >> n >> c >> p;
    map<string, vector<string>> words;
    while (n--) {
      string word, kind;
      cin >> word >> kind;
      words[kind].push_back(word);
    }
    auto &nouns = words["noun"], &hard = words["transitive-verb"], &easy = words["intransitive-verb"], &joins = words["conjunction"];
    int best = 0, bestA = 0, bestB = 0;
    for (int a = 0; a <= hard.size(); a++)
      for (int b = 0; b <= easy.size(); b++) {
        int left = (int)nouns.size() - 2 * a - b, q = min((int)joins.size(), (a + b) / 2);
        if (left < 0 || a + b - q > p) continue;
        int size = 3 * a + 2 * b + q + (a ? min(left, c) : 0);
        if (size > best) best = size, bestA = a, bestB = b;
      }
    vector<string> parts;
    int at = 0;
    for (int i = 0; i < bestB; i++) {
      parts.push_back(nouns[at] + " " + easy[i]);
      at++;
    }
    for (int i = 0; i < bestA; i++) {
      parts.push_back(nouns[at] + " " + hard[i] + " " + nouns[at + 1]);
      at += 2;
    }
    if (bestA)
      for (; at < nouns.size() && c > 0; c--) parts.back() += ", " + nouns[at++];
    cout << best << '\n';
    int joined = 0;
    for (int i = 0; i < parts.size(); i++) {
      cout << (i ? " " : "") << parts[i];
      if (i + 1 < parts.size() && joined < joins.size()) cout << ' ' << joins[joined++] << ' ' << parts[++i];
      cout << '.';
    }
    cout << '\n';
  }
}`,
  }),
]
