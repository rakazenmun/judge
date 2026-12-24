import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('usaco-567', {
    legend: r`Farmer John paints his fence from $a$ to $b$. His cow Bessie paints it from $c$ to $d$. Some parts can be painted twice. How much of the fence has paint on it now?`,
    output: 'Print the length of the painted part.',
    lines: 'a:0..99 b:a+1..100 | c:0..99 d:c+1..100',
    small: ['0 5\n5 9', '0 9\n3 5', '3 5\n0 9', '7 9\n1 3', '1 3\n7 9', '4 8\n4 8', '0 100\n0 1'],
    samples: [['1 5\n7 9', '6', 'The parts do not touch: $4 + 2 = 6$.']],
    hint: r`The fence has only $100$ units.`,
    how: r`Mark every unit from $a$ to $b$ and from $c$ to $d$, and count the marks. You can also add the two lengths and subtract the part that both painted: $\max(0, \min(b, d) - \max(a, c))$.`,
    solution: r`
int a, b, c, d;
cin >> a >> b >> c >> d;
cout << (b - a) + (d - c) - max(0, min(b, d) - max(a, c));`,
  }),
  bronze('usaco-915', {
    legend: r`Three cows stand on a long road at different positions. In one move, a cow at one of the two ends walks to a free position, and there she must not be at an end any more. So she must go to a place between the two other cows.

The moves go on until the three cows stand next to each other, like $5, 6, 7$. How many moves does this take at least, and how many can it take?`,
    output: 'Print two lines: the smallest and the largest possible number of moves.',
    lines: 'x[3]:1..10^9~different',
    small: ['1 2 3', '3 1 2', '1 2 4', '1 3 4', '1 3 5', '5 1 8', '1 2 1000000000', '1 999999999 1000000000', '1 3 1000000000', '10 13 11', '1 1000000000 500000000'],
    samples: [['4 7 9', '1\n2', r`The cow at $4$ can walk to $8$, and then the cows stand together. It takes two moves if the cow at $9$ walks to $6$ first, and then the cow at $7$ walks to $5$.`]],
    hint: 'Sort the positions and look at the two gaps. When is one move enough?',
    how: r`Sort the positions and call them $a$, $b$ and $c$. If they already stand together, the smallest number is $0$. If one gap has exactly one free place, like $b = a + 2$, one move is enough. In all other cases two moves are enough. For the largest number, choose the larger gap and fill it slowly, one place per move: that is $\max(b - a, c - b) - 1$.`,
    solution: r`
int x[3];
for (int &v : x) cin >> v;
sort(x, x + 3);
int left = x[1] - x[0], right = x[2] - x[1];
if (left == 1 && right == 1) cout << 0;
else if (left == 2 || right == 2) cout << 1;
else cout << 2;
cout << '\n' << max(left, right) - 1;`,
  }),
  bronze('usaco-1035', {
    legend: r`A barn has $n$ stalls in a row. Some stalls have a cow, and at least two stalls are free. Two new cows arrive, and Farmer John puts them into two free stalls.

After that, let $d$ be the distance between the two cows that are closest to each other. He wants $d$ to be as large as possible.`,
    input: r`The first line contains one integer $n$ ($2 \le n \le 10^5$).

The second line contains $n$ characters. Character $i$ is \`1\` if stall $i$ has a cow, and \`0\` if it is free. At least two characters are \`0\`.`,
    output: r`Print the largest possible $d$.`,
    lines: 'n:2..10^5 | s<n>:01',
    extra: `ensuref(count(s.begin(), s.end(), '0') >= 2, "two stalls must be free");`,
    gen: r`
int n = kind == 0 ? rnd.next(2, 12) : kind == 1 ? rnd.next(100, 1000) : 100000;
string s(n, '0');
int cows = kind == 0 ? rnd.next(0, max(0, min(4, n - 2))) : kind == 3 ? 0 : rnd.next(1, 6), gap = kind == 1 ? rnd.next(1, 40) : 1;
for (int i = 0; i < cows; i++) s[rnd.next(0, n - 1)] = '1';
if (gap > 6)
  for (int i = rnd.next(0, 50); i < n; i += rnd.next(gap, 3 * gap)) s[i] = '1';
cout << n << '\n' << s << '\n';`,
    runs: [14, 8, 4, 1],
    small: ['2\n00', '3\n010', '3\n001', '5\n11001', '5\n10001', '6\n100000', '7\n0001000', '4\n1001', '9\n000010000', '8\n10000001'],
    samples: [['7\n1000000', '3', r`The new cows go to the stalls $4$ and $7$.`]],
    hint: 'The new cows can go into two different gaps, or both into the same gap. Which gaps are worth a look?',
    how: r`Try the answer from large to small, or better: find the largest $d$ with binary search. For a given $d$, first check that the old cows are far enough from each other. Then go from left to right and put a new cow into every stall that is at least $d$ away from the last cow and from the next old cow. The value $d$ works if you can place two cows. A smaller $d$ is always easier, so binary search is allowed.`,
    solution: r`
int main() {
  int n;
  string s;
  cin >> n >> s;
  auto works = [&](int d) {
    vector<int> next(n + 1, 1e9);
    for (int i = n - 1; i >= 0; i--) next[i] = s[i] == '1' ? i : next[i + 1];
    int last = -1e9, placed = 0;
    for (int i = 0; i < n; i++) {
      if (s[i] == '1') {
        if (i - last < d) return false;
        last = i;
      } else if (placed < 2 && i - last >= d && next[i] - i >= d) {
        last = i;
        placed++;
      }
    }
    return placed == 2;
  };
  int lo = 1, hi = n;
  while (hi - lo > 1) {
    int d = (lo + hi) / 2;
    if (works(d)) lo = d;
    else hi = d;
  }
  cout << lo;
}`,
  }),
  bronze('usaco-1515', {
    legend: r`Bessie and Elsie play a game with $n$ hand signs. For each two signs you know the result: one of them beats the other one, or it is a draw. A sign against itself is always a draw.

In each round, both players show two signs, one with each hand. The two signs of a player can be equal. Then everybody takes back one hand, and the signs that are left decide the round.

There are $m$ rounds. You know which two signs Elsie shows. In how many ways can Bessie choose the signs for her left and her right hand so that she can always win, no matter which hand Elsie takes back?`,
    input: r`The first line contains two integers $n$ and $m$ ($1 \le n \le 500$, $1 \le m \le 3000$).

Line $i$ of the next $n$ lines contains $i$ characters. Character $j$ is \`W\` if sign $i$ beats sign $j$, \`L\` if sign $j$ beats sign $i$, and \`D\` for a draw. The last character of each line is \`D\`.

Each of the next $m$ lines contains two integers from $1$ to $n$: the signs of Elsie.`,
    output: 'For each round, print the number of ways on its own line.',
    valid: r`
int n = inf.readInt(1, 500, "n");
inf.readSpace();
int m = inf.readInt(1, 3000, "m");
inf.readEoln();
for (int i = 1; i <= n; i++) {
  string s = inf.readToken("[DWL]{1,500}", "row");
  ensuref((int)s.size() == i && s.back() == 'D', "row %d is wrong", i);
  inf.readEoln();
}
while (m--) {
  inf.readInt(1, n, "a");
  inf.readSpace();
  inf.readInt(1, n, "b");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : kind == 1 ? 40 : 500, m = kind == 0 ? rnd.next(1, 10) : 3000;
string signs = rnd.any(vector<string>{"DWL", "WL", "WWL"});
cout << n << ' ' << m << '\n';
for (int i = 0; i < n; i++) {
  for (int j = 0; j < i; j++) cout << rnd.any(signs);
  cout << "D\n";
}
while (m--) cout << rnd.next(1, n) << ' ' << rnd.next(1, n) << '\n';`,
    runs: [8, 3, 1],
    samples: [['3 2\nD\nWD\nLWD\n1 2\n1 1', '0\n5', r`Sign $2$ beats sign $1$, sign $3$ beats sign $2$, and sign $1$ beats sign $3$. No sign beats both $1$ and $2$. In the second round, Bessie needs sign $2$ in at least one hand.`]],
    hint: 'Bessie wins if one of her two signs beats both signs of Elsie. When does she not win?',
    how: r`Count the signs that beat both signs of Elsie, and call this number $c$. Bessie loses only if she shows none of them, and there are $(n - c)^2$ ways for that. So the answer is $n^2 - (n - c)^2$. Counting takes $n$ steps per round.`,
    solution: r`
int n, m;
cin >> n >> m;
vector<vector<bool>> beats(n + 1, vector<bool>(n + 1));
for (int i = 1; i <= n; i++) {
  string s;
  cin >> s;
  for (int j = 1; j <= i; j++) {
    if (s[j - 1] == 'W') beats[i][j] = true;
    if (s[j - 1] == 'L') beats[j][i] = true;
  }
}
while (m--) {
  int a, b;
  cin >> a >> b;
  int c = 0;
  for (int i = 1; i <= n; i++) c += beats[i][a] && beats[i][b];
  cout << n * n - (n - c) * (n - c) << '\n';
}`,
  }),
  bronze('usaco-1275', {
    legend: r`$n$ cows stand in a row. Each one is a Guernsey (\`G\`) or a Holstein (\`H\`), and there is at least one of each. The cow in place $i$ has a list with all cows from place $i$ to place $e_i$.

Each breed has one leader. A cow can be the leader of her breed if at least one of these is true:

- Her list has all cows of her own breed.
- Her list has the leader of the other breed.

How many pairs of a Guernsey and a Holstein can be the two leaders?`,
    input: r`The first line contains one integer $n$ ($2 \le n \le 10^5$).

The second line contains $n$ letters, \`G\` or \`H\`. There is at least one of each.

The third line contains $n$ integers $e_1, \ldots, e_n$ ($i \le e_i \le n$).`,
    output: 'Print the number of pairs.',
    valid: r`
int n = inf.readInt(2, 100000, "n");
inf.readEoln();
string s = inf.readToken("[GH]{1,100000}", "s");
inf.readEoln();
ensuref((int)s.size() == n && s.find('G') != string::npos && s.find('H') != string::npos, "the letters are wrong");
for (int i = 1; i <= n; i++) {
  if (i > 1) inf.readSpace();
  inf.readInt(i, n, "e");
}
inf.readEoln();`,
    gen: r`
int n = kind == 0 ? rnd.next(2, 8) : kind == 1 ? rnd.next(50, 500) : 100000;
int run = kind == 0 ? rnd.next(0, n - 1) : rnd.next(1, n - 1);
string s(n, 'G');
for (int i = 0; i < n; i++) s[i] = kind == 0 ? rnd.any(string("GH")) : i < run ? 'G' : rnd.any(string("GH"));
s[rnd.next(0, n - 1)] = 'H';
if (s.find('G') == string::npos) s[0] = 'G';
if (rnd.next(2)) for (char &c : s) c = c == 'G' ? 'H' : 'G';
vector<int> e(n);
int big = kind == 2 ? 30 : 2;
for (int i = 0; i < n; i++) e[i] = rnd.next(big) ? min(n, i + 1 + rnd.next(0, 3)) : n;
for (char c : string("GH")) if (rnd.next(4)) e[s.find(c)] = max(e[s.find(c)], (int)s.rfind(c) + 1);
cout << n << '\n' << s << '\n';
println(e);`,
    runs: [16, 8, 2],
    samples: [['3\nGHG\n3 2 3', '1', r`The first cow has all cows in her list. The second cow has the only Holstein, herself, in her list. The third cow has neither all Guernseys nor a Holstein.`]],
    hint: 'Look at the leader who stands further to the right. Can her list have the other leader?',
    how: r`A list only has cows to the right. So the leader who stands further to the right must have her whole breed in her list. This is only possible for the first cow of her breed. Take this cow, and count the cows of the other breed before her that have her in their list, or that have their whole breed in it. Do this for both breeds.`,
    solution: r`
int main() {
  int n;
  string s;
  cin >> n >> s;
  vector<int> e(n);
  for (int &x : e) {
    cin >> x;
    x--;
  }
  auto count = [&](char right, char left) {
    int first = s.find(right), pairs = 0;
    if (e[first] < (int)s.rfind(right)) return 0;
    for (int i = 0; i < first; i++) {
      if (s[i] != left) continue;
      bool all = i == s.find(left) && e[i] >= (int)s.rfind(left);
      pairs += e[i] >= first || all;
    }
    return pairs;
  };
  cout << count('G', 'H') + count('H', 'G');
}`,
  }),
  bronze('usaco-1088', {
    legend: r`A field has $n$ rows and $n$ columns. Cell $(i, j)$ has the beauty $a_{ij}$. Farmer John puts cows into some cells, at most one cow per cell. But every square of $2 \times 2$ cells must have exactly two cows.

Find the largest possible total beauty of the cells with cows.`,
    input: r`The first line contains one integer $n$ ($2 \le n \le 200$).

Each of the next $n$ lines contains $n$ integers from $0$ to $1000$: the beauty of the cells in one row.`,
    output: 'Print the largest total.',
    lines: 'n:2..200 | n* a[n]:0..1000',
    gen: r`
int n = kind == 0 ? rnd.next(2, 6) : kind == 1 ? rnd.next(20, 60) : 200;
bool turn = rnd.next(2);
cout << n << '\n';
for (int i = 0; i < n; i++) {
  vector<int> a(n);
  for (int j = 0; j < n; j++) {
    int x = turn ? i : j, y = turn ? j : i;
    a[j] = rnd.next(0, kind == 0 ? 9 : 500) + ((x + y / 2) % 2 ? rnd.next(0, kind == 0 ? 2 : 40) : 0);
  }
  println(a);
}`,
    runs: [9, 5, 1],
    groups: [{ kind: 'max', count: 1 }],
    samples: [['2\n3 1\n2 5', '8', r`The cells with $3$ and $5$ are the best two.`]],
    hint: 'Put cows into the first two rows and follow the rule. What can a row look like if two neighbors in it are equal?',
    how: r`In every correct picture, either every row changes between cow and no cow in each step, or every column does. So there are two cases. In the first one, each row has cows in all its even places or in all its odd places, and you can choose the better one for each row alone. The second case is the same for columns. Take the larger of the two totals.`,
    solution: r`
int n;
cin >> n;
vector<vector<int>> a(n, vector<int>(n));
for (auto &row : a)
  for (int &x : row) cin >> x;
int byRow = 0, byColumn = 0;
for (int i = 0; i < n; i++) {
  int row[2] = {}, column[2] = {};
  for (int j = 0; j < n; j++) {
    row[j % 2] += a[i][j];
    column[j % 2] += a[j][i];
  }
  byRow += max(row[0], row[1]);
  byColumn += max(column[0], column[1]);
}
cout << max(byRow, byColumn);`,
  }),
]
