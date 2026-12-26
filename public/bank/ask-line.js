import { c } from './ask-help.js'

const put = 'Put the lines in the right order. The tabs are already right. '
const code = (id, name, topic, tier, goal, text) => {
  const rows = text.split('\n')
  if (!text.endsWith('; }')) return [id, name, topic, tier, { goal: put + goal, answer: rows }]
  return [id, name, topic, tier, { goal: put + goal, code: rows[0] + '\n\t// your lines\n}', answer: rows.slice(1).map((x) => x.replace(/^\t/, '').replace(/ }$/, '')) }]
}

export const lines = [
  code('build-the-max', 'Build the max', 'Loops', 0, 'The function returns the biggest number of a. a has at least one number.', c`int best(vector<int> a) {
  int m = a[0];
  for (int x : a)
    m = max(m, x);
  return m;
}`),
  code('build-the-swap', 'Three cups', 'Edge cases', 0, 'The code swaps a and b and then prints them.', c`int t = a;
a = b;
b = t;
cout << a << ' ' << b;`),
  code('build-the-gcd', 'Build the divisor', 'Math', 1, 'The function returns the greatest common divisor of a and b. Both are positive.', c`int f(int a, int b) {
  while (b > 0) {
    int t = a % b;
    a = b;
    b = t;
  }
  return a;
}`),
  code('build-the-search', 'Build the search', 'Binary search', 1, 'a is sorted. The function returns the first index with a[i] >= x, or n if there is none.', c`int f(vector<int> a, int n, int x) {
  int l = 0, r = n;
  while (l < r) {
    int m = (l + r) / 2;
    if (a[m] >= x) r = m;
    else l = m + 1;
  }
  return l; }`),
  code('build-the-mirror', 'Build the mirror', 'Two pointers', 1, 'The function returns s turned around.', c`string f(string s) {
  int l = 0, r = (int)s.size() - 1;
  while (l < r) {
    swap(s[l], s[r]);
    l++, r--;
  }
  return s;
}`),
  code('build-the-digits', 'Build the digit sum', 'Math', 0, 'The function returns the sum of the digits of x. x is positive.', c`int f(int x) {
  int s = 0;
  while (x > 0) {
    s += x % 10;
    x /= 10;
  }
  return s;
}`),
  code('build-the-prime', 'Build the prime check', 'Math', 1, 'The function returns true if n is prime. n is from 0 to 1000000.', c`bool prime(int n) {
  bool ok = n >= 2;
  for (int i = 2; i * i <= n; i++)
    if (n % i == 0)
      ok = false;
  return ok;
}`),
  code('build-the-brackets', 'Build the bracket check', 'Stacks and queues', 1, 'The function returns true if s is balanced. s has only ( and ).', c`bool f(string s) {
  int d = 0;
  for (char x : s) {
    if (x == '(') d++;
    else if (--d < 0) return false;
  }
  return d == 0;
}`),
  code('build-the-window', 'Build the window', 'Two pointers', 2, 'The function returns the length of the longest part of a with sum at most k. No number is negative and k is at least 0.', c`int f(vector<int> a, int k) {
  int l = 0, s = 0, best = 0;
  for (int r = 0; r < (int)a.size(); r++) {
    s += a[r];
    while (s > k) s -= a[l++];
    best = max(best, r - l + 1);
  }
  return best; }`),
  code('build-the-bubble', 'Build the bubble sort', 'Sorting', 1, 'The function returns a sorted from small to large.', c`vector<int> f(vector<int> a) {
  int n = a.size();
  for (int t = 0; t < n; t++)
    for (int i = 1; i < n; i++)
      if (a[i - 1] > a[i])
        swap(a[i - 1], a[i]);
  return a;
}`),
  code('build-the-insertion', 'Slide it in', 'Sorting', 2, 'The function returns a sorted. It moves each number to the left until it fits.', c`vector<int> f(vector<int> a) {
  for (int i = 1; i < (int)a.size(); i++) {
    int x = a[i], j = i;
    for (; j > 0 && a[j - 1] > x; j--)
      a[j] = a[j - 1];
    a[j] = x;
  }
  return a; }`),
  code('build-the-group', 'Build the group counter', 'Graphs', 1, 'dfs(x) returns how many new people you can reach from x. g[x] has the friends of x.', c`int dfs(int x) {
  seen[x] = true; int s = 1;
  for (int y : g[x])
    if (!seen[y])
      s += dfs(y);
  return s;
}`),
  code('build-the-flood', 'Build the flood', 'Grids', 2, 'go(y, x) marks every open cell that you can reach from (y, x). Walls are #. Marked cells are w.', c`void go(int y, int x) {
  if (y < 0 || y >= n || x < 0 || x >= m) return;
  if (g[y][x] != '.') return;
  g[y][x] = 'w';
  go(y, x + 1), go(y, x - 1), go(y + 1, x), go(y - 1, x);
}`),
  code('build-the-stairs', 'Build the stairs', 'Dynamic programming', 1, 'The function returns how many ways there are to climb n stairs with steps of 1 or 2. n is at least 1.', c`int f(int n) {
  vector<int> dp(n + 1, 1);
  for (int i = 2; i <= n; i++)
    dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}`),
  code('build-the-bag', 'Build the bag', 'Dynamic programming', 2, 'The function returns the most gold in a bag with room for k kg. Item i weighs w[i] kg and gives v[i] gold. Each item is used at most once.', c`int f(vector<int> w, vector<int> v, int k) {
  vector<int> dp(k + 1);
  for (int i = 0; i < (int)w.size(); i++)
    for (int s = k; s >= w[i]; s--)
      dp[s] = max(dp[s], dp[s - w[i]] + v[i]);
  return dp[k];
}`),
  code('build-the-cashier', 'Build the cashier', 'Greedy', 0, 'The function returns the smallest number of coins that pays x. The coins are 10, 5 and 1.', c`int f(int x) {
  int cnt = 0;
  for (int c : {10, 5, 1}) {
    cnt += x / c;
    x %= c;
  }
  return cnt;
}`),
  code('build-the-cover', 'Build the cover', 'Intervals', 2, 'The function returns the total length that the parts cover. A place covered twice counts once. There is at least one part.', c`int f(vector<pair<int, int>> v) {
  sort(v.begin(), v.end());
  int end = v[0].first, len = 0;
  for (auto [l, r] : v) {
    len += max(0, r - max(l, end));
    end = max(end, r);
  }
  return len; }`),
  code('build-the-movie-day', 'Build the movie day', 'Intervals', 2, 'v has the end and the start of each movie, in this order. The function returns the most movies you can see. A movie may start when another ends. v is not empty and each movie takes at least 1 minute.', c`int f(vector<pair<int, int>> v) {
  sort(v.begin(), v.end());
  int end = v[0].first, cnt = 1;
  for (auto [r, l] : v)
    if (l >= end)
      end = r, cnt++;
  return cnt;
}`),
  code('build-the-ropes', 'Build the rope glue', 'Stacks and queues', 2, 'Gluing two ropes costs the sum of their lengths. The function glues the two shortest ropes until one is left and returns the total cost. top() of q is the smallest.', c`int f(priority_queue<int, vector<int>, greater<int>> q) {
  int s = 0;
  while (q.size() > 1) {
    int a = q.top(); q.pop();
    a += q.top(); q.pop();
    s += a, q.push(a);
  }
  return s; }`),
  code('build-the-pair', 'Build the pair finder', 'Sets and maps', 1, 'The function returns true if two numbers at different places in a have sum k.', c`bool f(vector<int> a, int k) {
  set<int> seen;
  for (int x : a) {
    if (seen.count(k - x)) return true;
    seen.insert(x);
  }
  return false;
}`),
  code('build-the-cleaner', 'Build the cleaner', 'Sorting', 1, 'The code prints every different number of a once, from small to large.', c`sort(a.begin(), a.end());
auto end = unique(a.begin(), a.end());
a.erase(end, a.end());
for (int x : a) cout << x << ' ';`),
  code('build-the-reader', 'Build the reader', 'Loops', 0, 'The input is n and then n numbers. The code prints the smallest number and then the biggest.', c`int n;
cin >> n;
vector<int> a(n);
for (int& x : a) cin >> x;
sort(a.begin(), a.end());
cout << a[0] << ' ' << a[n - 1];`),
  code('build-the-climb', 'Build the longest climb', 'Dynamic programming', 2, 'The function returns the most numbers you can keep so that they go up from left to right. a is not empty.', c`int f(vector<int> a) {
  vector<int> dp(a.size(), 1);
  for (int i = 0; i < (int)a.size(); i++)
    for (int j = 0; j < i; j++)
      if (a[j] < a[i])
        dp[i] = max(dp[i], dp[j] + 1);
  return *max_element(dp.begin(), dp.end());
}`),
  code('build-the-leader', 'Build the leader finder', 'Graphs', 2, 'p[x] is the next person on the way to the leader. A leader has p[x] = x. find(x) returns the leader and makes the way shorter.', c`int find(int x) {
  if (p[x] != x)
    p[x] = find(p[x]);
  return p[x];
}`),
  code('build-the-trader', 'Build the trader', 'Greedy', 1, 'You buy one stone and sell it on a later day. The function returns the biggest profit, or 0. a is not empty.', c`int f(vector<int> a) {
  int low = a[0], best = 0;
  for (int x : a)
    low = min(low, x), best = max(best, x - low);
  return best;
}`),
  code('build-the-tower', 'Build the disk mover', 'Recursion', 2, 'f moves n disks from a to b and may use c. It prints each move. Only one disk moves at a time, and a big disk never lies on a smaller one.', c`void f(int n, char a, char b, char c) {
  if (n == 0) return;
  f(n - 1, a, c, b);
  cout << a << b << ' ';
  f(n - 1, c, b, a);
}`),
  code('build-the-binary', 'Build the binary writer', 'Bits', 1, 'The function returns x in binary. x is positive.', c`string f(int x) {
  string s;
  while (x > 0) {
    s += char('0' + x % 2);
    x /= 2;
  }
  reverse(s.begin(), s.end());
  return s; }`),
  code('build-the-echo', 'Build the echo', 'Recursion', 1, 'f(3) prints 3 2 1 -1 -2 -3.', c`void f(int n) {
  if (n == 0) return;
  cout << n << ' ';
  f(n - 1);
  cout << -n << ' ';
}`),
  code('build-the-squeeze', 'Build the squeezer', 'Strings', 2, 'The function turns aaabb into a3b2.', c`string f(string s) {
  string t;
  for (int i = 0, j = 0; i < (int)s.size(); i = j) {
    while (j < (int)s.size() && s[j] == s[i]) j++;
    t += s[i] + to_string(j - i);
  }
  return t;
}`),
  code('build-the-tall-view', 'Build the tall view', 'Stacks and queues', 2, 'For each tower the function finds the height of the next higher tower to its right, or 0.', c`vector<int> f(vector<int> a) {
  vector<int> s, ans(a.size());
  for (int i = 0; i < (int)a.size(); i++) {
    for (; s.size() && a[s.back()] < a[i]; s.pop_back())
      ans[s.back()] = a[i];
    s.push_back(i);
  }
  return ans; }`),
  code('build-the-range-sum', 'Build the range sum', 'Prefix sums', 1, 'The code prints a[l] + ... + a[r]. Indexes start at 0.', c`vector<int> p(n + 1);
for (int i = 0; i < n; i++)
  p[i + 1] = p[i] + a[i];
cout << p[r + 1] - p[l];`),
  code('build-the-waves', 'Build the waves', 'Graphs', 2, 'q starts with town 0, d[0] is 0, and all other d are -1. The loop sets d to the smallest number of roads from town 0. g[x] has the neighbors of x.', c`while (q.size()) {
  int x = q.front(); q.pop();
  for (int y : g[x]) {
    if (d[y] != -1) continue;
    d[y] = d[x] + 1, q.push(y);
  }
}`),
  code('build-the-top-word', 'Build the top word', 'Sets and maps', 1, 'The function returns how often the most common word is in v.', c`int f(vector<string> v) {
  map<string, int> cnt; int best = 0;
  for (string s : v)
    best = max(best, ++cnt[s]);
  return best;
}`),
  code('build-the-factorial', 'Build the countdown product', 'Recursion', 0, 'f(n) returns 1 * 2 * ... * n. f(0) is 1.', c`int f(int n) {
  if (n == 0) return 1;
  int x = f(n - 1);
  return x * n;
}`),
  code('build-the-ranking', 'Build the ranking', 'Sorting', 1, 'The code prints the ids of all players, most points first. All points are different.', c`struct player { int id, points; };
vector<player> v = {{1, 50}, {2, 90}, {3, 70}};
sort(v.begin(), v.end(), [](player a, player b) {
  return a.points > b.points;
});
for (player x : v) cout << x.id << ' ';`),
  code('build-the-teams', 'Build all the teams', 'Bits', 2, 'The function returns how many subsets of a have sum k. The empty subset has sum 0.', c`int f(vector<int> a, int k) {
  int n = a.size(), cnt = 0;
  for (int m = 0; m < (1 << n); m++) {
    int s = 0;
    for (int i = 0; i < n; i++) s += (m >> i & 1) * a[i];
    cnt += s == k;
  }
  return cnt; }`),
  code('build-the-snail', 'Build the snail trip', 'Simulation', 1, 'A snail climbs a meters each day and slips b meters each night. b is smaller than a. The function returns the day it reaches h.', c`int f(int a, int b, int h) {
  int day = 1, x = a;
  while (x < h)
    x += a - b, day++;
  return day;
}`),
  code('build-the-power', 'Build the fast power', 'Math', 2, 'The function returns a to the power of n in few steps. n is at least 0.', c`long long f(long long a, int n) {
  long long x = 1;
  for (; n > 0; n /= 2) {
    if (n % 2 == 1) x *= a;
    a *= a;
  }
  return x;
}`),
]
