import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('usaco-891', {
    legend: r`A pebble is hidden under one of three shells, at positions $1$, $2$ and $3$. You do not know which one.

There are $n$ rounds. In round $i$, the shells at positions $a_i$ and $b_i$ switch places. Then Elsie guesses that the pebble is at position $g_i$. She gets one point for each right guess.

Look at all three places where the pebble could start. What is the largest score she can have?`,
    note: r`In every round, $a_i \ne b_i$.`,
    output: 'Print the largest possible score.',
    lines: 'n:1..100 | n* a:1..3 b:1..3 g:1..3 ?a!=b',
    gen: r`
int n = kind == 0 ? rnd.next(1, 4) : kind == 1 ? rnd.next(5, 50) : 100;
int at = rnd.next(1, 3);
cout << n << '\n';
while (n--) {
  int a = rnd.next(1, 3), b = (a + rnd.next(0, 1)) % 3 + 1;
  if (at == a) at = b;
  else if (at == b) at = a;
  int g = kind == 3 && rnd.next(10) < 8 ? at : rnd.next(1, 3);
  cout << a << ' ' << b << ' ' << g << '\n';
}`,
    runs: [6, 4, 3, 4],
    samples: [
      ['4\n1 2 2\n2 3 3\n1 3 3\n1 2 2', '3', 'If the pebble starts at position $1$, it moves to $2$, $3$, $1$ and $2$. The guesses are $2$, $3$, $3$ and $2$, so three of them are right.'],
    ],
    hint: 'There are only three places where the pebble can start. Try each one.',
    how: 'Follow the pebble from each of the three start positions and count the right guesses. Print the best count.',
    solution: r`
int n;
cin >> n;
vector<int> at = {1, 2, 3}, score(3);
while (n--) {
  int a, b, g;
  cin >> a >> b >> g;
  for (int s = 0; s < 3; s++) {
    if (at[s] == a) at[s] = b;
    else if (at[s] == b) at[s] = a;
    score[s] += at[s] == g;
  }
}
cout << *max_element(score.begin(), score.end());`,
  }),
  bronze('usaco-855', {
    legend: r`Three buckets stand in a circle. Bucket $i$ can hold $c_i$ units of milk and has $m_i$ units in it.

Farmer John pours $100$ times. The first time he pours from bucket $1$ into bucket $2$. Then he pours from $2$ into $3$, then from $3$ into $1$, then from $1$ into $2$ again, and so on. Each time he stops when the first bucket is empty or the second one is full.

How much milk is in each bucket at the end?`,
    output: r`Print three lines: the milk in buckets $1$, $2$ and $3$.`,
    lines: '3* c:1..10^9 m:0..c',
    samples: [
      ['3 3\n5 1\n4 2', '0\n5\n1', 'The first pour moves $3$ units from bucket $1$ to bucket $2$. The second one moves $2$ units from bucket $2$ to bucket $3$, because then bucket $3$ is full.'],
    ],
    hint: 'How much milk moves in one pour? It is the smaller of two numbers.',
    how: r`One pour moves $\min(m_a, c_b - m_b)$ units from bucket $a$ to bucket $b$. Do this $100$ times.`,
    solution: r`
long long c[3], m[3];
for (int i = 0; i < 3; i++) cin >> c[i] >> m[i];
for (int i = 0; i < 100; i++) {
  int a = i % 3, b = (i + 1) % 3;
  long long x = min(m[a], c[b] - m[b]);
  m[a] -= x;
  m[b] += x;
}
for (long long x : m) cout << x << '\n';`,
  }),
  bronze('usaco-665', {
    legend: r`A picture has $m$ rows and $n$ columns. Each cell is \`X\` or \`.\`. Make the picture $k$ times larger: every cell becomes a square of $k \times k$ equal cells.`,
    output: r`Print the large picture: $mk$ lines of $nk$ characters.`,
    lines: 'm:1..10 n:1..10 k:1..10 | g<m,n>:.X',
    samples: [
      ['2 3 2\nX.X\n.X.', 'XX..XX\nXX..XX\n..XX..\n..XX..', 'Every cell becomes a square with $2$ rows and $2$ columns.'],
    ],
    hint: 'Build one wide row first. Then print it several times.',
    how: r`Repeat every character of a row $k$ times. Then print that wide row $k$ times.`,
    solution: r`
int m, n, k;
cin >> m >> n >> k;
while (m--) {
  string s, wide;
  cin >> s;
  for (char c : s) wide += string(k, c);
  for (int i = 0; i < k; i++) cout << wide << '\n';
}`,
  }),
  bronze('usaco-568', {
    legend: r`A road is $100$ miles long and has $n$ parts. Part $i$ is $a_i$ miles long and has the speed limit $v_i$.

Bessie drove along the whole road. Her trip has $m$ parts. In part $j$ she drove $b_j$ miles at speed $w_j$.

By how much was she over the speed limit at the worst moment?`,
    note: r`All $a_i$ add up to $100$, and all $b_j$ add up to $100$.`,
    output: r`Print the largest amount over the limit, or $0$ if she never drove too fast.`,
    lines: 'n:1..10 m:1..10 | n* a:1..100 v:1..100 ?(total+=a)<=100 | m* b:1..100 w:1..100 ?(total+=b)<=200',
    extra: 'ensuref(total == 200, "lengths must add up to 100");',
    gen: r`
int n = kind ? rnd.next(5, 10) : rnd.next(1, 4), m = kind ? rnd.next(5, 10) : rnd.next(1, 4);
cout << n << ' ' << m << '\n';
for (int trip = 0; trip < 2; trip++) {
  auto cut = rnd.distinct((trip ? m : n) - 1, 1, 99);
  cut.push_back(100);
  sort(cut.begin(), cut.end());
  int last = 0;
  for (int x : cut) {
    cout << x - last << ' ' << rnd.next(kind == 2 && !trip ? 60 : 1, kind == 2 && trip ? 62 : 100) << '\n';
    last = x;
  }
}`,
    runs: [5, 8, 4],
    samples: [
      ['2 3\n60 50\n40 30\n30 55\n50 45\n20 40', '15', 'From mile $60$ to mile $80$ she drives $45$, but the limit is $30$.'],
    ],
    hint: r`The road has only $100$ miles. Look at each mile alone.`,
    how: 'Write down the limit and her speed for every mile. The answer is the largest difference, but at least zero.',
    solution: r`
int n, m;
cin >> n >> m;
vector<int> limit, speed;
while (n--) {
  int a, v;
  cin >> a >> v;
  limit.insert(limit.end(), a, v);
}
while (m--) {
  int b, w;
  cin >> b >> w;
  speed.insert(speed.end(), b, w);
}
int best = 0;
for (int i = 0; i < 100; i++) best = max(best, speed[i] - limit[i]);
cout << best;`,
  }),
  bronze('usaco-735', {
    legend: r`Farmer John is at position $x$ on a long road. Bessie is at position $y$, but he does not know where she is.

He walks to $x + 1$, then to $x - 2$, then to $x + 4$, then to $x - 8$, and so on. Each time, the distance from $x$ doubles and the side changes. He stops as soon as he reaches Bessie.

How far does he walk?`,
    note: r`If $x = y$, he does not walk at all.`,
    output: 'Print the total distance.',
    lines: 'x:0..1000 y:0..1000',
    small: ['0 1000', '1000 0', '500 501', '500 499', '500 498', '500 497', '500 502', '7 519', '512 0', '0 512', '0 513', '0 1'],
    samples: [
      ['5 3', '4', r`He walks from $5$ to $6$, and then from $6$ back to $3$. That is $1 + 3 = 4$.`],
    ],
    hint: 'Do exactly what the story says. Take care in the last walk: he stops in the middle.',
    how: 'Keep his position and the next step. If Bessie is between the position and the next point, he only walks to her.',
    solution: r`
int x, y;
cin >> x >> y;
int at = x, total = 0;
for (int step = 1; at != y; step *= -2) {
  int next = x + step;
  if (min(at, next) <= y && y <= max(at, next)) next = y;
  total += abs(next - at);
  at = next;
}
cout << total;`,
  }),
  bronze('usaco-760', {
    legend: r`There are $n$ cows in positions $1$ to $n$. When the music plays, the cow in position $i$ moves to position $a_i$. All cows move at the same time, and no two cows go to the same position.

The music plays three times. After that, the ID numbers of the cows from position $1$ to $n$ are $c_1, c_2, \ldots, c_n$.

In which order did the cows stand at the start?`,
    output: r`Print $n$ lines: the ID numbers from position $1$ to $n$ at the start.`,
    lines: 'n:1..100 | a[n]~shuffle | c[n]:1000000..9999999',
    samples: [
      ['3\n1 3 2\n1234567 2222222 7654321', '1234567\n7654321\n2222222', 'The last two cows switch places three times. In the end they have switched places.'],
    ],
    hint: 'Where does the cow from position $i$ stand after one move? And after three?',
    how: r`Follow position $i$ for three moves. If it ends at position $p$, then the cow that starts at $i$ has the ID $c_p$.`,
    solution: r`
int n;
cin >> n;
vector<int> a(n), c(n);
for (int &x : a) cin >> x;
for (int &x : c) cin >> x;
for (int i = 0; i < n; i++) {
  int p = i;
  for (int k = 0; k < 3; k++) p = a[p] - 1;
  cout << c[p] << '\n';
}`,
  }),
  bronze('usaco-856', {
    legend: r`There are $n$ cows to milk. Milking cow $i$ starts at time $s_i$, ends at time $t_i$, and needs $b_i$ buckets during all of that time.

Two cows cannot use the same bucket at the same time. When a cow is done, her buckets are free again.

How many buckets does Farmer John need?`,
    note: r`All the times $s_1, \ldots, s_n, t_1, \ldots, t_n$ are different.`,
    output: 'Print the smallest number of buckets.',
    lines: 'n:1..100 | n* s:1..999 t:s+1..1000 b:1..10 ?seen.insert({s}).second&&seen.insert({t}).second',
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : kind == 1 ? rnd.next(10, 60) : 100;
auto t = rnd.distinct(2 * n, 1, kind ? 1000 : 2 * n + 3);
cout << n << '\n';
for (int i = 0; i < 2 * n; i += 2)
  cout << min(t[i], t[i + 1]) << ' ' << max(t[i], t[i + 1]) << ' ' << rnd.next(1, 10) << '\n';`,
    runs: [6, 5, 5],
    samples: [
      ['3\n1 5 4\n2 9 3\n6 8 5', '8', 'From time $6$ to time $8$, the second and the third cow need $3 + 5 = 8$ buckets.'],
    ],
    hint: 'How many buckets are in use at one moment? There are only $1000$ moments.',
    how: 'For every moment, add up the buckets of all cows that are milked then. The answer is the largest sum.',
    solution: r`
int n;
cin >> n;
vector<int> use(1001);
while (n--) {
  int s, t, b;
  cin >> s >> t >> b;
  for (int i = s; i < t; i++) use[i] += b;
}
cout << *max_element(use.begin(), use.end());`,
  }),
  bronze('usaco-917', {
    legend: r`A road has $n$ miles, and traffic flows along it. Each mile is one of three kinds:

- \`none\`: the flow does not change. A sensor shows that it is from $a$ to $b$.
- \`on\`: a ramp adds from $a$ to $b$ to the flow.
- \`off\`: a ramp takes away from $a$ to $b$.

The flow is always an integer and never below $0$. Which flows are possible before mile $1$, and which are possible after mile $n$?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 100$).

Each of the next $n$ lines describes one mile: the word \`none\`, \`on\` or \`off\`, and then two integers $a$ and $b$ ($0 \le a \le b \le 1000$).

At least one mile is \`none\`. There is always a flow that fits all the numbers.`,
    output: r`Print two lines. The first one has the smallest and the largest possible flow before mile $1$. The second one has the same for the flow after mile $n$.`,
    valid: r`
int n = inf.readInt(1, 100, "n");
inf.readEoln();
bool none = false;
while (n--) {
  none |= inf.readToken("on|off|none", "kind") == "none";
  inf.readSpace();
  int a = inf.readInt(0, 1000, "a");
  inf.readSpace();
  inf.readInt(a, 1000, "b");
  inf.readEoln();
}
ensuref(none, "one mile must be none");`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : kind == 1 ? rnd.next(10, 60) : 100;
int must = kind == 3 ? rnd.next(0, 1) * (n - 1) : rnd.next(0, n - 1);
int wide = kind == 0 ? 5 : rnd.any(vector<int>{3, 30, 200});
int flow = rnd.next(0, kind == 0 ? 10 : 1000);
cout << n << '\n';
for (int i = 0; i < n; i++) {
  int type = i == must ? 0 : rnd.next(kind == 3 ? 1 : 0, 2), x = flow;
  if (type == 1) x = rnd.next(0, min(wide, 1000 - flow));
  if (type == 2) x = rnd.next(0, min(wide, flow));
  int a = max(0, x - rnd.next(0, wide)), b = min(1000, x + rnd.next(0, wide));
  cout << vector<string>{"none", "on", "off"}[type] << ' ' << a << ' ' << b << '\n';
  if (type == 1) flow += x;
  if (type == 2) flow -= x;
}`,
    runs: [7, 5, 4, 4],
    samples: [
      ['3\non 2 4\nnone 8 10\noff 1 3', '4 8\n5 9', 'In mile $2$ the flow is from $8$ to $10$. The ramp before it added from $2$ to $4$, so the flow was from $8 - 4 = 4$ to $10 - 2 = 8$. The ramp after it leaves from $8 - 3 = 5$ to $10 - 1 = 9$.'],
    ],
    hint: 'Walk along the road and keep the smallest and the largest possible flow. For the first answer, walk the other way.',
    how: r`Keep a range from $lo$ to $hi$. A sensor cuts the range. A ramp \`on\` changes it to $lo + a$ and $hi + b$, and a ramp \`off\` to $lo - b$ and $hi - a$. The flow is never below $0$. Do this from mile $1$ to $n$ for the second answer. For the first answer, go from mile $n$ back to $1$ and swap the two kinds of ramps.`,
    solution: r`
int main() {
  int n;
  cin >> n;
  vector<string> kind(n);
  vector<int> a(n), b(n);
  for (int i = 0; i < n; i++) cin >> kind[i] >> a[i] >> b[i];
  for (int back = 1; back >= 0; back--) {
    int lo = 0, hi = 1e9;
    for (int k = 0; k < n; k++) {
      int i = back ? n - 1 - k : k;
      if (kind[i] == "none") {
        lo = max(lo, a[i]);
        hi = min(hi, b[i]);
      } else if ((kind[i] == "on") != back) {
        lo += a[i];
        hi += b[i];
      } else {
        lo = max(0, lo - b[i]);
        hi -= a[i];
      }
    }
    cout << lo << ' ' << hi << '\n';
  }
}`,
  }),
  bronze('usaco-616', {
    legend: r`A round barn has $n$ rooms, numbered $1$ to $n$ clockwise. Room $i$ needs exactly $r_i$ cows.

Farmer John opens the outside door of one room, and all cows go in there. Then every cow walks clockwise from room to room until she reaches a room that still needs her.

Going to the next room costs $1$ for each cow. Room $1$ comes after room $n$. Choose the best door.`,
    output: 'Print the smallest total cost.',
    lines: 'n:3..1000 | n* r:1..100',
    samples: [
      ['4\n1\n2\n1\n3', '8', 'Open the door of room $4$. Three cows stay there. One cow walks $1$ step to room $1$, two cows walk $2$ steps to room $2$, and one cow walks $3$ steps to room $3$: $1 + 4 + 3 = 8$.'],
    ],
    hint: 'If you know the door, the cost is easy to find. How many doors are there?',
    how: r`Try every door. From door $s$, the cows of the room that is $k$ steps away cost $k \cdot r$. This takes $n^2$ steps in total.`,
    solution: r`
int n;
cin >> n;
vector<int> r(n);
for (int &x : r) cin >> x;
long long best = LLONG_MAX;
for (int s = 0; s < n; s++) {
  long long cost = 0;
  for (int k = 0; k < n; k++) cost += 1LL * k * r[(s + k) % n];
  best = min(best, cost);
}
cout << best;`,
  }),
  bronze('usaco-664', {
    legend: r`There are $n$ boards. Each board has a word on the front and a word on the back. The cows see one side of each board, but you do not know which side.

You will buy blocks with one letter on each block. The cows must be able to build all the words that they see, all at the same time. How many blocks of each letter do you need to be safe?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 100$).

Each of the next $n$ lines contains two words. A word has from $1$ to $10$ lowercase letters.`,
    output: r`Print $26$ lines: the number of blocks for \`a\`, for \`b\`, and so on up to \`z\`.`,
    valid: r`
int n = inf.readInt(1, 100, "n");
inf.readEoln();
while (n--) {
  inf.readToken("[a-z]{1,10}", "front");
  inf.readSpace();
  inf.readToken("[a-z]{1,10}", "back");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 3) : kind == 1 ? rnd.next(10, 50) : 100;
string word = kind == 2 ? "[a-z]{1,10}" : kind == 3 ? "[xyz]{10}" : "[a-e]{1,10}";
cout << n << '\n';
while (n--) cout << rnd.next(word) << ' ' << rnd.next(word) << '\n';`,
    runs: [6, 5, 4, 1],
    samples: [
      ['2\nbox cow\ncab bee', [1, 2, 2, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0].join('\n'), 'The first board needs one \\`o\\` on both sides, so one is enough. The second board needs two \\`e\\` if the cows see \\`bee\\`.'],
    ],
    hint: 'Look at one letter and one board. How many blocks does this board need in the worst case?',
    how: 'The boards do not depend on each other. For each letter, a board needs the larger of the two counts. Add this up over all boards.',
    solution: r`
int n;
cin >> n;
vector<int> need(26);
while (n--) {
  string a, b;
  cin >> a >> b;
  for (char c = 'a'; c <= 'z'; c++)
    need[c - 'a'] += max(count(a.begin(), a.end(), c), count(b.begin(), b.end(), c));
}
for (int x : need) cout << x << '\n';`,
    wrong: [r`
int n;
cin >> n;
vector<int> one(26), two(26);
while (n--) {
  string a, b;
  cin >> a >> b;
  for (char c : a) one[c - 'a']++;
  for (char c : b) two[c - 'a']++;
}
for (int i = 0; i < 26; i++) cout << max(one[i], two[i]) << '\n';`],
  }),
  bronze('usaco-831', {
    legend: r`Every cow has her own letter. The cows played on a $3 \times 3$ board, and now each cell has the letter of one cow.

One cow wins alone if a row, a column or a diagonal has only her letter. Two cows win as a team if a row, a column or a diagonal has only their two letters, and each of them is there at least once.

How many cows win alone, and how many different teams of two win?`,
    output: 'Print two lines: the number of cows that win alone, and the number of teams that win.',
    lines: 'g<3,3>:A-Z',
    gen: r`
string letters = string("ABCDEFGHIJKLMNOPQRSTUVWXYZ").substr(rnd.next(0, 20), kind + 1);
for (int i = 0; i < 9; i++) cout << rnd.any(letters) << (i % 3 == 2 ? "\n" : "");`,
    runs: [1, 6, 8, 5, 3],
    samples: [
      ['AAB\nCAB\nBBB', '1\n1', 'The last row and the last column have only \\`B\\`, so that cow wins alone. The first row has only \\`A\\` and \\`B\\`, so they win as a team.'],
    ],
    hint: 'There are only $8$ lines. How many different letters does each one have?',
    how: 'Put the letters of every line into a set. A set with one letter is a cow that wins alone, and a set with two letters is a team. Keep these sets in a set, so that nobody counts twice.',
    solution: r`
vector<string> g(3);
for (string &s : g) cin >> s;
vector<set<char>> lines(8);
for (int i = 0; i < 3; i++) {
  for (int j = 0; j < 3; j++) {
    lines[i].insert(g[i][j]);
    lines[3 + j].insert(g[i][j]);
  }
  lines[6].insert(g[i][i]);
  lines[7].insert(g[i][2 - i]);
}
set<set<char>> one, two;
for (auto &s : lines) {
  if (s.size() == 1) one.insert(s);
  if (s.size() == 2) two.insert(s);
}
cout << one.size() << '\n' << two.size();`,
  }),
  bronze('usaco-593', {
    legend: r`Farmer John starts in one cell of a huge field at time $0$ and cuts the grass there. Then he follows $n$ instructions. Each one tells him a direction and how many cells to go. One cell takes $1$ unit of time, and he cuts the grass in every cell that he enters.

Cut grass is back after $x$ units of time: a cell that he cuts at time $t$ has grass again from time $t + x$ on. Farmer John noticed that he never entered a cell without grass.

What is the largest possible $x$?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 100$).

Each of the next $n$ lines contains a letter \`N\`, \`E\`, \`S\` or \`W\` and an integer from $1$ to $10$.`,
    output: r`Print the largest $x$, or $-1$ if he never enters the same cell twice.`,
    valid: r`
int n = inf.readInt(1, 100, "n");
inf.readEoln();
while (n--) {
  inf.readToken("[NESW]", "direction");
  inf.readSpace();
  inf.readInt(1, 10, "steps");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(10, 40) : 100;
int last = -1;
cout << n << '\n';
for (int i = 0; i < n; i++) {
  int d = rnd.next(0, kind == 3 ? 1 : 3);
  if (kind == 2) d = (i + (rnd.next(10) == 0)) % 4;
  while (last >= 0 && d == (last + 2) % 4) d = rnd.next(0, 3);
  cout << "NESW"[d] << ' ' << (kind == 2 ? min(10, i / 4 + rnd.next(1, 2)) : rnd.next(1, kind ? 10 : 3)) << '\n';
  last = d;
}`,
    runs: [7, 5, 4, 2],
    small: ['2\nN 1\nS 1', '1\nE 10', '3\nE 10\nN 1\nW 10', '2\nW 5\nE 10'],
    samples: [
      ['4\nE 2\nN 1\nW 2\nS 2', '6', 'He is back in the first cell at time $6$. All other cells are new.'],
    ],
    hint: 'When was he in this cell the last time?',
    how: r`Store the time of the last visit for every cell in a map. When he comes back to a cell, $x$ can be at most the time since that visit. The answer is the smallest of these times.`,
    solution: r`
int n;
cin >> n;
map<pair<int, int>, int> last;
int x = 0, y = 0, time = 0, best = INT_MAX;
last[{0, 0}] = 0;
while (n--) {
  char d;
  int steps;
  cin >> d >> steps;
  while (steps--) {
    x += (d == 'E') - (d == 'W');
    y += (d == 'N') - (d == 'S');
    time++;
    if (last.count({x, y})) best = min(best, time - last[{x, y}]);
    last[{x, y}] = time;
  }
}
cout << (best == INT_MAX ? -1 : best);`,
  }),
  bronze('usaco-1491', {
    legend: r`A canvas has $n$ rows and $n$ columns, and $n$ is even. A cell is painted (\`#\`) or empty (\`.\`).

The canvas should look the same after a flip from left to right, and also after a flip from top to bottom. In one move you can paint an empty cell or clean a painted cell.

There are $u$ updates. Each one changes one cell: a painted cell becomes empty, and an empty cell becomes painted. The changes stay. Your moves are only planned, so they do not change the canvas.`,
    output: r`Print $u + 1$ lines: the smallest number of moves before the first update, and after each update.`,
    lines: 'n:2..400 u:0..20000 ?n%2==0 | g<n,n>:.# | u* r:1..n c:1..n',
    gen: r`
int n = 2 * (kind == 0 ? rnd.next(1, 3) : kind == 1 ? rnd.next(5, 30) : 200), u = kind == 0 ? rnd.next(0, 6) : kind == 1 ? 200 : 20000;
int part = rnd.any(vector<int>{0, 3, 50, 90});
vector<string> g(n, string(n, '.'));
for (int i = 0; i < n; i++)
  for (int j = 0; j < n; j++) {
    int a = min(i, n - 1 - i), b = min(j, n - 1 - j);
    g[i][j] = kind == 2 ? ((a * 7 + b * 3) % 5 < 2) != (rnd.next(100) < 4) ? '#' : '.' : rnd.next(100) < part ? '#' : '.';
  }
cout << n << ' ' << u << '\n';
for (string &s : g) cout << s << '\n';
int spot = kind == 0 ? n : rnd.any(vector<int>{4, n});
while (u--) cout << rnd.next(1, spot) << ' ' << rnd.next(1, spot) << '\n';`,
    runs: [8, 4, 2],
    samples: [
      ['4 2\n#..#\n....\n....\n#...\n4 4\n2 2', '1\n0\n1', 'At first, painting the last corner is enough. The first update does exactly that. The second update paints one cell in the middle, and one move cleans it again.'],
    ],
    hint: 'Which cells must look the same as the cell in the first row and the first column?',
    how: r`The cells form groups of four that must be equal. If $x$ of the four cells are painted, the group needs $\min(x, 4 - x)$ moves. Add this up over all groups. An update changes only one group, so take out its old value and add the new one.`,
    solution: r`
int n, u;
cin >> n >> u;
vector<string> g(n);
for (string &s : g) cin >> s;
vector<vector<int>> on(n / 2, vector<int>(n / 2));
int total = 0;
for (int i = 0; i < n; i++)
  for (int j = 0; j < n; j++) on[min(i, n - 1 - i)][min(j, n - 1 - j)] += g[i][j] == '#';
for (auto &row : on)
  for (int x : row) total += min(x, 4 - x);
cout << total << '\n';
while (u--) {
  int r, c;
  cin >> r >> c;
  r--, c--;
  int &x = on[min(r, n - 1 - r)][min(c, n - 1 - c)];
  total -= min(x, 4 - x);
  x += g[r][c] == '#' ? -1 : 1;
  g[r][c] = g[r][c] == '#' ? '.' : '#';
  total += min(x, 4 - x);
  cout << total << '\n';
}`,
  }),
  bronze('usaco-526', {
    legend: r`You have a long text $s$ and a short word $t$. As long as $t$ is somewhere in $s$, find the place where it starts first and remove it. The parts before and after it move together, so $t$ can appear again.

What is left at the end?`,
    input: r`The first line contains the text $s$, from $1$ to $10^5$ lowercase letters.

The second line contains the word $t$, from $1$ to $100$ lowercase letters. It is not longer than $s$.

At least one letter is left at the end.`,
    output: 'Print the text that is left.',
    valid: r`
string s = inf.readToken("[a-z]{1,100000}", "s");
inf.readEoln();
string t = inf.readToken("[a-z]{1,100}", "t");
inf.readEoln();
ensuref(t.size() <= s.size(), "t is longer than s");`,
    gen: r`
int size = kind == 0 ? rnd.next(5, 20) : kind == 1 ? rnd.next(100, 1000) : 100000;
string t = rnd.next(kind == 0 ? "[ab]{1,3}" : kind == 3 ? "[ab]{100}" : "[a-c]{2,6}"), s = "z";
if (kind == 3) t = string(99, 'a') + "b";
s += rnd.next(kind == 3 ? "[a]{50}" : "[a-c]{1,4}");
while (s.size() + t.size() <= size) s.insert(rnd.next(1, (int)s.size()), t);
cout << s << '\n' << t << '\n';`,
    runs: [8, 5, 3, 2],
    samples: [
      ['aabbcab\nab', 'c', r`First remove \`ab\` inside \`aabbcab\`. That leaves \`abcab\`. Then remove \`ab\` two more times.`],
    ],
    hint: 'Build the answer letter by letter. When can the word appear at its end?',
    how: r`Add the letters of $s$ to an answer one by one. If the answer now ends with $t$, cut that end off. The word can only appear at the end, because everything before it was already checked.`,
    solution: r`
string s, t, left;
cin >> s >> t;
for (char c : s) {
  left += c;
  if (left.size() >= t.size() && left.compare(left.size() - t.size(), t.size(), t) == 0)
    left.resize(left.size() - t.size());
}
cout << left;`,
    wrong: [r`
string s, t;
cin >> s >> t;
size_t at = 0;
while ((at = s.find(t, at)) != string::npos) s.erase(at, t.size());
cout << s;`],
  }),
  bronze('usaco-761', {
    legend: r`At first, Bessie, Elsie and Mildred each give $7$ gallons of milk a day. A display shows the cow with the most milk. If several cows have the most, it shows all of them. So at first it shows all three.

Farmer John has $n$ notes, in no special order. Each note has a day, a cow, and how much her daily milk changed on that day. No day has two notes, and nobody ever goes below $0$.

How often does the display change?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 100$).

Each of the next $n$ lines contains a day from $1$ to $100$, a name (\`Bessie\`, \`Elsie\` or \`Mildred\`), and the change, such as \`+3\` or \`-2\`. A change is never $0$, and it always has a sign.`,
    output: 'Print how many times the display changes.',
    valid: r`
int n = inf.readInt(1, 100, "n");
inf.readEoln();
set<int> days;
while (n--) {
  ensuref(days.insert(inf.readInt(1, 100, "day")).second, "two notes for one day");
  inf.readSpace();
  inf.readToken("Bessie|Elsie|Mildred", "name");
  inf.readSpace();
  inf.readToken("[+-][1-9][0-9]{0,2}", "change");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : kind == 1 ? rnd.next(10, 40) : 100;
auto days = rnd.distinct(n, 1, 100);
sort(days.begin(), days.end());
vector<int> milk(3, 7);
vector<string> name = {"Bessie", "Elsie", "Mildred"}, notes;
for (int day : days) {
  int cow = rnd.next(0, 2), wide = kind == 2 ? 2 : 6, change = 0;
  while (change == 0 || milk[cow] + change < 0) change = rnd.next(-wide, wide);
  milk[cow] += change;
  notes.push_back(to_string(day) + " " + name[cow] + (change > 0 ? " +" : " ") + to_string(change));
}
shuffle(notes.begin(), notes.end());
cout << n << '\n';
for (string &s : notes) cout << s << '\n';`,
    runs: [7, 5, 5],
    samples: [
      ['3\n5 Bessie +2\n2 Elsie -1\n9 Mildred +2', '3', 'On day $2$ Elsie leaves the display. On day $5$ only Bessie is there. On day $9$ Mildred has $9$ gallons too, so both are there.'],
    ],
    hint: 'Sort the notes by day. After each note, find out who is on the display.',
    how: 'Go through the notes in the order of the days. After each one, find the largest amount and the set of cows that have it. Count how often this set is different from the one before.',
    solution: r`
int n;
cin >> n;
vector<tuple<int, string, int>> notes(n);
for (auto &[day, name, change] : notes) cin >> day >> name >> change;
sort(notes.begin(), notes.end());
map<string, int> milk = {{"Bessie", 7}, {"Elsie", 7}, {"Mildred", 7}};
set<string> shown = {"Bessie", "Elsie", "Mildred"};
int times = 0;
for (auto &[day, name, change] : notes) {
  milk[name] += change;
  int most = 0;
  for (auto &[cow, x] : milk) most = max(most, x);
  set<string> now;
  for (auto &[cow, x] : milk)
    if (x == most) now.insert(cow);
  times += now != shown;
  shown = now;
}
cout << times;`,
  }),
  bronze('usaco-1061', {
    legend: r`Each of $n$ cows stands in her own cell of an endless field full of grass. She looks east or north. Every hour, each cow eats the grass in her cell and then walks one cell forward.

If the grass in her new cell was already eaten by another cow, she stops there forever. If two cows come to a cell with grass at the same time, they share it, and both go on.

How many cells does each cow eat?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 50$).

Each of the next $n$ lines contains a letter and two integers $x$ and $y$ ($1 \le x, y \le 10^9$). The letter is \`E\` if the cow looks east, where $x$ gets larger, or \`N\` if she looks north, where $y$ gets larger.

All $x$ are different, and all $y$ are different.`,
    output: r`Print $n$ lines: the number of cells for each cow, or \`Infinity\` if she never stops.`,
    valid: r`
int n = inf.readInt(1, 50, "n");
inf.readEoln();
set<int> xs, ys;
while (n--) {
  inf.readToken("[EN]", "direction");
  inf.readSpace();
  ensuref(xs.insert(inf.readInt(1, 1000000000, "x")).second, "two cows have the same x");
  inf.readSpace();
  ensuref(ys.insert(inf.readInt(1, 1000000000, "y")).second, "two cows have the same y");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(10, 30) : 50;
int top = kind == 0 ? 8 : kind == 3 ? 1000000000 : n + rnd.next(0, 40);
auto x = rnd.distinct(n, 1, top), y = rnd.distinct(n, 1, top);
cout << n << '\n';
for (int i = 0; i < n; i++) cout << (rnd.next(2) ? 'E' : 'N') << ' ' << x[i] << ' ' << y[i] << '\n';`,
    runs: [9, 5, 5, 3],
    samples: [
      ['3\nE 1 6\nN 4 2\nE 2 3', 'Infinity\n4\n2', 'The second cow is at $(4, 3)$ before the third cow gets there, so the third cow stops after $2$ cells. The first cow is at $(4, 6)$ before the second cow, so the second cow stops after $4$ cells.'],
    ],
    hint: 'Only a cow that looks east and a cow that looks north can meet. Where is that cell, and who gets there first? Then think about the order in which cows stop.',
    how: r`Take every pair of a cow that looks east and a cow that looks north. If their paths cross, the cow with the shorter way passes, and the other one stops at the crossing. But this happens only if both cows are still walking when they get there. So sort the crossings by the time when the second cow arrives, and go through them in that order.`,
    solution: r`
int main() {
  int n;
  cin >> n;
  vector<char> d(n);
  vector<int> x(n), y(n), ate(n, INT_MAX);
  for (int i = 0; i < n; i++) cin >> d[i] >> x[i] >> y[i];
  vector<array<int, 4>> meet;
  for (int e = 0; e < n; e++)
    for (int m = 0; m < n; m++) {
      if (d[e] != 'E' || d[m] != 'N' || x[m] < x[e] || y[e] < y[m]) continue;
      int a = x[m] - x[e], b = y[e] - y[m];
      if (a < b) meet.push_back({b, m, a, e});
      if (b < a) meet.push_back({a, e, b, m});
    }
  sort(meet.begin(), meet.end());
  for (auto [late, stops, early, passes] : meet)
    if (ate[stops] > late && ate[passes] > early) ate[stops] = late;
  for (int k : ate) cout << (k == INT_MAX ? "Infinity" : to_string(k)) << '\n';
}`,
  }),
]
