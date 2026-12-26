import { animals, bits, c, chars, div, few, gcd, list, mix, one, quote, some, span, sum, until, up } from './ask-help.js'

export const texts = [
  // Loops
  ['skip-the-threes', 'Skip the threes', 'Loops', 0, (r) => {
    const [a, n] = [r(1, 4), r(7, 11)]
    return [c`int s = 0;
for (int i = ${a}; i <= ${n}; i++) {
  if (i % 3 == 0) continue;
  s += i;
}
cout << s;`, sum(span(a, n).filter((i) => i % 3))]
  }],
  ['full-bucket', 'Full bucket', 'Loops', 0, (r) => {
    const [a, k] = [list(r, 6, 2, 9), r(12, 22)]
    let [i, s] = [0, 0]
    while (i < 6 && s < k) s += a[i++]
    return [c`vector<int> a = {${a}};
int i = 0, s = 0;
while (i < 6 && s < ${k}) {
  s += a[i];
  i++;
}
cout << i << ' ' << s;`, i + ' ' + s]
  }],
  ['long-way-down', 'Long way down', 'Loops', 0, (r) => {
    const [a, b] = [r(13, 27), r(5, 8)]
    let o = ''
    for (let i = a; i > 0; i -= b) o += i + ' '
    return [c`for (int i = ${a}; i > 0; i -= ${b})
  cout << i << ' ';`, o.trim()]
  }],
  ['running-at-each-other', 'Running at each other', 'Loops', 0, (r) => {
    const [a, b, x, y] = [r(0, 5), r(20, 35), r(2, 4), r(1, 5)]
    let [p, q] = [a, b]
    while (p < q) [p, q] = [p + x, q - y]
    return [c`int a = ${a}, b = ${b};
while (a < b) {
  a += ${x};
  b -= ${y};
}
cout << a << ' ' << b;`, p + ' ' + q]
  }],
  ['checker-triangle', 'Checker triangle', 'Loops', 1, (r) => {
    const [n, k, z] = [r(4, 7), r(2, 4), r(1, 2)]
    let s = 0
    for (let i = 1; i <= n; i++) for (let j = 1; j <= i; j++) if ((i + z * j) % k === 0) s++
    return [c`int cnt = 0;
for (int i = 1; i <= ${n}; i++)
  for (int j = 1; j <= i; j++)
    if ((i + ${z > 1 ? '2 * ' : ''}j) % ${k} == 0) cnt++;
cout << cnt;`, s]
  }],
  ['sneaky-jump', 'Sneaky jump', 'Loops', 1, (r) => {
    const [n, m, k] = [r(9, 18), r(3, 5), r(1, 3)]
    let s = 0
    for (let i = 0; i < n; i++) {
      s++
      if (i % m === 1) i += k
    }
    return [c`int cnt = 0;
for (int i = 0; i < ${n}; i++) {
  cnt++;
  if (i % ${m} == 1) i += ${k};
}
cout << cnt;`, s]
  }],
  ['last-one-standing', 'Last one standing', 'Loops', 0, (r) => {
    const n = until(() => r(18, 60), (x) => span(2, x - 1).some((d) => x % d === 0))
    return [c`int last = 0;
for (int i = 1; i < ${n}; i++)
  if (${n} % i == 0) last = i;
cout << last;`, span(1, n - 1).filter((i) => n % i === 0).at(-1)]
  }],
  ['up-and-down-number', 'Up and down number', 'Loops', 1, (r) => {
    const n = r(5, 30)
    let x = n
    for (let i = 0; i < 5; i++) x = x % 2 ? 3 * x + 1 : x / 2
    return [c`int x = ${n};
for (int i = 0; i < 5; i++) {
  if (x % 2 == 0) x /= 2;
  else x = 3 * x + 1;
}
cout << x;`, x]
  }],
  ['swap-dance', 'Swap dance', 'Loops', 1, (r) => {
    let [a, b] = [r(1, 9), r(10, 19)]
    const [n, x, y] = [r(3, 5), a, b]
    for (let i = 0; i < n; i++) [a, b] = [b, a + 1]
    return [c`int a = ${x}, b = ${y};
for (int i = 0; i < ${n}; i++) {
  a++;
  swap(a, b);
}
cout << a << ' ' << b;`, a + ' ' + b]
  }],
  ['which-loop-breaks', 'Which loop breaks?', 'Loops', 1, (r) => {
    const [n, m, k] = [r(3, 5), r(4, 6), r(4, 9)]
    let s = 0
    for (let i = 1; i <= n; i++)
      for (let j = 1; j <= m; j++) {
        if (i * j > k) break
        s++
      }
    return [c`int cnt = 0;
for (int i = 1; i <= ${n}; i++)
  for (int j = 1; j <= ${m}; j++) {
    if (i * j > ${k}) break;
    cnt++;
  }
cout << cnt;`, s]
  }],
  ['shrinking-gap', 'Shrinking gap', 'Loops', 1, (r) => {
    const [n, x, y] = [r(9, 18), r(1, 2), r(1, 3)]
    let s = 0
    for (let i = 0, j = n; i < j; i += x, j -= y) s += j - i
    return [c`int s = 0;
for (int i = 0, j = ${n}; i < j; i += ${x}, j -= ${y})
  s += j - i;
cout << s;`, s]
  }],
  ['before-or-after', 'Before or after', 'Loops', 0, (r) => {
    const [a, k] = [r(3, 20), r(2, 9)]
    return [c`int a = ${a};
int b = a++ + ${k};
int d = ++a;
cout << a << ' ' << b << ' ' << d;`, `${a + 2} ${a + k} ${a + 2}`]
  }],
  ['one-last-step', 'One last step', 'Loops', 1, (r) => {
    const [a, k] = [r(6, 15), r(1, 5)]
    return [c`int n = ${a}, cnt = 0;
while (n-- > ${k}) cnt++;
cout << n << ' ' << cnt;`, k - 1 + ' ' + (a - k)]
  }],
  ['do-it-first', 'Do it first', 'Loops', 1, (r) => {
    const [a, k, m] = [r(5, 30), r(4, 22), r(2, 3)]
    let [x, s] = [a, 0]
    do {
      x *= m
      s++
    } while (x < k * 6)
    return [c`int x = ${a}, cnt = 0;
do {
  x *= ${m};
  cnt++;
} while (x < ${k * 6});
cout << x << ' ' << cnt;`, x + ' ' + s]
  }],
  ['growing-steps', 'Growing steps', 'Loops', 1, (r) => {
    const [n, k] = [r(12, 45), r(1, 3)]
    let [x, d] = [0, k]
    while (x + d <= n) x += d++
    return [c`int x = 0, d = ${k};
while (x + d <= ${n}) {
  x += d;
  d++;
}
cout << x << ' ' << d;`, x + ' ' + d]
  }],

  // Math
  ['digit-smoothie', 'Digit smoothie', 'Math', 0, (r) => {
    const n = r(1234, 98765)
    return [c`int x = ${n}, s = 0;
while (x > 0) {
  s += x % 10;
  x /= 10;
}
cout << s;`, sum([...String(n)].map(Number))]
  }],
  ['mirror-number', 'Mirror number', 'Math', 1, (r) => {
    const n = r(123, 9876)
    return [c`int x = ${n}, y = 0;
while (x > 0) {
  y = y * 10 + x % 10;
  x /= 10;
}
cout << y + 1;`, Number([...String(n)].reverse().join('')) + 1]
  }],
  ['chasing-the-rest', 'Chasing the rest', 'Math', 1, (r) => {
    const [g, a, b] = [r(2, 9), r(3, 9), r(3, 9)]
    return [c`int a = ${g * a}, b = ${g * b};
while (b > 0) {
  int t = a % b;
  a = b;
  b = t;
}
cout << a;`, gcd(g * a, g * b)]
  }],
  ['order-of-cuts', 'Order of cuts', 'Math', 0, (r) => {
    const [a, b, k] = [r(11, 39), r(3, 6), r(3, 8)]
    return [c`int a = ${a}, b = ${b}, k = ${k};
cout << a / b * k << ' ' << a * k / b;`, div(a, b) * k + ' ' + div(a * k, b)]
  }],
  ['below-zero', 'Below zero', 'Math', 1, (r) => {
    const [a, m] = [r(8, 40), r(3, 7)]
    return [c`int a = -${a}, m = ${m};
cout << a / m << ' ' << a % m << ' ' << (a % m + m) % m;`, `${-div(a, m)} ${-(a % m) || 0} ${(m - (a % m)) % m}`]
  }],
  ['enough-boxes', 'Enough boxes', 'Math', 0, (r) => {
    const [k, a] = [r(4, 9), r(20, 70)]
    return [c`int eggs = ${a}, box = ${k};
int cnt = (eggs + box - 1) / box;
cout << cnt << ' ' << cnt * box - eggs;`, `${Math.ceil(a / k)} ${Math.ceil(a / k) * k - a}`]
  }],
  ['alien-digits', 'Alien digits', 'Math', 1, (r) => {
    const [n, b] = [r(20, 99), r(3, 5)]
    return [c`int x = ${n};
string s;
while (x > 0) {
  s = char('0' + x % ${b}) + s;
  x /= ${b};
}
cout << s;`, n.toString(b)]
  }],
  ['broken-clock', 'Broken clock', 'Math', 1, (r) => {
    const [h, m, k] = [r(18, 23), r(10, 59), r(90, 500)]
    const t = (h * 60 + m + k) % 1440
    return [c`int h = ${h}, m = ${m};
int t = (h * 60 + m + ${k}) % (24 * 60);
cout << t / 60 << ' ' << t % 60;`, div(t, 60) + ' ' + (t % 60)]
  }],
  ['divisor-party', 'Divisor party', 'Math', 1, (r) => {
    const n = one(r, [12, 16, 18, 20, 24, 25, 27, 28, 30, 32, 36, 40, 42, 44, 45, 48, 49, 50, 54, 56, 60, 63, 64, 66, 70, 72, 75, 80, 81])
    return [c`int n = ${n}, cnt = 0;
for (int i = 1; i * i <= n; i++)
  if (n % i == 0) {
    cnt++;
    if (i * i != n) cnt++;
  }
cout << cnt;`, span(1, n).filter((i) => n % i === 0).length]
  }],
  ['peel-the-factors', 'Peel the factors', 'Math', 1, (r) => {
    const n = until(() => r(24, 180), (x) => [2, 3, 5, 7].filter((p) => x % p === 0).length > 1)
    let [x, o] = [n, '']
    for (let p = 2; p <= x; p++)
      while (x % p === 0) {
        o += p + ' '
        x /= p
      }
    return [c`int x = ${n};
for (int p = 2; p <= x; p++)
  while (x % p == 0) {
    cout << p << ' ';
    x /= p;
  }`, o.trim()]
  }],
  ['last-digit-spin', 'Last digit spin', 'Math', 1, (r) => {
    const [a, n] = [one(r, [2, 3, 4, 7, 8, 9]), r(6, 25)]
    let x = 1
    for (let i = 0; i < n; i++) x = (x * a) % 10
    return [c`int x = 1;
for (int i = 0; i < ${n}; i++)
  x = x * ${a} % 10;
cout << x;`, x]
  }],
  ['snap-to-grid', 'Snap to grid', 'Math', 1, (r) => {
    const [a, k] = [r(21, 98), one(r, [4, 6, 8, 10])]
    return [c`int x = ${a}, k = ${k};
int a = x / k * k;
int b = (x + k / 2) / k * k;
cout << a << ' ' << b;`, `${div(a, k) * k} ${div(a + k / 2, k) * k}`]
  }],
  ['tiny-counter', 'Tiny counter', 'Edge cases', 1, (r) => {
    const [a, b] = [r(200, 255), r(40, 120)]
    return [c`// unsigned char holds 0 to 255
unsigned char x = ${a};
x += ${b};
cout << (int)x;`, (a + b) % 256]
  }],
  ['the-empty-trap', 'The empty trap', 'Edge cases', 2, (r) => {
    const k = r(2, 6)
    const n = one(r, [k, k, k + r(1, 3), r(1, k - 1)])
    return [c`// size() has an unsigned type, it is never negative
vector<int> a(${n});
cout << (a.size() - ${k} > 0) << ' ';
cout << ((int)a.size() - ${k} > 0);`, `${+(n !== k)} ${+(n > k)}`]
  }],
  ['cut-the-tail', 'Cut the tail', 'Edge cases', 1, (r) => {
    const [a, b] = [r(5, 40), one(r, [2, 4, 5, 8])]
    return [c`int a = ${a}, b = ${b};
double x = a / b;
double y = 1.0 * a / b;
cout << x << ' ' << y;`, `${div(a, b)} ${a / b}`]
  }],
  ['share-the-loot', 'Share the loot', 'Math', 0, (r) => {
    const k = r(7, 12)
    const a = r(20, (k * (k + 1)) / 2 - 1)
    return [c`int gold = ${a}, team = ${k};
while (gold >= team) {
  gold -= team;
  team--;
}
cout << gold << ' ' << team;`, (() => { let [g, t] = [a, k]; while (g >= t) g -= t--; return g + ' ' + t })(), 'Each round every member takes one coin, then one member leaves. What does this print?']
  }],

  // Strings
  ['secret-shift', 'Secret shift', 'Strings', 1, (r) => {
    const [s, k] = [one(r, animals), r(2, 9)]
    return [c`string s = "${s}";
for (char& x : s)
  x = 'a' + (x - 'a' + ${k}) % 26;
cout << s;`, [...s].map((x) => String.fromCharCode(97 + ((x.charCodeAt(0) - 97 + k) % 26))).join(''), 'The alphabet is abcdefghijklmnopqrstuvwxyz. What does this print?']
  }],
  ['squeeze-the-string', 'Squeeze the string', 'Strings', 1, (r) => {
    const s = until(() => 'xyzw'.slice(0, r(3, 4)).split('').map((x) => x.repeat(r(1, 4))).join(''), (x) => x.length > 5)
    return [c`string s = "${s}", t;
int i = 0;
while (i < s.size()) {
  int j = i;
  while (j < s.size() && s[j] == s[i]) j++;
  t += s[i] + to_string(j - i);
  i = j;
}
cout << t;`, s.replace(/(.)\1*/g, (x) => x[0] + x.length)]
  }],
  ['word-scissors', 'Word scissors', 'Strings', 0, (r) => {
    const s = one(r, animals.filter((x) => x.length > 4))
    const [a, b] = [r(1, 2), r(1, 2)]
    return [c`string s = "${s}";
cout << s.substr(${a}, ${b + 1}) << ' ' << s.substr(${a + b});`, s.substr(a, b + 1) + ' ' + s.slice(a + b)]
  }],
  ['nine-beats-ten', 'Nine beats ten', 'Strings', 1, (r) => {
    const a = until(() => [r(2, 9), r(10, 99), r(100, 999)], (x) => new Set(x.map((y) => String(y)[0])).size === 3)
    const b = mix(r, a)
    return [c`string a = "${b[0]}", b = "${b[1]}", d = "${b[2]}";
cout << max(a, max(b, d)) << ' ' << min(a, min(b, d));`, (() => { const s = b.map(String).sort(); return s[2] + ' ' + s[0] })()]
  }],
  ['no-vowels-allowed', 'No vowels allowed', 'Strings', 0, (r) => {
    const s = few(r, animals, 2).join('')
    return [c`string s = "${s}", t, v = "aeiou";
for (char x : s)
  if (v.find(x) == string::npos) t += x;
cout << t;`, s.replace(/[aeiou]/g, '')]
  }],
  ['digits-in-the-noise', 'Digits in the noise', 'Strings', 0, (r) => {
    const s = until(() => chars(r, 9, 'abcxyz123456789'), (x) => /\d.*\d.*\d/.test(x))
    return [c`string s = "${s}";
int t = 0;
for (char x : s)
  if (x >= '0' && x <= '9') t += x - '0';
cout << t;`, sum([...s].filter((x) => x >= '0' && x <= '9').map(Number))]
  }],
  ['cut-the-deck', 'Cut the deck', 'Strings', 0, (r) => {
    const [s, k] = [chars(r, 1, 'ABCDE') + mix(r, 'FGHJKLM'.split('')).join('').slice(0, 5), r(2, 4)]
    return [c`string s = "${s}";
for (int i = 0; i < 2; i++)
  s = s.substr(${k}) + s.substr(0, ${k});
cout << s;`, (() => { let x = s; for (let i = 0; i < 2; i++) x = x.slice(k) + x.slice(0, k); return x })()]
  }],
  ['plus-means-glue', 'Plus means glue', 'Strings', 0, (r) => {
    const [a, b, d] = [r(2, 60), r(2, 60), r(1, 9)]
    return [c`int a = ${a}, b = ${b};
cout << a + b << ' ' << to_string(a) + to_string(b + ${d});`, `${a + b} ${a}${b + d}`]
  }],
  ['find-the-pair-ab', 'Find the pair', 'Strings', 2, (r) => {
    const s = until(() => chars(r, 9, 'aabbc'), (x) => /a.*b.*a.*b/.test(x))
    let [a, t] = [0, 0]
    for (const x of s) {
      if (x === 'a') a++
      if (x === 'b') t += a
    }
    return [c`string s = "${s}";
int a = 0, cnt = 0;
for (char x : s) {
  if (x == 'a') a++;
  if (x == 'b') cnt += a;
}
cout << cnt;`, t]
  }],
  ['deep-brackets', 'Deep brackets', 'Strings', 1, (r) => {
    let [s, d, n] = ['', 0, 0]
    while (s.length < 14 - d) {
      const go = !d || (d < 5 && r(0, 2) > 0)
      s += go ? '(' : ')'
      d += go ? 1 : -1
      n = Math.max(n, d)
    }
    s += ')'.repeat(d)
    let [k, x] = [0, 0]
    for (const y of s) {
      x += y === '(' ? 1 : -1
      if (x === 0) k++
    }
    return [c`string s = "${s}";
int d = 0, best = 0, cnt = 0;
for (char x : s) {
  if (x == '(') d++;
  else d--;
  best = max(best, d);
  if (d == 0) cnt++;
}
cout << best << ' ' << cnt;`, n + ' ' + k]
  }],
  ['shout-the-middle', 'Shout the middle', 'Strings', 0, (r) => {
    const [s, a, b] = [one(r, animals.filter((x) => x.length > 4)), r(0, 1), r(1, 3)]
    return [c`string s = "${s}";
for (int i = ${a}; i <= ${a + b}; i++)
  s[i] = toupper(s[i]);
cout << s;`, s.slice(0, a) + s.slice(a, a + b + 1).toUpperCase() + s.slice(a + b + 1)]
  }],
  ['letter-surgery', 'Letter surgery', 'Strings', 1, (r) => {
    const s = one(r, animals.filter((x) => x.length > 4))
    const [a, b, d, x] = [r(0, 2), r(1, 2), r(0, 2), one(r, ['ZZ', 'O', 'XY', 'HI'])]
    let t = s.slice(0, a) + s.slice(a + b)
    t = t.slice(0, d) + x + t.slice(d)
    return [c`string s = "${s}";
s.erase(${a}, ${b});
s.insert(${d}, "${x}");
cout << s << ' ' << s.size();`, t + ' ' + t.length]
  }],
  ['echo-neighbors', 'Echo neighbors', 'Strings', 1, (r) => {
    const s = until(() => chars(r, 9, 'aabbn'), (x) => /(.)\1/.test(x))
    return [c`string s = "${s}", t;
for (char x : s)
  if (t.empty() || t.back() != x) t += x;
cout << t << ' ' << s.size() - t.size();`, (() => { const t = s.replace(/(.)\1+/g, '$1'); return t + ' ' + (s.length - t.length) })()]
  }],
  ['popping-twins', 'Popping twins', 'Strings', 2, (r) => {
    const s = until(() => chars(r, 8, 'aabbcd'), (x) => /(.)\1/.test(x))
    const t = []
    for (const x of s) t.at(-1) === x ? t.pop() : t.push(x)
    t.push('!')
    return [c`string s = "${s}", t;
for (char x : s) {
  if (t.size() && t.back() == x) t.pop_back();
  else t += x;
}
cout << t << '!';`, t.join('')]
  }],
  ['wide-mirror', 'Wide mirror', 'Strings', 2, (r) => {
    const h = chars(r, r(1, 3), 'abc')
    const s = chars(r, 2, 'xyab') + h + one(r, ['', 'z']) + [...h].reverse().join('') + chars(r, 2, 'xyab')
    let best = 0
    for (let i = 0; i < s.length; i++) {
      let k = 0
      while (i - k >= 0 && i + k < s.length && s[i - k] === s[i + k]) k++
      best = Math.max(best, 2 * k - 1)
    }
    return [c`string s = "${s}";
int n = s.size(), best = 0;
for (int i = 0; i < n; i++) {
  int k = 0;
  while (i - k >= 0 && i + k < n && s[i - k] == s[i + k])
    k++;
  best = max(best, 2 * k - 1);
}
cout << best;`, best]
  }],
  ['ladder-of-letters', 'Ladder of letters', 'Strings', 1, (r) => {
    const s = chars(r, 1, 'bcdmn') + chars(r, 7, 'aceghkmprtz')
    let t = s[0]
    for (const x of s) if (x > t.at(-1)) t += x
    return [c`string s = "${s}";
string t = s.substr(0, 1);
for (char x : s)
  if (x > t.back()) t += x;
cout << t;`, t]
  }],
  ['number-or-letter', 'Number or letter', 'Strings', 1, (r) => {
    const [a, b] = [r(3, 20), r(1, 5)]
    return [c`char x = 'a' + ${a};
char y = x + ${b};
cout << x << y << ' ' << y - 'a' << ' ' << y - x;`, `${String.fromCharCode(97 + a)}${String.fromCharCode(97 + a + b)} ${a + b} ${b}`, 'The alphabet is abcdefghijklmnopqrstuvwxyz. What does this print?']
  }],
  ['weave-two-words', 'Weave two words', 'Strings', 0, (r) => {
    const [a, b] = few(r, animals.filter((x) => x.length > 3 && x.length < 7), 2)
    const n = Math.min(a.length, b.length)
    return [c`string a = "${a}", b = "${b}", t;
int n = min(a.size(), b.size());
for (int i = 0; i < n; i++)
  t += i % 2 ? b[i] : a[i];
cout << t;`, span(0, n - 1).map((i) => (i % 2 ? b[i] : a[i])).join('')]
  }],

  // Sorting
  ['one-bubble', 'One bubble', 'Sorting', 0, (r) => {
    const a = until(() => some(r, 6, 1, 9), (x) => x[0] !== 9 && x[5] !== 9)
    const b = [...a]
    for (let i = 0; i < 5; i++) if (b[i] > b[i + 1]) [b[i], b[i + 1]] = [b[i + 1], b[i]]
    return [c`vector<int> a = {${a}};
for (int i = 0; i + 1 < 6; i++)
  if (a[i] > a[i + 1]) swap(a[i], a[i + 1]);
for (int x : a) cout << x << ' ';`, b.join(' ')]
  }],
  ['two-picks', 'Two picks', 'Sorting', 1, (r) => {
    const a = some(r, 6, 1, 20)
    const b = [...a]
    for (let i = 0; i < 2; i++) {
      const j = b.indexOf(Math.min(...b.slice(i)))
      ;[b[i], b[j]] = [b[j], b[i]]
    }
    return [c`vector<int> a = {${a}};
for (int i = 0; i < 2; i++) {
  int m = i;
  for (int j = i; j < 6; j++)
    if (a[j] < a[m]) m = j;
  swap(a[i], a[m]);
}
for (int x : a) cout << x << ' ';`, b.join(' ')]
  }],
  ['swap-meter', 'Swap meter', 'Sorting', 1, (r) => {
    const a = some(r, 5, 1, 9)
    let k = 0
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (a[i] > a[j]) k++
    return [c`vector<int> a = {${a}};
int cnt = 0;
for (int i = 1; i < 5; i++)
  for (int j = i; j > 0 && a[j] < a[j - 1]; j--) {
    swap(a[j], a[j - 1]);
    cnt++;
  }
cout << cnt;`, k]
  }],
  ['last-digit-race', 'Last digit race', 'Sorting', 1, (r) => {
    const a = until(() => some(r, 5, 10, 99), (x) => new Set(x.map((y) => y % 10)).size === 5)
    return [c`vector<int> a = {${a}};
sort(a.begin(), a.end(), [](int x, int y) {
  return x % 10 < y % 10;
});
for (int x : a) cout << x << ' ';`, [...a].sort((x, y) => (x % 10) - (y % 10)).join(' ')]
  }],
  ['ties-keep-their-place', 'Ties keep their place', 'Sorting', 2, (r) => {
    const a = until(() => some(r, 6, 1, 12), (x) => new Set(x.map((y) => y % 3)).size === 3 && x.join() !== up(x).join())
    return [c`// stable_sort keeps equal items in their old order
vector<int> a = {${a}};
stable_sort(a.begin(), a.end(), [](int x, int y) {
  return x % 3 < y % 3;
});
for (int x : a) cout << x << ' ';`, [0, 1, 2].flatMap((k) => a.filter((x) => x % 3 === k)).join(' ')]
  }],
  ['close-to-zero', 'Close to zero', 'Sorting', 1, (r) => {
    const a = some(r, 5, 1, 15).map((x) => (r(0, 1) ? x : -x))
    return [c`vector<int> a = {${a}};
sort(a.begin(), a.end(), [](int x, int y) {
  return abs(x) < abs(y);
});
cout << a[0] << ' ' << a[4];`, (() => { const b = [...a].sort((x, y) => Math.abs(x) - Math.abs(y)); return b[0] + ' ' + b[4] })()]
  }],
  ['pivot-parade', 'Pivot parade', 'Sorting', 2, (r) => {
    const a = some(r, 6, 1, 20)
    const b = [...a]
    let k = 0
    for (let i = 0; i < 5; i++) if (b[i] < b[5]) {
      ;[b[i], b[k]] = [b[k], b[i]]
      k++
    }
    ;[b[k], b[5]] = [b[5], b[k]]
    return [c`vector<int> a = {${a}};
int k = 0;
for (int i = 0; i < 5; i++)
  if (a[i] < a[5]) {
    swap(a[i], a[k]);
    k++;
  }
swap(a[k], a[5]);
for (int x : a) cout << x << ' ';`, b.join(' ')]
  }],
  ['bucket-line', 'Bucket line', 'Sorting', 1, (r) => {
    const a = list(r, 8, 0, 4)
    const n = span(0, 4).map((x) => a.filter((y) => y === x).length)
    return [c`vector<int> a = {${a}};
vector<int> cnt(5);
for (int x : a) cnt[x]++;
for (int x = 4; x >= 0; x--)
  cout << cnt[x] << (x ? " " : "");`, n.reverse().join(' ')]
  }],
  ['pairs-in-line', 'Pairs in line', 'Sorting', 1, (r) => {
    const x = some(r, 2, 1, 5)
    const y = some(r, 4, 1, 9)
    const p = mix(r, [[x[0], y[0]], [x[0], y[1]], [x[1], y[2]], [x[1], y[3]]])
    const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1])
    return [c`vector<pair<int, int>> a = {${p.map((q) => `{${q.join(', ')}}`)}};
sort(a.begin(), a.end());
for (auto [x, y] : a) cout << y << ' ';`, s.map((q) => q[1]).join(' ')]
  }],
  ['short-words-first', 'Short words first', 'Sorting', 1, (r) => {
    const a = until(() => few(r, animals, 4), (x) => new Set(x.map((y) => y.length)).size === 3)
    const b = [...a].sort((x, y) => x.length - y.length || (x < y ? -1 : 1))
    return [c`vector<string> a = {${quote(a)}};
sort(a.begin(), a.end(), [](string x, string y) {
  if (x.size() != y.size()) return x.size() < y.size();
  return x < y;
});
cout << a[1] << ' ' << a[2];`, b[1] + ' ' + b[2]]
  }],
  ['twins-removed', 'Twins removed', 'Sorting', 1, (r) => {
    const a = until(() => list(r, 8, 1, 9), (x) => new Set(x).size > 3 && new Set(x).size < 8)
    const b = up([...new Set(a)])
    return [c`vector<int> a = {${a}};
sort(a.begin(), a.end());
a.erase(unique(a.begin(), a.end()), a.end());
cout << a.size() << ' ' << a[2];`, b.length + ' ' + b[2]]
  }],
  ['where-did-i-land', 'Where did I land?', 'Sorting', 1, (r) => {
    const a = some(r, 5, 1, 30)
    return [c`vector<int> a = {${a}};
for (int x : a) {
  int cnt = 1;
  for (int y : a) cnt += y < x;
  cout << cnt << ' ';
}`, a.map((x) => 1 + a.filter((y) => y < x).length).join(' ')]
  }],
  ['odd-side-even-side', 'Odd side, even side', 'Sorting', 2, (r) => {
    const a = until(() => some(r, 6, 1, 20), (x) => x.filter((y) => y % 2).length % 6 > 1)
    return [c`vector<int> a = {${a}};
sort(a.begin(), a.end(), [](int x, int y) {
  if (x % 2 != y % 2) return x % 2 > y % 2;
  if (x % 2) return x < y;
  return x > y;
});
for (int x : a) cout << x << ' ';`, [...up(a).filter((x) => x % 2), ...up(a).filter((x) => x % 2 === 0).reverse()].join(' ')]
  }],
  ['half-sorted', 'Half sorted', 'Sorting', 0, (r) => {
    const [a, k] = [some(r, 6, 1, 20), r(1, 3)]
    return [c`vector<int> a = {${a}};
sort(a.begin() + ${k}, a.end());
for (int x : a) cout << x << ' ';`, [...a.slice(0, k), ...up(a.slice(k))].join(' ')]
  }],
  ['middle-child', 'Middle child', 'Sorting', 1, (r) => {
    const a = list(r, 7, 1, 40)
    const s = up(a)
    return [c`vector<int> a = {${a}};
sort(a.begin(), a.end());
int m = a[7 / 2], d = 0;
for (int x : a) d = max(d, abs(x - m));
cout << m << ' ' << d;`, s[3] + ' ' + Math.max(s[6] - s[3], s[3] - s[0])]
  }],
  ['upside-down-letters', 'Capital letters first', 'Sorting', 1, (r) => {
    const s = until(() => chars(r, 6, 'abcdeABCDE'), (x) => new Set(x).size === 6 && /[a-e].*[A-E]/.test(x))
    return [c`// 'A' to 'Z' come before 'a' to 'z'
string s = "${s}";
sort(s.begin(), s.end());
cout << s;`, [...s].sort().join('')]
  }],

  // Bits
  ['count-the-lamps', 'Count the lamps', 'Bits', 0, (r) => {
    const n = r(11, 120)
    return [c`int x = ${n}, cnt = 0;
while (x > 0) {
  cnt += x & 1;
  x >>= 1;
}
cout << cnt;`, bits(n)]
  }],
  ['peel-the-low-bit', 'Peel the low bit', 'Bits', 1, (r) => {
    const n = until(() => r(20, 127), (x) => bits(x) > 2 && bits(x) < 6)
    let [x, o] = [n, []]
    while (x) {
      o.push(x)
      x &= x - 1
    }
    return [c`int x = ${n};
while (x > 0) {
  cout << x << ' ';
  x &= x - 1;
}`, o.join(' ')]
  }],
  ['switch-board', 'Switch board', 'Bits', 1, (r) => {
    const a = list(r, 4, 0, 4)
    const n = r(1, 31)
    return [c`int x = ${n};
for (int i : {${a}}) x ^= 1 << i;
cout << x;`, a.reduce((x, i) => x ^ (1 << i), n)]
  }],
  ['mask-shopping', 'Mask shopping', 'Bits', 1, (r) => {
    const [a, m] = [list(r, 5, 2, 20), r(5, 30)]
    return [c`vector<int> a = {${a}};
int m = ${m}, s = 0;
for (int i = 0; i < 5; i++)
  if (m >> i & 1) s += a[i];
cout << s;`, sum(a.filter((_, i) => (m >> i) & 1))]
  }],
  ['lonely-number', 'Lonely number', 'Bits', 0, (r) => {
    const b = some(r, 4, 1, 15)
    const a = mix(r, [...b, ...b.slice(1)])
    return [c`vector<int> a = {${a}};
int x = 0;
for (int y : a) x ^= y;
cout << x;`, b[0]]
  }],
  ['bit-string', 'Bit string', 'Bits', 0, (r) => {
    const n = r(16, 63)
    return [c`int x = ${n};
for (int i = 5; i >= 0; i--)
  cout << (x >> i & 1);`, n.toString(2).padStart(6, '0')]
  }],
  ['set-and-clear', 'Set and clear', 'Bits', 2, (r) => {
    const [n, a, b] = [r(8, 60), r(0, 4), r(1, 4)]
    return [c`int x = ${n};
x |= 1 << ${a};
cout << x << ' ';
x &= ~(1 << ${b});
cout << x;`, (n | (1 << a)) + ' ' + ((n | (1 << a)) & ~(1 << b))]
  }],
  ['biggest-pair-xor', 'Biggest pair xor', 'Bits', 2, (r) => {
    const a = some(r, 4, 1, 15)
    return [c`vector<int> a = {${a}};
int best = 0;
for (int x : a)
  for (int y : a) best = max(best, x ^ y);
cout << best;`, Math.max(...a.flatMap((x) => a.map((y) => x ^ y)))]
  }],
  ['submask-walk', 'Submask walk', 'Bits', 2, (r) => {
    const m = one(r, [3, 5, 6, 9, 10, 12, 17, 18, 20, 24, 33, 34, 36, 40, 48, 65, 66, 68, 72, 80, 96, 7, 11, 13])
    const o = []
    for (let s = m; s && o.length < 4; s = (s - 1) & m) o.push(s)
    return [c`int m = ${m}, cnt = 0;
for (int s = m; s > 0 && cnt < 4; s = (s - 1) & m) {
  cout << s << ' ';
  cnt++;
}`, o.join(' ')]
  }],
  ['double-or-shift', 'Double or shift', 'Bits', 0, (r) => {
    const [a, b, d] = [r(3, 15), r(1, 4), r(1, 2)]
    return [c`int x = ${a};
cout << (x << ${b}) << ' ' << (x >> ${d}) << ' ' << (x | 1);`, `${a << b} ${a >> d} ${a | 1}`]
  }],
]
