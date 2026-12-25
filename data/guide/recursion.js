import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('cses-1623', {
    legend: r`There are $n$ apples with known weights. Split them into two groups so that the total weights of the groups are as close as possible.`,
    output: 'Print the smallest possible difference between the two totals.',
    lines: 'n:1..20 | p[n]:1..10^9',
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : 20, top = kind == 0 ? 12 : kind == 1 ? 1000000000 : 50000;
vector<int> p(n);
for (int &x : p) x = kind == 3 ? 1000000000 : rnd.next(1, top);
cout << n << '\n';
println(p);`,
    runs: [8, 5, 3, 1],
    own: [['5\n3 2 7 4 1', '1', r`The groups $7, 2$ and $3, 4, 1$ have the totals $9$ and $8$.`]],
    hint: r`Every apple goes into the first or the second group. How many ways are there for $20$ apples?`,
    how: r`There are $2^{20}$ ways, about a million. Go through the apples and try both groups for each one with a recursive function. At the end, compare the difference with the best one. The totals can be larger than an \`int\`.`,
    solution: r`
int n;
long long p[20];

long long go(int i, long long difference) {
  if (i == n) return abs(difference);
  return min(go(i + 1, difference + p[i]), go(i + 1, difference - p[i]));
}

int main() {
  cin >> n;
  for (int i = 0; i < n; i++) cin >> p[i];
  cout << go(0, 0);
}`,
    wrong: [r`
int n;
cin >> n;
vector<long long> p(n);
for (long long &x : p) cin >> x;
sort(p.rbegin(), p.rend());
long long a = 0, b = 0;
for (long long x : p) (a < b ? a : b) += x;
cout << abs(a - b);`],
  }),
  bronze('cses-1622', {
    legend: r`You are given a word. Find all words that you can make when you put its letters into any order. Use every letter exactly once.`,
    input: 'The only line contains the word. It has from $1$ to $8$ lowercase letters.',
    output: 'First print the number of different words. Then print these words in alphabetical order, one per line.',
    valid: r`
inf.readToken("[a-z]{1,8}", "word");
inf.readEoln();`,
    gen: r`
cout << rnd.next(kind == 0 ? "[a-c]{1,5}" : kind == 1 ? "[a-z]{1,6}" : "[a-c]{8}") << '\n';`,
    runs: [7, 4, 2],
    small: ['a', 'zzzzzzzz', 'hgfedcba'],
    own: [['aba', '3\naab\naba\nbaa', '']],
    hint: r`If you start with the smallest word, C++ has a function that gives you the next one.`,
    how: 'Sort the letters. Then call `next_permutation` until it returns `false`. It gives every word once, in the right order.',
    solution: r`
string s;
cin >> s;
sort(s.begin(), s.end());
vector<string> words;
do words.push_back(s);
while (next_permutation(s.begin(), s.end()));
cout << words.size() << '\n';
for (string &w : words) cout << w << '\n';`,
  }),
  bronze('cses-1624', {
    legend: r`Place eight queens on an $8 \times 8$ chessboard so that no two of them attack each other. Some cells are taken, and no queen may stand there. A queen may attack across a taken cell.`,
    input: r`There are $8$ lines with $8$ characters. A free cell is \`.\`, and a taken cell is \`*\`.`,
    output: 'Print the number of ways to place the queens.',
    lines: 'g<8,8>:*.',
    gen: r`
int part = kind == 0 ? rnd.next(1, 6) : kind == 1 ? 15 : 40;
for (int i = 0; i < 64; i++) cout << (rnd.next(100) < part ? '*' : '.') << (i % 8 == 7 ? "\n" : "");`,
    runs: [6, 5, 2],
    own: [
      [Array(8).fill('........').join('\n'), '92', ''],
      ['*.......\n' + Array(7).fill('........').join('\n'), '88', r`Four of the $92$ ways have a queen in the first corner.`],
    ],
    hint: 'Every row has exactly one queen. Place them row by row.',
    how: 'Write a recursive function for one row. It tries every column that is free, not used, and not on a diagonal of an earlier queen. Then it calls itself for the next row. When all rows are done, it has found one way.',
    solution: r`
string g[8];
bool column[8], up[15], down[15];

int go(int row) {
  if (row == 8) return 1;
  int ways = 0;
  for (int c = 0; c < 8; c++) {
    if (g[row][c] == '*' || column[c] || up[row + c] || down[row - c + 7]) continue;
    column[c] = up[row + c] = down[row - c + 7] = true;
    ways += go(row + 1);
    column[c] = up[row + c] = down[row - c + 7] = false;
  }
  return ways;
}

int main() {
  for (string &s : g) cin >> s;
  cout << go(0);
}`,
  }),
  bronze('usaco-1276', {
    legend: r`A barn has $100$ stalls in a row, and it is hot. Each of $n$ cows has some stalls next to each other: cow $i$ has the stalls from $s_i$ to $t_i$, and all of them must be cooled by at least $c_i$.

There are $m$ air conditioners. If you switch on number $j$, it cools every stall from $a_j$ to $b_j$ by $p_j$ and costs $m_j$. If several of them cool the same stall, their numbers add up.

Make all cows happy for as little money as possible.`,
    input: r`The first line contains two integers $n$ and $m$ ($1 \le n \le 20$, $1 \le m \le 10$).

Each of the next $n$ lines contains three integers $s_i$, $t_i$ and $c_i$ ($1 \le s_i \le t_i \le 100$, $1 \le c_i \le 10^6$). No stall belongs to two cows.

Each of the next $m$ lines contains four integers $a_j$, $b_j$, $p_j$ and $m_j$ ($1 \le a_j \le b_j \le 100$, $1 \le p_j \le 10^6$, $1 \le m_j \le 1000$).

If you switch on everything, all cows are happy.`,
    output: 'Print the smallest cost.',
    valid: r`
int n = inf.readInt(1, 20, "n");
inf.readSpace();
int m = inf.readInt(1, 10, "m");
inf.readEoln();
vector<int> need(101), cool(101);
for (int i = 0; i < n; i++) {
  int s = inf.readInt(1, 100, "s");
  inf.readSpace();
  int t = inf.readInt(s, 100, "t");
  inf.readSpace();
  int c = inf.readInt(1, 1000000, "c");
  inf.readEoln();
  for (int k = s; k <= t; k++) {
    ensuref(need[k] == 0, "two cows share a stall");
    need[k] = c;
  }
}
for (int j = 0; j < m; j++) {
  int a = inf.readInt(1, 100, "a");
  inf.readSpace();
  int b = inf.readInt(a, 100, "b");
  inf.readSpace();
  int p = inf.readInt(1, 1000000, "p");
  inf.readSpace();
  inf.readInt(1, 1000, "cost");
  inf.readEoln();
  for (int k = a; k <= b; k++) cool[k] += p;
}
for (int k = 1; k <= 100; k++) ensuref(cool[k] >= need[k], "a cow can not be happy");`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 3) : 20, m = kind == 0 ? rnd.next(1, 4) : 10, top = kind == 2 ? 1000000 : 10;
vector<int> cool(101);
vector<array<int, 4>> list(m);
for (auto &[a, b, p, cost] : list) {
  a = rnd.next(1, 100), b = rnd.next(1, 100);
  if (a > b) swap(a, b);
  if (&a == &list[0][0]) a = 1, b = 100;
  p = rnd.next(1, top), cost = rnd.next(1, kind == 0 ? 9 : 1000);
  for (int k = a; k <= b; k++) cool[k] += p;
}
auto cut = rnd.distinct(2 * n, 1, 100);
sort(cut.begin(), cut.end());
cout << n << ' ' << m << '\n';
for (int i = 0; i < n; i++) {
  int s = cut[2 * i], t = cut[2 * i + 1], least = *min_element(cool.begin() + s, cool.begin() + t + 1);
  cout << s << ' ' << t << ' ' << min(1000000, rnd.next(rnd.next(2) ? 1 : (least + 1) / 2, rnd.next(3) ? least : (2 * least + 2) / 3)) << '\n';
}
shuffle(list.begin(), list.end());
for (auto [a, b, p, cost] : list) cout << a << ' ' << b << ' ' << p << ' ' << cost << '\n';`,
    runs: [9, 6, 4],
    own: [['1 3\n3 5 4\n1 5 3 7\n2 6 2 5\n3 5 4 10', '10', r`The third air conditioner alone is enough. The first two together also work, but they cost $12$.`]],
    hint: r`There are at most $10$ air conditioners. How many ways are there to switch them on?`,
    how: r`Try all $2^m$ groups of air conditioners. For each group, add up the cooling of every stall and check every cow. Keep the smallest cost.`,
    solution: r`
int n, m;
cin >> n >> m;
vector<int> need(101);
while (n--) {
  int s, t, c;
  cin >> s >> t >> c;
  for (int k = s; k <= t; k++) need[k] = c;
}
vector<array<int, 4>> list(m);
for (auto &[a, b, p, cost] : list) cin >> a >> b >> p >> cost;
int best = INT_MAX;
for (int group = 0; group < 1 << m; group++) {
  vector<int> cool(101);
  int total = 0;
  for (int j = 0; j < m; j++) {
    if (!(group >> j & 1)) continue;
    auto [a, b, p, cost] = list[j];
    total += cost;
    for (int k = a; k <= b; k++) cool[k] += p;
  }
  bool happy = true;
  for (int k = 1; k <= 100; k++) happy &= cool[k] >= need[k];
  if (happy) best = min(best, total);
}
cout << best;`,
  }),
  bronze('usaco-965', {
    legend: r`Farmer John milks his eight cows one after another: Bessie, Buttercup, Belinda, Beatrice, Bella, Blue, Betsy and Sue. Some cows want to be next to a friend, so he has $n$ rules like this one:

\`Bella must be milked beside Sue\`

It means that Bella is milked directly before or directly after Sue. Find an order that follows all rules. If there is more than one, take the one whose first name comes first in the alphabet. If the first names are equal, compare the second names, and so on.`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 7$).

Each of the next $n$ lines contains one rule, as shown above. At least one order follows all rules.`,
    output: 'Print the eight names in the right order, one per line.',
    valid: r`
int n = inf.readInt(1, 7, "n");
inf.readEoln();
string name = "Bessie|Buttercup|Belinda|Beatrice|Bella|Blue|Betsy|Sue";
while (n--) {
  string a = inf.readToken(name, "first");
  for (string word : {"must", "be", "milked", "beside"}) {
    inf.readSpace();
    inf.readToken(word);
  }
  inf.readSpace();
  ensuref(a != inf.readToken(name, "second"), "a cow can not be beside herself");
  inf.readEoln();
}`,
    gen: r`
vector<string> cows = {"Bessie", "Buttercup", "Belinda", "Beatrice", "Bella", "Blue", "Betsy", "Sue"}, rules;
shuffle(cows.begin(), cows.end());
for (int i = 0; i < 7; i++) {
  int a = i, b = i + 1;
  if (rnd.next(2)) swap(a, b);
  rules.push_back(cows[a] + " must be milked beside " + cows[b]);
}
shuffle(rules.begin(), rules.end());
int n = kind == 0 ? rnd.next(1, 3) : kind == 1 ? rnd.next(4, 6) : 7;
cout << n << '\n';
for (int i = 0; i < n; i++) cout << rules[i] << '\n';`,
    runs: [7, 6, 2],
    own: [
      ['1\nBeatrice must be milked beside Sue', 'Beatrice\nSue\nBelinda\nBella\nBessie\nBetsy\nBlue\nButtercup', 'Beatrice comes first in the alphabet. Sue must be next to her. The others follow in alphabetical order.'],
    ],
    hint: r`Eight cows have $8! = 40\,320$ orders. In which order should you try them?`,
    how: 'Sort the names and go through all orders with `next_permutation`. This gives them in alphabetical order, so the first one that follows all rules is the answer.',
    solution: r`
int main() {
  int n;
  cin >> n;
  vector<pair<string, string>> rules(n);
  for (auto &[a, b] : rules) {
    string skip;
    cin >> a >> skip >> skip >> skip >> skip >> b;
  }
  vector<string> cows = {"Beatrice", "Belinda", "Bella", "Bessie", "Betsy", "Blue", "Buttercup", "Sue"};
  do {
    map<string, int> place;
    for (int i = 0; i < 8; i++) place[cows[i]] = i;
    bool good = true;
    for (auto &[a, b] : rules) good &= abs(place[a] - place[b]) == 1;
    if (good) {
      for (string &s : cows) cout << s << '\n';
      return 0;
    }
  } while (next_permutation(cows.begin(), cows.end()));
}`,
  }),
  bronze('usaco-857', {
    legend: r`Two barns each have a tank with $1000$ gallons of milk and $10$ buckets of different or equal sizes.

On Monday, Farmer John takes one bucket from the first barn, fills it at the tank there, walks to the second barn, and pours the milk into the tank there. The bucket stays in the second barn. On Tuesday he takes any bucket from the second barn and brings milk back in the same way. It can be the bucket from Monday. On Wednesday he goes to the second barn again, and on Thursday he comes back. He always fills a bucket to the top, and there is always enough room in the tanks.

How many different amounts can be in the first tank on Friday?`,
    input: r`The first line contains the sizes of the $10$ buckets in the first barn, and the second line contains the sizes of the $10$ buckets in the second barn. All sizes are integers from $1$ to $100$.`,
    output: 'Print the number of different amounts.',
    lines: 'a[10]:1..100 | b[10]:1..100',
    gen: r`
int top = kind == 0 ? 4 : kind == 1 ? 20 : 100;
for (int k = 0; k < 2; k++) {
  vector<int> a(10);
  for (int i = 0; i < 10; i++) a[i] = kind == 3 ? (k ? 100 - i : 1 << min(i, 6)) : rnd.next(1, top);
  println(a);
}`,
    runs: [5, 5, 5, 1],
    own: [['1 1 1 1 1 1 1 1 1 1\n2 2 2 2 2 2 2 2 2 2', '3', r`The first tank can have $1000$, $1001$ or $1002$ gallons.`]],
    hint: r`On each day he has $10$ or $11$ buckets to choose from. How many ways are there for four days?`,
    how: r`There are only $10 \cdot 11 \cdot 10 \cdot 11 = 12\,100$ ways. Try them all with a recursive function that moves a bucket, goes to the next day and moves the bucket back. Put the amounts of Friday into a set.`,
    solution: r`
vector<int> barn[2];
set<int> seen;

void go(int day, int milk) {
  if (day == 4) {
    seen.insert(milk);
    return;
  }
  int from = day % 2, sign = from ? 1 : -1;
  for (int i = 0; i < barn[from].size(); i++) {
    auto a = barn[0], b = barn[1];
    int size = barn[from][i];
    barn[from].erase(barn[from].begin() + i);
    barn[1 - from].push_back(size);
    go(day + 1, milk + sign * size);
    barn[0] = a, barn[1] = b;
  }
}

int main() {
  for (auto &list : barn) {
    list.resize(10);
    for (int &x : list) cin >> x;
  }
  go(0, 1000);
  cout << seen.size();
}`,
  }),
  bronze('ccc-twenty-four', {
    legend: r`You have four cards with numbers from $1$ to $13$. Use each card exactly once, together with $+$, $-$, $\times$, $\div$ and as many brackets as you want. You may only divide if the result is an integer.

You want to reach $24$. If this is not possible, get as close as you can from below. Which number can you reach?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 5$), the number of games.

Each game has four lines with the numbers on the cards, one number per line.`,
    output: r`For each game, print the largest number that you can reach and that is at most $24$.`,
    lines: 'n:1..5 | 4n* x:1..13',
    gen: r`
cout << "5\n";
for (int i = 0; i < 20; i++) cout << rnd.next(1, kind == 0 ? 13 : kind == 1 ? 4 : i % 4 ? 13 : 1) << '\n';`,
    runs: [9, 3, 2],
    small: ['1\n3\n5\n5\n12', '2\n1\n5\n5\n5\n3\n3\n8\n8', '1\n1\n1\n1\n1', '1\n13\n13\n13\n13'],
    own: [['2\n6\n6\n1\n5\n13\n13\n13\n1', '24\n15', r`$6 \cdot (5 - 1) = 24$ does not use the second $6$, but $6 \cdot 5 - 6 \cdot 1 = 24$ uses all cards. In the second game, $13 + 13 \div 13 + 1 = 15$ is the best.`]],
    hint: 'Whatever you do first, it takes two numbers and gives you one. Then you have three numbers.',
    how: 'Write a recursive function for a list of numbers. If there is one number left, it is a result. Otherwise try every two numbers and every operation, put the result back into the list, and call the function again. This also covers all ways to use brackets.',
    solution: r`
int best;

void go(vector<int> a) {
  if (a.size() == 1) {
    if (a[0] <= 24) best = max(best, a[0]);
    return;
  }
  for (int i = 0; i < a.size(); i++)
    for (int j = 0; j < a.size(); j++) {
      if (i == j) continue;
      vector<int> rest;
      for (int k = 0; k < a.size(); k++)
        if (k != i && k != j) rest.push_back(a[k]);
      vector<int> made = {a[i] + a[j], a[i] - a[j], a[i] * a[j]};
      if (a[j] != 0 && a[i] % a[j] == 0) made.push_back(a[i] / a[j]);
      for (int x : made) {
        rest.push_back(x);
        go(rest);
        rest.pop_back();
      }
    }
}

int main() {
  int n;
  cin >> n;
  while (n--) {
    vector<int> a(4);
    for (int &x : a) cin >> x;
    best = INT_MIN;
    go(a);
    cout << best << '\n';
  }
}`,
  }),
  bronze('cses-3175', {
    legend: r`Put the numbers from $1$ to $n$ into an order in which the difference between two neighbors is never $1$. If there are several such orders, find the one with the smallest first number. If the first numbers are equal, the second number decides, and so on.`,
    output: r`Print the numbers in this order. If there is no such order, print \`NO SOLUTION\`.`,
    lines: 'n:1..10^6',
    gen: r`
cout << (kind == 0 ? rnd.next(5, 60) : kind == 1 ? rnd.next(100, 3000) : 19990 + rnd.next(0, 10)) << '\n';`,
    runs: [8, 5, 1],
    small: [1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 100000].map(String),
    own: [
      ['5', '1 3 5 2 4', ''],
      ['4', '2 4 1 3', r`An order that starts with $1$ would have to go on with $3$ or $4$, and then it gets stuck.`],
      ['3', 'NO SOLUTION', ''],
    ],
    hint: 'Always take the smallest number that is allowed. Where can this go wrong?',
    how: r`Take the smallest free number that does not touch the last one. Only near the end you can get stuck. Then take back the last number and try the next larger one. If you have to take back everything, there is no order. This happens for $n = 2$ and $n = 3$.`,
    solution: r`
int main() {
  int n;
  cin >> n;
  set<int> unused;
  for (int i = 1; i <= n; i++) unused.insert(i);
  vector<int> order;
  int last = 0;
  while (!unused.empty()) {
    auto next = unused.upper_bound(last);
    while (next != unused.end() && !order.empty() && abs(order.back() - *next) == 1) next++;
    if (next != unused.end()) {
      order.push_back(*next);
      unused.erase(next);
      last = 0;
    } else if (order.empty()) {
      cout << "NO SOLUTION";
      return 0;
    } else {
      last = order.back();
      order.pop_back();
      unused.insert(last);
    }
  }
  for (int x : order) cout << x << ' ';
}`,
  }),
  bronze('cf-581D', {
    legend: r`Three companies A, B and C each have a sign in the shape of a rectangle. Put all three signs onto a square board. The signs may be turned by $90$ degrees. They must fill the whole board, and they must not lie on top of each other.`,
    input: r`The only line contains six integers $x_1, y_1, x_2, y_2, x_3, y_3$ from $1$ to $100$: the sizes of the signs of A, B and C.`,
    output: r`Print the side $n$ of the board. Then print $n$ lines with $n$ letters: the picture of the board, where each cell has the letter of its company. If there is more than one answer, print any of them. If there is none, print $-1$.`,
    lines: 'a:1..100 b:1..100 c:1..100 d:1..100 e:1..100 f:1..100',
    gen: r`
int n = kind == 0 ? rnd.next(3, 9) : rnd.next(20, 100), a = rnd.next(1, n - 2), b = rnd.next(1, n - 1);
vector<pair<int, int>> s = {{n, a}, {n, b}, {n, n - a - b}};
if (kind == 1 || a + b >= n) s = {{n, a}, {b, n - a}, {n - b, n - a}};
if (kind == 3) s[rnd.next(0, 2)].first = rnd.next(1, 100);
if (kind == 4) for (auto &[x, y] : s) x = rnd.next(1, 6), y = rnd.next(1, 6);
shuffle(s.begin(), s.end());
for (int i = 0; i < 3; i++) {
  auto [x, y] = s[i];
  if (rnd.next(2)) swap(x, y);
  cout << x << ' ' << y << (i < 2 ? " " : "\n");
}`,
    runs: [6, 5, 5, 4, 4],
    small: ['1 1 1 1 1 1', '100 100 100 100 100 100', '3 1 1 3 3 1', '4 2 2 2 2 2', '2 2 2 2 4 2', '1 4 1 4 2 3'],
    own: [
      ['3 1 2 2 1 2', undefined, 'One answer has the sign of A in the first row, and the signs of B and C next to each other below it.'],
      ['1 1 1 1 1 1', '-1', ''],
    ],
    checker: r`
vector<int> size = inf.readInts(6);
int want = ans.readInt(), n = ouf.readInt();
if (n != want) quitf(_wa, "expected %d, found %d", want, n);
if (n == -1) {
  quitf(_ok, "no answer");
}
vector<string> board(n);
for (string &s : board) {
  s = ouf.readToken();
  if (s.size() != n) quitf(_wa, "a line has a wrong length");
}
for (int i = 0; i < n; i++) ans.readToken();
for (int k = 0; k < 3; k++) {
  int top = n, bottom = -1, left = n, right = -1, count = 0;
  for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
      if (board[i][j] == 'A' + k) {
        top = min(top, i), bottom = max(bottom, i), left = min(left, j), right = max(right, j);
        count++;
      }
  int h = bottom - top + 1, w = right - left + 1, x = size[2 * k], y = size[2 * k + 1];
  if (count != x * y || !((h == x && w == y) || (h == y && w == x))) quitf(_wa, "the sign of %c is wrong", 'A' + k);
}
quitf(_ok, "correct");`,
    hint: 'One sign must be as long as the whole side of the board. What is left after you place it?',
    how: r`One side of some sign is as long as the board, so place it at the top. The rest is a rectangle for two signs. They lie either below each other or next to each other. Try every order of the signs and every way to turn them.`,
    solution: r`
int main() {
  vector<array<int, 3>> s(3);
  for (int i = 0; i < 3; i++) {
    cin >> s[i][0] >> s[i][1];
    s[i][2] = 'A' + i;
  }
  vector<int> order = {0, 1, 2};
  do {
    for (int turn = 0; turn < 8; turn++) {
      auto t = s;
      for (int i = 0; i < 3; i++)
        if (turn >> i & 1) swap(t[i][0], t[i][1]);
      auto [w, h, a] = t[order[0]];
      auto [w2, h2, b] = t[order[1]];
      auto [w3, h3, c] = t[order[2]];
      bool below = w2 == w && w3 == w && h + h2 + h3 == w;
      bool beside = w2 + w3 == w && h2 == h3 && h + h2 == w;
      if (!below && !beside) continue;
      cout << w << '\n';
      for (int i = 0; i < w; i++) {
        for (int j = 0; j < w; j++) {
          if (i < h) cout << (char)a;
          else if (below) cout << (char)(i < h + h2 ? b : c);
          else cout << (char)(j < w2 ? b : c);
        }
        cout << '\n';
      }
      return 0;
    }
  } while (next_permutation(order.begin(), order.end()));
  cout << -1;
}`,
  }),
  bronze('usaco-1493', {
    legend: r`Bessie writes programs in a tiny language. It has two commands:

- \`PRINT c\` prints the number $c$.
- \`REP o\` repeats a smaller program $o$ times. The smaller program ends with \`END\`, and it can have more \`REP\` commands inside.

She wants to print the numbers $a_1, a_2, \ldots, a_n$ in this order. Her program can have at most $k$ \`PRINT\` commands. Is this possible?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 100$), the number of test cases.

Each test case has two lines. The first one contains two integers $n$ and $k$ ($1 \le n \le 100$, $1 \le k \le 3$). The second one contains $n$ integers $a_1, \ldots, a_n$ ($1 \le a_i \le k$).`,
    output: r`For each test case, print \`YES\` or \`NO\` on its own line.`,
    compare: 'nocase',
    valid: r`
int t = inf.readInt(1, 100, "t");
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 100, "n");
  inf.readSpace();
  int k = inf.readInt(1, 3, "k");
  inf.readEoln();
  inf.readInts(n, 1, k, "a");
  inf.readEoln();
}`,
    gen: r`
int t = kind == 0 ? 30 : 100;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 9) : kind == 1 ? rnd.next(10, 40) : 100, k = rnd.next(1, 3);
  vector<int> a;
  for (int i = rnd.next(1, 3); i > 0; i--) a.push_back(rnd.next(1, k));
  while (a.size() < n) {
    if (rnd.next(3)) {
      int from = rnd.next(0, (int)a.size() - 1);
      vector<int> part(a.begin() + from, a.end());
      for (int times = rnd.next(1, 3); times > 0; times--) a.insert(a.end(), part.begin(), part.end());
    } else a.push_back(rnd.next(1, k));
  }
  a.resize(n);
  cout << n << ' ' << k << '\n';
  println(a);
}`,
    runs: [5, 5, 4],
    own: [['2\n6 2\n1 2 1 2 1 2\n7 3\n1 2 2 3 2 2 3', 'YES\nYES', r`In the first test case, Bessie repeats \`PRINT 1\` and \`PRINT 2\` three times. In the second one, she prints $1$. Then she repeats two times: print $2$ two times, and print $3$.`]],
    hint: r`Look at one part of the list. The program for it is either one \`REP\`, or two shorter programs one after the other.`,
    how: r`Find the smallest number of \`PRINT\` commands and compare it with $k$. Let $f(l, r)$ be this number for the part from $l$ to $r$. One number needs one \`PRINT\`. Otherwise split the part at every place and add the two answers. Also, if the part is a shorter piece that repeats, the answer can be the one for this piece. Start with short parts, so that the smaller answers are ready.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int n, k;
  cin >> n >> k;
  vector<int> a(n);
  for (int &x : a) cin >> x;
  vector<vector<int>> f(n, vector<int>(n, 1));
  for (int size = 2; size <= n; size++)
    for (int l = 0; l + size <= n; l++) {
      int r = l + size - 1, best = size;
      for (int m = l; m < r; m++) best = min(best, f[l][m] + f[m + 1][r]);
      for (int piece = 1; piece < size; piece++) {
        if (size % piece) continue;
        bool same = true;
        for (int i = l + piece; i <= r; i++) same &= a[i] == a[i - piece];
        if (same) best = min(best, f[l][l + piece - 1]);
      }
      f[l][r] = best;
    }
  cout << (f[0][n - 1] <= k ? "YES" : "NO") << '\n';
}`,
  }),
]
