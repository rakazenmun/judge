import { bronze } from '../guide/lib.js'
const r = String.raw
let count = 50
const medium = (name, rating, legend, lines, output, own, hint, how, solution, more) =>
  bronze('lab-' + String(++count).padStart(3, '0'), { name, rating, legend, lines, output, own, hint, how, solution, ...more })

export default [
  medium('Longest Glow', 900, 'A row of lamps is given as letters. A letter is the color of the lamp. How long is the longest block of neighboring lamps with the same color?',
    'n:1..1000 | s<n>:RGB', 'Print the length.', [['7\nRRGGGBR', '3']],
    'Keep the length of the current block.', 'If a lamp has the same color as the one before, the block grows by one. If not, a new block of length $1$ starts. Remember the largest length.', r`
int n, now = 0, best = 0;
string s;
cin >> n >> s;
for (int i = 0; i < n; i++) {
  now = i && s[i] == s[i - 1] ? now + 1 : 1;
  best = max(best, now);
}
cout << best << '\n';`, { small: ['5\nRGBBB', '1\nG'], wrong: [r`int n, now = 0, best = 0; string s; cin >> n >> s; for (int i = 0; i < n; i++) { if (i && s[i] == s[i - 1]) now++; else best = max(best, now), now = 1; } cout << best;`] }),
  medium('Missing Sample', 900, r`Samples are numbered from $1$ to $n$. One of them is missing. Which one?`,
    'n:2..1000 | a[n-1]:1..n~different', 'Print the missing number.', [['5\n4 1 5 2', '3']],
    r`What should the sum of $1$ to $n$ be?`, r`The sum of all numbers is $n(n+1)/2$. Subtract the numbers you have.`, r`
int n;
cin >> n;
int sum = n * (n + 1) / 2;
for (int i = 1; i < n; i++) {
  int a;
  cin >> a;
  sum -= a;
}
cout << sum << '\n';`, { small: ['2\n1', '2\n2', '4\n1 2 3'] }),
  medium('Matching Gears', 1000, r`Two gears fit together if their sizes differ by exactly $d$. How many pairs of gears fit?`,
    'n:1..1000 d:0..100 | a[n]:1..200', 'Print the number of pairs.', [['4 2\n1 3 5 3', '4', 'Both gears of size $3$ fit with $1$ and with $5$.']],
    r`$n$ is small enough to check every pair.`, 'Use two loops, so that each pair is checked once.', r`
int n, d, pairs = 0;
cin >> n >> d;
vector<int> a(n);
for (int &x : a) cin >> x;
for (int i = 0; i < n; i++)
  for (int j = 0; j < i; j++)
    if (abs(a[i] - a[j]) == d) pairs++;
cout << pairs << '\n';`, { small: ['3 0\n5 5 5', '1 0\n4'], wrong: [r`int n, d, p = 0; cin >> n >> d; vector<int> a(n); for (int &x : a) cin >> x; for (int x : a) for (int y : a) p += abs(x - y) == d; cout << p / 2;`, r`int n, d, p = 0; cin >> n >> d; vector<int> a(n); for (int &x : a) cin >> x; for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) p += a[i] - a[j] == d; cout << p;`] }),
  medium('Shrink the Log', 1000, 'A log is a string of letters. Make it shorter: replace each block of equal letters with the letter and the length of the block.',
    'n:1..1000 | s<n>:abc', 'Print the short log.', [['7\naaabbca', 'a3b2c1a1']],
    'Find where each block ends.', 'Count equal letters. Print the letter and the count when the next letter is different or the string ends.', r`
int n;
string s;
cin >> n >> s;
for (int i = 0, j; i < n; i = j) {
  j = i;
  while (j < n && s[j] == s[i]) j++;
  cout << s[i] << j - i;
}
cout << '\n';`, { small: ['12\naaaaaaaaaaaa', '1\nb'] }),
  medium('Rotating Tray', 1000, r`A round tray has $n$ cups in a row. In one turn the last cup moves to the front. Show the cups after $k$ turns.`,
    'n:1..1000 k:0..10^9 | a[n]:1..1000', 'Print the cups in their new order.', [['5 2\n1 2 3 4 5', '4 5 1 2 3']],
    r`What happens after exactly $n$ turns?`, r`After $n$ turns the tray is the same as before, so only $k \bmod n$ turns matter. The cup at place $i$ moves to place $(i + k) \bmod n$.`, r`
int n, k;
cin >> n >> k;
vector<int> a(n);
for (int i = 0; i < n; i++) cin >> a[(i + k) % n];
for (int x : a) cout << x << ' ';
cout << '\n';`, { small: ['3 3\n1 2 3', '3 7\n1 2 3', '1 5\n9'], wrong: [r`int n, k; cin >> n >> k; vector<int> a(n); for (int &x : a) cin >> x; k %= n; rotate(a.begin(), a.begin() + k, a.end()); for (int x : a) cout << x << ' ';`] }),
  medium('Wire Check', 1200, 'Wires open with `(` or `[` and close with `)` or `]`. The plan is safe if every wire closes in the right order with the right kind. Is it safe?',
    'n:1..1000 | s<n>:()[]', 'Print YES or NO.', [['6\n([])[]', 'YES'], ['4\n([)]', 'NO', 'The two wires cross.']],
    'The wire that opened last must close first.', 'Use a stack. Push every opening sign. A closing sign must match the top of the stack. At the end the stack must be empty.', r`
int n;
string s, open;
cin >> n >> s;
bool safe = true;
for (char c : s) {
  if (c == '(' || c == '[') open += c;
  else if (!open.empty() && open.back() == (c == ')' ? '(' : '[')) open.pop_back();
  else {
    safe = false;
    break;
  }
}
cout << (safe && open.empty() ? "YES" : "NO") << '\n';`, {
      small: ['1\n(', '1\n]', '2\n)(', '8\n[[(())]]', '3\n(()', '4\n[(])'],
      gen: r`
int n = kind ? 1000 : 2 * rnd.next(1, 6);
string s, open;
while ((int)s.size() < n) {
  int left = n - s.size();
  if (open.empty() || ((int)open.size() < left && rnd.next(2))) open += rnd.any(string("([")), s += open.back();
  else s += open.back() == '(' ? ')' : ']', open.pop_back();
}
if (kind == 2) swap(s[rnd.next(n)], s[rnd.next(n)]);
cout << n << '\n' << s << '\n';`, runs: [5, 4, 3],
      wrong: [r`int n; string s; cin >> n >> s; int a = 0, b = 0; bool ok = true; for (char c : s) { a += c == '('; a -= c == ')'; b += c == '['; b -= c == ']'; ok &= a >= 0 && b >= 0; } cout << (ok && !a && !b ? "YES" : "NO");`] }),
  medium('Shared Microscope', 900, r`One person books the microscope from minute $a$ to minute $b$, another one from minute $c$ to minute $d$. For how many minutes do the bookings overlap?`,
    'a:0..1000 b:a+1..1001 | c:0..1000 d:c+1..1001', 'Print the number of minutes.', [['10 30\n20 50', '10'], ['1 5\n5 9', '0']],
    'When does the overlap start, and when does it end?', r`The overlap starts at $\max(a, c)$ and ends at $\min(b, d)$. If the end is before the start, the answer is $0$.`, r`
int a, b, c, d;
cin >> a >> b >> c >> d;
cout << max(0, min(b, d) - max(a, c)) << '\n';`, { small: ['1 10\n3 5', '3 5\n1 10', '8 9\n1 2'], wrong: [r`int a, b, c, d; cin >> a >> b >> c >> d; cout << min(b, d) - max(a, c);`, r`int a, b, c, d; cin >> a >> b >> c >> d; cout << max(0, b - c);`] }),
  medium('Same Chemicals', 900, 'Two bottles list their chemicals as letters. Do they hold the same letters, each the same number of times? The order does not matter.',
    'n:1..1000 | s<n>:a-c | t<n>:a-c', 'Print YES or NO.', [['4\nabca\ncaab', 'YES'], ['3\naab\nabb', 'NO']],
    'Put the letters in order.', 'Sort both strings. They are equal exactly when the bottles hold the same letters.', r`
int n;
string s, t;
cin >> n >> s >> t;
sort(s.begin(), s.end());
sort(t.begin(), t.end());
cout << (s == t ? "YES" : "NO") << '\n';`, {
      small: ['1\na\na', '1\na\nb', '6\naabbcc\nabcabc', '6\naabbcc\nabcabb'],
      gen: r`
int n = kind ? 1000 : rnd.next(1, 8);
string s(n, 'a');
for (char &c : s) c = rnd.next('a', 'c');
string t = s;
shuffle(t.begin(), t.end());
if (kind == 2) t[rnd.next(n)] = 'a';
cout << n << '\n' << s << '\n' << t << '\n';`, runs: [4, 3, 3], groups: [{ kind: 'random', count: 3 }],
      wrong: [r`int n; string s, t; cin >> n >> s >> t; cout << (set<char>(s.begin(), s.end()) == set<char>(t.begin(), t.end()) ? "YES" : "NO");`] }),
  medium('Pure Stretch', 1200, 'Find the longest part of the string where no letter appears twice.',
    'n:1..1000 | s<n>:a-j', 'Print its length.', [['7\nabcabda', '4', 'The part `cabd` has four different letters.']],
    'Start at every place and go right until a letter repeats.', 'A part without repeats has at most $10$ letters here, so trying every start is fast.', r`
int n, best = 0;
string s;
cin >> n >> s;
for (int i = 0; i < n; i++) {
  set<char> seen;
  int j = i;
  while (j < n && seen.insert(s[j]).second) j++;
  best = max(best, j - i);
}
cout << best << '\n';`, { small: ['4\nabba', '3\naaa', '10\nabcdefghij'], wrong: [r`int n; string s; cin >> n >> s; cout << set<char>(s.begin(), s.end()).size();`, r`int n, b = 0; string s; cin >> n >> s; set<char> seen; for (char c : s) { if (seen.count(c)) seen.clear(); seen.insert(c); b = max(b, (int)seen.size()); } cout << b;`] }),
  medium('Rising Water', 900, 'You measured the water level every day. For how many days in a row did the level rise at the longest? Count the days of the longest stretch where each level is larger than the one before.',
    'n:1..1000 | a[n]:1..100', 'Print the length of the stretch, counted in measurements.', [['6\n3 1 4 6 6 7', '3', 'The stretch is $1, 4, 6$.']],
    'Keep the length of the current stretch.', 'If the level is larger than the last one, the stretch grows. If not, it starts again at $1$.', r`
int n, now = 0, best = 0, last = 0;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  now = a > last ? now + 1 : 1;
  best = max(best, now);
  last = a;
}
cout << best << '\n';`, { small: ['4\n1 2 3 4', '3\n5 5 5', '1\n8'], wrong: [r`int n, now = 0, b = 0, l = 0; cin >> n; while (n--) { int a; cin >> a; now = a >= l ? now + 1 : 1; b = max(b, now); l = a; } cout << b;`] }),
  medium('Best Shift', 1100, r`You know how many samples come in every hour. You work $k$ hours in a row. What is the largest number of samples you can get?`,
    'n:1..20000 | k:1..n | a[n]:0..100', 'Print the largest sum.', [['5\n2\n1 4 2 5 3', '8']],
    'Two windows next to each other share almost all numbers.', r`Add the first $k$ numbers. To move the window one step, add the new number and subtract the one that leaves.`, r`
int n, k;
cin >> n >> k;
vector<int> a(n);
int sum = 0, best = 0;
for (int i = 0; i < n; i++) {
  cin >> a[i];
  sum += a[i];
  if (i >= k) sum -= a[i - k];
  if (i >= k - 1) best = max(best, sum);
}
cout << best << '\n';`, { small: ['3\n3\n1 2 3', '3\n1\n1 2 3', '4\n2\n0 0 0 9'], wrong: [r`int n, k; cin >> n >> k; vector<int> a(n); for (int &x : a) cin >> x; sort(a.rbegin(), a.rend()); cout << accumulate(a.begin(), a.begin() + k, 0);`] }),
  medium('Bumping Robot', 900, r`A robot starts in the top left tile of a room with $r$ rows and $c$ columns. It follows the moves \`U\`, \`D\`, \`L\` and \`R\`. If a move would go into a wall, the robot stays where it is. Where does it stop?`,
    'r:1..20 c:1..20 n:1..1000 | s<n>:UDLR', r`Print the row and the column, starting from $1$.`, [['2 3 5\nRRRDL', '2 2', 'The third move hits the wall.']],
    'Move first, then push the robot back into the room.', r`Change the row or the column. Then keep the row in $1 \ldots r$ and the column in $1 \ldots c$.`, r`
int r, c, n;
string s;
cin >> r >> c >> n >> s;
int x = 1, y = 1;
for (char m : s) {
  if (m == 'U') x = max(1, x - 1);
  if (m == 'D') x = min(r, x + 1);
  if (m == 'L') y = max(1, y - 1);
  if (m == 'R') y = min(c, y + 1);
}
cout << x << ' ' << y << '\n';`, { small: ['1 1 4\nUDLR', '3 3 3\nULD'], wrong: [r`int r, c, n; string s; cin >> r >> c >> n >> s; int x = 1, y = 1; for (char m : s) x += (m == 'D') - (m == 'U'), y += (m == 'R') - (m == 'L'); cout << min(r, max(1, x)) << ' ' << min(c, max(1, y));`] }),
  medium('Cool It Down', 1000, r`A reactor shows $n$. In one step you can subtract $1$, or halve the number if it is even. What is the smallest number of steps to reach $1$?`,
    'n:1..10^18', 'Print the number of steps.', [['10', '4', '$10 \\to 5 \\to 4 \\to 2 \\to 1$.']],
    'Is it ever bad to halve?', 'Halve whenever the number is even. Subtract one only when it is odd.', r`
long long n;
int steps = 0;
cin >> n;
while (n > 1) {
  n = n % 2 ? n - 1 : n / 2;
  steps++;
}
cout << steps << '\n';`, { small: ['1', '2', '3', '7', '1000000000000000000'], wrong: [r`int n, s = 0; cin >> n; while (n > 1) n = n % 2 ? n - 1 : n / 2, s++; cout << s;`] }),
  medium('Equal Boxes', 1000, r`You have $n$ parts and want to pack them into boxes with the same number of parts in each. Nothing may be left. In how many ways can you choose the number of boxes?`,
    'n:1..10^9', 'Print the number of ways.', [['12', '6', '$1, 2, 3, 4, 6$ or $12$ boxes.']],
    r`If $d$ divides $n$, then $n / d$ does too.`, r`Count the divisors. It is enough to check $d$ up to $\sqrt{n}$. Each one gives two divisors, or one if $d \cdot d = n$.`, r`
int n, ways = 0;
cin >> n;
for (int d = 1; 1LL * d * d <= n; d++)
  if (n % d == 0) ways += d * d == n ? 1 : 2;
cout << ways << '\n';`, { small: ['1', '36', '999999937', '999950884'], wrong: [r`int n, w = 0; cin >> n; for (int d = 1; 1LL * d * d <= n; d++) if (n % d == 0) w += 2; cout << w;`] }),
  medium('Secret Label', 1000, r`Someone moved every letter $k$ places forward in the alphabet. After \`z\` comes \`a\`. Find the original label.`,
    'n:1..1000 k:0..1000 | s<n>:a-z', 'Print the original label.', [['3 2\nncd', 'lab'], ['2 3\nab', 'xy']],
    r`Moving by $26$ changes nothing.`, r`Use $k \bmod 26$. Turn a letter into a number from $0$ to $25$, subtract $k$, add $26$ and take the remainder.`, r`
int n, k;
string s;
cin >> n >> k >> s;
for (char &c : s) c = 'a' + (c - 'a' + 26 - k % 26) % 26;
cout << s << '\n';`, { small: ['1 26\nq', '1 1000\na'] }),
  medium('Danger Count', 1100, 'A map of the floor has `*` for a broken tile and `.` for a safe one. For every safe tile, count the broken tiles among its up to eight neighbors.',
    'n:1..30 m:1..30 | g<n,m>:*.', 'Print the map. Replace each `.` with its count and keep each `*`.', [['3 4\n*...\n..*.\n....', '*211\n12*1\n0111']],
    'Use two small loops for the eight neighbors.', r`For each tile, go over row changes $-1, 0, 1$ and column changes $-1, 0, 1$. Skip places outside of the map.`, r`
int n, m;
cin >> n >> m;
vector<string> g(n);
for (auto &row : g) cin >> row;
for (int i = 0; i < n; i++) {
  for (int j = 0; j < m; j++) {
    if (g[i][j] == '*') {
      cout << '*';
      continue;
    }
    int near = 0;
    for (int a = max(0, i - 1); a <= min(n - 1, i + 1); a++)
      for (int b = max(0, j - 1); b <= min(m - 1, j + 1); b++)
        if (g[a][b] == '*') near++;
    cout << near;
  }
  cout << '\n';
}`, { small: ['1 1\n.', '1 1\n*', '3 3\n***\n*.*\n***'], wrong: [r`int n, m; cin >> n >> m; vector<string> g(n); for (auto &x : g) cin >> x; for (int i = 0; i < n; i++) { for (int j = 0; j < m; j++) { if (g[i][j] == '*') { cout << '*'; continue; } int k = 0; if (i) k += g[i-1][j] == '*'; if (j) k += g[i][j-1] == '*'; if (i + 1 < n) k += g[i+1][j] == '*'; if (j + 1 < m) k += g[i][j+1] == '*'; cout << k; } cout << '\n'; }`] }),
  medium('Robot Ranking', 1000, r`Sort robots by score. The highest score comes first. If two robots have the same score, the name that comes first in the alphabet goes first.`,
    'n:1..500 | n* s<3>:a-z p:0..50', 'Print the names in order, one per line.', [['3\nzed 9\nbob 5\nann 9', 'ann\nzed\nbob']],
    'Can you make the normal sort do both rules?', r`Store pairs $(-score, name)$ and sort them. The minus sign puts high scores first.`, r`
int n;
cin >> n;
vector<pair<int, string>> robots(n);
for (auto &[score, name] : robots) {
  cin >> name >> score;
  score = -score;
}
sort(robots.begin(), robots.end());
for (auto &[score, name] : robots) cout << name << '\n';`, { small: ['4\nbbb 1\naaa 1\nddd 1\nccc 1'], wrong: [r`int n; cin >> n; vector<pair<int, string>> a(n); for (auto &[p, s] : a) cin >> s >> p; sort(a.rbegin(), a.rend()); for (auto &[p, s] : a) cout << s << '\n';`] }),
  medium('Most Common Reading', 1000, 'Which number appears most often? If there is a tie, print the smallest of them.',
    'n:1..1000 | a[n]:1..100', 'Print the number.', [['6\n4 2 7 4 2 9', '2']],
    'Count every number first.', r`Keep a counter for each value from $1$ to $100$. Go through the values from small to large and change the answer only for a strictly larger count.`, r`
int n, best = 0;
cin >> n;
vector<int> seen(101);
while (n--) {
  int a;
  cin >> a;
  seen[a]++;
}
for (int x = 1; x <= 100; x++)
  if (seen[x] > seen[best]) best = x;
cout << best << '\n';`, { small: ['3\n3 2 1', '1\n100'], wrong: [r`int n, b = 0; cin >> n; vector<int> c(101); while (n--) { int a; cin >> a; c[a]++; } for (int x = 1; x <= 100; x++) if (c[x] >= c[b]) b = x; cout << b;`] }),
  medium('Merge the Queues', 900, 'Two queues are already sorted. Merge them into one sorted queue.',
    'n:1..1000 m:1..1000 | a[n]:1..10000~sorted | b[m]:1..10000~sorted', 'Print the merged queue.', [['3 2\n1 4 6\n2 5', '1 2 4 5 6']],
    'Compare the first people of both queues.', 'Put all numbers in one list and sort it. You can also use two positions and always take the smaller number.', r`
int n, m;
cin >> n >> m;
vector<int> a(n + m);
for (int &x : a) cin >> x;
sort(a.begin(), a.end());
for (int x : a) cout << x << ' ';
cout << '\n';`, { small: ['1 1\n5\n5', '2 2\n8 9\n1 2'] }),
  medium('Prime Doors', 1100, r`A door opens only if its number is prime. You get $q$ door numbers. Which doors open?`,
    'q:1..50 | q* x:1..10^9', 'For each door, print YES or NO on its own line.', [['3\n7\n1\n9', 'YES\nNO\nNO']],
    'If a number has a divisor, it has a small one.', r`Check all $d$ with $d \cdot d \le x$. That is about $31\,623$ steps per door. Remember that $1$ is not prime.`, r`
int q;
cin >> q;
while (q--) {
  int x;
  cin >> x;
  bool prime = x > 1;
  for (int d = 2; 1LL * d * d <= x; d++)
    if (x % d == 0) {
      prime = false;
      break;
    }
  cout << (prime ? "YES" : "NO") << '\n';
}`, { small: ['5\n2\n4\n25\n49\n1', '3\n999999937\n999950884\n998244353'], wrong: [r`int q; cin >> q; while (q--) { int x; cin >> x; bool p = true; for (int d = 2; 1LL * d * d <= x; d++) if (x % d == 0) { p = false; break; } cout << (p ? "YES" : "NO") << '\n'; }`, r`int q; cin >> q; while (q--) { int x; cin >> x; bool p = x > 1; for (int d = 2; 1LL * d * d < x; d++) if (x % d == 0) { p = false; break; } cout << (p ? "YES" : "NO") << '\n'; }`] }),
  medium('Cargo Lift', 900, r`A lift carries at most $k$ kilograms. Boxes wait in a line and must go in this order. The lift takes boxes until the next one would be too heavy, then it drives. How many rides are needed?`,
    'n:1..1000 k:1..1000 | a[n]:1..k', 'Print the number of rides.', [['4 10\n6 4 1 9', '2', r`The rides are $6 + 4$ and $1 + 9$.`]],
    'Simulate the lift.', 'Keep the weight that is in the lift. If the next box does not fit, start a new ride.', r`
int n, k, rides = 1, load = 0;
cin >> n >> k;
while (n--) {
  int a;
  cin >> a;
  if (load + a > k) {
    rides++;
    load = 0;
  }
  load += a;
}
cout << rides << '\n';`, { small: ['3 5\n5 5 5', '1 1\n1', '3 10\n5 6 5'], wrong: [r`int n, k, s = 0; cin >> n >> k; while (n--) { int a; cin >> a; s += a; } cout << (s + k - 1) / k;`, r`int n, k, c = 1, l = 0; cin >> n >> k; while (n--) { int a; cin >> a; if (l + a >= k) c++, l = 0; l += a; } cout << c;`] }),
  medium('Turn the Photo', 1100, r`Turn a photo of letters by $90$ degrees clockwise.`,
    'n:1..50 m:1..50 | g<n,m>:a-c', r`Print the turned photo. It has $m$ rows and $n$ columns.`, [['2 3\nabc\naab', 'aa\nab\nbc']],
    'Which old column becomes the first new row? In which direction do you read it?', r`The new row $j$ is the old column $j$, read from the bottom to the top.`, r`
int n, m;
cin >> n >> m;
vector<string> g(n);
for (auto &row : g) cin >> row;
for (int j = 0; j < m; j++) {
  for (int i = n - 1; i >= 0; i--) cout << g[i][j];
  cout << '\n';
}`, { small: ['1 3\nabc', '3 1\na\nb\nc'], wrong: [r`int n, m; cin >> n >> m; vector<string> g(n); for (auto &x : g) cin >> x; for (int j = m - 1; j >= 0; j--) { for (int i = 0; i < n; i++) cout << g[i][j]; cout << '\n'; }`] }),
  medium('Record Heat', 900, 'A day is a record if it is hotter than every day before it. The first day is always a record. How many records are there?',
    'n:1..1000 | a[n]:-50..50', 'Print the number of records.', [['5\n-3 -5 2 2 7', '3', 'The records are $-3$, $2$ and $7$.']],
    'Remember the hottest day so far.', 'Go from left to right. If the day is hotter than the largest number so far, count it and update the largest number.', r`
int n, best = -1000, records = 0;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  if (a > best) {
    best = a;
    records++;
  }
}
cout << records << '\n';`, { small: ['3\n-9 -8 -7', '2\n5 5'], wrong: [r`int n, b = 0, c = 0; cin >> n; while (n--) { int a; cin >> a; if (a > b) b = a, c++; } cout << c;`, r`int n, b = -99, c = 0; cin >> n; while (n--) { int a; cin >> a; if (a >= b) b = a, c++; } cout << c;`] }),
  medium('Last Jar', 1200, r`There are $n$ jars. Two players take turns. In a turn, a player takes $1$ to $k$ jars. The player who takes the last jar wins. Both play perfectly. Does the first player win?`,
    'n:1..10^18 k:1..10^9', 'Print YES or NO.', [['5 3', 'YES', 'Take $1$. Now the other player has $4$ jars and cannot win.'], ['8 3', 'NO']],
    r`What can you do if the other player faces $k + 1$ jars?`, r`With $k + 1$ jars, whatever a player takes, the other one can take the rest. So a player who faces a multiple of $k + 1$ loses. The first player wins if $n$ is not divisible by $k + 1$.`, r`
long long n, k;
cin >> n >> k;
cout << (n % (k + 1) ? "YES" : "NO") << '\n';`, { small: ['1 1', '2 1', '4 3', '3 3', '12 5', '1000000000000000000 9'], wrong: [r`long long n, k; cin >> n >> k; cout << (n % k ? "YES" : "NO");`, r`long long n, k; cin >> n >> k; cout << (n <= k ? "YES" : "NO");`] }),
  medium('Pair of Crates', 1200, r`A cart holds at most $k$ kilograms and at most two crates. What is the smallest number of trips to move all crates?`,
    'n:1..5000 k:1..10000 | a[n]:1..k', 'Print the number of trips.', [['4 10\n7 3 5 9', '3', 'Move $7$ and $3$ together, then $5$, then $9$.']],
    'Who should go with the heaviest crate?', 'Sort the crates. Try to put the lightest crate with the heaviest one. If that is too heavy, the heaviest crate goes alone.', r`
int n, k, trips = 0;
cin >> n >> k;
vector<int> a(n);
for (int &x : a) cin >> x;
sort(a.begin(), a.end());
for (int i = 0, j = n - 1; i <= j; j--) {
  if (a[i] + a[j] <= k) i++;
  trips++;
}
cout << trips << '\n';`, { small: ['1 5\n5', '4 6\n3 3 3 3', '3 5\n5 5 5', '4 10\n1 9 2 8'], wrong: [r`int n, k, t = 0; cin >> n >> k; vector<int> a(n); for (int &x : a) cin >> x; sort(a.begin(), a.end()); for (int i = 0; i < n; i++) { if (i + 1 < n && a[i] + a[i + 1] <= k) i++; t++; } cout << t;`] }),
]
