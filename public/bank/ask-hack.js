import { bits, c, div, gcd, list, span, sum, up, down } from './ask-help.js'

const say = (x) => (x ? 'YES' : 'NO')
const small = (r, lo, hi) => (r(0, 2) ? r(Math.max(lo, Math.min(hi - 6, -3)), Math.min(hi, Math.max(lo + 6, 5))) : r(lo, hi))
const bad = (x, lo, hi) => !Number.isInteger(x) || x < lo || x > hi
const range = (lo, hi) => `from ${lo} to ${hi}`
const row = (lo, hi, least = 1, most = 8, tail = []) => ({
  format: `n, then n numbers ${range(lo, hi)}${tail.map(([k, a, b]) => `, then ${k} ${range(a, b)}`).join('')}. n is ${range(least, most)}.`,
  check(d) {
    if (bad(d[0], least, most)) return `n must be ${range(least, most)}.`
    if (d.length !== d[0] + 1 + tail.length) return `Type n, then exactly n numbers${tail.map(([k]) => `, then ${k}`).join('')}.`
    if (d.slice(1, d[0] + 1).some((x) => bad(x, lo, hi))) return `The numbers must be ${range(lo, hi)}.`
    const i = tail.findIndex(([, a, b], j) => bad(d[d[0] + 1 + j], a, b))
    return i < 0 ? '' : `${tail[i][0]} must be ${range(tail[i][1], tail[i][2])}.`
  },
  random(r) {
    const n = r(least, Math.min(most, least + 5))
    return [n, ...list(r, n, 0, 0).map(() => small(r, lo, hi)), ...tail.map(([, a, b]) => small(r, a, b))]
  },
  read: (d) => [d.slice(1, d[0] + 1), ...d.slice(d[0] + 1)],
})
const few = (...tail) => ({
  format: `${tail.map(([k, a, b]) => `${k} ${range(a, b)}`).join(', then ')}.`,
  check(d) {
    if (d.length !== tail.length) return tail.length > 1 ? `Type exactly ${tail.length} numbers.` : 'Type exactly one number.'
    const i = tail.findIndex(([, a, b], j) => bad(d[j], a, b))
    return i < 0 ? '' : `${tail[i][0]} must be ${range(tail[i][1], tail[i][2])}.`
  },
  random: (r) => tail.map(([, a, b]) => small(r, a, b)),
  read: (d) => d,
})
const pairs = (hi) => ({
  format: `n, then n pairs l r with 0 <= l < r <= ${hi}. n is from 1 to 6.`,
  check(d) {
    if (bad(d[0], 1, 6)) return 'n must be from 1 to 6.'
    if (d.length !== 2 * d[0] + 1) return 'Type n, then exactly n pairs.'
    if (d.slice(1).some((x) => bad(x, 0, hi))) return `The numbers must be ${range(0, hi)}.`
    return span(1, d[0]).some((i) => d[2 * i - 1] >= d[2 * i]) ? 'In each pair, l must be smaller than r.' : ''
  },
  random(r) {
    const n = r(1, 5)
    return [n, ...list(r, n, 0, 0).flatMap(() => { const l = r(0, 9); return [l, r(l + 1, 14)] })]
  },
  read: (d) => [span(1, d[0]).map((i) => [d[2 * i - 1], d[2 * i]])],
})
const hack = (id, name, topic, tier, goal, io, code, right, wrong) => [id, name, topic, tier, { goal, format: io.format, code, check: io.check, right: (d) => right(...io.read(d)), wrong: (d) => wrong(...io.read(d)), random: io.random }]
const start = `int n; cin >> n;
vector<int> a(n);
for (int& x : a) cin >> x;
`
const ones = (a) => a.map((_, i) => a.slice(i))
const subsets = (n) => span(0, 2 ** n - 1)
const pick = (a, m) => a.filter((_, i) => (m >> i) & 1)

export const hacks = [
  // Loops
  hack('not-small-enough', 'Not small enough', 'Edge cases', 0, 'Print the smallest number.', row(1, 5000), c`${start}int best = 1000;
for (int x : a) best = min(best, x);
cout << best;`, (a) => Math.min(...a), (a) => Math.min(1000, ...a)),
  hack('last-run-lost', 'The last run is lost', 'Loops', 1, 'Print the length of the longest run of equal numbers next to each other.', row(1, 9), c`${start}int cnt = 1, best = 1;
for (int i = 1; i < n; i++) {
  if (a[i] == a[i - 1]) cnt++;
  else {
    best = max(best, cnt);
    cnt = 1;
  }
}
cout << best;`, (a) => { let [k, b] = [1, 1]; a.forEach((x, i) => { k = i && x === a[i - 1] ? k + 1 : 1; b = Math.max(b, k) }); return b }, (a) => { let [k, b] = [1, 1]; for (let i = 1; i < a.length; i++) if (a[i] === a[i - 1]) k++; else { b = Math.max(b, k); k = 1 } return b }),
  hack('odd-below-zero', 'Odd below zero', 'Edge cases', 0, 'Print how many numbers are odd.', row(-50, 50), c`${start}int cnt = 0;
for (int x : a)
  if (x % 2 == 1) cnt++;
cout << cnt;`, (a) => a.filter((x) => x % 2).length, (a) => a.filter((x) => x % 2 === 1).length),
  hack('empty-number', 'No digits at all', 'Edge cases', 0, 'Print how many digits n has.', few(['n', 0, 100000]), c`int n, cnt = 0;
cin >> n;
while (n > 0) {
  cnt++;
  n /= 10;
}
cout << cnt;`, (n) => String(n).length, (n) => (n ? String(n).length : 0)),

  // Math
  hack('party-of-four', 'Every fourth year', 'Math', 1, 'Print YES if y is a leap year. 4 divides a leap year. If 100 divides it, then 400 must divide it too.', few(['y', 1, 3000]), c`int y;
cin >> y;
bool ok = y % 4 == 0 && y % 100 != 0;
cout << (ok ? "YES" : "NO");`, (y) => say(y % 4 === 0 && (y % 100 || y % 400 === 0)), (y) => say(y % 4 === 0 && y % 100)),
  hack('sticks-in-order', 'Three sticks', 'Math', 0, 'Print YES if three sticks can make a triangle. The two shorter ones together must be longer than the longest one.', few(['a', 1, 100], ['b', 1, 100], ['c', 1, 100]), c`int a, b, c;
cin >> a >> b >> c;
cout << (a + b > c ? "YES" : "NO");`, (...d) => say(sum(d) > 2 * Math.max(...d)), (a, b, d) => say(a + b > d)),
  hack('one-box-too-many', 'One box too many', 'Math', 0, 'A box holds k eggs. Print how many boxes you need for n eggs.', few(['n', 1, 100], ['k', 1, 20]), c`int n, k;
cin >> n >> k;
cout << n / k + 1;`, (n, k) => Math.ceil(n / k), (n, k) => div(n, k) + 1),
  hack('halfway-under-water', 'Halfway under water', 'Math', 1, 'Print the average of a and b, rounded down. Rounding down goes to the smaller number, so -2.5 becomes -3.', few(['a', -100, 100], ['b', -100, 100]), c`int a, b;
cin >> a >> b;
cout << (a + b) / 2;`, (a, b) => Math.floor((a + b) / 2), (a, b) => div(a + b, 2) || 0),
  hack('past-midnight', 'Past midnight', 'Math', 0, 'A film starts at minute a of the day and ends at minute b. It can end on the next day. It is shorter than 24 hours. Print its length.', few(['a', 0, 1439], ['b', 0, 1439]), c`int a, b;
cin >> a >> b;
cout << abs(b - a);`, (a, b) => (b - a + 1440) % 1440, (a, b) => Math.abs(b - a)),
  hack('shared-beat', 'Shared beat', 'Math', 0, 'One lamp blinks every a seconds, another every b seconds. Both blink at second 0. Print the next second when both blink.', few(['a', 1, 100], ['b', 1, 100]), c`int a, b;
cin >> a >> b;
cout << a * b;`, (a, b) => (a * b) / gcd(a, b), (a, b) => a * b),
  hack('zeros-at-the-end', 'Zeros at the end', 'Math', 2, 'Print how many zeros are at the end of 1 * 2 * ... * n.', few(['n', 1, 200]), c`int n;
cin >> n;
cout << n / 5;`, (n) => div(n, 5) + div(n, 25) + div(n, 125), (n) => div(n, 5)),
  hack('forgotten-factor', 'Forgotten factor', 'Math', 2, 'Print the largest prime number that divides n.', few(['n', 2, 1000]), c`int n, best = 1;
cin >> n;
for (int p = 2; p * p <= n; p++)
  while (n % p == 0) {
    best = p;
    n /= p;
  }
if (best == 1) best = n;
cout << best;`, (n) => { let b = 1; for (let p = 2; n > 1; p++) while (n % p === 0) { b = p; n /= p } return b }, (n) => { let b = 1; for (let p = 2; p * p <= n; p++) while (n % p === 0) { b = p; n /= p } return b === 1 ? n : b }),
  hack('square-counts-twice', 'Counted twice', 'Math', 1, 'Print how many numbers divide n, with 1 and n.', few(['n', 1, 1000]), c`int n, cnt = 0;
cin >> n;
for (int i = 1; i * i <= n; i++)
  if (n % i == 0) cnt += 2;
cout << cnt;`, (n) => span(1, n).filter((i) => n % i === 0).length, (n) => 2 * span(1, n).filter((i) => i * i <= n && n % i === 0).length),
  hack('even-is-not-enough', 'Even is not enough', 'Bits', 0, 'Print YES if n is a power of 2, like 1, 2, 4 or 8.', few(['n', 1, 1000]), c`int n;
cin >> n;
bool ok = n == 1 || n % 2 == 0;
cout << (ok ? "YES" : "NO");`, (n) => say(bits(n) === 1), (n) => say(n === 1 || n % 2 === 0)),
  hack('fake-mirror', 'Fake mirror', 'Math', 1, 'Print YES if n reads the same from both sides, like 7 or 1221.', few(['n', 1, 99999]), c`int n;
cin >> n;
int a = n % 10;
while (n >= 10) n /= 10;
cout << (a == n ? "YES" : "NO");`, (n) => say([...String(n)].reverse().join('') === String(n)), (n) => say(String(n)[0] === String(n).at(-1))),
  hack('middle-of-three', 'Middle of three', 'Sorting', 1, 'Print the middle one of three different numbers.', { ...few(['a', 1, 100], ['b', 1, 100], ['c', 1, 100]), check: (d) => few(['a', 1, 100], ['b', 1, 100], ['c', 1, 100]).check(d) || (new Set(d).size < 3 ? 'All three numbers must be different.' : ''), random: (r) => { for (;;) { const d = list(r, 3, 1, 9); if (new Set(d).size === 3) return d } }, format: 'Three different numbers a, b, c from 1 to 100.' }, c`int a, b, c;
cin >> a >> b >> c;
if (a < b && b < c) cout << b;
else if (b < a && a < c) cout << a;
else if (c < a && a < b) cout << a;
else cout << c;`, (...d) => up(d)[1], (a, b, d) => (a < b && b < d ? b : b < a && a < d ? a : d < a && a < b ? a : d)),
  hack('around-the-lake', 'Around the lake', 'Math', 1, 'A path around a lake has 100 benches in a circle, numbered 0 to 99. Print the smallest number of steps from bench a to bench b.', few(['a', 0, 99], ['b', 0, 99]), c`int a, b;
cin >> a >> b;
cout << abs(a - b);`, (a, b) => Math.min(Math.abs(a - b), 100 - Math.abs(a - b)), (a, b) => Math.abs(a - b)),

  // Overflow
  hack('bucket-overflow', 'Bucket overflow', 'Edge cases', 1, 'Print the sum. An int holds at most 2147483647.', row(1, 1000000000), c`int n, s = 0;
cin >> n;
while (n--) {
  long long x;
  cin >> x;
  s += x;
}
cout << s;`, (a) => sum(a), (a) => a.reduce((s, x) => (s + x) | 0, 0)),
  hack('area-overflow', 'Field too big', 'Edge cases', 1, 'Print the area of a field with sides a and b. An int holds at most 2147483647.', few(['a', 1, 1000000], ['b', 1, 1000000]), c`long long a, b;
cin >> a >> b;
int area = a * b;
cout << area;`, (a, b) => a * b, (a, b) => (a * b) | 0),

  // Sorting and sets
  hack('triple-trouble', 'Triple trouble', 'Sorting', 1, 'Print how many pairs of equal numbers there are. A pair is two different places with the same number.', row(1, 9), c`${start}sort(a.begin(), a.end());
int cnt = 0;
for (int i = 1; i < n; i++)
  if (a[i] == a[i - 1]) cnt++;
cout << cnt;`, (a) => sum(a.map((x, i) => a.slice(0, i).filter((y) => y === x).length)), (a) => a.length - new Set(a).size),
  hack('half-is-not-most', 'Half is not most', 'Sets and maps', 1, 'Print YES if some number fills more than half of the places.', row(1, 9), c`${start}map<int, int> cnt;
for (int x : a) cnt[x]++;
bool ok = false;
for (auto [x, y] : cnt)
  if (y >= (n + 1) / 2) ok = true;
cout << (ok ? "YES" : "NO");`, (a) => say(a.some((x) => a.filter((y) => y === x).length * 2 > a.length)), (a) => say(a.some((x) => a.filter((y) => y === x).length >= div(a.length + 1, 2)))),
  hack('kth-with-twins', 'Twins count twice', 'Sorting', 1, 'Print the second smallest number. Equal numbers count separately, so in 1 1 5 it is 1.', row(1, 20, 3), c`${start}set<int> s(a.begin(), a.end());
if (s.size() == 1) cout << a[0];
else cout << *next(s.begin());`, (a) => up(a)[1], (a) => up([...new Set(a)])[1] ?? a[0]),
  hack('tie-for-top', 'Tie at the top', 'Sets and maps', 1, 'Print the number that appears most often. If there is a tie, print the smallest of them.', row(1, 9), c`${start}map<int, int> cnt;
for (int x : a) cnt[x]++;
int best = 0, top = 0;
for (auto [x, y] : cnt)
  if (y >= top) {
    top = y;
    best = x;
  }
cout << best;`, (a) => { const f = (x) => a.filter((y) => y === x).length; return up(a).reduce((p, x) => (f(x) > f(p) ? x : p)) }, (a) => { const f = (x) => a.filter((y) => y === x).length; return up(a).reduce((p, x) => (f(x) >= f(p) ? x : p)) }),
  hack('smallest-free-seat', 'Smallest free seat', 'Sets and maps', 1, 'Seats are numbered 0, 1, 2 and so on. The list has the taken seats. Print the smallest free seat.', row(0, 20), c`${start}int seat = 0;
for (int x : a)
  if (x == seat) seat++;
cout << seat;`, (a) => { let k = 0; while (a.includes(k)) k++; return k }, (a) => a.reduce((k, x) => (x === k ? k + 1 : k), 0)),
  hack('best-friend-is-me', 'My own partner', 'Sets and maps', 1, 'Print YES if two numbers at different places have sum k.', row(1, 20, 1, 8, [['k', 2, 40]]), c`${start}int k; cin >> k;
set<int> s(a.begin(), a.end());
bool ok = false;
for (int x : a)
  if (s.count(k - x)) ok = true;
cout << (ok ? "YES" : "NO");`, (a, k) => say(a.some((x, i) => a.slice(0, i).includes(k - x))), (a, k) => say(a.some((x) => a.includes(k - x)))),
  hack('spin-to-sort', 'Spin to sort', 'Sorting', 2, 'One move takes the last number and puts it in front. Print YES if some number of moves, maybe 0, sorts the list from small to large.', row(1, 20), c`${start}int cnt = 0;
for (int i = 1; i < n; i++)
  if (a[i] < a[i - 1]) cnt++;
cout << (cnt <= 1 ? "YES" : "NO");`, (a) => say(a.some((_, i) => { const b = [...a.slice(i), ...a.slice(0, i)]; return b.every((x, j) => !j || x >= b[j - 1]) })), (a) => say(a.filter((x, i) => i && x < a[i - 1]).length <= 1)),
  hack('one-swap-maybe', 'One swap, maybe', 'Sorting', 1, 'Print YES if you can sort the list with at most one swap of two numbers.', row(1, 20), c`${start}vector<int> b = a;
sort(b.begin(), b.end());
int cnt = 0;
for (int i = 0; i < n; i++)
  if (a[i] != b[i]) cnt++;
cout << (cnt == 2 ? "YES" : "NO");`, (a) => say(a.filter((x, i) => x !== up(a)[i]).length <= 2), (a) => say(a.filter((x, i) => x !== up(a)[i]).length === 2)),
  hack('drop-one-number', 'Drop one number', 'Greedy', 2, 'Print YES if you can remove at most one number so that every number is bigger than the one before it.', row(1, 20), c`${start}int cnt = 0;
for (int i = 1; i < n; i++)
  if (a[i] <= a[i - 1]) cnt++;
cout << (cnt <= 1 ? "YES" : "NO");`, (a) => { const f = (b) => b.every((x, i) => !i || x > b[i - 1]); return say(f(a) || a.some((_, i) => f(a.filter((_, j) => j !== i)))) }, (a) => say(a.filter((x, i) => i && x <= a[i - 1]).length <= 1)),

  // Products and sums
  hack('two-minus-signs', 'Two minus signs', 'Greedy', 1, 'Print the biggest product of two numbers at different places.', row(-20, 20, 2), c`${start}sort(a.begin(), a.end());
cout << a[n - 1] * a[n - 2];`, (a) => { const s = up(a); return Math.max(s[0] * s[1], s.at(-1) * s.at(-2)) || 0 }, (a) => down(a)[0] * down(a)[1] || 0),
  hack('three-card-product', 'Three card product', 'Greedy', 2, 'Print the biggest product of three numbers at different places.', row(-20, 20, 3), c`${start}sort(a.begin(), a.end());
int x = a[n - 1] * a[n - 2] * a[n - 3];
int y = a[0] * a[1] * a[2];
cout << max(x, y);`, (a) => { const s = up(a); return Math.max(s.at(-1) * s.at(-2) * s.at(-3), s[0] * s[1] * s.at(-1)) || 0 }, (a) => { const s = up(a); return Math.max(s.at(-1) * s.at(-2) * s.at(-3), s[0] * s[1] * s[2]) || 0 }),
  hack('gloomy-streak', 'Gloomy streak', 'Dynamic programming', 1, 'Print the biggest sum of one or more numbers in a row.', row(-20, 20), c`${start}int s = 0, best = 0;
for (int x : a) {
  s = max(0, s + x);
  best = max(best, s);
}
cout << best;`, (a) => Math.max(...ones(a).flatMap((b) => { let s = 0; return b.map((x) => (s += x)) })), (a) => { let [s, b] = [0, 0]; for (const x of a) { s = Math.max(0, s + x); b = Math.max(b, s) } return b }),
  hack('time-travel-trader', 'Time travel trader', 'Prefix sums', 1, 'The list has the price of a gem on each day. You buy once and sell on a later day, or do nothing. Print the biggest profit.', row(1, 50), c`${start}int low = a[0], high = a[0];
for (int x : a) {
  low = min(low, x);
  high = max(high, x);
}
cout << high - low;`, (a) => Math.max(0, ...a.map((x, i) => x - Math.min(...a.slice(0, i + 1)))), (a) => Math.max(...a) - Math.min(...a)),
  hack('happy-ending-only', 'Only the ending', 'Prefix sums', 1, 'Your score starts at 0 and changes by each number in order. Print YES if it is never below 0.', row(-20, 20), c`${start}int s = 0;
for (int x : a) s += x;
cout << (s >= 0 ? "YES" : "NO");`, (a) => { let s = 0; return say(a.every((x) => (s += x) >= 0)) }, (a) => say(sum(a) >= 0)),
  hack('no-neighbors-plan', 'Every second house', 'Dynamic programming', 2, 'You collect candy from some houses, but never from two houses next to each other. Print the most candy you can get.', row(0, 20), c`${start}int x = 0, y = 0;
for (int i = 0; i < n; i++)
  if (i % 2 == 0) x += a[i];
  else y += a[i];
cout << max(x, y);`, (a) => { let [x, y] = [0, 0]; for (const z of a) [x, y] = [y, Math.max(y, x + z)]; return y }, (a) => Math.max(sum(a.filter((_, i) => i % 2 === 0)), sum(a.filter((_, i) => i % 2)))),
  hack('cheap-next-stone', 'Cheap next stone', 'Dynamic programming', 2, 'You start on the first stone and go to the last one. Each jump goes 1 or 2 stones ahead. You pay the number on every stone you stand on, with the first and the last. Print the smallest total.', row(1, 20, 2), c`${start}int i = 0, s = a[0];
while (i < n - 1) {
  if (i == n - 2 || a[i + 1] <= a[i + 2]) i++;
  else i += 2;
  s += a[i];
}
cout << s;`, (a) => { const d = [a[0], a[0] + a[1]]; for (let i = 2; i < a.length; i++) d[i] = a[i] + Math.min(d[i - 1], d[i - 2]); return d[a.length - 1] }, (a) => { let [i, s] = [0, a[0]]; while (i < a.length - 1) { i += i === a.length - 2 || a[i + 1] <= a[i + 2] ? 1 : 2; s += a[i] } return s }),
  hack('hasty-climber', 'Hasty climber', 'Dynamic programming', 1, 'Remove some numbers so that the rest go up from left to right. Print the most numbers you can keep.', row(1, 20), c`${start}int cnt = 1, last = a[0];
for (int x : a)
  if (x > last) {
    cnt++;
    last = x;
  }
cout << cnt;`, (a) => { const d = []; a.forEach((x, i) => (d[i] = 1 + Math.max(0, ...d.filter((_, j) => a[j] < x)))); return Math.max(...d) }, (a) => { let [k, l] = [1, a[0]]; for (const x of a) if (x > l) [k, l] = [k + 1, x]; return k }),

  // Greedy
  hack('unfair-teams', 'Almost fair teams', 'Greedy', 2, 'Split the players into two teams. A team can be empty. Print the smallest possible difference between the total strengths.', row(1, 20), c`${start}sort(a.rbegin(), a.rend());
int x = 0, y = 0;
for (int s : a)
  if (x <= y) x += s;
  else y += s;
cout << abs(x - y);`, (a) => Math.min(...subsets(a.length).map((m) => Math.abs(sum(a) - 2 * sum(pick(a, m))))), (a) => { let [x, y] = [0, 0]; for (const s of down(a)) x <= y ? (x += s) : (y += s); return Math.abs(x - y) }),
  hack('heavy-gold', 'Biggest that fits', 'Greedy', 2, 'You put some stones in a bag that holds at most k kg. Print the most kg you can carry.', row(1, 20, 1, 8, [['k', 1, 50]]), c`${start}int k, s = 0; cin >> k;
sort(a.rbegin(), a.rend());
for (int x : a)
  if (s + x <= k) s += x;
cout << s;`, (a, k) => Math.max(...subsets(a.length).map((m) => sum(pick(a, m))).filter((x) => x <= k)), (a, k) => { let s = 0; for (const x of down(a)) if (s + x <= k) s += x; return s }),
  hack('lift-math', 'Lift math', 'Greedy', 1, 'A lift carries at most 10 per trip. The numbers are weights. A weight cannot be split. Print the smallest number of trips.', row(1, 10, 1, 6), c`${start}int s = 0;
for (int x : a) s += x;
cout << (s + 9) / 10;`, (a) => { let b = a.length; const go = (i, t) => { if (t.length >= b) return; if (i === a.length) return void (b = t.length); t.forEach((x, j) => x + a[i] <= 10 && go(i + 1, t.map((y, k) => (k === j ? y + a[i] : y)))); go(i + 1, [...t, a[i]]) }; go(0, []); return b }, (a) => Math.ceil(sum(a) / 10)),

  // Intervals
  hack('early-bird-plan', 'First start wins', 'Intervals', 1, 'Each pair is a show from l to r. Print the most shows you can see from start to end. A show may start when another ends.', pairs(30), c`int n; cin >> n;
vector<pair<int, int>> v(n);
for (auto& [l, r] : v) cin >> l >> r;
sort(v.begin(), v.end());
int end = 0, cnt = 0;
for (auto [l, r] : v)
  if (l >= end) {
    cnt++;
    end = r;
  }
cout << cnt;`, (v) => { let [e, k] = [0, 0]; for (const [l, q] of [...v].sort((x, y) => x[1] - y[1])) if (l >= e) [e, k] = [q, k + 1]; return k }, (v) => { let [e, k] = [0, 0]; for (const [l, q] of [...v].sort((x, y) => x[0] - y[0] || x[1] - y[1])) if (l >= e) [e, k] = [q, k + 1]; return k }),
  hack('carpet-in-carpet', 'Carpet in a carpet', 'Intervals', 2, 'Each pair is a carpet on the floor from l to r. Print how many meters of floor are covered.', pairs(30), c`int n; cin >> n;
vector<pair<int, int>> v(n);
for (auto& [l, r] : v) cin >> l >> r;
sort(v.begin(), v.end());
int end = 0, s = 0;
for (auto [l, r] : v) {
  s += max(0, r - max(l, end));
  end = r;
}
cout << s;`, (v) => span(0, 30).filter((t) => v.some(([l, q]) => l <= t && t < q)).length, (v) => { let [e, s] = [0, 0]; for (const [l, q] of [...v].sort((x, y) => x[0] - y[0] || x[1] - y[1])) { s += Math.max(0, q - Math.max(l, e)); e = q } return s }),
  hack('touching-times', 'Touching times', 'Intervals', 0, 'Two shops are open from hour a to b and from hour c to d, with both ends counted. The input always has a <= b and c <= d. Print YES if there is an hour when both are open.', { ...few(['a', 0, 23], ['b', 0, 23], ['c', 0, 23], ['d', 0, 23]), format: 'a, b, c, d from 0 to 23, with a <= b and c <= d.', check: (d) => few(['a', 0, 23], ['b', 0, 23], ['c', 0, 23], ['d', 0, 23]).check(d) || (d[0] > d[1] ? 'a must not be bigger than b.' : d[2] > d[3] ? 'c must not be bigger than d.' : ''), random: (r) => [...up(list(r, 2, 0, 12)), ...up(list(r, 2, 0, 12))] }, c`int a, b, c, d;
cin >> a >> b >> c >> d;
bool ok = a < d && c < b;
cout << (ok ? "YES" : "NO");`, (a, b, d, e) => say(a <= e && d <= b), (a, b, d, e) => say(a < e && d < b)),

  // Search and grids
  hack('some-place-not-first', 'Some place, not first', 'Binary search', 2, 'The list is sorted. Print the first index where x stands, or -1. Indexes start at 0.', { ...row(1, 9, 1, 8, [['x', 1, 9]]), format: 'n, then n numbers from 1 to 9 in sorted order, then x from 1 to 9. n is from 1 to 8.', check: (d) => row(1, 9, 1, 8, [['x', 1, 9]]).check(d) || (d.slice(1, d[0] + 1).some((y, i, a) => i && y < a[i - 1]) ? 'The list must be sorted.' : ''), random: (r) => { const n = r(1, 8); return [n, ...up(list(r, n, 1, 9)), r(1, 9)] } }, c`${start}int x, l = 0, r = n - 1, ans = -1;
cin >> x;
while (l <= r && ans == -1) {
  int m = (l + r) / 2;
  if (a[m] == x) ans = m;
  else if (a[m] < x) l = m + 1;
  else r = m - 1;
}
cout << ans;`, (a, x) => a.indexOf(x), (a, x) => { let [l, h] = [0, a.length - 1]; while (l <= h) { const m = div(l + h, 2); if (a[m] === x) return m; a[m] < x ? (l = m + 1) : (h = m - 1) } return -1 }),
  hack('pointers-in-chaos', 'Pointers in chaos', 'Two pointers', 1, 'Print YES if two numbers at different places have sum k. The list can be in any order.', row(1, 20, 2, 8, [['k', 2, 40]]), c`${start}int k, l = 0, r = n - 1;
cin >> k;
while (l < r && a[l] + a[r] != k) {
  if (a[l] + a[r] < k) l++;
  else r--;
}
cout << (l < r ? "YES" : "NO");`, (a, k) => say(a.some((x, i) => a.slice(0, i).includes(k - x))), (a, k) => { let [l, h] = [0, a.length - 1]; while (l < h && a[l] + a[h] !== k) a[l] + a[h] < k ? l++ : h--; return say(l < h) }),
  hack('horse-or-not', 'Horse or not', 'Grids', 1, 'A chess knight moves 2 cells in one direction and 1 cell to the side. Print YES if it can jump from (a, b) to (c, d) in one move.', few(['a', 1, 8], ['b', 1, 8], ['c', 1, 8], ['d', 1, 8]), c`int a, b, c, d;
cin >> a >> b >> c >> d;
bool ok = abs(a - c) + abs(b - d) == 3;
cout << (ok ? "YES" : "NO");`, (a, b, d, e) => say(Math.abs(a - d) * Math.abs(b - e) === 2), (a, b, d, e) => say(Math.abs(a - d) + Math.abs(b - e) === 3)),
  hack('one-diagonal-short', 'One diagonal short', 'Grids', 1, 'A queen stands at row a, column b. Print YES if row c, column d is in her row, her column or on one of her diagonals.', few(['a', 1, 8], ['b', 1, 8], ['c', 1, 8], ['d', 1, 8]), c`int a, b, c, d;
cin >> a >> b >> c >> d;
bool ok = a == c || b == d || a - b == c - d;
cout << (ok ? "YES" : "NO");`, (a, b, d, e) => say(a === d || b === e || Math.abs(a - d) === Math.abs(b - e)), (a, b, d, e) => say(a === d || b === e || a - b === d - e)),
  hack('view-from-the-left', 'View from the left', 'Stacks and queues', 1, 'You look at towers from the left. You see a tower if it is higher than all towers before it. The first one is always seen. Print how many you see.', row(1, 20), c`${start}int cnt = 1;
for (int i = 1; i < n; i++)
  if (a[i] > a[i - 1]) cnt++;
cout << cnt;`, (a) => a.filter((x, i) => a.slice(0, i).every((y) => y < x)).length, (a) => 1 + a.filter((x, i) => i && x > a[i - 1]).length),
  hack('window-from-zero', 'Window from zero', 'Two pointers', 1, 'Print the biggest sum of three numbers in a row.', row(-20, 20, 3), c`${start}int s = 0, best = 0;
for (int i = 0; i < n; i++) {
  s += a[i];
  if (i >= 3) s -= a[i - 3];
  if (i >= 2) best = max(best, s);
}
cout << best;`, (a) => Math.max(...span(2, a.length - 1).map((i) => a[i] + a[i - 1] + a[i - 2])), (a) => Math.max(0, ...span(2, a.length - 1).map((i) => a[i] + a[i - 1] + a[i - 2]))),
]
