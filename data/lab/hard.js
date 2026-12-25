import { bronze } from '../guide/lib.js'
const r = String.raw
let count = 75
const hard = (name, rating, legend, lines, output, own, hint, how, solution, more) =>
  bronze('lab-' + String(++count).padStart(3, '0'), { name, rating, legend, lines, output, own, hint, how, solution, ...more })

export default [
  hard('Count the Puddles', 1300, 'A floor map has `#` for goo and `.` for a clean tile. Goo tiles that touch up, down, left or right belong to the same puddle. How many puddles are there?',
    'n:1..50 m:1..50 | g<n,m>:#.', 'Print the number of puddles.', [['3 4\n##..\n..#.\n#.#.', '3']],
    'When you find a goo tile, clean its whole puddle.', 'Go over all tiles. At a goo tile, add one to the answer and use a flood fill to clean every tile of that puddle, so you never count it again.', r`
int n, m;
vector<string> g;
void clean(int i, int j) {
  if (i < 0 || j < 0 || i == n || j == m || g[i][j] == '.') return;
  g[i][j] = '.';
  clean(i + 1, j);
  clean(i - 1, j);
  clean(i, j + 1);
  clean(i, j - 1);
}
int main() {
  cin >> n >> m;
  g.resize(n);
  for (auto &row : g) cin >> row;
  int puddles = 0;
  for (int i = 0; i < n; i++)
    for (int j = 0; j < m; j++)
      if (g[i][j] == '#') {
        puddles++;
        clean(i, j);
      }
  cout << puddles << '\n';
}`, { small: ['2 2\n#.\n.#', '1 1\n.', '3 3\n###\n#.#\n###'] }),
  hard('Maze Exit', 1400, 'A maze has `.` for free tiles and `#` for walls. You start in the top left tile and want to reach the bottom right tile. You move up, down, left or right. What is the smallest number of moves?',
    'n:1..50 m:1..50 | g<n,m>:...#', r`Print the number of moves, or $-1$ if it is impossible. It is also impossible if the first or the last tile is a wall.`, [['3 3\n..#\n#..\n...', '4'], ['2 2\n.#\n#.', '-1']],
    'Visit the tiles in order of their distance.', 'Use BFS. Put the start in a queue. Each new tile gets the distance of the tile you came from, plus one.', r`
int n, m;
cin >> n >> m;
vector<string> g(n);
for (auto &row : g) cin >> row;
vector<vector<int>> far(n, vector<int>(m, -1));
queue<pair<int, int>> q;
if (g[0][0] == '.') {
  far[0][0] = 0;
  q.push({0, 0});
}
while (!q.empty()) {
  auto [i, j] = q.front();
  q.pop();
  int di[] = {1, -1, 0, 0}, dj[] = {0, 0, 1, -1};
  for (int k = 0; k < 4; k++) {
    int a = i + di[k], b = j + dj[k];
    if (a < 0 || b < 0 || a == n || b == m || g[a][b] == '#' || far[a][b] != -1) continue;
    far[a][b] = far[i][j] + 1;
    q.push({a, b});
  }
}
cout << far[n - 1][m - 1] << '\n';`, {
      small: ['1 1\n.', '1 1\n#', '3 3\n...\n##.\n...', '3 5\n.#...\n.#.#.\n...#.', '1 2\n#.'],
      gen: r`
int n = kind ? 50 : rnd.next(2, 6), m = kind ? 50 : rnd.next(2, 6);
vector<string> g(n, string(m, '.'));
for (auto &s : g) for (char &c : s) if (rnd.next(100) < 28) c = '#';
g[0][0] = g[n - 1][m - 1] = '.';
if (kind == 2) for (int i = 0; i < n; i++) g[i] = i % 2 ? string(i % 4 == 1 ? m - 1 : 0, '#') + "." + string(i % 4 == 1 ? 0 : m - 1, '#') : string(m, '.');
if (kind == 2) g[n - 1] = string(m, '.');
cout << n << ' ' << m << '\n';
for (auto &s : g) cout << s << '\n';`, runs: [5, 6, 1],
      wrong: [r`int n, m; cin >> n >> m; vector<string> g(n); for (auto &x : g) cin >> x; vector<vector<int>> d(n, vector<int>(m, 1e9)); if (g[0][0] == '.') d[0][0] = 0; for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) if (g[i][j] == '.') { if (i) d[i][j] = min(d[i][j], d[i-1][j] + 1); if (j) d[i][j] = min(d[i][j], d[i][j-1] + 1); } cout << (d[n-1][m-1] < 1e8 ? d[n-1][m-1] : -1);`] }),
  hard('Line Up the Robots', 1500, r`Robots stand in a row. In one step you can swap two neighbors. How many steps do you need to sort them from smallest to largest?`,
    'n:1..70000 | a[n]:1..1000', 'Print the smallest number of steps.', [['4\n3 1 2 1', '4']],
    'Count the pairs that stand in the wrong order.', r`Each swap fixes at most one wrong pair, so the answer is the number of pairs $i < j$ with $a_i > a_j$. The values are at most $1000$. For each robot, count the larger ones before it with a small table of counts.`, r`
int n;
cin >> n;
vector<int> seen(1001);
long long steps = 0;
while (n--) {
  int a;
  cin >> a;
  for (int x = a + 1; x <= 1000; x++) steps += seen[x];
  seen[a]++;
}
cout << steps << '\n';`, {
      small: ['3\n2 2 2', '5\n5 4 3 2 1'],
      gen: r`
int n = kind ? 70000 : 40;
vector<int> a(n);
for (int &x : a) x = rnd.next(1, 1000);
if (kind) sort(a.rbegin(), a.rend());
cout << n << '\n';
println(a);`, runs: [3, 1], groups: [{ kind: 'small', count: 5 }, { kind: 'random', count: 2 }, { kind: 'max', count: 1 }, { kind: 'min', count: 1 }],
      wrong: [r`int n; cin >> n; vector<int> c(1001); int s = 0; while (n--) { int a; cin >> a; for (int x = a + 1; x <= 1000; x++) s += c[x]; c[a]++; } cout << s;`] }),
  hard('Exact Change', 1400, r`A machine takes coins of $n$ different values. You have as many of each as you want. What is the smallest number of coins that make exactly $x$?`,
    'n:1..20 x:1..10000 | c[n]:1..1000~different', r`Print the number of coins, or $-1$ if it is impossible.`, [['3 6\n1 3 4', '2', 'Use two coins of $3$.'], ['1 5\n2', '-1']],
    'Solve it for every smaller amount first.', r`Let $f(v)$ be the answer for the amount $v$. Then $f(0) = 0$ and $f(v)$ is the smallest $f(v - c) + 1$ over all coins $c \le v$.`, r`
int n, x;
cin >> n >> x;
vector<int> c(n), f(x + 1, 1e9);
for (int &v : c) cin >> v;
f[0] = 0;
for (int v = 1; v <= x; v++)
  for (int k : c)
    if (k <= v) f[v] = min(f[v], f[v - k] + 1);
cout << (f[x] < 1e9 ? f[x] : -1) << '\n';`, { small: ['2 12\n9 6', '2 7\n4 6', '3 8\n1 4 5'], wrong: [r`int n, x, k = 0; cin >> n >> x; vector<int> c(n); for (int &v : c) cin >> v; sort(c.rbegin(), c.rend()); for (int v : c) k += x / v, x %= v; cout << (x ? -1 : k);`] }),
  hard('Broken Stairs', 1300, r`You climb stairs. In one move you go up $1$, $2$ or $3$ steps. You must not stand on a broken step. In how many ways can you reach the last step?`,
    'n:1..10000 | s<n>:...#', r`Character $i$ is \`#\` if step $i$ is broken. Print the number of ways modulo $10^9 + 7$.`, [['4\n.#..', '3', 'The ways are $1, 3, 4$; $1, 4$ and $3, 4$.']],
    'From which steps can you reach a step?', r`Let $f(i)$ be the number of ways to stand on step $i$. If the step is broken, $f(i) = 0$. If not, $f(i) = f(i-1) + f(i-2) + f(i-3)$, with $f(0) = 1$ for the ground.`, r`
int n;
string s;
cin >> n >> s;
vector<long long> f(n + 1);
f[0] = 1;
for (int i = 1; i <= n; i++) {
  if (s[i - 1] == '#') continue;
  for (int k = 1; k <= 3 && k <= i; k++) f[i] += f[i - k];
  f[i] %= 1000000007;
}
cout << f[n] << '\n';`, { gen: r`
int n = kind ? 10000 : rnd.next(5, 60);
string s(n, '.');
for (int i = 0; i < n - 1; i++) if (rnd.next(100) < 12 && (i < 2 || s[i - 1] != '#')) s[i] = '#';
cout << n << '\n' << s << '\n';`, runs: [5, 4], groups: [{ kind: 'small', count: 4 }, { kind: 'max', count: 1 }], small: ['1\n#', '3\n...', '5\n.###.', '50\n..................................................'], wrong: [r`int n; string s; cin >> n >> s; vector<long long> f(n + 1); f[0] = 1; for (int i = 1; i <= n; i++) if (s[i-1] != '#') for (int k = 1; k <= 3 && k <= i; k++) f[i] += f[i-k]; cout << f[n] % 1000000007;`] }),
  hard('Growing Crystals', 1500, 'Take some crystals from left to right, without changing their order, so that each one is larger than the one before. How many can you take?',
    'n:1..2000 | a[n]:1..10000', 'Print the largest number of crystals.', [['6\n5 1 4 2 3 9', '4', 'Take $1, 2, 3, 9$.']],
    'What is the best answer that ends at each crystal?', r`Let $f(i)$ be the best answer that ends with crystal $i$. It is $1$ plus the largest $f(j)$ with $j < i$ and $a_j < a_i$. This takes about $n^2 / 2$ steps.`, r`
int n;
cin >> n;
vector<int> a(n), f(n, 1);
for (int i = 0; i < n; i++) {
  cin >> a[i];
  for (int j = 0; j < i; j++)
    if (a[j] < a[i]) f[i] = max(f[i], f[j] + 1);
}
cout << *max_element(f.begin(), f.end()) << '\n';`, { small: ['3\n4 4 4', '4\n9 7 5 1'], brute: r`
int n;
cin >> n;
vector<int> tail;
while (n--) {
  int a;
  cin >> a;
  auto it = lower_bound(tail.begin(), tail.end(), a);
  if (it == tail.end()) tail.push_back(a);
  else *it = a;
}
cout << tail.size() << '\n';`, wrong: [r`int n; cin >> n; int l = 0, c = 0; while (n--) { int a; cin >> a; if (a > l) l = a, c++; } cout << c;`] }),
  hard('Zero Charge', 1400, r`How many blocks of neighboring batteries have a total charge of exactly $k$?`,
    'n:1..50000 k:-100..100 | a[n]:-9..9', 'Print the number of blocks.', [['5 3\n1 2 -2 2 1', '4', 'The blocks are $1, 2$; $2, 1$; $1, 2, -2, 2$ and $2, -2, 2, 1$.']],
    'Write the sum of a block as the difference of two prefix sums.', r`Go from left to right and keep the sum $p$ of everything so far. A block that ends here has the sum $k$ if some earlier prefix sum was $p - k$. Count the earlier sums in a map.`, r`
int n, k;
cin >> n >> k;
map<int, int> seen;
seen[0] = 1;
long long blocks = 0;
int p = 0;
while (n--) {
  int a;
  cin >> a;
  p += a;
  auto it = seen.find(p - k);
  if (it != seen.end()) blocks += it->second;
  seen[p]++;
}
cout << blocks << '\n';`, { small: ['4 0\n0 0 0 0', '1 5\n5'], wrong: [r`int n, k; cin >> n >> k; vector<int> a(n); for (int &x : a) cin >> x; long long c = 0; for (int i = 0; i < n; i++) { int s = 0; for (int j = i; j < n; j++) { s += a[j]; if (s == k) { c++; break; } } } cout << c;`] }),
  hard('Best Stretch', 1300, 'Every day the lab wins or loses some money. Choose one or more days in a row with the largest total.',
    'n:1..20000 | a[n]:-1000..1000', 'Print the largest total.', [['6\n4 -9 5 -1 3 -2', '7', 'Choose $5, -1, 3$.'], ['2\n-5 -3', '-3']],
    'When is it better to start again?', 'Keep the best total that ends today. It is today alone, or today added to the best total that ended yesterday. You must choose at least one day, so the answer can be negative.', r`
int n, now = 0, best = -1000000;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  now = max(a, now + a);
  best = max(best, now);
}
cout << best << '\n';`, { small: ['1\n-7', '3\n-3 -1 -2'], wrong: [r`int n, now = 0, b = 0; cin >> n; while (n--) { int a; cin >> a; now = max(0, now + a); b = max(b, now); } cout << b;`] }),
  hard('Printer Room', 1400, r`Printer $i$ needs $t_i$ seconds for one page. All printers work at the same time. How many seconds do you need for at least $k$ pages?`,
    'n:1..1000 k:1..10^9 | t[n]:1..10^9', 'Print the smallest number of seconds.', [['2 5\n2 3', '6', r`After $6$ seconds the printers have made $3$ and $2$ pages.`]],
    r`How many pages are ready after $x$ seconds? What happens to this number when $x$ grows?`, r`After $x$ seconds there are $\sum \lfloor x / t_i \rfloor$ pages. This number never falls, so use binary search for the smallest $x$. Stop adding when you have $k$ pages, or the sum gets too big.`, r`
long long n, k;
cin >> n >> k;
vector<long long> t(n);
for (auto &x : t) cin >> x;
long long low = 0, high = *min_element(t.begin(), t.end()) * k;
while (low + 1 < high) {
  long long mid = (low + high) / 2, pages = 0;
  for (long long x : t) {
    pages += mid / x;
    if (pages >= k) break;
  }
  (pages >= k ? high : low) = mid;
}
cout << high << '\n';`, { small: ['1 1000000000\n1000000000', '3 1\n5 4 9', '3 7\n1 1 1'], wrong: [r`long long n, k; cin >> n >> k; vector<int> t(n); for (int &x : t) cin >> x; int lo = 0, hi = 2000000000; while (lo + 1 < hi) { int m = lo + (hi - lo) / 2; long long p = 0; for (int x : t) p += m / x; (p >= k ? hi : lo) = m; } cout << hi;`] }),
  hard('Equal Cables', 1400, r`You have $n$ cables. Cut them into at least $k$ pieces of the same whole length. You can throw away the rest. How long can the pieces be?`,
    'n:1..5000 k:1..10^9 | a[n]:1..10^9', r`Print the largest length, or $0$ if it is impossible.`, [['3 5\n8 4 9', '4', r`You get $2 + 1 + 2$ pieces.`], ['1 5\n3', '0']],
    'If a length works, every shorter one works too.', r`Use binary search on the length $x$. It works if $\sum \lfloor a_i / x \rfloor \ge k$.`, r`
long long n, k;
cin >> n >> k;
vector<long long> a(n);
for (auto &x : a) cin >> x;
long long low = 0, high = 1000000001;
while (low + 1 < high) {
  long long mid = (low + high) / 2, pieces = 0;
  for (long long x : a) pieces += x / mid;
  (pieces >= k ? low : high) = mid;
}
cout << low << '\n';`, { small: ['1 1\n1000000000', '2 3\n1 1', '2 2\n5 1'], wrong: [r`long long n, k, s = 0; cin >> n >> k; for (int i = 0; i < n; i++) { long long x; cin >> x; s += x; } cout << s / k;`] }),
  hard('Light Hours', 1300, r`Lamp $i$ is on from second $a_i$ to second $b_i$. For how many seconds is at least one lamp on?`,
    'n:1..5000 | n* a:0..99999 b:a+1..100000', 'Print the number of seconds.', [['3\n1 5\n4 8\n10 12', '9', 'There is light from $1$ to $8$ and from $10$ to $12$.']],
    'Sort the lamps by the start.', 'Go through the lamps in order of their start and remember the last second with light. Each lamp adds only the part after that.', r`
int n;
cin >> n;
vector<pair<int, int>> lamps(n);
for (auto &[a, b] : lamps) cin >> a >> b;
sort(lamps.begin(), lamps.end());
int total = 0, end = 0;
for (auto [a, b] : lamps) {
  if (b <= end) continue;
  total += b - max(a, end);
  end = b;
}
cout << total << '\n';`, { small: ['2\n1 10\n3 5', '2\n1 3\n3 6', '3\n5 6\n1 2\n1 4'], brute: r`
int n;
cin >> n;
vector<int> d(100002);
while (n--) {
  int a, b;
  cin >> a >> b;
  d[a]++;
  d[b]--;
}
int now = 0, total = 0;
for (int s = 0; s <= 100000; s++) {
  now += d[s];
  if (now > 0) total++;
}
cout << total << '\n';`, wrong: [r`int n; cin >> n; vector<pair<int,int>> v(n); for (auto &[a, b] : v) cin >> a >> b; sort(v.begin(), v.end()); int t = 0, e = 0; for (auto [a, b] : v) { t += b - max(a, min(e, b)); e = b; } cout << t;`] }),
  hard('Crowded Lab', 1400, r`Person $i$ is in the lab from minute $a_i$ to minute $b_i$. If one person leaves in the same minute another one comes, they do not meet. What is the largest number of people in the lab at the same time?`,
    'n:1..5000 | n* a:0..999999999 b:a+1..10^9', 'Print the number of people.', [['3\n1 5\n4 8\n5 9', '2']],
    'Only the moments when somebody comes or leaves matter.', r`Make an event $+1$ at $a_i$ and an event $-1$ at $b_i$. Sort them by time. In the same minute, handle the $-1$ events first. The answer is the largest sum on the way.`, r`
int n;
cin >> n;
vector<pair<int, int>> events;
while (n--) {
  int a, b;
  cin >> a >> b;
  events.push_back({a, 1});
  events.push_back({b, -1});
}
sort(events.begin(), events.end());
int now = 0, best = 0;
for (auto [time, change] : events) {
  now += change;
  best = max(best, now);
}
cout << best << '\n';`, { small: ['2\n1 2\n2 3', '3\n1 9\n2 8\n3 7'], wrong: [r`int n; cin >> n; vector<pair<int,int>> e; while (n--) { int a, b; cin >> a >> b; e.push_back({a, 0}); e.push_back({b, 1}); } sort(e.begin(), e.end()); int s = 0, m = 0; for (auto [t, c] : e) s += c ? -1 : 1, m = max(m, s); cout << m;`] }),
  hard('Busy Microscope', 1300, r`There is one microscope. Experiment $i$ needs it from minute $a_i$ to minute $b_i$. A new experiment can start in the minute the last one ends. How many experiments can you do?`,
    'n:1..5000 | n* a:0..999999 b:a+1..1000000', 'Print the largest number of experiments.', [['4\n1 9\n2 3\n3 5\n4 6', '2']],
    'Which experiment should be the first one?', 'Always choose the experiment that ends first, because it leaves the most time. Sort by the end and take every experiment that starts after the last one you took.', r`
int n;
cin >> n;
vector<pair<int, int>> jobs(n);
for (auto &[end, start] : jobs) cin >> start >> end;
sort(jobs.begin(), jobs.end());
int last = 0, done = 0;
for (auto [end, start] : jobs)
  if (start >= last) {
    last = end;
    done++;
  }
cout << done << '\n';`, { small: ['3\n0 1\n1 2\n2 3', '3\n1 5\n4 7\n6 9'], wrong: [r`int n; cin >> n; vector<pair<int,int>> v(n); for (auto &[a, b] : v) cin >> a >> b; sort(v.begin(), v.end()); int l = 0, c = 0; for (auto [a, b] : v) if (a >= l) l = b, c++; cout << c;`] }),
  hard('Shelf Totals', 1300, r`A shelf has $n$ jars. Answer $q$ questions: how many grams are in the jars from $l$ to $r$ together?`,
    'n:1..20000 q:1..20000 | a[n]:0..10^6 | q* x:1..n y:1..n', r`The two numbers $x$ and $y$ are the ends of the part, in any order. Print one sum per line.`, [['4 2\n3 1 4 1\n2 4\n3 1', '6\n8']],
    'Can you prepare something once and then answer each question quickly?', r`Let $p_i$ be the sum of the first $i$ jars. The answer is $p_r - p_{l-1}$. Swap the ends if $x > y$, and use \`long long\`.`, r`
int n, q;
cin >> n >> q;
vector<long long> p(n + 1);
for (int i = 1; i <= n; i++) {
  cin >> p[i];
  p[i] += p[i - 1];
}
while (q--) {
  int l, r;
  cin >> l >> r;
  if (l > r) swap(l, r);
  cout << p[r] - p[l - 1] << '\n';
}`, { groups: [{ kind: 'small', count: 6 }, { kind: 'random', count: 3 }, { kind: 'big', count: 1 }, { kind: 'max', count: 1 }, { kind: 'min', count: 1 }], small: ['1 1\n5\n1 1'], wrong: [r`int n, q; cin >> n >> q; vector<int> p(n + 1); for (int i = 1; i <= n; i++) cin >> p[i], p[i] += p[i-1]; while (q--) { int l, r; cin >> l >> r; if (l > r) swap(l, r); cout << p[r] - p[l-1] << '\n'; }`] }),
  hard('Common Code', 1500, 'Remove some letters from both codes so that the same code is left. How long can it be?',
    'n:1..1000 m:1..1000 | s<n>:a-d | t<m>:a-d', 'Print the largest length.', [['5 4\nabcad\nbacd', '3', 'You can get `bcd` or `acd`.']],
    'Compare the last letters of the two codes.', r`Let $f(i, j)$ be the answer for the first $i$ and the first $j$ letters. If the last letters are equal, $f(i, j) = f(i-1, j-1) + 1$. If not, it is the larger one of $f(i-1, j)$ and $f(i, j-1)$.`, r`
int n, m;
string s, t;
cin >> n >> m >> s >> t;
vector<vector<int>> f(n + 1, vector<int>(m + 1));
for (int i = 1; i <= n; i++)
  for (int j = 1; j <= m; j++)
    f[i][j] = s[i - 1] == t[j - 1] ? f[i - 1][j - 1] + 1 : max(f[i - 1][j], f[i][j - 1]);
cout << f[n][m] << '\n';`, { small: ['1 1\na\nb', '3 3\nabc\nabc'], wrong: [r`int n, m; string s, t; cin >> n >> m >> s >> t; int j = 0, c = 0; for (char x : s) { int k = j; while (k < m && t[k] != x) k++; if (k < m) c++, j = k + 1; } cout << c;`] }),
  hard('Pack the Drone', 1500, r`A drone carries at most $k$ grams. Item $i$ weighs $w_i$ grams and is worth $v_i$. You can take each item once. What is the largest total worth?`,
    'n:1..100 k:1..10000 | n* w:1..1000 v:1..1000000', 'Print the largest total worth.', [['3 5\n3 40\n2 30\n4 60', '70']],
    'What is the best worth for every possible weight?', r`Let $f(x)$ be the best worth with at most $x$ grams. For each item, go through $x$ from large to small and try $f(x - w) + v$. Going down makes sure that you use an item only once.`, r`
int n, k;
cin >> n >> k;
vector<int> f(k + 1);
while (n--) {
  int w, v;
  cin >> w >> v;
  for (int x = k; x >= w; x--) f[x] = max(f[x], f[x - w] + v);
}
cout << f[k] << '\n';`, { small: ['1 1\n2 5', '2 4\n2 3\n2 3', '1 9\n2 5'], wrong: [r`int n, k; cin >> n >> k; vector<int> f(k + 1); while (n--) { int w, v; cin >> w >> v; for (int x = w; x <= k; x++) f[x] = max(f[x], f[x-w] + v); } cout << f[k];`] }),
  hard('Radio Groups', 1400, r`There are $n$ radios and $m$ links between them. Two radios are in the same group if you can get from one to the other over links. How many groups are there?`,
    'n:1..5000 m:1..5000 | m* a:1..n b:1..n', 'Print the number of groups.', [['5 3\n1 2\n2 3\n4 4', '3', 'The groups are $1, 2, 3$; $4$ and $5$.']],
    r`Start with $n$ groups. When does a link make the number smaller?`, 'Use a union-find structure, or DFS from every radio that you have not visited. A link lowers the number of groups by one only if it connects two different groups.', r`
int n, m;
vector<int> up;
int root(int x) {
  while (up[x] != x) x = up[x] = up[up[x]];
  return x;
}
int main() {
  cin >> n >> m;
  up.resize(n + 1);
  iota(up.begin(), up.end(), 0);
  int groups = n;
  while (m--) {
    int a, b;
    cin >> a >> b;
    a = root(a);
    b = root(b);
    if (a == b) continue;
    up[a] = b;
    groups--;
  }
  cout << groups << '\n';
}`, { small: ['3 3\n1 2\n2 3\n3 1', '1 1\n1 1', '4 2\n1 2\n1 2'], wrong: [r`int n, m; cin >> n >> m; cout << max(1, n - m);`] }),
  hard('Next Warmer Day', 1400, r`For each day, how many days do you have to wait for a warmer one?`,
    'n:1..20000 | t[n]:-50..50', r`Print $n$ numbers. Print $0$ for a day if no warmer day comes.`, [['5\n3 1 2 5 4', '3 1 1 0 0']],
    'Keep the days that still wait.', 'Keep a stack of days that wait for a warmer day. Their temperatures never rise from bottom to top. A new day answers all colder days at the top of the stack.', r`
int n;
cin >> n;
vector<int> t(n), days(n), waiting;
for (int i = 0; i < n; i++) {
  cin >> t[i];
  while (!waiting.empty() && t[waiting.back()] < t[i]) {
    days[waiting.back()] = i - waiting.back();
    waiting.pop_back();
  }
  waiting.push_back(i);
}
for (int x : days) cout << x << ' ';
cout << '\n';`, { small: ['3\n2 2 3', '3\n3 2 1'], wrong: [r`int n; cin >> n; vector<int> t(n), d(n), w; for (int i = 0; i < n; i++) { cin >> t[i]; while (!w.empty() && t[w.back()] <= t[i]) d[w.back()] = i - w.back(), w.pop_back(); w.push_back(i); } for (int x : d) cout << x << ' ';`] }),
  hard('Glue the Pipes', 1500, r`You want to glue $n$ pipes into one. Gluing two pipes costs the sum of their lengths, and gives one pipe of that length. What is the lowest total cost?`,
    'n:1..10000 | a[n]:1..10^6', 'Print the lowest total cost.', [['4\n4 3 2 6', '29', r`$2 + 3 = 5$, then $4 + 5 = 9$, then $6 + 9 = 15$. The total is $29$.`]],
    'Which pipes should be glued first?', 'The first pipes are paid for again and again, so they should be short. Always glue the two shortest pipes. A priority queue finds them fast.', r`
int n;
cin >> n;
priority_queue<long long, vector<long long>, greater<>> pipes;
while (n--) {
  int a;
  cin >> a;
  pipes.push(a);
}
long long cost = 0;
while (pipes.size() > 1) {
  long long a = pipes.top();
  pipes.pop();
  long long b = pipes.top();
  pipes.pop();
  cost += a + b;
  pipes.push(a + b);
}
cout << cost << '\n';`, { small: ['1\n7', '4\n5 5 5 5'], wrong: [r`int n; cin >> n; vector<long long> a(n); for (auto &x : a) cin >> x; sort(a.begin(), a.end()); long long c = 0, s = a[0]; for (int i = 1; i < n; i++) s += a[i], c += s; cout << c;`] }),
  hard('Low Power Mode', 1400, r`Machines stand in a row, and machine $i$ uses $a_i$ watts. You want to turn on machines that are next to each other and use at most $k$ watts together. How many can you turn on?`,
    'n:1..20000 k:0..10^6 | a[n]:1..1000', 'Print the largest number of machines.', [['6 8\n4 2 1 3 6 1', '3', r`Turn on $2, 1, 3$ or $4, 2, 1$.`]],
    'If a block is too expensive, make it shorter from the left.', 'Move the right end one step at a time. While the sum is larger than $k$, move the left end. Both ends only move to the right, so this is fast.', r`
int n, k;
cin >> n >> k;
vector<int> a(n);
int sum = 0, best = 0;
for (int l = 0, r = 0; r < n; r++) {
  cin >> a[r];
  sum += a[r];
  while (sum > k) sum -= a[l++];
  best = max(best, r - l + 1);
}
cout << best << '\n';`, { small: ['3 0\n1 1 1', '3 3\n1 1 1', '1 5\n9'], wrong: [r`int n, k; cin >> n >> k; vector<int> a(n); for (int &x : a) cin >> x; sort(a.begin(), a.end()); int c = 0; for (int x : a) if (k >= x) k -= x, c++; cout << c;`, r`int n, k, s = 0, c = 0, b = 0; cin >> n >> k; while (n--) { int a; cin >> a; if (s + a > k) s = 0, c = 0; if (a <= k) s += a, c++; b = max(b, c); } cout << b;`] }),
  hard('Vent Routes', 1400, 'A grid of vents has `.` for open and `#` for blocked. You start in the top left vent and only move right or down. In how many ways can you reach the bottom right vent?',
    'n:1..100 m:1..100 | g<n,m>:.........#', r`Print the number of ways modulo $10^9 + 7$. It is $0$ if the first or the last vent is blocked.`, [['3 3\n...\n.#.\n...', '2']],
    'From where can you come to a vent?', r`The number of ways for an open vent is the number for the vent above plus the number for the vent to the left. A blocked vent has $0$ ways.`, r`
int n, m;
cin >> n >> m;
vector<vector<int>> ways(n + 1, vector<int>(m + 1));
ways[0][1] = 1;
for (int i = 1; i <= n; i++) {
  string row;
  cin >> row;
  for (int j = 1; j <= m; j++)
    ways[i][j] = row[j - 1] == '#' ? 0 : (ways[i - 1][j] + ways[i][j - 1]) % 1000000007;
}
cout << ways[n][m] << '\n';`, {
      small: ['1 1\n#', '1 1\n.', '2 2\n.#\n#.', '2 3\n...\n...'],
      gen: r`
int n = kind ? 100 : rnd.next(2, 7), m = kind ? 100 : rnd.next(2, 7);
cout << n << ' ' << m << '\n';
for (int i = 0; i < n; i++) {
  for (int j = 0; j < m; j++) cout << ((i || j) && (i < n - 1 || j < m - 1) && rnd.next(100) < (kind == 1 ? 0 : 12) ? '#' : '.');
  cout << '\n';
}`, runs: [6, 1, 5],
      wrong: [r`int n, m; cin >> n >> m; vector<vector<long long>> w(n + 1, vector<long long>(m + 1)); w[0][1] = 1; for (int i = 1; i <= n; i++) { string s; cin >> s; for (int j = 1; j <= m; j++) w[i][j] = s[j-1] == '#' ? 0 : (long long)((unsigned long long)w[i-1][j] + w[i][j-1]); } cout << w[n][m];`] }),
  hard('Smallest Serial', 1600, r`Delete exactly $k$ digits from a serial number of $n$ digits. The other digits keep their order. Make the result as small as possible.`,
    'n:2..5000 | k:1..n-1 | s<n>:0-9', r`Print the $n - k$ digits that are left. Zeros at the start are allowed and must be printed.`, [['5\n2\n31425', '125'], ['4\n1\n1000', '000']],
    'When should you delete a digit to help the digit after it?', r`Build the answer from left to right. If the last digit you kept is larger than the new one, delete it, as long as you can still delete digits. If deletions are left at the end, cut the end off.`, r`
int n, k;
string s, kept;
cin >> n >> k >> s;
int size = n - k;
for (char c : s) {
  while (k > 0 && !kept.empty() && kept.back() > c) {
    kept.pop_back();
    k--;
  }
  kept += c;
}
cout << kept.substr(0, size) << '\n';`, { small: ['3\n1\n123', '3\n2\n321', '4\n2\n1111', '6\n3\n143219'], brute: r`
int n, k;
string s;
cin >> n >> k >> s;
int from = 0;
for (int left = n - k; left > 0; left--) {
  int at = from;
  for (int i = from; i <= n - left; i++)
    if (s[i] < s[at]) at = i;
  cout << s[at];
  from = at + 1;
}
cout << '\n';`, wrong: [r`int n, k; string s; cin >> n >> k >> s; while (k--) { int at = 0; for (int i = 0; i < (int)s.size(); i++) if (s[i] > s[at]) at = i; s.erase(at, 1); } cout << s;`] }),
  hard('Two Buttons', 1400, r`A display shows $a$. One button doubles the number, the other subtracts $1$. What is the smallest number of presses to show $b$?`,
    'a:1..10000 b:1..10000', 'Print the number of presses.', [['4 6', '2', '$4 \\to 3 \\to 6$.']],
    'Think of numbers as places and presses as roads.', r`Use BFS from $a$. Numbers above $20\,000$ are never needed. You can also go backwards from $b$: halve it when it is even, or add $1$, until it is not larger than $a$.`, r`
int a, b;
cin >> a >> b;
int presses = 0;
while (b > a) {
  b = b % 2 ? b + 1 : b / 2;
  presses++;
}
cout << presses + a - b << '\n';`, { small: ['5 5', '10 1', '1 10000', '3 10'], brute: r`
int a, b;
cin >> a >> b;
vector<int> far(20002, -1);
queue<int> q;
far[a] = 0;
q.push(a);
while (!q.empty()) {
  int x = q.front();
  q.pop();
  for (int y : {x * 2, x - 1})
    if (y > 0 && y <= 20001 && far[y] < 0) {
      far[y] = far[x] + 1;
      q.push(y);
    }
}
cout << far[b] << '\n';`, wrong: [r`int a, b, p = 0; cin >> a >> b; while (a < b) a *= 2, p++; cout << p + a - b;`] }),
  hard('Quiet Generators', 1300, r`Generators stand in a row. Generator $i$ gives $a_i$ power. Two neighbors must not run at the same time. What is the most power you can get?`,
    'n:1..5000 | a[n]:0..10^6', 'Print the largest total power.', [['5\n2 7 9 3 1', '12', r`Run $2$, $9$ and $1$.`]],
    'For each generator there are two choices: run it or not.', r`Let $f(i)$ be the best total for the first $i$ generators. Then $f(i) = \max(f(i-1),\ f(i-2) + a_i)$. The total needs a \`long long\`.`, r`
int n;
cin >> n;
long long before = 0, best = 0;
while (n--) {
  int a;
  cin >> a;
  long long next = max(best, before + a);
  before = best;
  best = next;
}
cout << best << '\n';`, { small: ['4\n5 1 1 5', '1\n3', '2\n4 9'], wrong: [r`int n; cin >> n; long long s[2] = {0, 0}; for (int i = 0; i < n; i++) { int a; cin >> a; s[i % 2] += a; } cout << max(s[0], s[1]);`] }),
  hard('Fix the Mirror', 1600, 'You can put a letter anywhere into the word. What is the smallest number of letters you must add, so that the word reads the same forwards and backwards?',
    'n:1..1000 | s<n>:a-c', 'Print the number of letters.', [['4\nabca', '1', 'Add `b` to get `abcba`.']],
    'If the first and the last letter are equal, you can forget both.', r`Let $f(l, r)$ be the answer for the part from $l$ to $r$. If both ends are equal, $f(l, r) = f(l+1, r-1)$. If not, add a partner for one of the ends: $1 + \min(f(l+1, r), f(l, r-1))$.`, r`
int n;
string s;
cin >> n >> s;
vector<vector<int>> f(n + 1, vector<int>(n + 1));
for (int l = n - 1; l >= 0; l--)
  for (int r = l + 1; r < n; r++)
    f[l][r] = s[l] == s[r] ? (l + 1 < r ? f[l + 1][r - 1] : 0) : 1 + min(f[l + 1][r], f[l][r - 1]);
cout << f[0][n - 1] << '\n';`, { small: ['1\na', '2\nab', '5\nabcba', '6\naabbcc'], brute: r`
int n;
string s;
cin >> n >> s;
string t(s.rbegin(), s.rend());
vector<vector<int>> f(n + 1, vector<int>(n + 1));
for (int i = 1; i <= n; i++)
  for (int j = 1; j <= n; j++)
    f[i][j] = s[i - 1] == t[j - 1] ? f[i - 1][j - 1] + 1 : max(f[i - 1][j], f[i][j - 1]);
cout << n - f[n][n] << '\n';`, wrong: [r`int n; string s; cin >> n >> s; int c = 0; for (int i = 0; i < n / 2; i++) c += s[i] != s[n - 1 - i]; cout << c;`] }),
]
