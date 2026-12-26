import { bits, c, few, list, mix, one, some, span, sum, until, up } from './ask-help.js'

const speeds = ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n² log n)', 'O(n³)', 'O(2ⁿ)', 'O(n · 2ⁿ)']
const time = (id, name, tier, code, answer, others, goal = 'How does the running time grow with n?') => [id, name, 'Time complexity', tier, { goal, code, answer, picks: speeds.filter((x) => x === answer || others.includes(x)) }]
const wrong = (id, name, topic, tier, goal, code, answer, not) => [id, name, topic, tier, { goal: goal + ' One line is wrong. Which one?', code, answer, not }]
const gap = (id, name, topic, tier, goal, code, answer, not) => [id, name, topic, tier, { goal: goal + ' What goes in place of ___ ?', code, answer, not }]
const claim = (id, name, topic, tier, goal, answer, not, code) => [id, name, topic, tier, { goal, code, answer, not }]

export const picks = [
  // Speed
  time('tiny-square-loop', 'Up to the root', 1, c`int cnt = 0;
for (int i = 1; i * i <= n; i++)
  if (n % i == 0) cnt++;`, 'O(√n)', ['O(log n)', 'O(n)', 'O(n²)']),
  time('one-after-another', 'One after another', 0, c`for (int i = 0; i < n; i++) s += a[i];
for (int i = 0; i < n; i++) best = max(best, a[i]);
cout << s << ' ' << best;`, 'O(n)', ['O(1)', 'O(n log n)', 'O(n²)']),
  time('three-friends', 'Three friends', 1, c`for (int i = 0; i < n; i++)
  for (int j = i + 1; j < n; j++)
    for (int k = j + 1; k < n; k++)
      if (a[i] + a[j] + a[k] == 0) cnt++;`, 'O(n³)', ['O(n)', 'O(n log n)', 'O(n²)']),
  time('doubling-rows', 'Doubling rows', 1, c`for (int i = 1; i <= n; i *= 2)
  for (int j = 0; j < n; j++) cnt++;`, 'O(n log n)', ['O(log n)', 'O(n)', 'O(n²)']),
  time('growing-inner-loop', 'Growing inner loop', 2, c`for (int i = 1; i <= n; i *= 2)
  for (int j = 0; j < i; j++) cnt++;`, 'O(n)', ['O(log n)', 'O(n log n)', 'O(n²)']),
  time('digit-by-digit', 'Digit by digit', 0, c`int s = 0;
while (n > 0) {
  s += n % 10;
  n /= 10;
}`, 'O(log n)', ['O(1)', 'O(√n)', 'O(n)']),
  time('sort-again-and-again', 'Sort again and again', 1, c`// a has n numbers
for (int i = 0; i < n; i++) {
  a[i]++;
  sort(a.begin(), a.end());
}`, 'O(n² log n)', ['O(n)', 'O(n log n)', 'O(n³)'], 'One sort takes n log n steps. What is the total time?'),
  time('searching-every-shelf', 'Searching every shelf', 1, c`// a is a vector with n numbers, none of them is -1
for (int i = 0; i < n; i++)
  if (find(a.begin(), a.end(), -1) != a.end()) cnt++;`, 'O(n²)', ['O(n)', 'O(n log n)', 'O(n³)']),
  time('ask-the-set', 'Ask the set', 1, c`// s is a set<int> with n numbers
for (int i = 0; i < n; i++)
  if (s.count(i)) cnt++;`, 'O(n log n)', ['O(n)', 'O(√n)', 'O(n²)']),
  time('copy-the-whole-word', 'Copy the whole word', 2, c`string s;
for (int i = 0; i < n; i++)
  s = 'x' + s;`, 'O(n²)', ['O(n)', 'O(n log n)', 'O(2ⁿ)'], 'Each step makes a new string and copies all letters. What is the total time?'),
  time('half-and-forget', 'Half and forget', 0, c`int f(int n) {
  if (n <= 1) return 0;
  return f(n / 2) + 1;
}`, 'O(log n)', ['O(1)', 'O(n)', 'O(n log n)'], 'What is the running time of f(n)?'),
  time('split-and-scan', 'Split and scan', 2, c`void f(int n) {
  if (n <= 1) return;
  for (int i = 0; i < n; i++) cnt++;
  f(n / 2);
  f(n / 2);
}`, 'O(n log n)', ['O(log n)', 'O(n)', 'O(n²)', 'O(2ⁿ)'], 'What is the running time of f(n)?'),
  time('split-and-rest', 'Split and rest', 2, c`int f(int n) {
  if (n <= 1) return 1;
  return f(n / 2) + f(n / 2);
}`, 'O(n)', ['O(log n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], 'What is the running time of f(n)?'),
  time('one-step-down', 'One step down', 0, c`int f(int n) {
  if (n == 0) return 0;
  return f(n - 1) + n;
}`, 'O(n)', ['O(1)', 'O(log n)', 'O(2ⁿ)'], 'What is the running time of f(n)?'),
  time('heavy-luggage', 'Heavy luggage', 2, c`// a has n numbers, the first call is f(a, 0)
int f(vector<int> a, int i) {
  if (i == n) return 0;
  return f(a, i + 1) + a[i];
}`, 'O(n²)', ['O(log n)', 'O(n)', 'O(n log n)', 'O(2ⁿ)'], 'The whole vector is copied on every call. What is the total time?'),
  time('a-million-is-nothing', 'A million is nothing', 1, c`for (int i = 0; i < 1000000; i++) cnt++;
cout << cnt + n;`, 'O(1)', ['O(log n)', 'O(n)', 'O(n²)']),
  time('never-looks-back', 'Never looks back', 2, c`int j = 0;
for (int i = 0; i < n; i++)
  while (j < n && a[j] < b[i]) {
    j++;
    cnt++;
  }`, 'O(n)', ['O(log n)', 'O(n log n)', 'O(n²)']),
  time('eight-neighbors', 'Eight neighbors', 1, c`// the map has n rows and n columns
for (int y = 0; y < n; y++)
  for (int x = 0; x < n; x++)
    for (int d = 0; d < 8; d++) cnt++;`, 'O(n²)', ['O(n)', 'O(n log n)', 'O(n³)']),
  time('sum-of-every-team', 'Sum of every team', 2, c`for (int m = 0; m < (1 << n); m++) {
  int s = 0;
  for (int i = 0; i < n; i++)
    if (m >> i & 1) s += a[i];
  best = max(best, s);
}`, 'O(n · 2ⁿ)', ['O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)']),
  time('ten-ahead', 'Ten ahead', 1, c`for (int i = 0; i < n; i++)
  for (int j = i; j < i + 10; j++) cnt++;`, 'O(n)', ['O(1)', 'O(n log n)', 'O(n²)']),
  time('closing-doors', 'Closing doors', 1, c`int l = 0, r = n - 1;
while (l < r) {
  if (a[l] < a[r]) l++;
  else r--;
}`, 'O(n)', ['O(log n)', 'O(√n)', 'O(n²)']),
  time('digits-of-everyone', 'Digits of everyone', 2, c`int s = 0;
for (int i = 1; i <= n; i++)
  for (int x = i; x > 0; x /= 10) s += x % 10;`, 'O(n log n)', ['O(log n)', 'O(n)', 'O(n²)']),
  time('early-exit', 'Early exit', 2, c`for (int i = 0; i < n; i++)
  for (int j = 0; j < n; j++) {
    cnt++;
    if (j == 2) break;
  }`, 'O(n)', ['O(1)', 'O(n log n)', 'O(n²)']),
  ['walk-the-roads', 'Walk the roads', 'Time complexity', 1, { goal: 'A map has n towns and m roads. BFS uses a list of neighbors for each town and visits each town once. What is the running time?', answer: 'O(n + m)', not: ['O(n · m)', 'O(n²)', 'O(m²)'] }],
  ['many-questions', 'Many questions', 'Time complexity', 1, { goal: 'What is the total running time?', code: c`// a has n numbers, p has n + 1
for (int i = 0; i < n; i++) p[i + 1] = p[i] + a[i];
while (q--) {
  int l, r;
  cin >> l >> r;
  cout << p[r] - p[l] << ' ';
}`, answer: 'O(n + q)', not: ['O(n · q)', 'O(q log n)', 'O(n²)'] }],
  ['keep-only-k', 'Keep only k', 'Time complexity', 2, { goal: 'k is smaller than n. What is the running time?', code: c`priority_queue<int> q;
for (int i = 0; i < n; i++) {
  q.push(a[i]);
  if (q.size() > k) q.pop();
}`, answer: 'O(n log k)', not: ['O(n + k)', 'O(n · k)', 'O(k log n)'] }],
  ['how-big-is-too-big', 'How big is too big?', 'Time complexity', 1, (r) => {
    const [n, a] = one(r, [[20, 'O(2ⁿ)'], [22, 'O(2ⁿ)'], [400, 'O(n³)'], [300, 'O(n³)'], [5000, 'O(n²)'], [8000, 'O(n²)'], [200000, 'O(n log n)'], [500000, 'O(n log n)']])
    return { goal: `n is at most ${n}. The computer does about 100 million steps in the time limit. Which is the slowest one that is still fast enough?`, answer: a, picks: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)'] }
  }],

  // Wrong line
  wrong('coldest-day', 'Coldest day', 'Edge cases', 0, 'This prints the smallest of n temperatures. They are from -50 to 50.', c`int m = 0;
for (int i = 0; i < n; i++)
  if (a[i] < m)
    m = a[i];
cout << m;`, 'int m = 0;', ['for (int i = 0; i < n; i++)', 'if (a[i] < m)', 'm = a[i];']),
  wrong('robot-weather', 'Robot weather', 'Math', 0, 'This turns Celsius into Fahrenheit. The rule is F = 1.8 * C + 32.', c`double x;
cin >> x;
double f = 9 / 5 * x + 32;
cout << f;`, 'double f = 9 / 5 * x + 32;', ['double x;', 'cin >> x;', 'cout << f;']),
  wrong('stuck-in-the-middle', 'Stuck in the middle', 'Binary search', 2, 'This finds the first index with a[i] >= x. a is sorted, and the last number is at least x.', c`int l = 0, r = n - 1;
while (l < r) {
  int m = (l + r) / 2;
  if (a[m] >= x) r = m;
  else l = m;
}
cout << l;`, 'else l = m;', ['int l = 0, r = n - 1;', 'while (l < r) {', 'int m = (l + r) / 2;', 'if (a[m] >= x) r = m;']),
  wrong('double-flip', 'Double flip', 'Strings', 1, 'This turns the string s around.', c`int n = s.size();
for (int i = 0; i < n; i++)
  swap(s[i], s[n - 1 - i]);
cout << s;`, 'for (int i = 0; i < n; i++)', ['int n = s.size();', 'swap(s[i], s[n - 1 - i]);', 'cout << s;']),
  wrong('always-a-consonant', 'Always a consonant', 'Strings', 1, 'This counts the letters of s that are not a, e or i.', c`int cnt = 0;
for (char x : s) {
  bool ok = x != 'a' || x != 'e' || x != 'i';
  if (ok) cnt++;
}
cout << cnt;`, "bool ok = x != 'a' || x != 'e' || x != 'i';", ['int cnt = 0;', 'for (char x : s) {', 'if (ok) cnt++;']),
  claim('too-late-to-widen', 'Too late to widen', 'Edge cases', 1, 'This prints the area of a field. Both sides are from 1 to 1000000. An int holds about 2 billion. On which line can the right value get lost?', 'long long area = a * b;', ['int a, b;', 'cin >> a >> b;', 'cout << area;'], c`int a, b;
cin >> a >> b;
long long area = a * b;
cout << area;`),
  wrong('sum-off-the-edge', 'Sum with a missing piece', 'Prefix sums', 1, 'This prints a[l] + ... + a[r], with both ends counted.', c`vector<long long> p(n + 1);
for (int i = 0; i < n; i++)
  p[i + 1] = p[i] + a[i];
cout << p[r] - p[l];`, 'cout << p[r] - p[l];', ['vector<long long> p(n + 1);', 'for (int i = 0; i < n; i++)', 'p[i + 1] = p[i] + a[i];']),
  wrong('judge-too-early', 'Judge too early', 'Strings', 1, 'This returns true if s reads the same from both sides.', c`bool f(string s) {
  int n = s.size();
  for (int i = 0; i < n / 2; i++) {
    if (s[i] == s[n - 1 - i]) return true;
  }
  return true;
}`, 'if (s[i] == s[n - 1 - i]) return true;', ['int n = s.size();', 'for (int i = 0; i < n / 2; i++) {', 'bool f(string s) {']),
  claim('hidden-zombie', 'Hidden zombie', 'Loops', 2, 'This removes every zero from the vector a. One line runs at a time when it should not. Which one?', 'i++;', ['int i = 0;', 'while (i < a.size()) {', 'if (a[i] == 0)', 'a.erase(a.begin() + i);'], c`int i = 0;
while (i < a.size()) {
  if (a[i] == 0)
    a.erase(a.begin() + i);
  i++;
}`),
  wrong('both-want-first', 'Both want to be first', 'Sorting', 2, 'This sorts heroes by power, strongest first. Many heroes have equal power.', c`struct hero { int id, power; };
bool f(hero a, hero b) {
  return a.power >= b.power;
}
sort(a.begin(), a.end(), f);`, 'return a.power >= b.power;', ['struct hero { int id, power; };', 'bool f(hero a, hero b) {', 'sort(a.begin(), a.end(), f);']),
  wrong('off-the-map', 'Off the map', 'Grids', 1, 'This returns true if cell (y, x) is inside a map with n rows and m columns. Both count from 0.', c`bool f(int y, int x) {
  if (y < 0 || x < 0) return false;
  if (y >= n) return false;
  if (x > m) return false;
  return true;
}`, 'if (x > m) return false;', ['if (y < 0 || x < 0) return false;', 'if (y >= n) return false;', 'return true;']),
  wrong('window-with-a-leak', 'Window with a leak', 'Two pointers', 2, 'This prints the biggest sum of k numbers in a row.', c`int s = 0, best;
for (int i = 0; i < k; i++) s += a[i];
best = s;
for (int i = k; i < n; i++) {
  s += a[i];
  s -= a[i - k + 1];
  best = max(best, s);
}
cout << best;`, 's -= a[i - k + 1];', ['best = s;', 'for (int i = k; i < n; i++) {', 's += a[i];', 'best = max(best, s);']),
  wrong('open-and-forgotten', 'Open and forgotten', 'Stacks and queues', 1, 'This returns true if the brackets in s are balanced. s has only ( and ).', c`bool f(string s) {
  int d = 0;
  for (char x : s) {
    d += x == '(' ? 1 : -1;
    if (d < 0) return false;
  }
  return true;
}`, 'return true;', ['int d = 0;', "d += x == '(' ? 1 : -1;", 'if (d < 0) return false;', 'for (char x : s) {']),
  wrong('lost-in-the-swap', 'Lost in the swap', 'Edge cases', 0, 'This swaps the values of a and b.', c`int t = a;
a = b;
b = a;
cout << a << ' ' << b;`, 'b = a;', ['int t = a;', 'a = b;', "cout << a << ' ' << b;"]),
  wrong('one-pair-too-many', 'Pairs with yourself', 'Loops', 1, 'This counts pairs of different people with the same score. Each pair counts once.', c`int cnt = 0;
for (int i = 0; i < n; i++)
  for (int j = i; j < n; j++)
    if (a[i] == a[j]) cnt++;
cout << cnt;`, 'for (int j = i; j < n; j++)', ['int cnt = 0;', 'for (int i = 0; i < n; i++)', 'if (a[i] == a[j]) cnt++;']),
  wrong('nothing-times-power', 'Powerless', 'Math', 0, 'This prints a to the power of n.', c`long long x = 0;
for (int i = 0; i < n; i++)
  x *= a;
cout << x;`, 'long long x = 0;', ['for (int i = 0; i < n; i++)', 'x *= a;', 'cout << x;']),
  wrong('reuse-the-same-gem', 'Reuse the same gem', 'Dynamic programming', 2, 'dp[s] says if some gems weigh s together. Each gem can be used at most once.', c`vector<bool> dp(k + 1);
dp[0] = true;
for (int x : gems)
  for (int s = x; s <= k; s++)
    if (dp[s - x]) dp[s] = true;
cout << dp[k];`, 'for (int s = x; s <= k; s++)', ['vector<bool> dp(k + 1);', 'dp[0] = true;', 'for (int x : gems)', 'if (dp[s - x]) dp[s] = true;']),
  wrong('wrong-end-of-the-line', 'Wrong end of the line', 'Graphs', 1, 'This BFS sets d to the smallest number of roads from town 0. At the start all of d is -1.', c`queue<int> q;
q.push(0);
d[0] = 0;
while (q.size()) {
  int x = q.back();
  q.pop();
  for (int y : g[x])
    if (d[y] == -1) d[y] = d[x] + 1, q.push(y);
}`, 'int x = q.back();', ['q.push(0);', 'd[0] = 0;', 'q.pop();', 'if (d[y] == -1) d[y] = d[x] + 1, q.push(y);']),
  wrong('century-party', 'Century party', 'Math', 1, 'A year is a leap year if 4 divides it, but not if 100 divides it, unless 400 divides it.', c`bool leap(int y) {
  if (y % 400 == 0) return true;
  if (y % 100 == 0) return true;
  if (y % 4 == 0) return true;
  return false;
}`, 'if (y % 100 == 0) return true;', ['if (y % 400 == 0) return true;', 'if (y % 4 == 0) return true;', 'return false;']),
  wrong('silver-medal', 'Silver medal', 'Edge cases', 2, 'This finds the best and the second best score. All n scores are different and positive.', c`int a = 0, b = 0;
for (int x : v) {
  if (x > a) {
    b = x;
    a = x;
  } else if (x > b) b = x;
}
cout << a << ' ' << b;`, 'b = x;', ['int a = 0, b = 0;', 'if (x > a) {', 'a = x;', '} else if (x > b) b = x;']),
  wrong('shift-the-wrong-way', 'Endless bits', 'Bits', 1, 'This counts the bits of x that are 1. x is not negative.', c`int cnt = 0;
while (x > 0) {
  if (x % 2 == 1)
    cnt++;
  x = x % 2;
}
cout << cnt;`, 'x = x % 2;', ['int cnt = 0;', 'while (x > 0) {', 'if (x % 2 == 1)', 'cnt++;']),
  wrong('one-counter-for-all', 'One counter for all', 'Grids', 1, 'This prints the biggest number of stars in one row.', c`int cnt = 0, best = 0;
for (string row : g) {
  for (char x : row)
    if (x == '*') cnt++;
  best = cnt;
  cnt = 0;
}
cout << best;`, 'best = cnt;', ['int cnt = 0, best = 0;', "if (x == '*') cnt++;", 'cnt = 0;', 'cout << best;']),
  wrong('merge-too-short', 'Merge too short', 'Intervals', 2, 'The parts are sorted by start. This prints the length they cover together. All starts are 0 or more.', c`int end = 0, len = 0;
for (auto [l, r] : v) {
  l = max(l, end);
  if (l < r) len += r - l;
  end = r;
}
cout << len;`, 'end = r;', ['int end = 0, len = 0;', 'l = max(l, end);', 'if (l < r) len += r - l;', 'cout << len;']),
  wrong('no-way-out', 'No way out', 'Recursion', 1, 'This returns 1 + 2 + ... + n for n from 0 to 1000.', c`int f(int n) {
  if (n == 1) return 1;
  int x = f(n - 1);
  return x + n;
}`, 'if (n == 1) return 1;', ['int f(int n) {', 'int x = f(n - 1);', 'return x + n;']),

  // Blanks
  gap('last-seat', 'Last seat', 'Loops', 0, 'This visits every index of the vector a from the last to the first.', c`for (int i = ___; i >= 0; i--)
  cout << a[i] << ' ';`, '(int)a.size() - 1', ['(int)a.size()', '(int)a.size() + 1', 'a.back()']),
  gap('wrap-around-left', 'Wrap around left', 'Math', 1, 'Seats 0 to n - 1 stand in a circle. This moves one seat to the left, and from seat 0 to seat n - 1.', c`i = ___;`, '(i + n - 1) % n', ['(i - 1) % n', 'i % n - 1', '(i + 1) % n', '(n - i) % n']),
  gap('round-it-up', 'Round it up', 'Math', 0, 'Each bus holds k people. This finds how many buses n people need. n and k are positive.', c`int bus = ___;`, '(n + k - 1) / k', ['n / k', 'n / k + 1', '(n + 1) / k', '(n + k) / k']),
  gap('strict-order', 'Strict order', 'Sorting', 1, 'This sorts by score, highest first. Equal scores go by name in dictionary order.', c`sort(v.begin(), v.end(), [](auto& a, auto& b) {
  if (a.score != b.score) return a.score > b.score;
  return ___;
});`, 'a.name < b.name', ['a.name > b.name', 'a.name == b.name', 'a.score < b.score', 'true']),
  gap('keep-the-window-legal', 'Keep the window legal', 'Two pointers', 1, 'This finds the longest part of a with sum at most k. No number is negative and k is at least 0.', c`int l = 0, s = 0, best = 0;
for (int r = 0; r < n; r++) {
  s += a[r];
  while (___) s -= a[l++];
  best = max(best, r - l + 1);
}`, 's > k', ['s < k', 's >= k', 'l > k', 's == k']),
  gap('first-true', 'First true', 'Binary search', 1, 's is some 0s followed by some 1s. It has at least one 1. This finds the index of the first 1.', c`int l = 0, r = n - 1;
while (l < r) {
  int m = (l + r) / 2;
  if (s[m] == '1') ___;
  else l = m + 1;
}
cout << l;`, 'r = m', ['r = m - 1', 'l = m', 'l = m - 1', 'r = m + 1']),
  gap('last-true', 'Last fit', 'Binary search', 2, 's starts with some 1s, then only 0s. The first digit is 1. This finds the index of the last 1.', c`int l = 0, r = n - 1;
while (l < r) {
  int m = ___;
  if (s[m] == '1') l = m;
  else r = m - 1;
}
cout << l;`, '(l + r + 1) / 2', ['(l + r) / 2', '(l + r) / 2 - 1', 'l + r / 2', '(r - l) / 2']),
  gap('count-paths', 'Count paths', 'Dynamic programming', 1, 'dp[i][j] is the number of ways to reach cell (i, j) when you only move right or down.', c`for (int i = 1; i < n; i++)
  for (int j = 1; j < m; j++)
    dp[i][j] = ___;`, 'dp[i - 1][j] + dp[i][j - 1]', ['dp[i - 1][j - 1] + 1', 'max(dp[i - 1][j], dp[i][j - 1])', 'dp[i - 1][j] * dp[i][j - 1]', 'dp[i + 1][j] + dp[i][j + 1]']),
  gap('odd-one-in', 'Is it odd?', 'Bits', 1, 'This is true if bit number k of x is 1. The lowest bit is number 0.', c`bool on = ___;`, '(x >> k) & 1', ['(x << k) & 1', 'x & k', '(x >> k) | 1', 'x % k == 1']),
  gap('flood-the-room', 'Flood the room', 'Grids', 1, 'fill(y, x) marks every open cell that you can reach from (y, x). Walls are #, marked cells are w.', c`void fill(int y, int x) {
  if (y < 0 || y >= n || x < 0 || x >= m) return;
  if (___) return;
  g[y][x] = 'w';
  fill(y + 1, x);
  fill(y - 1, x);
  fill(y, x + 1);
  fill(y, x - 1);
}`, "g[y][x] == '#' || g[y][x] == 'w'", ["g[y][x] == '#'", "g[y][x] == 'w'", "g[y][x] == '#' && g[y][x] == 'w'", "g[y][x] != 'w'"]),
  gap('two-meetings', 'Do they meet?', 'Intervals', 1, 'Two meetings go from a to b and from l to r, with both ends counted. This is true if they share at least one moment.', c`bool hit = ___;`, 'a <= r && l <= b', ['a <= l && r <= b', 'a <= r || l <= b', 'a < l && b < r', 'b <= l && r <= a']),
  gap('smallest-on-top', 'Smallest on top', 'Stacks and queues', 0, 'top() of this queue must give the smallest number.', c`priority_queue<int, vector<int>, ___> q;`, 'greater<int>', ['less<int>', 'min<int>', 'smaller<int>']),
  gap('drop-the-low-bit', 'Drop the low bit', 'Bits', 2, 'This loop runs once for every bit of x that is 1.', c`int cnt = 0;
while (x > 0) {
  x = ___;
  cnt++;
}`, 'x & (x - 1)', ['x & 1', 'x >> 1', 'x - 1', 'x | (x - 1)']),
  gap('count-inside', 'Count inside', 'Prefix sums', 1, 'p[i] is the number of stars in the first i cells. This counts the stars in cells l to r. The first cell is number 1.', c`cout << ___;`, 'p[r] - p[l - 1]', ['p[r] - p[l]', 'p[r + 1] - p[l]', 'p[r - 1] - p[l]', 'p[r] - p[l] + 1']),
  gap('map-tally', 'Word tally', 'Sets and maps', 0, 'This prints the word that was said most often. No other word was said as often.', c`map<string, int> cnt;
string best;
for (string s : v) {
  cnt[s]++;
  if (___) best = s;
}
cout << best;`, 'cnt[s] > cnt[best]', ['s > best', 'cnt[s] < cnt[best]', 'cnt[s] == cnt[best]', 'cnt.count(s)']),
  gap('climb-the-tree', 'Climb the tree', 'Recursion', 1, 'g[x] has the children of x. size(x) counts x and everything below it.', c`int size(int x) {
  int s = ___;
  for (int y : g[x]) s += size(y);
  return s;
}`, '1', ['0', 'x', 'size(x)', 'g[x].size()']),

  // Claims
  claim('sorted-list-powers', 'Sorted list powers', 'Sorting', 0, 'a is sorted from small to large and has n numbers. Which is always true?', 'a[0] is the smallest number', ['a[n / 2] is the average', 'All numbers are different', 'a[1] is bigger than a[0]']),
  claim('tree-facts', 'Tree facts', 'Graphs', 1, 'A tree is a connected graph with no cycles. It has n nodes, and n is at least 2. Which is always true?', 'It has exactly n - 1 edges', ['Every node has at least 2 neighbors', 'It has exactly n edges', 'It has exactly one node with 1 neighbor']),
  claim('stack-or-queue', 'Stack or queue?', 'Stacks and queues', 0, 'You put 1, 2, 3 into a box in this order. The box gives back 1 first, then 2, then 3. What is the box?', 'A queue', ['A stack', 'A priority queue with the largest on top', 'A set sorted from large to small']),
  claim('which-shortest-path', 'Shortest path tools', 'Graphs', 1, 'All roads have length 1. You need the smallest number of roads from town A to every other town. What is the best tool?', 'BFS', ['DFS that stops at the first path', 'Sorting the roads', 'Binary search on the towns']),
  claim('window-needs', 'What the window needs', 'Two pointers', 2, 'You look for the longest part with sum at most k. The window adds on the right and removes from the left while the sum is too big. When can this give a wrong answer?', 'When some numbers are negative', ['When some numbers are 0', 'When the numbers are not sorted', 'When all numbers are equal']),
  claim('search-needs', 'What the search needs', 'Binary search', 0, 'You want to find a number in a vector with binary search. What must be true first?', 'The vector is sorted', ['All numbers are different', 'All numbers are positive', 'The size is a power of 2']),
  claim('parity-magic', 'Parity magic', 'Math', 1, 'Start with some whole numbers on a board. One move erases two numbers a and b, and writes a - b. Which stays the same after every move?', 'Whether the sum of the board is odd or even', ['The sum of the board', 'The biggest number', 'How many odd numbers there are']),
  claim('checkerboard-walk', 'Checkerboard walk', 'Grids', 1, 'A robot moves one cell up, down, left or right each second. It is back at its start after t seconds. What must be true?', 't is even', ['t is divisible by 4', 't is odd', 't is at least 4']),
  claim('knight-colors', 'Knight colors', 'Grids', 1, 'A chess knight makes 5 jumps on a board with black and white cells. It starts on a white cell. Where does it end?', 'Always on a black cell', ['Always on a white cell', 'It can be either color', 'Always on the start cell']),
  claim('swap-the-comparison', 'Greedy boxes', 'Greedy', 1, 'Each job takes some minutes. You do them one after another. You want the smallest total of all finish times. In which order?', 'Shortest job first', ['Longest job first', 'The order does not matter', 'Short and long jobs in turns']),
  claim('most-movies', 'Most movies', 'Intervals', 1, 'Each movie has a start and an end. You want to see as many whole movies as you can. Which movie do you choose next, from those that you can still see?', 'The one that ends first', ['The one that starts first', 'The shortest one', 'The one that ends last']),
  claim('xor-tricks', 'Xor tricks', 'Bits', 1, 'Which is true for every whole number x that is not negative?', '(x ^ x) is 0', ['(x ^ 1) is x + 1', '(x ^ 0) is 0', '(x ^ x) is x']),
  claim('power-of-two-test', 'Power of two test', 'Bits', 2, 'x is a positive int. When is (x & (x - 1)) equal to 0?', 'Only when x is a power of 2', ['Only when x is even', 'Only when x is odd', 'Only when x is 1']),
  claim('set-does-what', 'What a set does', 'Sets and maps', 0, 'You insert 5, 2, 5, 9 into a set<int> and print it from begin to end. What do you see?', '2 5 9', ['5 2 5 9', '2 5 5 9', '5 2 9']),
  claim('map-surprise', 'Map surprise', 'Sets and maps', 1, 'm is an empty map<string, int>. The code runs only this line. What is m.size() after it?', '1', ['0', '2', 'The program stops with an error'], c`int x = m["key"];`),
  claim('reading-lines', 'Hidden space', 'Strings', 1, 'The input is the line: big red robot. What is in s after cin >> s?', 'big', ['big red robot', 'robot', 'bigredrobot']),
  claim('compare-words', 'Compare words', 'Strings', 0, 'Which of these comparisons is true in C++? a and b are strings.', 'a < b for a = "app", b = "apple"', ['a < b for a = "b", b = "a"', 'a < b for a = "9", b = "10"', 'a < b for a = "a", b = "Z"']),
  claim('int-limit', 'Too big for int', 'Edge cases', 1, 'An int can hold up to 2147483647. Which result does not fit in an int?', '50000 * 50000', ['40000 * 40000', '2000000 * 1000', '1000000000 + 1000000000']),
  claim('double-trap', 'Tiny error', 'Edge cases', 1, 'You need the exact value of 17 * 23 / 23 for very big numbers instead of 17 and 23. Why is double a bad choice?', 'Double can round big whole numbers', ['Double cannot hold numbers above 2 billion', 'Double is always rounded down', 'Double cannot be negative']),
  claim('two-loops-meet', 'Pigeons in boxes', 'Math', 1, '13 people are in a room. What must be true?', 'At least two were born in the same month', ['At least two were born on the same day of the week and in the same month', 'Every month has a birthday', 'At least three were born in the same month']),
  claim('dfs-danger', 'DFS danger', 'Graphs', 1, 'A map has roads in both directions. You write DFS but never mark visited towns. There is at least one road at the start town. What happens?', 'It never stops by itself', ['It visits every town once', 'It visits only the start town', 'It finds the shortest path']),
  claim('merge-cost', 'Merge cost', 'Sorting', 1, 'Two sorted lists have n numbers each. You merge them into one sorted list with two pointers. What is the biggest number of comparisons you may need?', '2n - 1', ['n', 'n²', 'n log n']),
  claim('average-trap', 'Average trap', 'Sorting', 1, 'You have 5 different numbers. You make the biggest one 1000 bigger. Which stays the same?', 'The median, the middle number after sorting', ['The average', 'The sum', 'The gap between smallest and biggest']),
  claim('prefix-or-not', 'When sums change', 'Prefix sums', 1, 'You use prefix sums for quick range sums. Then one number in the middle changes. How much of the prefix table can become wrong?', 'All prefix sums that include that number', ['Only one prefix sum', 'Nothing, the table stays right', 'Only the prefix sums before that number']),
  claim('dp-or-greedy', 'When greedy fails', 'Greedy', 2, 'You pay with the biggest coin that fits, again and again. For which coins does this not always use the fewest coins?', '1, 5, 8', ['1, 5, 10', '1, 2, 4', '1, 3, 9']),
  claim('recursion-memory', 'Remember the answers', 'Dynamic programming', 1, 'f(n) returns f(n - 1) + f(n - 2) and stops at n < 2. You save each answer and reuse it. How many different inputs are computed for f(40)?', '41', ['80', '1600', 'More than a million']),
  claim('cycle-count', 'Extra road', 'Graphs', 1, 'A town map is a tree. You add one road between two towns that had no road between them. What do you get?', 'Exactly one cycle', ['No cycle', 'Exactly two cycles', 'Two separate parts']),
  claim('even-swaps', 'Reverse twice', 'Strings', 0, 'You reverse a whole string, then swap its first and last letter, then reverse it again. What do you get?', 'The old string with first and last letter swapped', ['The old string', 'The reversed string', 'It depends on the length']),
  claim('last-man', 'Handshake rule', 'Graphs', 2, 'At a party, each person counts how many hands they shook. A handshake is between two people. Which is always true?', 'The number of people with an odd count is even', ['The number of people with an even count is even', 'Two people never have the same count', 'The biggest count is odd']),

  // Tools
  claim('tool-for-middle', 'Always the biggest', 'Stacks and queues', 1, 'Monsters arrive one by one. Many times you must remove the strongest monster that is there now. Which tool is the best fit?', 'priority_queue', ['stack', 'queue', 'vector that is sorted again each time']),
  claim('tool-for-undo', 'Tool for undo', 'Stacks and queues', 0, 'A paint app must undo the newest action first. Which tool fits best?', 'stack', ['queue', 'set', 'map']),
  claim('tool-for-names', 'Tool for names', 'Sets and maps', 0, 'You read player names and must find the score of a name quickly. There are up to 200000 names. Which tool fits best?', 'map<string, int>', ['vector<string>', 'stack<string>', 'set<int>']),
  claim('tool-for-islands', 'Tool for islands', 'Grids', 0, 'A map has land and water. You must count the groups of touching land cells. Which tool fits best?', 'Flood fill', ['Binary search', 'Sorting', 'Prefix sums']),
  claim('tool-for-tests', 'Many range sums', 'Prefix sums', 0, 'A list with 200000 numbers never changes. You must answer 200000 questions: what is the sum from l to r? Which idea is fast enough?', 'Prefix sums', ['A loop from l to r for each question', 'Sort the list first', 'Try all pairs']),
  claim('tool-for-speed', 'Smallest speed', 'Binary search', 2, 'You must find the smallest speed that brings you home in time. If a speed works, every higher speed works too. Checking one speed is a loop over n roads. Speeds go up to 1 billion. Which idea is best?', 'Binary search on the speed', ['Try every speed from 1', 'Sort the roads and take the middle', 'Try random speeds']),
  claim('tool-for-pairs', 'Pair with a sum', 'Two pointers', 1, 'A list has 200000 numbers in sorted order. Is there a pair with sum k? Which idea is fast and needs no extra memory?', 'One pointer at each end', ['Try all pairs', 'Try all subsets', 'Reverse the list and compare']),
  claim('tool-for-few', 'Tiny team', 'Bits', 1, 'You have 18 items and need the subset with weight closest to k. The weights are huge. Which idea always gives the right answer in time?', 'Try all subsets with bit masks', ['Take the heaviest item that fits, again and again', 'Take the lightest items first', 'Sort and use two pointers']),

  // Breaking input
  claim('break-the-streak', 'Break the streak', 'Edge cases', 1, 'This prints the length of the longest run of equal numbers. For which list is the output wrong?', '1 2 2 2', ['5 5 1 3', '4 4 4 1', '7 7 2 2 1'], c`int cnt = 1, best = 1;
for (int i = 1; i < n; i++) {
  if (a[i] == a[i - 1]) cnt++;
  else {
    best = max(best, cnt);
    cnt = 1;
  }
}
cout << best;`),
  claim('break-the-triangle', 'Break the triangle', 'Math', 1, 'Three sticks make a triangle if the two shorter ones together are longer than the third. For which sticks a b c is this check wrong?', '5 2 2', ['3 4 5', '2 2 5', '1 1 1'], c`bool ok = a + b > c;`),
  claim('break-the-pairs', 'Break the socks', 'Sets and maps', 1, 'This counts how many pairs of equal socks you can make. Each sock is in at most one pair. For which list is the output wrong?', '4 4 4 4', ['1 1 2 2', '3 3 3', '5 6 7'], c`map<int, int> cnt;
for (int x : a) cnt[x]++;
int s = 0;
for (auto [x, y] : cnt)
  if (y >= 2) s++;
cout << s;`),
  claim('break-the-greedy', 'Break the thief', 'Greedy', 2, 'A bag holds 10 kg. You want the most gold. This plan takes the item with the most gold that still fits, again and again. For which items (kg, gold) is it wrong?', '(10, 9) (5, 6) (5, 6)', ['(5, 9) (5, 6) (10, 8)', '(4, 5) (6, 7) (10, 13)', '(3, 4) (3, 3) (3, 2)']),
  claim('break-the-clock', 'Break the clock', 'Math', 1, 'A party goes from hour a to hour b and can go past midnight. It is always shorter than 24 hours. For which a and b is this length wrong?', '22 3', ['3 22', '0 23', '10 11'], c`int len = b - a;`),
  claim('break-the-dedupe', 'Break the cleaner', 'Sorting', 1, 'This should print each different number once. For which list is the output wrong?', '1 2 1', ['1 1 2', '3 3 3', '1 2 3'], c`a.erase(unique(a.begin(), a.end()), a.end());
for (int x : a) cout << x << ' ';`),
  claim('break-the-square', 'Break the box', 'Math', 1, 'A box with sides a and b must fit in a hole with sides x and y. You may turn the box by 90 degrees. For which a b x y is this check wrong?', '2 6 7 3', ['2 6 3 7', '5 5 4 9', '1 1 1 1'], c`bool ok = a <= x && b <= y;`),

  // Output
  ['which-loop-is-same', 'Same loop, new clothes', 'Loops', 1, (r) => {
    const n = r(5, 12)
    return { goal: `Which loop runs cnt++ exactly ${n} times?`, answer: `for (int i = 1; i <= ${n}; i++) cnt++;`, not: [`for (int i = 0; i <= ${n}; i++) cnt++;`, `for (int i = 1; i < ${n}; i++) cnt++;`, `for (int i = ${n}; i >= 0; i--) cnt++;`] }
  }],
  ['same-letters-or-not', 'Same letters or not', 'Strings', 1, (r) => {
    const s = until(() => mix(r, [...'aabcde']).join(''), (x) => x[0] !== x[5])
    const f = (i, j) => { const t = [...s]; [t[i], t[j]] = [t[j], t[i]]; return t.join('') }
    const a = f(0, 5)
    const bad = few(r, [s.replace('b', 'd'), s.replace('c', 'a'), s.replace('e', 'c'), s.replace('d', 'b')], 3).map((x) => [...x].reverse().join(''))
    return { goal: `Two words are friends if one is a shuffle of the other. Which word is a friend of ${s}?`, answer: a, not: bad }
  }],
  ['print-or-not', 'Loop puzzle', 'Loops', 1, (r) => {
    const n = r(3, 6)
    const o = span(1, n).map((i) => i * i)
    return { code: c`int x = 0;
for (int i = 1; i <= ${n}; i++) {
  x += 2 * i - 1;
  cout << x << ' ';
}`, answer: o.join(' '), not: [span(1, n).map((i) => 2 * i - 1).join(' '), span(0, n - 1).map((i) => i * i).join(' '), span(1, n).map((i) => (i * (i + 1)) / 2).join(' ')] }
  }],
  ['bool-mix', 'True or false soup', 'Edge cases', 1, (r) => {
    const x = r(3, 9)
    return { code: c`int x = ${x};
if (1 < x < ${x - 1}) cout << "A";
if (x == ${x} || x > 100) cout << "B";
if (!(x > 100)) cout << "C";`, answer: 'ABC', not: ['BC', 'AB', 'C'] }
  }],
  ['else-belongs', 'Whose else is it?', 'Edge cases', 1, (r) => {
    const [a, k] = until(() => [r(1, 9), r(3, 7)], ([x, y]) => x !== y)
    const o = a > k ? (a % 2 ? 'X!' : 'Y!') : '!'
    return { code: c`int x = ${a};
if (x > ${k})
  if (x % 2) cout << "X";
  else cout << "Y";
cout << "!";`, answer: o, not: ['X!', 'Y!', '!', 'XY!'].filter((x) => x !== o) }
  }],
  ['which-is-sorted-by-bits', 'Bit order', 'Bits', 1, (r) => {
    const a = until(() => some(r, 4, 1, 31), (x) => new Set(x.map(bits)).size === 4)
    const o = [...a].sort((x, y) => bits(x) - bits(y))
    const not = until(() => span(0, 2).map(() => mix(r, a).join(' ')), (x) => new Set([...x, o.join(' ')]).size === 4)
    return { goal: `Each number is written in binary. Sort by how many 1s it has, fewest first. Which order is right?`, answer: o.join(' '), not }
  }],
  ['pass-by-what', 'Pass by what?', 'Edge cases', 1, (r) => {
    const [a, k] = [some(r, 3, 1, 9), r(10, 20)]
    const [x, y] = [[k, ...a.slice(1)], [...a]]
    const z = r(0, 1)
    return { code: c`void f(vector<int>${z ? '&' : ''} v) {
  v[0] = ${k};
  v = {v[0], v[2], v[1]};
}
vector<int> a = {${a}};
f(a);
for (int x : a) cout << x << ' ';`, answer: (z ? [k, a[2], a[1]] : y).join(' '), not: [x, z ? y : [k, a[2], a[1]], [a[0], a[2], a[1]]].map((v) => v.join(' ')) }
  }],
  ['middle-of-the-sort', 'Mid sort snapshot', 'Sorting', 2, (r) => {
    const a = until(() => some(r, 5, 1, 9), (x) => x[0] > x[1] && x[2] > x[3] && x[1] !== up(x)[0] && x[2] !== up(x)[4])
    const ins = [...up(a.slice(0, 3)), ...a.slice(3)]
    const sel = [...a]
    for (let i = 0; i < 2; i++) {
      const j = sel.indexOf(Math.min(...sel.slice(i)))
      ;[sel[i], sel[j]] = [sel[j], sel[i]]
    }
    const o = ins.join(' ')
    const not = [...new Set([sel.join(' '), up(a).join(' '), a.join(' '), [...a.slice(0, 2), ...up(a.slice(2))].join(' ')])].filter((x) => x !== o)
    return { goal: `Insertion sort takes the next number and moves it left to its place among the numbers before it. The list is ${a.join(' ')}. The first number starts as sorted. How does the list look after 2 numbers were moved to their place?`, answer: o, not }
  }],
  ['which-binary', 'Binary passport', 'Bits', 0, (r) => {
    const n = r(9, 30)
    const f = (x) => x.toString(2).padStart(5, '0')
    return { goal: `Which one is ${n} in binary?`, answer: f(n), not: few(r, [n + 1, n - 1, n ^ 6, n ^ 12, n ^ 17].filter((x, i, a) => x > 0 && x < 32 && a.indexOf(x) === i), 3).map(f) }
  }],
  ['fake-average', 'Which list?', 'Math', 1, (r) => {
    const [m, k] = [r(5, 9), r(1, 4)]
    return { goal: `Three numbers have average ${m} and the biggest one is ${m + k + 1}. Which list can it be?`, answer: [m - 1, m - k, m + k + 1].join(', '), not: [[m, m, m + k + 1], [m - k, m + 1, m + k + 1], [m - k - 1, m - 1, m + k + 2]].map((x) => x.join(', ')) }
  }],
  ['twin-code', 'Twin code', 'Loops', 2, (r) => {
    const k = r(3, 8)
    return { goal: 'a and b are positive ints. Which line gives the same x as this code?', code: c`int x = 0;
while (a >= ${k}) {
  a -= ${k};
  x += b;
}`, answer: `int x = a / ${k} * b;`, not: [`int x = a * b / ${k};`, `int x = a % ${k} * b;`, `int x = (a / ${k} + 1) * b;`] }
  }],
  ['queue-snapshot', 'Queue snapshot', 'Stacks and queues', 1, (r) => {
    const a = some(r, 5, 1, 9)
    return { goal: 'The queue is printed from front to back. What does it look like at the end?', code: c`queue<int> q;
q.push(${a[0]});
q.push(${a[1]});
q.push(${a[2]});
q.pop();
q.push(${a[3]});
q.push(q.front());
q.pop();`, answer: [a[2], a[3], a[1]].join(' '), not: [[a[1], a[2], a[3]], [a[0], a[1], a[3]], [a[3], a[2], a[1]], [a[2], a[3]]].map((x) => x.join(' ')) }
  }],
]
