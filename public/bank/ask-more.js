import { animals, bits, c, chars, div, few, list, mix, one, people, quote, some, span, sum, until, up } from './ask-help.js'

const edges = (a) => a.map((e) => `{${e.join(', ')}}`)
const tree = (r, n) => span(1, n - 1).map((i) => r(Math.max(0, i - 3), i - 1))

export const more = [
  // Prefix sums
  ['toll-road', 'Toll road', 'Prefix sums', 0, (r) => {
    const a = list(r, 6, 1, 9)
    const [i, j] = [r(1, 2), r(4, 6)]
    return [c`vector<int> a = {${a}};
vector<int> p(7);
for (int i = 0; i < 6; i++) p[i + 1] = p[i] + a[i];
cout << p[${j}] - p[${i}];`, sum(a.slice(i, j))]
  }],
  ['paint-the-fence', 'Paint the fence', 'Prefix sums', 1, (r) => {
    const s = span(1, 3).map(() => { const l = r(0, 4); return [l, r(l, 5)] })
    const d = Array(6).fill(0)
    for (const [x, y] of s) for (let i = x; i <= y; i++) d[i]++
    return [c`vector<int> d(7);
vector<pair<int, int>> s = {${edges(s)}};
for (auto [l, r] : s) {
  d[l]++;
  d[r + 1]--;
}
for (int i = 0; i < 6; i++) {
  if (i > 0) d[i] += d[i - 1];
  cout << d[i] << ' ';
}`, d.join(' ')]
  }],
  ['highest-so-far', 'Highest so far', 'Prefix sums', 0, (r) => {
    const a = list(r, 6, 1, 15)
    let m = 0
    return [c`vector<int> a = {${a}};
int m = 0;
for (int x : a) {
  m = max(m, x);
  cout << m << ' ';
}`, a.map((x) => (m = Math.max(m, x))).join(' ')]
  }],
  ['lowest-ahead', 'Lowest ahead', 'Prefix sums', 1, (r) => {
    const a = some(r, 6, 1, 20)
    return [c`vector<int> a = {${a}};
for (int i = 4; i >= 0; i--)
  a[i] = min(a[i], a[i + 1]);
for (int x : a) cout << x << ' ';`, a.map((_, i) => Math.min(...a.slice(i))).join(' ')]
  }],
  ['pieces-that-hit-k', 'Pieces that hit the total', 'Prefix sums', 2, (r) => {
    const [a, k] = [list(r, 6, 1, 4), r(4, 7)]
    let n = 0
    for (let i = 0; i < 6; i++) for (let j = i; j < 6; j++) if (sum(a.slice(i, j + 1)) === k) n++
    return [c`vector<int> a = {${a}};
map<int, int> seen;
seen[0] = 1;
int s = 0, cnt = 0;
for (int x : a) {
  s += x;
  cnt += seen[s - ${k}];
  seen[s]++;
}
cout << cnt;`, n]
  }],
  ['corner-of-the-map', 'Corner of the map', 'Prefix sums', 1, (r) => {
    const g = span(0, 2).map(() => list(r, 3, 0, 5))
    const p = g.map((row, y) => row.map((_, x) => sum(g.slice(0, y + 1).map((q) => sum(q.slice(0, x + 1))))))
    return [c`int a[3][3] = {${g.map((q) => `{${q.join(', ')}}`)}};
for (int i = 0; i < 3; i++)
  for (int j = 1; j < 3; j++) a[i][j] += a[i][j - 1];
for (int i = 1; i < 3; i++)
  for (int j = 0; j < 3; j++) a[i][j] += a[i - 1][j];
cout << a[1][1] << ' ' << a[2][1] << ' ' << a[2][2];`, `${p[1][1]} ${p[2][1]} ${p[2][2]}`]
  }],
  ['balance-point', 'Balance point', 'Prefix sums', 1, (r) => {
    const a = list(r, 6, 1, 9)
    const d = span(1, 5).map((i) => Math.abs(sum(a.slice(0, i)) - sum(a.slice(i))))
    return [c`vector<int> a = {${a}};
int left = 0, right = ${sum(a)}, best = 1000;
for (int i = 0; i < 5; i++) {
  left += a[i];
  right -= a[i];
  best = min(best, abs(left - right));
}
cout << best;`, Math.min(...d)]
  }],
  ['even-totals', 'Even totals', 'Prefix sums', 1, (r) => {
    const a = list(r, 7, 1, 9)
    let [s, n] = [0, 0]
    for (const x of a) if ((s += x) % 2 === 0) n++
    return [c`vector<int> a = {${a}};
int s = 0, cnt = 0;
for (int x : a) {
  s += x;
  if (s % 2 == 0) cnt++;
}
cout << s << ' ' << cnt;`, s + ' ' + n]
  }],

  // Two pointers
  ['pinch-from-both-ends', 'Pinch from both ends', 'Two pointers', 1, (r) => {
    const a = up(some(r, 7, 1, 20))
    const t = a[r(1, 2)] + a[r(3, 5)]
    let [i, j, n] = [0, 6, 0]
    while (a[i] + a[j] !== t) {
      a[i] + a[j] > t ? j-- : i++
      n++
    }
    return [c`vector<int> a = {${a}};
int l = 0, r = 6, cnt = 0;
while (a[l] + a[r] != ${t}) {
  if (a[l] + a[r] > ${t}) r--;
  else l++;
  cnt++;
}
cout << a[l] << ' ' << a[r] << ' ' << cnt;`, `${a[i]} ${a[j]} ${n}`]
  }],
  ['sliding-window-seat', 'Sliding window seat', 'Two pointers', 1, (r) => {
    const a = list(r, 7, 1, 9)
    return [c`vector<int> a = {${a}};
int s = a[0] + a[1] + a[2], best = s;
for (int i = 3; i < 7; i++) {
  s += a[i] - a[i - 3];
  best = max(best, s);
}
cout << best << ' ' << s;`, Math.max(...span(0, 4).map((i) => sum(a.slice(i, i + 3)))) + ' ' + sum(a.slice(4))]
  }],
  ['no-repeats-please', 'No repeats please', 'Two pointers', 2, (r) => {
    const s = until(() => chars(r, 10, 'abcde'), (x) => /(.).?\1/.test(x))
    let best = 0
    for (let i = 0; i < 10; i++) for (let j = i + 1; j <= 10; j++) if (new Set(s.slice(i, j)).size === j - i) best = Math.max(best, j - i)
    return [c`string s = "${s}";
vector<int> cnt(26);
int l = 0, best = 0;
for (int r = 0; r < 10; r++) {
  cnt[s[r] - 'a']++;
  while (cnt[s[r] - 'a'] > 1) {
    cnt[s[l] - 'a']--;
    l++;
  }
  best = max(best, r - l + 1);
}
cout << best << ' ' << l;`, (() => { let l = 0; for (let j = 1; j <= 10; j++) while (new Set(s.slice(l, j)).size < j - l) l++; return best + ' ' + l })()]
  }],
  ['zip-two-lines', 'Zip two lines', 'Two pointers', 1, (r) => {
    const v = some(r, 7, 1, 20)
    const [a, b, k] = [up(v.slice(0, 4)), up(v.slice(4)), r(3, 5)]
    let i = 0
    const m = up(v).slice(0, k)
    i = m.filter((x) => a.includes(x)).length
    return [c`vector<int> a = {${a}}, b = {${b}};
int i = 0, j = 0;
while (i + j < ${k}) {
  if (j == 3 || (i < 4 && a[i] < b[j])) i++;
  else j++;
}
cout << i << ' ' << j;`, i + ' ' + (k - i)]
  }],
  ['zeros-to-the-back', 'Zeros to the back', 'Two pointers', 1, (r) => {
    const a = until(() => list(r, 7, 0, 3), (x) => [2, 3, 4].includes(x.filter((y) => !y).length))
    const b = [...a]
    let k = 0
    for (const x of a) if (x) b[k++] = x
    return [c`vector<int> a = {${a}};
int k = 0;
for (int i = 0; i < 7; i++)
  if (a[i] != 0) {
    a[k] = a[i];
    k++;
  }
for (int x : a) cout << x << ' ';`, b.join(' ')]
  }],
  ['pairs-under-the-limit', 'Pairs under the limit', 'Two pointers', 2, (r) => {
    const [a, k] = [up(some(r, 6, 1, 15)), r(12, 20)]
    let n = 0
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (a[i] + a[j] < k) n++
    return [c`vector<int> a = {${a}};
int l = 0, r = 5, cnt = 0;
while (l < r) {
  if (a[l] + a[r] < ${k}) {
    cnt += r - l;
    l++;
  } else r--;
}
cout << cnt;`, n]
  }],
  ['hidden-word', 'Hidden word', 'Two pointers', 1, (r) => {
    const w = one(r, animals.filter((x) => x.length > 3 && x.length < 6))
    const s = [...w].map((x) => chars(r, r(0, 2), 'aeortsn') + x).join('')
    const t = r(0, 1) ? s : s.slice(0, -1)
    let i = 0
    for (const x of t) if (i < w.length && x === w[i]) i++
    return [c`string a = "${w}", b = "${t}";
int i = 0;
for (char x : b)
  if (i < a.size() && x == a[i]) i++;
cout << i << ' ' << (i == a.size() ? "YES" : "NO");`, i + (i === w.length ? ' YES' : ' NO')]
  }],
  ['shortest-heavy-piece', 'Shortest heavy piece', 'Two pointers', 2, (r) => {
    const [a, k] = [list(r, 7, 1, 8), r(11, 16)]
    let best = 99
    for (let i = 0; i < 7; i++) for (let j = i; j < 7; j++) if (sum(a.slice(i, j + 1)) >= k) best = Math.min(best, j - i + 1)
    return [c`vector<int> a = {${a}};
int l = 0, s = 0, best = 99;
for (int r = 0; r < 7; r++) {
  s += a[r];
  while (s >= ${k}) {
    best = min(best, r - l + 1);
    s -= a[l];
    l++;
  }
}
cout << best << ' ' << s;`, (() => { let [l, s] = [0, 0]; for (const x of a) { s += x; while (s >= k) s -= a[l++] } return best + ' ' + s })()]
  }],
  ['mirror-check', 'Mirror check', 'Two pointers', 0, (r) => {
    const h = chars(r, 4, 'abcd')
    const s = [...h, ...[...h].reverse()]
    s[r(4, 7)] = one(r, 'abcd')
    let i = 0
    while (i < 7 - i && s[i] === s[7 - i]) i++
    return [c`string s = "${s.join('')}";
int l = 0, r = 7;
while (l < r && s[l] == s[r]) {
  l++;
  r--;
}
cout << l << ' ' << r;`, i + ' ' + (7 - i)]
  }],

  // Binary search
  ['checked-numbers', 'Checked numbers', 'Binary search', 1, (r) => {
    const [n, x] = [r(20, 60), r(1, 20)]
    let [lo, hi, o] = [1, n, []]
    while (lo <= hi) {
      const m = div(lo + hi, 2)
      o.push(m)
      if (m === x) break
      m < x ? (lo = m + 1) : (hi = m - 1)
    }
    return [c`int l = 1, r = ${n};
while (l <= r) {
  int m = (l + r) / 2;
  cout << m << ' ';
  if (m == ${x}) break;
  if (m < ${x}) l = m + 1;
  else r = m - 1;
}`, o.join(' ')]
  }],
  ['copies-in-line', 'Copies in line', 'Binary search', 1, (r) => {
    const [a, x] = [up(list(r, 8, 1, 6)), r(2, 5)]
    return [c`vector<int> a = {${a}};
auto l = lower_bound(a.begin(), a.end(), ${x});
auto r = upper_bound(a.begin(), a.end(), ${x});
cout << l - a.begin() << ' ' << r - l;`, a.filter((y) => y < x).length + ' ' + a.filter((y) => y === x).length]
  }],
  ['root-hunter', 'Root hunter', 'Binary search', 1, (r) => {
    const n = r(30, 250)
    return [c`int l = 0, r = 20;
while (l < r) {
  int m = (l + r + 1) / 2;
  if (m * m <= ${n}) l = m;
  else r = m - 1;
}
cout << l;`, Math.floor(Math.sqrt(n))]
  }],
  ['slow-printer-farm', 'Slow printer farm', 'Binary search', 2, (r) => {
    const [a, b, k] = [r(2, 4), r(5, 7), r(6, 14)]
    let t = 0
    while (div(t, a) + div(t, b) < k) t++
    return [c`int l = 0, r = 100;
while (l < r) {
  int t = (l + r) / 2;
  if (t / ${a} + t / ${b} >= ${k}) r = t;
  else l = t + 1;
}
cout << l;`, t, `One printer needs ${a} seconds for a page, the other needs ${b}. The code finds how long ${k} pages take. What does it print?`]
  }],
  ['the-switch-point', 'The switch point', 'Binary search', 1, (r) => {
    const [k, m] = [r(1, 9), r(10, 13)]
    const s = '0'.repeat(k) + '1'.repeat(m - k)
    let [lo, hi, n] = [0, m - 1, 0]
    while (lo < hi) {
      const m = div(lo + hi, 2)
      n++
      s[m] === '1' ? (hi = m) : (lo = m + 1)
    }
    return [c`string s = "${s}";
int l = 0, r = ${m - 1}, cnt = 0;
while (l < r) {
  int m = (l + r) / 2;
  cnt++;
  if (s[m] == '1') r = m;
  else l = m + 1;
}
cout << l << ' ' << cnt;`, lo + ' ' + n]
  }],
  ['near-miss', 'Near miss', 'Binary search', 1, (r) => {
    const a = up(some(r, 6, 1, 40))
    const x = until(() => r(a[0] + 1, a[5] - 1), (y) => !a.includes(y))
    const i = a.findIndex((y) => y > x)
    return [c`vector<int> a = {${a}};
int i = lower_bound(a.begin(), a.end(), ${x}) - a.begin();
cout << a[i] - ${x} << ' ' << ${x} - a[i - 1];`, a[i] - x + ' ' + (x - a[i - 1])]
  }],
  ['halving-the-crowd', 'Halving the crowd', 'Binary search', 0, (r) => {
    const n = r(9, 200)
    let [x, k, o] = [n, 0, 0]
    while (x > 1) {
      x = div(x + 1, 2)
      k++
      o += x
    }
    return [c`int n = ${n}, cnt = 0, s = 0;
while (n > 1) {
  n = (n + 1) / 2;
  cnt++;
  s += n;
}
cout << cnt << ' ' << s;`, k + ' ' + o]
  }],

  // Stacks and queues
  ['back-of-the-line', 'Back of the line', 'Stacks and queues', 0, (r) => {
    const [a, k] = [some(r, 5, 1, 9), r(2, 7)]
    const b = [...a]
    for (let i = 0; i < k; i++) b.push(b.shift())
    return [c`queue<int> q;
for (int x : {${a}}) q.push(x);
for (int i = 0; i < ${k}; i++) {
  q.push(q.front());
  q.pop();
}
cout << q.front() << ' ' << q.back();`, b[0] + ' ' + b[4]]
  }],
  ['every-third-sits', 'Every so often, out', 'Stacks and queues', 2, (r) => {
    const [n, k] = [r(5, 9), r(1, 4)]
    const [q, o] = [span(1, n), []]
    while (q.length > 1) {
      for (let i = 0; i < k; i++) q.push(q.shift())
      o.push(q.shift())
    }
    return [c`queue<int> q;
for (int i = 1; i <= ${n}; i++) q.push(i);
while (q.size() > 1) {
  for (int i = 0; i < ${k}; i++) {
    q.push(q.front());
    q.pop();
  }
  q.pop();
}
cout << q.front();`, q[0]]
  }],
  ['backwards-calculator', 'Backwards calculator', 'Stacks and queues', 1, (r) => {
    const [a, b, d] = [r(2, 9), r(2, 9), r(2, 9)]
    const [t, v] = one(r, [[`${a}${b}+${d}*`, (a + b) * d], [`${a}${b}${d}*+`, a + b * d], [`${a}${b}*${d}+`, a * b + d], [`${a}${b}${d}+*`, a * (b + d)]])
    return [c`stack<int> s;
for (char x : string("${t}")) {
  if (isdigit(x)) {
    s.push(x - '0');
    continue;
  }
  int b = s.top(); s.pop();
  int a = s.top(); s.pop();
  s.push(x == '+' ? a + b : a * b);
}
cout << s.top();`, v]
  }],
  ['taller-behind', 'Taller behind me', 'Stacks and queues', 2, (r) => {
    const a = some(r, 6, 1, 15)
    return [c`vector<int> a = {${a}}, ans(6, 0);
stack<int> s;
for (int i = 0; i < 6; i++) {
  while (s.size() && a[s.top()] < a[i]) {
    ans[s.top()] = a[i];
    s.pop();
  }
  s.push(i);
}
for (int x : ans) cout << x << ' ';`, a.map((x, i) => a.slice(i).find((y) => y > x) ?? 0).join(' ')]
  }],
  ['vip-queue', 'VIP queue', 'Stacks and queues', 1, (r) => {
    const a = some(r, 6, 1, 30)
    const q = a.slice(0, 4)
    const o = []
    const take = () => o.push(q.splice(q.indexOf(Math.max(...q)), 1)[0])
    take()
    q.push(a[4], a[5])
    take()
    take()
    return [c`// top() is the largest
priority_queue<int> q;
for (int x : {${a.slice(0, 4)}}) q.push(x);
cout << q.top() << ' ';
q.pop();
q.push(${a[4]});
q.push(${a[5]});
q.pop();
cout << q.top();`, o[0] + ' ' + o[2]]
  }],
  ['glue-the-ropes', 'Glue the ropes', 'Stacks and queues', 2, (r) => {
    const a = list(r, 4, 1, 9)
    let [q, s] = [up(a), 0]
    while (q.length > 1) {
      const x = q[0] + q[1]
      s += x
      q = up([...q.slice(2), x])
    }
    return [c`// top() is the smallest
priority_queue<int, vector<int>, greater<int>> q;
for (int x : {${a}}) q.push(x);
int s = 0;
while (q.size() > 1) {
  int a = q.top(); q.pop();
  int b = q.top(); q.pop();
  s += a + b;
  q.push(a + b);
}
cout << s;`, s]
  }],
  ['both-doors-open', 'Both doors open', 'Stacks and queues', 0, (r) => {
    const a = some(r, 6, 1, 9)
    const d = []
    a.forEach((x) => (x % 2 ? d.push(x) : d.unshift(x)))
    const [p, q] = r(0, 1) ? ['front', 'back'] : ['back', 'front']
    const e = [...d]
    p === 'front' ? e.shift() : e.pop()
    return [c`deque<int> d;
for (int x : {${a}})
  if (x % 2) d.push_back(x);
  else d.push_front(x);
d.pop_${p}();
cout << d.front() << ' ' << d.back();`, e[0] + ' ' + e.at(-1)]
  }],
  ['undo-button', 'Undo button', 'Stacks and queues', 1, (r) => {
    const s = until(() => 'ab' + chars(r, 8, 'cdefg<<<<'), (x) => { let n = 0; return [...x].every((y) => (n += y === '<' ? -1 : 1) > 0) && x.includes('<') })
    const t = []
    for (const x of s) x === '<' ? t.pop() : t.push(x)
    return [c`string s = "${s}", t;
for (char x : s)
  if (x == '<') t.pop_back();
  else t.push_back(x);
cout << t;`, t.join('')]
  }],
  ['shrinking-tower', 'Shrinking tower', 'Stacks and queues', 1, (r) => {
    const a = some(r, 7, 1, 20)
    const s = []
    for (const x of a) {
      while (s.length && s.at(-1) < x) s.pop()
      s.push(x)
    }
    return [c`vector<int> s;
for (int x : {${a}}) {
  while (s.size() && s.back() < x) s.pop_back();
  s.push_back(x);
}
for (int x : s) cout << x << ' ';`, s.join(' ')]
  }],
  ['sharing-the-game', 'Sharing the game', 'Stacks and queues', 1, (r) => {
    const a = until(() => list(r, 4, 1, 8), (x) => Math.max(...x) > 3)
    const q = a.map((x, i) => [i, x])
    const o = []
    while (q.length) {
      const [i, x] = q.shift()
      x > 3 ? q.push([i, x - 3]) : o.push(i)
    }
    return [c`vector<int> a = {${a}};
queue<int> q;
for (int i = 0; i < 4; i++) q.push(i);
while (q.size()) {
  int i = q.front();
  q.pop();
  a[i] -= 3;
  if (a[i] > 0) q.push(i);
  else cout << i << ' ';
}`, o.join(' ')]
  }],

  // Sets and maps
  ['popular-pet', 'Popular pet', 'Sets and maps', 0, (r) => {
    const w = few(r, animals.filter((x) => x.length < 5), 3)
    const a = mix(r, [w[0], w[0], w[0], w[1], w[1], w[2]]).slice(0, 5)
    const k = one(r, w)
    return [c`map<string, int> cnt;
for (string s : {${quote(a)}})
  cnt[s]++;
cout << cnt["${k}"] << ' ' << cnt.size();`, a.filter((x) => x === k).length + ' ' + new Set([...a, k]).size]
  }],
  ['looking-makes-it-real', 'Looking makes it real', 'Sets and maps', 2, (r) => {
    const a = some(r, 3, 1, 9)
    const [x, y] = [r(1, 9), r(1, 9)]
    const s = new Set(a)
    const n = +s.has(x)
    s.add(y)
    return [c`map<int, int> m;
for (int x : {${a}}) m[x] = 1;
cout << m.count(${x}) << ' ';
if (m[${y}] == 0) cout << m.size();
else cout << -1;`, n + ' ' + (a.includes(y) ? -1 : s.size)]
  }],
  ['erase-one-or-all', 'Erase one or all', 'Sets and maps', 2, (r) => {
    const [x, y] = some(r, 2, 1, 5)
    const a = mix(r, [x, x, ...(r(0, 1) ? [x] : []), y, y, ...list(r, 2, 1, 5)])
    const n = a.length - 1
    const b = a.filter((z) => z !== y)
    return [c`multiset<int> s = {${a}};
s.erase(s.find(${x}));
cout << s.size() << ' ';
s.erase(${y});
cout << s.size() << ' ' << s.count(${x});`, `${n} ${b.length - 1} ${b.filter((z) => z === x).length - 1}`]
  }],
  ['first-deja-vu', 'Seen that before', 'Sets and maps', 0, (r) => {
    const a = until(() => list(r, 8, 1, 9), (x) => new Set(x.slice(0, 3)).size === 3 && new Set(x).size < 8)
    const i = a.findIndex((x, j) => a.indexOf(x) < j)
    return [c`vector<int> a = {${a}};
set<int> seen;
for (int x : a) {
  if (seen.count(x)) {
    cout << x << ' ' << seen.size();
    break;
  }
  seen.insert(x);
}`, a[i] + ' ' + i]
  }],
  ['alphabet-roll-call', 'Alphabet roll call', 'Sets and maps', 1, (r) => {
    const w = few(r, people.filter((x) => x.length < 4), 3)
    const v = some(r, 3, 1, 20)
    const o = w.map((x, i) => [x, v[i]]).sort((a, b) => (a[0] < b[0] ? -1 : 1))
    return [c`map<string, int> m;
${w.map((x, i) => `m["${x}"] = ${v[i]};`).join('\n')}
for (auto [name, x] : m) cout << x << ' ';`, o.map((x) => x[1]).join(' ')]
  }],
  ['next-key-up', 'Next key up', 'Sets and maps', 1, (r) => {
    const a = some(r, 6, 1, 30)
    const s = up(a)
    const x = r(s[0], s[4])
    const i = s.findIndex((y) => y >= x)
    return [c`set<int> s = {${a}};
auto it = s.lower_bound(${x});
cout << *it << ' ';
it++;
cout << *it;`, s[i] + ' ' + s[i + 1]]
  }],
  ['first-write-wins', 'First write wins', 'Sets and maps', 2, (r) => {
    const [a, b, d] = some(r, 3, 1, 9)
    const k = r(1, 5)
    const e = r(0, 1) ? k : k + 1
    return [c`// insert does nothing if the key is there
map<int, int> m;
m[${k}] = ${a};
m.insert({${e}, ${b}});
cout << m[${k}] << ' ' << m.size() << ' ';
m[${k}] = ${d};
cout << m[${k}];`, `${a} ${k === e ? 1 : 2} ${d}`]
  }],
  ['common-friends', 'Common friends', 'Sets and maps', 0, (r) => {
    const [a, b] = [some(r, 5, 1, 9), some(r, 5, 1, 9)]
    return [c`set<int> s = {${a}};
for (int x : {${b}})
  if (s.count(x)) cout << x << ' ';`, b.filter((x) => a.includes(x)).join(' ')]
  }],
  ['toggle-guest-list', 'Toggle guest list', 'Sets and maps', 1, (r) => {
    const a = until(() => list(r, 9, 1, 5), (x) => new Set(x.filter((y) => x.filter((z) => z === y).length % 2)).size > 1)
    const s = new Set()
    for (const x of a) s.has(x) ? s.delete(x) : s.add(x)
    return [c`set<int> s;
for (int x : {${a}})
  if (s.count(x)) s.erase(x);
  else s.insert(x);
for (int x : s) cout << x << ' ';`, up([...s]).join(' ')]
  }],
  ['two-sum-memory', 'Pair maker', 'Sets and maps', 1, (r) => {
    const [a, k] = [some(r, 8, 1, 14), r(12, 17)]
    let n = 0
    for (let i = 0; i < 8; i++) for (let j = 0; j < i; j++) if (a[i] + a[j] === k) n++
    return [c`set<int> seen;
int cnt = 0;
for (int x : {${a}}) {
  cnt += seen.count(${k} - x);
  seen.insert(x);
}
cout << cnt;`, n]
  }],
  ['how-many-loners', 'How many loners', 'Sets and maps', 1, (r) => {
    const s = chars(r, 10, 'abcdef')
    const n = [...new Set(s)].map((x) => s.split(x).length - 1)
    return [c`map<char, int> cnt;
for (char x : string("${s}")) cnt[x]++;
int one = 0, best = 0;
for (auto [x, y] : cnt) {
  one += y == 1;
  best = max(best, y);
}
cout << one << ' ' << best;`, n.filter((x) => x === 1).length + ' ' + Math.max(...n)]
  }],

  // Recursion
  ['down-then-up', 'Down then up', 'Recursion', 1, (r) => {
    const [n, k] = [r(8, 16), r(4, 6)]
    const o = []
    const f = (x) => {
      if (x <= 0) return
      o.push(x)
      f(x - k)
      o.push(x)
    }
    f(n)
    return [c`void f(int x) {
  if (x <= 0) return;
  cout << x << ' ';
  f(x - ${k});
  cout << x << ' ';
}
f(${n});`, o.join(' ')]
  }],
  ['how-many-calls', 'How many calls?', 'Recursion', 2, (r) => {
    const [n, k] = [r(3, 6), r(2, 3)]
    let m = 0
    const f = (x) => {
      m++
      if (x < k) return
      f(x - 1)
      f(x - 2)
    }
    f(n)
    const t = r(0, 9)
    return [c`int cnt = ${t};
void f(int n) {
  cnt++;
  if (n < ${k}) return;
  f(n - 1);
  f(n - 2);
}
f(${n});
cout << cnt;`, m + t]
  }],
  ['bits-from-the-bottom', 'Bits from the bottom', 'Recursion', 1, (r) => {
    const n = r(9, 60)
    return [c`void f(int x) {
  if (x > 1) f(x / 2);
  cout << x % 2;
}
f(${n});`, n.toString(2)]
  }],
  ['fast-power', 'Fast power', 'Recursion', 2, (r) => {
    const [a, n, m] = [r(2, 7), r(5, 12), r(7, 13)]
    let x = 1
    for (let i = 0; i < n; i++) x = (x * a) % m
    return [c`int f(int a, int n) {
  if (n == 0) return 1;
  int h = f(a, n / 2);
  h = h * h % ${m};
  if (n % 2) h = h * a % ${m};
  return h;
}
cout << f(${a}, ${n});`, x]
  }],
  ['ping-pong-calls', 'Ping pong calls', 'Recursion', 1, (r) => {
    const n = r(7, 26)
    const f = (x) => (x < 2 ? '' : 'A' + g(x - 3))
    const g = (x) => (x < 2 ? '' : 'B' + f(div(x, 2)))
    return [c`void b(int x);
void a(int x) {
  if (x < 2) return;
  cout << 'A';
  b(x - 3);
}
void b(int x) {
  if (x < 2) return;
  cout << 'B';
  a(x / 2);
}
a(${n});
cout << ${n};`, f(n) + n]
  }],
  ['rope-cutter', 'Rope cutter', 'Recursion', 1, (r) => {
    const [n, k] = [r(8, 40), r(2, 4)]
    const f = (x) => (x <= k ? 1 : f(div(x, 2)) + f(x - div(x, 2)))
    return [c`int f(int n) {
  if (n <= ${k}) return 1;
  int h = n / 2;
  return f(h) + f(n - h);
}
cout << f(${n});`, f(n)]
  }],
  ['backwards-word', 'Backwards word', 'Recursion', 1, (r) => {
    const s = one(r, animals.filter((x) => x.length > 3))
    const f = (x) => [...x].reverse().join('')
    const g = (x) => (x.length < 2 ? x : x.at(-1) + g(x.slice(1, -1)) + x[0].toUpperCase())
    return r(0, 1)
      ? [c`string f(string s) {
  if (s.size() < 2) return s;
  return f(s.substr(1)) + s[0];
}
cout << f("${s}");`, f(s)]
      : [c`string f(string s) {
  if (s.size() < 2) return s;
  string m = s.substr(1, s.size() - 2);
  return s.back() + f(m) + (char)toupper(s[0]);
}
cout << f("${s}");`, g(s)]
  }],
  ['tower-of-moves', 'Tower of moves', 'Recursion', 1, (r) => {
    const [n, a, b] = [r(3, 6), r(1, 3), r(1, 3)]
    const f = (x) => (x === 0 ? b : 2 * f(x - 1) + a)
    return [c`int f(int n) {
  if (n == 0) return ${b};
  return 2 * f(n - 1) + ${a};
}
cout << f(${n});`, f(n)]
  }],
  ['nested-doll', 'Nested doll', 'Recursion', 2, (r) => {
    const [n, k] = [r(8, 24), r(10, 20)]
    const f = (x) => (x > k ? x - 3 : f(f(x + 4)))
    return [c`int f(int x) {
  if (x > ${k}) return x - 3;
  return f(f(x + 4));
}
cout << f(${n}) << ' ' << f(${k + 5});`, f(n) + ' ' + (k + 2)]
  }],
  ['pick-or-skip', 'Pick or skip', 'Recursion', 2, (r) => {
    const [a, k] = [list(r, 4, 1, 5), r(4, 8)]
    const f = (i, s) => (i === 4 ? +(s === k) : f(i + 1, s) + f(i + 1, s + a[i]))
    return [c`vector<int> a = {${a}};
int f(int i, int s) {
  if (i == 4) return s == ${k};
  return f(i + 1, s) + f(i + 1, s + a[i]);
}
cout << f(0, 0);`, f(0, 0)]
  }],

  // Graphs
  ['climb-to-the-boss', 'Climb to the boss', 'Graphs', 0, (r) => {
    const p = tree(r, 8)
    const x = r(5, 7)
    const o = [x]
    while (o.at(-1)) o.push(p[o.at(-1) - 1])
    return [c`// p[x] is the boss of x
vector<int> p = {-1, ${p}};
int x = ${x};
while (x != -1) {
  cout << x << ' ';
  x = p[x];
}`, o.join(' ')]
  }],
  ['how-deep-is-it', 'How deep is it?', 'Graphs', 1, (r) => {
    const p = tree(r, 7)
    const d = [0]
    p.forEach((x) => d.push(d[x] + 1))
    return [c`// p[i] is the parent of i, node 0 is the root
vector<int> p = {-1, ${p}}, d(7);
for (int i = 1; i < 7; i++) d[i] = d[p[i]] + 1;
for (int x : d) cout << x << ' ';`, d.join(' ')]
  }],
  ['family-size', 'Family size', 'Graphs', 1, (r) => {
    const p = tree(r, 7)
    const s = Array(7).fill(1)
    for (let i = 6; i > 0; i--) s[p[i - 1]] += s[i]
    return [c`// p[i] is the parent of i, node 0 is the root
vector<int> p = {-1, ${p}}, s(7, 1);
for (int i = 6; i > 0; i--) s[p[i]] += s[i];
for (int x : s) cout << x << ' ';`, s.join(' ')]
  }],
  ['teleporter-loop', 'Teleporter loop', 'Graphs', 1, (r) => {
    const a = until(() => list(r, 7, 0, 6), (x) => { const s = new Set(); let y = 0; while (!s.has(y)) { s.add(y); y = x[y] } return s.size > 2 })
    const s = new Set()
    let x = 0
    while (!s.has(x)) {
      s.add(x)
      x = a[x]
    }
    return [c`// a[x] is the room the teleporter in room x leads to
vector<int> a = {${a}};
set<int> seen;
int x = 0;
while (!seen.count(x)) {
  seen.insert(x);
  x = a[x];
}
cout << x << ' ' << seen.size();`, x + ' ' + s.size]
  }],
  ['island-hopping', 'Island hopping', 'Graphs', 2, (r) => {
    const e = until(() => list(r, 5, 0, 0).map(() => up(some(r, 2, 0, 5))), (x) => new Set(x.map(String)).size === 5)
    const d = [0, 9, 9, 9, 9, 9]
    for (let k = 0; k < 6; k++) for (const [a, b] of e) {
      d[a] = Math.min(d[a], d[b] + 1)
      d[b] = Math.min(d[b], d[a] + 1)
    }
    return [c`vector<int> d(6, -1), q = {0};
int g[6][6] = {};
int e[5][2] = {${edges(e)}};
for (auto [a, b] : e) g[a][b] = g[b][a] = 1;
d[0] = 0;
for (int i = 0; i < q.size(); i++)
  for (int y = 0; y < 6; y++)
    if (g[q[i]][y] && d[y] == -1) {
      d[y] = d[q[i]] + 1;
      q.push_back(y);
    }
for (int x : d) cout << x << ' ';`, d.map((x) => (x > 8 ? -1 : x)).join(' ')]
  }],
  ['merge-the-gangs', 'Merge the gangs', 'Graphs', 2, (r) => {
    const e = until(() => list(r, 4, 0, 0).map(() => some(r, 2, 0, 6)), (x) => new Set(x.map((y) => up(y).join())).size === 4)
    const p = span(0, 6)
    const f = (x) => (p[x] === x ? x : f(p[x]))
    let k = 7
    for (const [a, b] of e) {
      if (f(a) !== f(b)) k--
      p[f(a)] = f(b)
    }
    return [c`vector<int> p = {0, 1, 2, 3, 4, 5, 6};
int f(int x) {
  return p[x] == x ? x : f(p[x]);
}
int cnt = 7;
for (auto [a, b] : vector<pair<int, int>>{
  ${edges(e)}}) {
  if (f(a) != f(b)) cnt--;
  p[f(a)] = f(b);
}
cout << cnt << ' ' << f(${e[0][0]});`, k + ' ' + f(e[0][0])]
  }],
  ['handshake-count', 'Handshake count', 'Graphs', 0, (r) => {
    const e = until(() => list(r, 6, 0, 0).map(() => up(some(r, 2, 0, 4))), (x) => new Set(x.map(String)).size === 6)
    const d = Array(5).fill(0)
    e.flat().forEach((x) => d[x]++)
    return [c`vector<int> d(5);
for (auto [a, b] : vector<pair<int, int>>{
  ${edges(e)}}) {
  d[a]++;
  d[b]++;
}
for (int x : d) cout << x << ' ';`, d.join(' ')]
  }],
  ['shared-ancestor', 'Shared ancestor', 'Graphs', 2, (r) => {
    const p = [-1, ...tree(r, 10)]
    const [a, b] = until(() => some(r, 2, 4, 9), ([x, y]) => p[x] !== y && p[y] !== x)
    let [x, y] = [a, b]
    while (x !== y) x > y ? (x = p[x]) : (y = p[y])
    return [c`// p[i] is the parent of i, node 0 is the root
vector<int> p = {${p}};
int a = ${a}, b = ${b}, cnt = 0;
while (a != b) {
  if (a > b) a = p[a];
  else b = p[b];
  cnt++;
}
cout << a << ' ' << cnt;`, (() => { let [u, v, n] = [a, b, 0]; while (u !== v) { u > v ? (u = p[u]) : (v = p[v]); n++ } return u + ' ' + n })()]
  }],

  // Grids
  ['two-diagonals', 'Two diagonals', 'Grids', 0, (r) => {
    const g = span(0, 2).map(() => list(r, 3, 1, 9))
    return [c`int a[3][3] = {${g.map((q) => `{${q.join(', ')}}`)}};
int x = 0, y = 0;
for (int i = 0; i < 3; i++) {
  x += a[i][i];
  y += a[i][2 - i];
}
cout << x << ' ' << y;`, `${g[0][0] + g[1][1] + g[2][2]} ${g[0][2] + g[1][1] + g[2][0]}`]
  }],
  ['quarter-turn', 'Quarter turn', 'Grids', 1, (r) => {
    const s = mix(r, [...'abcdef'])
    const g = [s.slice(0, 3), s.slice(3)]
    return [c`vector<string> a = {"${g[0].join('')}", "${g[1].join('')}"};
for (int j = 0; j < 3; j++) {
  for (int i = 1; i >= 0; i--) cout << a[i][j];
  cout << ' ';
}`, [0, 1, 2].map((j) => g[1][j] + g[0][j]).join(' ')]
  }],
  ['flat-seat-number', 'Flat seat number', 'Grids', 0, (r) => {
    const [m, i, j, x] = [r(5, 9), r(1, 6), r(0, 4), r(20, 60)]
    return [c`// a hall with rows of ${m} seats, all counted from 0
int row = ${i}, col = ${j}, id = ${x};
cout << row * ${m} + col << ' ';
cout << id / ${m} << ' ' << id % ${m};`, `${i * m + j} ${div(x, m)} ${x % m}`]
  }],
  ['bomb-count', 'Bomb count', 'Grids', 1, (r) => {
    const g = span(0, 2).map(() => chars(r, 5, '..#'))
    const o = span(0, 4).map((j) => {
      let n = 0
      for (let y = 0; y < 3; y++) for (let x = Math.max(0, j - 1); x <= Math.min(4, j + 1); x++) if (g[y][x] === '#') n++
      return n
    })
    return [c`vector<string> g = {
  "${g[0]}",
  "${g[1]}",
  "${g[2]}"};
for (int j = 0; j < 5; j++) {
  int cnt = 0;
  for (int y = 0; y < 3; y++)
    for (int x = max(0, j - 1); x <= min(4, j + 1); x++)
      cnt += g[y][x] == '#';
  cout << cnt << ' ';
}`, o.join(' ')]
  }],
  ['best-of-the-worst', 'Best of the worst', 'Grids', 1, (r) => {
    const g = span(0, 2).map(() => some(r, 4, 1, 20))
    return [c`vector<vector<int>> a = {
  {${g[0]}},
  {${g[1]}},
  {${g[2]}}};
int best = 0;
for (auto& row : a) {
  int m = 99;
  for (int x : row) m = min(m, x);
  best = max(best, m);
}
cout << best;`, Math.max(...g.map((q) => Math.min(...q)))]
  }],
  ['falling-sand', 'Falling sand', 'Grids', 1, (r) => {
    const g = span(0, 3).map(() => chars(r, 5, '..o'))
    return [c`vector<string> g = {
  "${g[0]}",
  "${g[1]}",
  "${g[2]}",
  "${g[3]}"};
for (int j = 0; j < 5; j++) {
  int k = 4;
  for (int i = 0; i < 4; i++)
    if (g[i][j] == 'o') k--;
  cout << k << ' ';
}`, span(0, 4).map((j) => 4 - g.filter((q) => q[j] === 'o').length).join(' ')]
  }],
  ['laser-stop', 'Laser stop', 'Grids', 1, (r) => {
    const w = until(() => span(0, 4).map(() => chars(r, 6, '...../')), (g) => g.join('').includes('/') && g[2][0] === '.')
    const f = () => {
      let [y, x, a, b, n] = [2, 0, 0, 1, 0]
      while (y >= 0 && y < 5 && x >= 0 && x < 6) {
        if (w[y][x] === '/') [a, b] = [-b, -a]
        y += a
        x += b
        n++
      }
      return n
    }
    return [c`vector<string> g = {
${w.map((x) => `  "${x}"`).join(',\n')}};
int y = 2, x = 0, dy = 0, dx = 1, cnt = 0;
while (y >= 0 && y < 5 && x >= 0 && x < 6) {
  if (g[y][x] == '/') swap(dy, dx), dy = -dy, dx = -dx;
  y += dy, x += dx, cnt++;
}
cout << cnt << ' ' << y;`, (() => { let [y, x, a, b] = [2, 0, 0, 1]; while (y >= 0 && y < 5 && x >= 0 && x < 6) { if (w[y][x] === '/') [a, b] = [-b, -a]; y += a; x += b } return f() + ' ' + y })()]
  }],

  // Greedy
  ['fewest-coins', 'Fewest coins', 'Greedy', 0, (r) => {
    const n = r(28, 140)
    let [x, k] = [n, 0]
    for (const y of [50, 20, 10, 5, 1]) {
      k += div(x, y)
      x %= y
    }
    return [c`int x = ${n}, cnt = 0;
for (int y : {50, 20, 10, 5, 1}) {
  cnt += x / y;
  x %= y;
}
cout << cnt;`, k]
  }],
  ['two-per-boat', 'Two per boat', 'Greedy', 2, (r) => {
    const [a, k] = [up(list(r, 7, 2, 9)), r(10, 13)]
    let [i, j, n] = [0, 6, 0]
    while (i <= j) {
      if (a[i] + a[j] <= k) i++
      j--
      n++
    }
    return [c`vector<int> a = {${a}};
int l = 0, r = 6, cnt = 0;
while (l <= r) {
  if (a[l] + a[r] <= ${k}) l++;
  r--;
  cnt++;
}
cout << cnt << ' ' << l;`, n + ' ' + i]
  }],
  ['full-backpacks', 'Full backpacks', 'Greedy', 1, (r) => {
    const [a, k] = [list(r, 7, 2, 8), r(10, 14)]
    let [s, n] = [0, 1]
    for (const x of a) {
      if (s + x > k) [s, n] = [0, n + 1]
      s += x
    }
    return [c`int s = 0, cnt = 1;
for (int x : {${a}}) {
  if (s + x > ${k}) {
    cnt++;
    s = 0;
  }
  s += x;
}
cout << cnt << ' ' << s;`, n + ' ' + s]
  }],
  ['sum-of-climbs', 'Sum of climbs', 'Greedy', 0, (r) => {
    const a = list(r, 7, 1, 12)
    return [c`vector<int> a = {${a}};
int s = 0;
for (int i = 1; i < 7; i++)
  if (a[i] > a[i - 1]) s += a[i] - a[i - 1];
cout << s;`, sum(a.slice(1).map((x, i) => Math.max(0, x - a[i])))]
  }],
  ['farthest-jump', 'Farthest jump', 'Greedy', 2, (r) => {
    const a = until(() => list(r, 7, 0, 3), (x) => x[0] > 0)
    let [m, i] = [0, 0]
    while (i <= m && i < 7) m = Math.max(m, i + a[i++])
    return [c`vector<int> a = {${a}};
int best = 0, i = 0;
while (i < 7 && i <= best) {
  best = max(best, i + a[i]);
  i++;
}
cout << i << ' ' << best;`, (() => { let [b, k] = [0, 0]; while (k < 7 && k <= b) { b = Math.max(b, k + a[k]); k++ } return k + ' ' + b })()]
  }],
  ['biggest-swap-win', 'Buy low, sell high', 'Greedy', 1, (r) => {
    const a = some(r, 7, 1, 20)
    let [m, b] = [a[0], 0]
    for (const x of a) {
      b = Math.max(b, x - m)
      m = Math.min(m, x)
    }
    return [c`vector<int> a = {${a}};
int low = a[0], best = 0;
for (int x : a) {
  best = max(best, x - low);
  low = min(low, x);
}
cout << best;`, b]
  }],

  // Dynamic programming
  ['three-step-stairs', 'Three step stairs', 'Dynamic programming', 1, (r) => {
    const [n, a, b] = [r(5, 8), r(1, 2), r(1, 3)]
    const d = [1, a, b]
    for (let i = 3; i <= n; i++) d[i] = d[i - 1] + d[i - 3]
    return [c`vector<int> dp(${n + 1});
dp[0] = 1;
dp[1] = ${a};
dp[2] = ${b};
for (int i = 3; i <= ${n}; i++)
  dp[i] = dp[i - 1] + dp[i - 3];
cout << dp[${n}];`, d[n]]
  }],
  ['no-two-neighbors', 'No two neighbors', 'Dynamic programming', 2, (r) => {
    const a = list(r, 6, 1, 12)
    let [x, y] = [0, 0]
    for (const z of a) [x, y] = [y, Math.max(y, x + z)]
    return [c`int a = 0, b = 0;
for (int x : {${a}}) {
  int t = max(b, a + x);
  a = b;
  b = t;
}
cout << b;`, y]
  }],
  ['best-streak', 'Best streak', 'Dynamic programming', 1, (r) => {
    const a = until(() => list(r, 7, -6, 9), (x) => Math.max(...x) > 0 && x.filter((y) => y < 0).length > 1)
    let [s, b] = [0, 0]
    for (const x of a) {
      s = Math.max(0, s + x)
      b = Math.max(b, s)
    }
    return [c`int s = 0, best = 0;
for (int x : {${a}}) {
  s = max(0, s + x);
  best = max(best, s);
}
cout << best << ' ' << s;`, b + ' ' + s]
  }],
  ['weights-you-can-make', 'Weights you can make', 'Dynamic programming', 2, (r) => {
    const [a, k] = [some(r, 3, 2, 9), 20]
    const d = [true]
    for (const x of a) for (let i = k; i >= x; i--) if (d[i - x]) d[i] = true
    return [c`vector<int> dp(${k + 1});
dp[0] = 1;
for (int x : {${a}})
  for (int i = ${k}; i >= x; i--)
    if (dp[i - x]) dp[i] = 1;
for (int i = 1; i <= ${k}; i++)
  if (dp[i]) cout << i << ' ';`, span(1, k).filter((i) => d[i]).join(' ')]
  }],
  ['longest-climb', 'Longest climb', 'Dynamic programming', 2, (r) => {
    const a = some(r, 6, 1, 20)
    const d = []
    a.forEach((x, i) => (d[i] = 1 + Math.max(0, ...d.filter((_, j) => a[j] < x))))
    return [c`vector<int> a = {${a}}, dp(6, 1);
for (int i = 0; i < 6; i++)
  for (int j = 0; j < i; j++)
    if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
for (int x : dp) cout << x << ' ';`, d.join(' ')]
  }],
  ['walls-in-the-way', 'Walls in the way', 'Dynamic programming', 2, (r) => {
    const g = until(() => span(0, 2).map((i) => (i ? chars(r, 4, '...#') : '.' + chars(r, 3, '...#'))), (x) => x.join('').includes('#') && x[2][3] === '.' && x[1][0] === '.')
    const d = span(0, 2).map(() => [])
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) d[i][j] = g[i][j] === '#' ? 0 : i + j === 0 ? 1 : (d[i - 1]?.[j] ?? 0) + (d[i][j - 1] ?? 0)
    return [c`vector<string> g = {"${g[0]}", "${g[1]}", "${g[2]}"};
vector<int> dp(4);
dp[0] = 1;
for (int i = 0; i < 3; i++)
  for (int j = 0; j < 4; j++) {
    if (g[i][j] == '#') dp[j] = 0;
    else if (j > 0) dp[j] += dp[j - 1];
  }
for (int x : dp) cout << x << ' ';`, d[2].join(' ')]
  }],
  ['cheapest-hops', 'Cheapest hops', 'Dynamic programming', 1, (r) => {
    const a = list(r, 6, 1, 15)
    const d = [0, Math.abs(a[1] - a[0])]
    for (let i = 2; i < 6; i++) d[i] = Math.min(d[i - 1] + Math.abs(a[i] - a[i - 1]), d[i - 2] + Math.abs(a[i] - a[i - 2]))
    return [c`vector<int> a = {${a}}, dp(6);
dp[1] = abs(a[1] - a[0]);
for (int i = 2; i < 6; i++)
  dp[i] = min(dp[i - 1] + abs(a[i] - a[i - 1]),
    dp[i - 2] + abs(a[i] - a[i - 2]));
cout << dp[5];`, d[5]]
  }],
  ['ways-to-pay', 'Ways to pay', 'Dynamic programming', 2, (r) => {
    const [a, n] = [up(some(r, 2, 2, 5)), r(8, 14)]
    const d = [1, ...Array(n).fill(0)]
    for (const x of [1, ...a]) for (let i = x; i <= n; i++) d[i] += d[i - x]
    return [c`vector<int> dp(${n + 1});
dp[0] = 1;
for (int x : {1, ${a}})
  for (int i = x; i <= ${n}; i++) dp[i] += dp[i - x];
cout << dp[${n}];`, d[n]]
  }],

  // Intervals
  ['shared-minutes', 'Shared minutes', 'Intervals', 0, (r) => {
    const s = [0, 1].map(() => { const l = r(1, 20); return [l, l + r(6, 20)] })
    return [c`int a = ${s[0][0]}, b = ${s[0][1]};
int l = ${s[1][0]}, r = ${s[1][1]};
cout << max(0, min(b, r) - max(a, l));`, Math.max(0, Math.min(s[0][1], s[1][1]) - Math.max(s[0][0], s[1][0]))]
  }],
  ['melted-blocks', 'Melted blocks', 'Intervals', 1, (r) => {
    const s = up(some(r, 4, 1, 22)).map((l) => [l, l + r(2, 8)])
    let [e, n, t] = [0, 0, 0]
    for (const [x, y] of s) {
      if (x > e) n++
      t += Math.max(0, y - Math.max(x, e))
      e = Math.max(e, y)
    }
    return [c`vector<pair<int, int>> s = {
  ${edges(s)}};
int end = 0, cnt = 0, len = 0;
for (auto [l, r] : s) {
  if (l > end) cnt++;
  len += max(0, r - max(l, end));
  end = max(end, r);
}
cout << cnt << ' ' << len;`, n + ' ' + t]
  }],
  ['meeting-picker', 'Meeting picker', 'Intervals', 1, (r) => {
    const s = up(some(r, 5, 4, 22)).map((y) => [y - r(2, Math.min(9, y)), y])
    let [e, n] = [0, 0]
    for (const [x, y] of s) if (x >= e) [e, n] = [y, n + 1]
    return [c`vector<pair<int, int>> s = {
  ${edges(s)}};
int end = 0, cnt = 0;
for (auto [l, r] : s)
  if (l >= end) {
    cnt++;
    end = r;
  }
cout << cnt << ' ' << end;`, n + ' ' + e]
  }],
  ['crowded-room', 'Crowded room', 'Intervals', 1, (r) => {
    const s = span(1, 4).map(() => { const l = r(1, 12); return [l, l + r(2, 9)] })
    const v = s.flatMap(([l, q]) => [[l, 1], [q, -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    let [k, m] = [0, 0]
    for (const [, d] of v) m = Math.max(m, (k += d))
    return [c`vector<pair<int, int>> v;
for (auto [l, r] : vector<pair<int, int>>{
  ${edges(s)}}) {
  v.push_back({l, 1});
  v.push_back({r, -1});
}
sort(v.begin(), v.end());
int cnt = 0, best = 0;
for (auto [t, d] : v) best = max(best, cnt += d);
cout << best << ' ' << v[7].first;`, m + ' ' + v[7][0]]
  }],
  ['longest-silence', 'Longest silence', 'Intervals', 1, (r) => {
    const a = up(some(r, 5, 1, 40))
    const d = a.slice(1).map((x, i) => x - a[i])
    return [c`vector<int> a = {${a}};
int best = 0, at = 0;
for (int i = 1; i < 5; i++)
  if (a[i] - a[i - 1] > best) {
    best = a[i] - a[i - 1];
    at = a[i];
  }
cout << best << ' ' << at;`, Math.max(...d) + ' ' + a[1 + d.indexOf(Math.max(...d))]]
  }],

  // Simulation
  ['robot-walk', 'Robot walk', 'Simulation', 0, (r) => {
    const s = chars(r, 8, 'UDLR')
    const n = (x) => s.split(x).length - 1
    return [c`int x = 0, y = 0;
for (char d : string("${s}")) {
  if (d == 'U') y++;
  if (d == 'D') y--;
  if (d == 'L') x--;
  if (d == 'R') x++;
}
cout << x << ' ' << y;`, `${n('R') - n('L')} ${n('U') - n('D')}`]
  }],
  ['turning-robot', 'Turning robot', 'Simulation', 2, (r) => {
    const s = until(() => chars(r, 8, 'FFRL'), (x) => /F.*F.*F/.test(x) && /[RL]/.test(x))
    let [x, y, a, b] = [0, 0, 0, 1]
    for (const d of s) {
      if (d === 'F') [x, y] = [x + a, y + b]
      if (d === 'R') [a, b] = [b, -a]
      if (d === 'L') [a, b] = [-b, a]
    }
    return [c`int x = 0, y = 0, d = 0;
int dx[] = {0, 1, 0, -1}, dy[] = {1, 0, -1, 0};
for (char m : string("${s}")) {
  if (m == 'R') d = (d + 1) % 4;
  if (m == 'L') d = (d + 3) % 4;
  if (m == 'F') {
    x += dx[d];
    y += dy[d];
  }
}
cout << x << ' ' << y;`, x + ' ' + y]
  }],
  ['bouncing-ball', 'Bouncing ball', 'Simulation', 1, (r) => {
    const [w, n, p] = [r(4, 7), r(8, 14), r(0, 3)]
    let [x, d] = [p, 1]
    for (let i = 0; i < n; i++) {
      if (x + d < 0 || x + d > w) d = -d
      x += d
    }
    return [c`int x = ${p}, d = 1;
for (int i = 0; i < ${n}; i++) {
  if (x + d < 0 || x + d > ${w}) d = -d;
  x += d;
}
cout << x << ' ' << d;`, x + ' ' + d]
  }],
  ['light-hallway', 'Light hallway', 'Simulation', 1, (r) => {
    const [n, a, b] = [r(8, 12), r(2, 3), r(3, 5)]
    const o = span(1, n).map((i) => +((i % a === 0) !== (i % b === 0)))
    return [c`vector<int> on(${n + 1});
for (int k : {${a}, ${b}})
  for (int i = k; i <= ${n}; i += k) on[i] = !on[i];
for (int i = 1; i <= ${n}; i++) cout << on[i];`, o.join('')]
  }],
  ['snail-in-a-well', 'Snail in a well', 'Simulation', 1, (r) => {
    const [a, b, n] = [r(4, 7), r(1, 3), r(14, 30)]
    let [h, d] = [0, 0]
    for (;;) {
      d++
      h += a
      if (h >= n) break
      h -= b
    }
    return [c`int h = 0, day = 0;
while (true) {
  day++;
  h += ${a};
  if (h >= ${n}) break;
  h -= ${b};
}
cout << day << ' ' << h;`, d + ' ' + h]
  }],
  ['tiny-life', 'Tiny life', 'Simulation', 2, (r) => {
    const s = until(() => chars(r, 8, '01'), (x) => /1.*1.*1/.test(x))
    const f = (x) => [...x].map((_, i) => +((x[i - 1] ?? '0') !== (x[i + 1] ?? '0'))).join('')
    return [c`string s = "0${s}0";
for (int t = 0; t < 2; t++) {
  string a = s;
  for (int i = 1; i <= 8; i++)
    s[i] = a[i - 1] != a[i + 1] ? '1' : '0';
}
cout << s.substr(1, 8);`, f(f(s))]
  }],
  ['vending-machine', 'Vending machine', 'Simulation', 1, (r) => {
    const [a, p, k] = [list(r, 6, 1, 6), r(5, 8), r(2, 3)]
    let [m, n, s] = [0, 0, k]
    for (const x of a) {
      m += x
      if (m >= p && s > 0) [m, n, s] = [m - p, n + 1, s - 1]
    }
    return [c`int money = 0, cans = ${k};
for (int x : {${a}}) {
  money += x;
  if (money >= ${p} && cans > 0) {
    money -= ${p};
    cans--;
  }
}
cout << money << ' ' << cans;`, m + ' ' + s]
  }],
  ['combo-score', 'Combo score', 'Simulation', 1, (r) => {
    const s = until(() => chars(r, 9, 'HHM'), (x) => x.includes('HH') && x.includes('M'))
    let [k, t] = [0, 0]
    for (const x of s) {
      k = x === 'H' ? k + 1 : 0
      t += k
    }
    return [c`int combo = 0, score = 0;
for (char x : string("${s}")) {
  if (x == 'H') combo++;
  else combo = 0;
  score += combo;
}
cout << score;`, t, 'H is a hit, M is a miss. What does this print?']
  }],
  ['conveyor-belt', 'Conveyor belt', 'Simulation', 1, (r) => {
    const [a, k] = [some(r, 5, 1, 9), r(2, 4)]
    const b = [...a]
    for (let i = 0; i < k; i++) {
      b.unshift(b.pop())
      b[0]++
    }
    return [c`vector<int> a = {${a}};
for (int t = 0; t < ${k}; t++) {
  int x = a[4];
  for (int i = 4; i > 0; i--) a[i] = a[i - 1];
  a[0] = x + 1;
}
for (int x : a) cout << x << ' ';`, b.join(' ')]
  }],
  ['battery-day', 'Battery day', 'Simulation', 1, (r) => {
    const [a, k] = [list(r, 6, -9, 9).map((x) => x * 10 || 40), r(3, 8) * 10]
    let [b, n] = [k, 0]
    for (const x of a) {
      b = Math.min(100, Math.max(0, b + x))
      if (!b || b === 100) n++
    }
    return [c`int b = ${k}, cnt = 0;
for (int x : {${a}}) {
  b = min(100, max(0, b + x));
  if (b == 0 || b == 100) cnt++;
}
cout << b << ' ' << cnt;`, b + ' ' + n]
  }],

  // Edge cases
  ['copy-or-original', 'Copy or original', 'Edge cases', 1, (r) => {
    const [a, b, k] = [r(1, 20), r(1, 20), r(2, 9)]
    return [c`void f(int x, int& y) {
  x += ${k};
  y += x;
}
int a = ${a}, b = ${b};
f(a, b);
cout << a << ' ' << b;`, a + ' ' + (b + a + k)]
  }],
  ['the-missing-and', 'The missing sign', 'Edge cases', 1, (r) => {
    const [a, k, m] = [list(r, 4, 1, 9), r(2, 9), r(2, 3)]
    return [c`vector<int> a = {${a}};
for (auto x : a) x += ${k};
for (auto& x : a) x *= ${m};
cout << a[0] << ' ' << a[3];`, a[0] * m + ' ' + a[3] * m]
  }],
  ['two-names-one-box', 'Two names, one box', 'Edge cases', 1, (r) => {
    const [a, b, d] = some(r, 3, 1, 20)
    return [c`int a = ${a}, b = ${b};
int& x = a;
int y = b;
x = b;
b = ${d};
y++;
cout << a << ' ' << b << ' ' << y;`, `${b} ${d} ${b + 1}`]
  }],
  ['shadow-twin', 'Shadow twin', 'Edge cases', 1, (r) => {
    const [a, n] = [r(1, 20), r(2, 5)]
    return [c`int x = ${a};
for (int i = 0; i < ${n}; i++) {
  int x = i * 2;
  x++;
  cout << x << ' ';
}
cout << x;`, [...span(0, n - 1).map((i) => i * 2 + 1), a].join(' ')]
  }],
  ['lazy-check', 'Lazy check', 'Edge cases', 2, (r) => {
    const [a, b, k] = [r(1, 9), r(1, 9), r(3, 7)]
    let n = 0
    if (a > k) n++
    let m = b
    if (a > k && ++m > k) n++
    const p = m
    if (a > k || ++m > k) n++
    return [c`int a = ${a}, b = ${b};
if (a > ${k} && ++b > ${k}) cout << "X ";
cout << b << ' ';
if (a > ${k} || ++b > ${k}) cout << "Y ";
cout << b;`, [a > k && p > k ? 'X' : '', p, a > k || m > k ? 'Y' : '', m].filter((x) => x !== '').join(' ')]
  }],
  ['one-counter-forever', 'One counter forever', 'Edge cases', 2, (r) => {
    const [a, b, k] = [r(1, 9), r(1, 9), r(1, 9)]
    return [c`int f(int x) {
  static int s = ${k};
  s += x;
  return s;
}
int a = f(${a});
int b = f(${b});
cout << a << ' ' << b;`, k + a + ' ' + (k + a + b), 'A static variable is made once and keeps its value. What does this print?']
  }],
  ['fall-through', 'Fall through', 'Edge cases', 1, (r) => {
    const [x, a, b, d, e] = [r(1, 4), ...some(r, 4, 1, 20)]
    return [c`int x = ${x}, s = 0;
switch (x) {
  case 1: s += ${a};
  case 2: s += ${b}; break;
  case 3: s += ${d};
  default: s += ${e};
}
cout << s;`, x === 1 ? a + b : x === 2 ? b : x === 3 ? d + e : e]
  }],
  ['yes-is-one', 'Yes is one', 'Edge cases', 0, (r) => {
    const [a, k] = [list(r, 4, 1, 9), r(3, 7)]
    return [c`int cnt = 0;
for (int x : {${a}}) cnt += (x > ${k}) - (x < ${k});
cout << cnt << ' ' << (cnt > 0) << ' ' << !cnt;`, (() => { const n = sum(a.map((x) => (x > k) - (x < k))); return `${n} ${+(n > 0)} ${+!n}` })()]
  }],
  ['copied-list', 'Copied list', 'Edge cases', 1, (r) => {
    const [a, x, y] = [some(r, 3, 1, 9), r(10, 20), r(10, 20)]
    return [c`vector<int> a = {${a}};
vector<int> b = a;
b.push_back(${x});
a[1] = ${y};
cout << a.size() << ' ' << b[1] << ' ' << a[1] + b[3];`, `3 ${a[1]} ${x + y}`]
  }],
]
