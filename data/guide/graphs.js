import { bronze } from './lib.js'
const r = String.raw

const tree = r`
int n = inf.readInt(1, 100, "n");
inf.readEoln();
vector<int> up(n + 1);
iota(up.begin(), up.end(), 0);
function<int(int)> top = [&](int x) { return up[x] == x ? x : up[x] = top(up[x]); };
for (int i = 1; i < n; i++) {
  int a = inf.readInt(1, n, "a");
  inf.readSpace();
  int b = inf.readInt(1, n, "b");
  inf.readEoln();
  ensuref(top(a) != top(b), "the paths go around in a circle");
  up[top(a)] = top(b);
}`

export default [
  bronze('usaco-916', {
    legend: r`Farmer John has $n$ fields and four kinds of grass, with the numbers $1$ to $4$. He plants one kind in each field.

Each of his $m$ cows has two favorite fields, and she wants different kinds of grass there. No field is a favorite of more than three cows.

Write down the kinds of grass from field $1$ to field $n$ as one long number. Find the smallest number that makes all cows happy.`,
    output: r`Print the number with $n$ digits.`,
    lines: 'n:2..100 m:1..150 | m* a:1..n b:1..n ?a!=b',
    gen: r`
int n = kind == 0 ? rnd.next(2, 6) : 100;
vector<int> count(n + 1);
set<pair<int, int>> pairs;
for (int tries = kind == 1 ? 90 : 4000; tries > 0; tries--) {
  int a = rnd.next(1, n), b = kind == 2 ? min(n, a + rnd.next(1, 4)) : rnd.next(1, n);
  if (a > b) swap(a, b);
  if (a == b || count[a] == 3 || count[b] == 3 || !pairs.insert({a, b}).second) continue;
  count[a]++, count[b]++;
}
if (pairs.empty()) pairs.insert({1, 2});
vector<pair<int, int>> list(pairs.begin(), pairs.end());
shuffle(list.begin(), list.end());
cout << n << ' ' << list.size() << '\n';
for (auto [a, b] : list) {
  if (rnd.next(2)) swap(a, b);
  cout << a << ' ' << b << '\n';
}`,
    runs: [8, 3, 3, 3],
    note: 'No field is a favorite of more than three cows.',
    own: [['4 4\n1 2\n2 3\n1 3\n4 3', '1231', r`Field $4$ only has to be different from field $3$, so it gets grass $1$.`]],
    hint: r`Which kind of grass should field $1$ get? And then field $2$?`,
    how: r`Go through the fields from $1$ to $n$. Give each field the smallest kind that none of its earlier partners has. A field has at most three partners, so one of the four kinds is always free.`,
    solution: r`
int n, m;
cin >> n >> m;
vector<vector<int>> partners(n + 1);
while (m--) {
  int a, b;
  cin >> a >> b;
  partners[a].push_back(b);
  partners[b].push_back(a);
}
vector<int> grass(n + 1);
for (int i = 1; i <= n; i++) {
  set<int> used;
  for (int j : partners[i]) used.insert(grass[j]);
  grass[i] = 1;
  while (used.count(grass[i])) grass[i]++;
  cout << grass[i];
}`,
  }),
  bronze('usaco-940', {
    legend: r`A milk factory has $n$ stations and $n - 1$ belts between them. Each belt moves things from one station to another one, but never back. If the belts could go both ways, every station could reach every other one.

Farmer John wants a station that you can reach from all other stations.`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 100$).

Each of the next $n - 1$ lines contains two integers $a$ and $b$ ($1 \le a, b \le n$, $a \ne b$): a belt goes from station $a$ to station $b$.`,
    output: r`Print the smallest number of such a station, or $-1$ if there is none.`,
    valid: tree,
    gen: r`
int n = kind == 0 ? rnd.next(1, 6) : 100;
auto name = rnd.perm(n, 1);
vector<pair<int, int>> belts;
for (int i = 1; i < n; i++) belts.push_back({name[i], name[kind == 2 ? i - 1 : rnd.next(0, i - 1)]});
if (n > 1 && rnd.next(2)) {
  auto &[a, b] = belts[rnd.next(0, n - 2)];
  swap(a, b);
}
shuffle(belts.begin(), belts.end());
cout << n << '\n';
for (auto [a, b] : belts) cout << a << ' ' << b << '\n';`,
    runs: [10, 5, 3],
    small: ['1', '2\n1 2', '2\n2 1'],
    own: [['4\n1 2\n2 3\n4 3', '3', r`You can reach station $3$ from $1$, $2$ and $4$.`]],
    hint: 'Can a belt leave the station that Farmer John is looking for?',
    how: r`There are no circles, so no belt can leave this station. On the other hand, if only one station has no belt that leaves it, then every way ends there. So count the stations without a leaving belt. If there is exactly one, it is the answer.`,
    solution: r`
int n;
cin >> n;
vector<bool> leaves(n + 1);
for (int i = 1; i < n; i++) {
  int a, b;
  cin >> a >> b;
  leaves[a] = true;
}
int answer = -1, count = 0;
for (int i = 1; i <= n; i++)
  if (!leaves[i]) {
    answer = i;
    count++;
  }
cout << (count == 1 ? answer : -1);`,
  }),
  bronze('usaco-808', {
    legend: r`$n$ cows stand on a line at different positions and practice hoofball. A cow with a ball always passes it to the cow that is closest to her. If two cows are equally close, she passes it to the one on the left. Every cow also passes on all balls that she gets.

At the start, Farmer John gives balls to some cows. Every cow must touch a ball sooner or later. How many balls does he need?`,
    output: 'Print the smallest number of balls.',
    lines: 'n:1..100 | x[n]:1..1000~different',
    gen: r`
int n = kind == 0 ? rnd.next(2, 7) : 100;
auto x = rnd.distinct(n, 1, kind == 0 ? 14 : kind == 1 ? 1000 : 120);
cout << n << '\n';
println(x);`,
    runs: [10, 5, 3],
    small: ['2\n5 1', '4\n1 2 3 4', '4\n1 2 4 5', '4\n1 2 5 6', '5\n1 2 4 7 11'],
    own: [['4\n1 2 10 12', '2', r`The cows at $1$ and $2$ pass the ball to each other, and so do the cows at $10$ and $12$.`]],
    hint: 'Which cows never get a ball from anybody? And what about two cows that only pass to each other?',
    how: r`Find out to whom each cow passes. A cow who gets no ball from another cow needs one at the start. Balls always end with two cows who pass to each other. If nobody else passes to these two, they need a ball of their own.`,
    solution: r`
int main() {
  int n;
  cin >> n;
  vector<int> x(n), to(n), from(n);
  for (int &v : x) cin >> v;
  if (n == 1) {
    cout << 1;
    return 0;
  }
  sort(x.begin(), x.end());
  for (int i = 0; i < n; i++) {
    if (i == 0) to[i] = 1;
    else if (i == n - 1) to[i] = i - 1;
    else to[i] = x[i] - x[i - 1] <= x[i + 1] - x[i] ? i - 1 : i + 1;
    from[to[i]]++;
  }
  int balls = 0;
  for (int i = 0; i < n; i++) {
    int j = to[i];
    if (from[i] == 0) balls++;
    if (i < j && to[j] == i && from[i] == 1 && from[j] == 1) balls++;
  }
  cout << balls;
}`,
  }),
  bronze('usaco-1013', {
    legend: r`$n$ cows stand in a row in the order $1, 2, \ldots, n$. One exercise has two steps:

- First, the cows from place $a$ to place $b$ turn their order around.
- Then the cows from place $c$ to place $d$ turn their order around.

They do this exercise $k$ times. What is the order at the end?`,
    output: r`Print the cows from place $1$ to place $n$, one per line.`,
    lines: 'n:2..100 k:1..10^9 | a:1..n-1 b:a+1..n | c:1..n-1 d:c+1..n',
    own: [['4 3\n1 2\n3 4', '2\n1\n4\n3', 'Every exercise swaps the first two cows and the last two cows. After three times they are swapped.']],
    hint: r`$10^9$ times is too much. But a cow comes back to her first place much earlier.`,
    how: r`One exercise always moves the cow in place $i$ to the same new place. So each cow walks in a circle of at most $n$ places. For each cow, find the length of her circle, and take only the rest of $k$ divided by this length. Then move her this many times.`,
    solution: r`
int n, k, a, b, c, d;
cin >> n >> k >> a >> b >> c >> d;
vector<int> next(n + 1), at(n + 1);
for (int i = 1; i <= n; i++) {
  int p = i;
  if (a <= p && p <= b) p = a + b - p;
  if (c <= p && p <= d) p = c + d - p;
  next[i] = p;
}
for (int i = 1; i <= n; i++) {
  int length = 1;
  for (int p = next[i]; p != i; p = next[p]) length++;
  int p = i;
  for (int s = k % length; s > 0; s--) p = next[p];
  at[p] = i;
}
for (int i = 1; i <= n; i++) cout << at[i] << '\n';`,
  }),
  bronze('usaco-941', {
    legend: r`Long ago there was one kind of cow without any special feature. From time to time, one kind of cow split into two: the cows of the first new kind got one new feature, and the cows of the second new kind did not change. A feature never disappears, and every feature appeared exactly once in history.

Today there are $n$ kinds of cows, and you know the features of each kind. Can this story be true?`,
    input: r`The first line contains one integer $n$ ($2 \le n \le 25$).

Each of the next $n$ lines describes one kind: an integer $k$ ($0 \le k \le 25$) and then $k$ different features. A feature has from $1$ to $20$ lowercase letters. No two kinds have exactly the same features.`,
    output: r`Print \`yes\` or \`no\`.`,
    valid: r`
int n = inf.readInt(2, 25, "n");
inf.readEoln();
set<set<string>> kinds;
while (n--) {
  int k = inf.readInt(0, 25, "k");
  set<string> all;
  while (k--) {
    inf.readSpace();
    ensuref(all.insert(inf.readToken("[a-z]{1,20}", "feature")).second, "the same feature twice");
  }
  inf.readEoln();
  ensuref(kinds.insert(all).second, "two kinds are the same");
}`,
    gen: r`
int n = kind == 0 ? rnd.next(2, 5) : 25;
vector<set<string>> kinds = {{}};
set<string> words;
while (words.size() < n + 5) words.insert(rnd.next("[a-z]{2,5}"));
vector<string> w(words.begin(), words.end());
shuffle(w.begin(), w.end());
for (int i = 1; i < n; i++) {
  auto next = rnd.any(kinds);
  next.insert(w[i]);
  kinds.push_back(next);
}
if (rnd.next(2)) {
  auto &one = kinds[rnd.next(0, n - 1)];
  auto old = one;
  one.insert(w[rnd.next(1, n - 1)]);
  if (set<set<string>>(kinds.begin(), kinds.end()).size() < n) one = old;
}
shuffle(kinds.begin(), kinds.end());
cout << n << '\n';
for (auto &one : kinds) {
  vector<string> list(one.begin(), one.end());
  shuffle(list.begin(), list.end());
  cout << list.size();
  for (string &s : list) cout << ' ' << s;
  cout << '\n';
}`,
    runs: [12, 10],
    own: [
      ['4\n2 fly horns\n1 horns\n1 fly\n0', 'no', r`Some cows have only \`fly\`, some have only \`horns\`, and some have both. So one of these features must have appeared twice.`],
      ['3\n1 fly\n2 fly horns\n0', 'yes', r`First some cows learned to fly. Later some of these cows got horns.`],
    ],
    hint: 'Look at two features. Which kinds of cows can not all exist at the same time?',
    how: r`Take two features A and B. If one kind has only A, another one has only B, and a third one has both, then one of the features must have appeared twice. If this happens for no pair of features, the story is possible. So check all pairs.`,
    solution: r`
int main() {
  int n;
  cin >> n;
  vector<set<string>> kinds(n);
  set<string> all;
  for (auto &one : kinds) {
    int k;
    cin >> k;
    while (k--) {
      string s;
      cin >> s;
      one.insert(s);
      all.insert(s);
    }
  }
  for (string a : all)
    for (string b : all) {
      if (a == b) continue;
      bool onlyA = false, onlyB = false, both = false;
      for (auto &one : kinds) {
        bool x = one.count(a), y = one.count(b);
        onlyA |= x && !y;
        onlyB |= y && !x;
        both |= x && y;
      }
      if (onlyA && onlyB && both) {
        cout << "no";
        return 0;
      }
    }
  cout << "yes";
}`,
  }),
  bronze('usaco-833', {
    legend: r`You know who is the mother of whom for some cows. Two cows want to know how they are related.

Go from each of the two cows to her mother, to the mother of her mother, and so on. Look for the first cow that is on both ways. A way can also have length $0$, so this can be one of the two cows. If there is no such cow, they are not related. Otherwise, let $x$ and $y$ be the numbers of steps from the two cows to her.

- If $x = y = 1$, they are siblings.
- If one of the numbers is $0$, one cow is the mother, the grand-mother, the great-grand-mother and so on of the other one.
- If one of the numbers is $1$ and the other one is larger, one cow is the aunt, the great-aunt, the great-great-aunt and so on of the other one.
- If both are larger than $1$, they are cousins.`,
    input: r`The first line contains an integer $n$ ($1 \le n \le 100$) and the names of the two cows. They are different.

Each of the next $n$ lines contains two names $a$ and $b$: cow $a$ is the mother of cow $b$. Names have from $1$ to $10$ uppercase letters. Every cow has at most one mother in the list, and no cow is her own mother, grand-mother and so on.`,
    output: r`Print one of these lines, where \`A\` and \`B\` are the two cows in the right order:

- \`SIBLINGS\`
- \`COUSINS\`
- \`NOT RELATED\`
- \`A is the mother of B\`, \`A is the grand-mother of B\`, \`A is the great-grand-mother of B\`, and so on with more \`great-\`
- \`A is the aunt of B\`, \`A is the great-aunt of B\`, and so on with more \`great-\``,
    valid: r`
int n = inf.readInt(1, 100, "n");
inf.readSpace();
string one = inf.readToken("[A-Z]{1,10}", "name");
inf.readSpace();
ensuref(one != inf.readToken("[A-Z]{1,10}", "name"), "the cows are the same");
inf.readEoln();
map<string, string> mother;
while (n--) {
  string a = inf.readToken("[A-Z]{1,10}", "name");
  inf.readSpace();
  string b = inf.readToken("[A-Z]{1,10}", "name");
  inf.readEoln();
  ensuref(!mother.count(b), "a cow has two mothers");
  for (string up = a; ; up = mother[up]) {
    ensuref(up != b, "a cow is her own mother");
    if (!mother.count(up)) break;
  }
  mother[b] = a;
}`,
    gen: r`
int n = kind == 0 ? rnd.next(2, 6) : kind == 1 ? rnd.next(8, 20) : 100;
set<string> words;
while (words.size() < n + 1) words.insert(rnd.next("[A-Z]{2,4}"));
vector<string> w(words.begin(), words.end());
shuffle(w.begin(), w.end());
vector<pair<int, int>> list;
int roots = kind == 0 ? rnd.next(1, 2) : rnd.next(1, 3), wide = kind == 2 ? 3 : 100;
for (int i = roots; i <= n; i++) list.push_back({rnd.next(max(0, i - wide), i - 1), i});
int a = rnd.next(0, n), b = rnd.next(0, n);
if (kind == 1) a = list[rnd.next(0, (int)list.size() - 1)].first;
while (a == b) b = rnd.next(0, n);
shuffle(list.begin(), list.end());
cout << list.size() << ' ' << w[a] << ' ' << w[b] << '\n';
for (auto [x, y] : list) cout << w[x] << ' ' << w[y] << '\n';`,
    runs: [14, 10, 6],
    small: [
      '1 A B\nA B', '1 B A\nA B', '2 A C\nA B\nB C', '3 D A\nA B\nB C\nC D', '4 A E\nA B\nB C\nC D\nD E', '2 B C\nA B\nA C',
      '3 B D\nA B\nA C\nC D', '4 E B\nA B\nA C\nC D\nD E', '5 F B\nA B\nA C\nC D\nD E\nE F', '4 D E\nA B\nA C\nB D\nC E', '2 A C\nA B\nC D', '2 B D\nA B\nC D',
    ],
    own: [['3 BOB SUE\nAMY SUE\nAMY LIZ\nLIZ BOB', 'SUE is the aunt of BOB', r`The first cow on both ways is AMY. It takes $2$ steps from BOB to her, and $1$ step from SUE.`]],
    hint: 'Write down the whole way up from the first cow. Then walk up from the second one until you meet it.',
    how: r`Store the mother of every cow in a map. Go up from the first cow and store the number of steps to each cow on the way. Then go up from the second cow until you reach a stored cow. Now you know both numbers of steps, and the rest is a list of cases.`,
    solution: r`
int main() {
  int n;
  string a, b;
  cin >> n >> a >> b;
  map<string, string> mother;
  while (n--) {
    string x, y;
    cin >> x >> y;
    mother[y] = x;
  }
  map<string, int> steps;
  int count = 0;
  for (string s = a; s != ""; s = mother[s]) steps[s] = count++;
  string meet = b;
  int y = 0;
  while (meet != "" && !steps.count(meet)) {
    meet = mother[meet];
    y++;
  }
  if (meet == "") {
    cout << "NOT RELATED";
    return 0;
  }
  int x = steps[meet];
  if (x > y) {
    swap(x, y);
    swap(a, b);
  }
  if (x == 1 && y == 1) cout << "SIBLINGS";
  else if (x > 1) cout << "COUSINS";
  else {
    cout << a << " is the ";
    for (int i = 2; i < y; i++) cout << "great-";
    if (x == 0) cout << (y > 1 ? "grand-" : "") << "mother of " << b;
    else cout << "aunt of " << b;
  }
}`,
  }),
]
