import { bronze } from '../guide/lib.js'
const r = String.raw
let count = 100
const warm = (name, rating, legend, lines, output, own, how, solution, more) =>
  bronze('lab-' + String(++count).padStart(3, '0'), { name, rating, legend, lines, output, own, how, solution, ...more })

export default [
  warm('Hot Plate', 500, r`A plate is $t$ degrees hot. It is safe to touch below $50$ degrees. Is it safe?`,
    't:0..100', 'Print YES or NO.', [['49', 'YES'], ['50', 'NO']],
    r`Check $t < 50$.`, r`
int t;
cin >> t;
cout << (t < 50 ? "YES" : "NO") << '\n';`, { small: ['0', '51'], wrong: [r`int t; cin >> t; cout << (t <= 50 ? "YES" : "NO");`] }),
  warm('Bigger Bottle', 500, 'Print the larger of two numbers.',
    'a:-100..100 b:-100..100', 'Print one number.', [['-4 -9', '-4']],
    'Use `max`.', r`
int a, b;
cin >> a >> b;
cout << max(a, b) << '\n';`, { small: ['5 5'] }),
  warm('Tape Around', 500, r`A table is $w$ long and $h$ wide. How much tape do you need to go around it once?`,
    'w:1..1000 h:1..1000', 'Print the length of the tape.', [['3 5', '16']],
    r`Print $2(w + h)$.`, r`
int w, h;
cin >> w >> h;
cout << 2 * (w + h) << '\n';`, { wrong: [r`int w, h; cin >> w >> h; cout << w * h;`] }),
  warm('Cookie Rest', 500, r`$n$ cookies are shared by $k$ people. Everybody gets the same number, as many as possible. How many cookies are left?`,
    'n:0..1000 k:1..100', 'Print the number of cookies left.', [['17 5', '2']],
    r`Print $n \bmod k$.`, r`
int n, k;
cin >> n >> k;
cout << n % k << '\n';`, { small: ['3 7', '0 4'] }),
  warm('First and Last', 500, 'Print the first and the last letter of a word.',
    'n:1..100 | s<n>:a-z', 'Print the two letters next to each other.', [['5\nlaser', 'lr']],
    'Use `s[0]` and `s.back()`.', r`
int n;
string s;
cin >> n >> s;
cout << s[0] << s.back() << '\n';`, { small: ['1\nx'] }),
  warm('Total Weight', 500, r`Add up $n$ weights.`,
    'n:1..100 | a[n]:1..10^9', 'Print the sum.', [['3\n4 5 6', '15']],
    'The sum can be too big for an `int`, so use `long long`.', r`
int n;
long long sum = 0;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  sum += a;
}
cout << sum << '\n';`, { wrong: [r`int n, s = 0; cin >> n; while (n--) { int a; cin >> a; s += a; } cout << s;`] }),
  warm('Count the X', 500, 'How many times does the letter `x` appear?',
    'n:1..100 | s<n>:xyz', 'Print the number of times.', [['6\nxyxzzx', '3']],
    'Use a loop or `count`.', r`
int n;
string s;
cin >> n >> s;
cout << count(s.begin(), s.end(), 'x') << '\n';`, { small: ['2\nyz'] }),
  warm('Smallest Screw', 500, r`Print the smallest of $n$ numbers.`,
    'n:1..100 | a[n]:-1000..1000', 'Print one number.', [['4\n7 -2 9 0', '-2']],
    'Remember the smallest number so far. Start with the first one.', r`
int n;
cin >> n;
vector<int> a(n);
for (int &x : a) cin >> x;
cout << *min_element(a.begin(), a.end()) << '\n';`, { small: ['2\n800 900'], wrong: [r`int n, m = 0; cin >> n; while (n--) { int a; cin >> a; m = min(m, a); } cout << m;`] }),
  warm('Robot Greeting', 500, 'A robot says `Hello, ` and then the name, and then `!`.',
    'n:1..20 | s<n>:a-z', 'Print the greeting.', [['3\nada', 'Hello, ada!']],
    'Print the three parts one after another.', r`
int n;
string s;
cin >> n >> s;
cout << "Hello, " << s << "!\n";`),
  warm('Seconds', 500, r`How many seconds are $h$ hours, $m$ minutes and $s$ seconds?`,
    'h:0..23 m:0..59 s:0..59', 'Print the number of seconds.', [['1 2 3', '3723']],
    r`Print $3600h + 60m + s$.`, r`
int h, m, s;
cin >> h >> m >> s;
cout << h * 3600 + m * 60 + s << '\n';`),
  warm('Same Three', 500, 'Are all three numbers equal?',
    'a:1..3 b:1..3 c:1..3', 'Print YES or NO.', [['2 2 2', 'YES'], ['1 1 3', 'NO']],
    r`Check $a = b$ and $b = c$.`, r`
int a, b, c;
cin >> a >> b >> c;
cout << (a == b && b == c ? "YES" : "NO") << '\n';`, { small: ['3 1 1', '1 3 1', '3 3 3'], wrong: [r`int a, b, c; cin >> a >> b >> c; cout << (a == b ? "YES" : "NO");`] }),
  warm('Double Up', 500, r`Bacteria double every hour. You start with $1$. How many are there after $n$ hours?`,
    'n:0..60', 'Print the number of bacteria.', [['5', '32']],
    r`Start with $1$ and multiply by $2$ exactly $n$ times. Use \`long long\`.`, r`
int n;
long long x = 1;
cin >> n;
while (n--) x *= 2;
cout << x << '\n';`, { small: ['0', '40'], wrong: [r`int n, x = 1; cin >> n; while (n--) x *= 2; cout << x;`] }),
  warm('Next Floor Up', 500, r`Print every whole number from $a$ to $b$.`,
    'a:1..100 b:a..200', 'Print the numbers with spaces between them.', [['3 6', '3 4 5 6']],
    'Use one loop.', r`
int a, b;
cin >> a >> b;
for (int i = a; i <= b; i++) cout << i << ' ';
cout << '\n';`, { small: ['7 7'] }),
  warm('Wall of Boxes', 500, r`Draw a wall with $n$ rows and $m$ columns. Every place is \`#\`.`,
    'n:1..20 m:1..20', 'Print the wall.', [['2 4', '####\n####']],
    'Use a loop inside a loop.', r`
int n, m;
cin >> n >> m;
for (int i = 0; i < n; i++) {
  for (int j = 0; j < m; j++) cout << '#';
  cout << '\n';
}`, { small: ['1 3', '3 1'] }),
  warm('Enough Paint', 500, r`A wall is $w$ meters wide and $h$ meters high. One can covers $c$ square meters. You have one can. Is it enough?`,
    'w:1..20 h:1..20 c:1..400', 'Print YES or NO.', [['3 4 12', 'YES'], ['3 4 11', 'NO']],
    r`Check $w \cdot h \le c$.`, r`
int w, h, c;
cin >> w >> h >> c;
cout << (w * h <= c ? "YES" : "NO") << '\n';`, { small: ['5 5 25'], wrong: [r`int w, h, c; cin >> w >> h >> c; cout << (w * h < c ? "YES" : "NO");`] }),
  warm('Odd Jars', 500, r`How many of the $n$ numbers are odd?`,
    'n:1..100 | a[n]:-100..100', 'Print the number of odd numbers.', [['4\n-3 2 5 8', '2']],
    r`In C++, $-3 \bmod 2$ is $-1$, so check that the remainder is not $0$.`, r`
int n, odd = 0;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  if (a % 2 != 0) odd++;
}
cout << odd << '\n';`, { small: ['2\n-1 -5'], wrong: [r`int n, c = 0; cin >> n; while (n--) { int a; cin >> a; c += a % 2 == 1; } cout << c;`] }),
  warm('Fast Belt', 600, r`A belt moves $v$ meters per second. A box must travel $d$ meters. Does it arrive within $t$ seconds?`,
    'v:1..100 d:1..1000 t:1..100', 'Print YES or NO.', [['3 10 4', 'YES', 'In $4$ seconds it can travel $12$ meters.'], ['3 13 4', 'NO']],
    r`Check $v \cdot t \ge d$.`, r`
int v, d, t;
cin >> v >> d >> t;
cout << (v * t >= d ? "YES" : "NO") << '\n';`, { small: ['5 20 4', '3 10 3'], wrong: [r`int v, d, t; cin >> v >> d >> t; cout << (d / v <= t ? "YES" : "NO");`] }),
  warm('Lost Letter', 600, r`A label lost its letter at position $k$. Print the label without it.`,
    'n:2..100 | k:1..n | s<n>:a-z', 'Print the label without this letter.', [['5\n2\nplant', 'pant']],
    'Use `erase`, or print every other letter in a loop.', r`
int n, k;
string s;
cin >> n >> k >> s;
s.erase(k - 1, 1);
cout << s << '\n';`, { small: ['2\n1\nab', '2\n2\nab'] }),
  warm('Second Place', 600, r`$n$ robots ran a race and all times are different. What is the second fastest time?`,
    'n:2..100 | t[n]:1..1000~different', 'Print the second smallest number.', [['4\n30 12 25 18', '18']],
    'Sort and print the second number.', r`
int n;
cin >> n;
vector<int> t(n);
for (int &x : t) cin >> x;
sort(t.begin(), t.end());
cout << t[1] << '\n';`, { small: ['2\n9 4'] }),
  warm('Badge Numbers', 600, r`Badge numbers must have exactly three digits and must not start with $0$. Is $n$ a good badge number?`,
    'n:1..5000', 'Print YES or NO.', [['507', 'YES'], ['99', 'NO']],
    r`Check $100 \le n \le 999$.`, r`
int n;
cin >> n;
cout << (n >= 100 && n <= 999 ? "YES" : "NO") << '\n';`, { small: ['100', '999', '1000', '5'], wrong: [r`int n; cin >> n; cout << (n > 100 && n < 999 ? "YES" : "NO");`, r`int n; cin >> n; cout << (n >= 100 ? "YES" : "NO");`] }),
  warm('Step Pattern', 600, r`Draw stairs with $n$ rows. Row $i$ has $i$ stars.`,
    'n:1..50', 'Print the stairs.', [['3', '*\n**\n***']],
    'Print `string(i, \'*\')` for each row.', r`
int n;
cin >> n;
for (int i = 1; i <= n; i++) cout << string(i, '*') << '\n';`),
  warm('Lamp Colors', 600, 'How many different colors are in the row of lamps?',
    'n:1..100 | s<n>:a-z', 'Print the number of different letters.', [['6\nabacba', '3']],
    'Put all letters in a set.', r`
int n;
string s;
cin >> n >> s;
cout << set<char>(s.begin(), s.end()).size() << '\n';`, { small: ['4\nzzzz'] }),
  warm('Undo Button', 600, 'You type letters. The sign `<` deletes the last letter. If there is no letter, it does nothing. What is on the screen at the end?',
    'n:1..100 | s<n>:ab<', 'Print the text, or `EMPTY` if there is none.', [['6\nab<ba<', 'ab'], ['3\na<<', 'EMPTY']],
    'Keep a string. Use `push_back` and `pop_back`.', r`
int n;
string s, text;
cin >> n >> s;
for (char c : s) {
  if (c != '<') text += c;
  else if (!text.empty()) text.pop_back();
}
cout << (text.empty() ? "EMPTY" : text) << '\n';`, { small: ['1\n<', '3\n<ab', '4\na<<b'], wrong: [r`int n; string s, t; cin >> n >> s; for (int i = 0; i < n; i++) if (s[i] != '<' && (i + 1 == n || s[i + 1] != '<')) t += s[i]; cout << (t.empty() ? "EMPTY" : t);`] }),
  warm('Taxi Ride', 600, r`A ride costs $a$ coins, plus $b$ coins for each kilometer. How many full kilometers can you ride with $c$ coins?`,
    'a:1..100 b:1..20 c:1..1000', r`Print the number of kilometers. Print $0$ if you cannot even start.`, [['5 3 20', '5'], ['9 2 4', '0']],
    r`Print $(c - a) / b$ if $c \ge a$.`, r`
int a, b, c;
cin >> a >> b >> c;
cout << (c >= a ? (c - a) / b : 0) << '\n';`, { small: ['4 2 4', '10 1 1'], wrong: [r`int a, b, c; cin >> a >> b >> c; cout << (c - a) / b;`] }),
  warm('Day of the Week', 600, r`Today is day $d$ of the week, from $1$ to $7$. Which day is it in $k$ days?`,
    'd:1..7 k:0..1000', r`Print a number from $1$ to $7$.`, [['6 3', '2'], ['3 4', '7']],
    r`Print $(d - 1 + k) \bmod 7 + 1$.`, r`
int d, k;
cin >> d >> k;
cout << (d - 1 + k) % 7 + 1 << '\n';`, { small: ['7 0', '7 7', '1 6'], wrong: [r`int d, k; cin >> d >> k; cout << (d + k) % 7;`] }),
  warm('Locked Doors', 600, 'A hallway is a string. `O` is an open door and `X` is a locked one. You walk from left to right and stop at the first locked door. How many doors do you walk through?',
    'n:1..100 | s<n>:OX', 'Print the number of doors.', [['5\nOOXOO', '2'], ['3\nOOO', '3']],
    'Count until you see `X`.', r`
int n, doors = 0;
string s;
cin >> n >> s;
while (doors < n && s[doors] == 'O') doors++;
cout << doors << '\n';`, { small: ['1\nX', '6\nOOOOOX'], wrong: [r`int n; string s; cin >> n >> s; cout << count(s.begin(), s.end(), 'O');`] }),
  warm('Weekend Shift', 600, r`You get $p$ coins for each hour. Every hour after the first $8$ pays double. How much do you get for $h$ hours?`,
    'p:1..100 h:0..24', 'Print the number of coins.', [['10 10', '120', r`$8 \cdot 10 + 2 \cdot 20$.`]],
    'Hours above $8$ count twice.', r`
int p, h;
cin >> p >> h;
cout << p * (h + max(0, h - 8)) << '\n';`, { small: ['5 8', '5 9', '7 0'], wrong: [r`int p, h; cin >> p >> h; cout << (h > 8 ? p * h * 2 : p * h);`] }),
  warm('Double Digit', 600, r`A number is lucky if two digits next to each other are equal. Is $n$ lucky?`,
    'n:1..10^9', 'Print YES or NO.', [['1224', 'YES'], ['1212', 'NO']],
    'Read the number as a string and compare neighbors.', r`
string n;
cin >> n;
bool lucky = false;
for (int i = 1; i < (int)n.size(); i++) lucky |= n[i] == n[i - 1];
cout << (lucky ? "YES" : "NO") << '\n';`, { small: ['7', '100', '123454321', '988'], wrong: [r`string n; cin >> n; cout << (set<char>(n.begin(), n.end()).size() < n.size() ? "YES" : "NO");`] }),
  warm('Safe Distance', 600, r`Two robots stand at $a$ and $b$ on a line. They are safe if the distance between them is at least $d$. Are they safe?`,
    'a:-100..100 b:-100..100 d:0..200', 'Print YES or NO.', [['3 -4 7', 'YES'], ['1 5 6', 'NO']],
    r`Check $|a - b| \ge d$.`, r`
int a, b, d;
cin >> a >> b >> d;
cout << (abs(a - b) >= d ? "YES" : "NO") << '\n';`, { small: ['1 9 8', '9 1 8', '2 2 0'], wrong: [r`int a, b, d; cin >> a >> b >> d; cout << (a - b >= d ? "YES" : "NO");`] }),
  warm('Checker Tiles', 600, r`Draw a floor with $n$ rows and $m$ columns. The tiles \`#\` and \`.\` take turns in both directions. The top left tile is \`#\`.`,
    'n:1..20 m:1..20', 'Print the floor.', [['3 4', '#.#.\n.#.#\n#.#.']],
    r`The tile in row $i$ and column $j$ is \`#\` if $i + j$ is even.`, r`
int n, m;
cin >> n >> m;
for (int i = 0; i < n; i++) {
  for (int j = 0; j < m; j++) cout << ((i + j) % 2 ? '.' : '#');
  cout << '\n';
}`, { small: ['1 1', '2 3'] }),
  warm('Keep the Big Ones', 600, r`Print only the numbers that are larger than $k$. Keep their order.`,
    'n:1..100 k:1..100 | a[n]:1..100', r`Print the numbers, or $-1$ if there are none.`, [['5 4\n3 9 4 5 1', '9 5'], ['2 8\n8 1', '-1']],
    'Remember if you printed anything.', r`
int n, k;
cin >> n >> k;
bool any = false;
while (n--) {
  int a;
  cin >> a;
  if (a > k) {
    cout << a << ' ';
    any = true;
  }
}
if (!any) cout << -1;
cout << '\n';`, { small: ['1 100\n100'] }),
  warm('Bus Tickets', 600, r`One ticket costs $a$ coins. A pack of $5$ tickets costs $b$ coins. You need exactly $n$ tickets and buy as many packs as fit. How much do you pay?`,
    'n:1..100 a:1..50 b:1..200', 'Print the price.', [['12 4 15', '38', r`Two packs and two single tickets: $30 + 8$.`]],
    r`You buy $n / 5$ packs and $n \bmod 5$ tickets.`, r`
int n, a, b;
cin >> n >> a >> b;
cout << n / 5 * b + n % 5 * a << '\n';`, { small: ['4 9 1', '5 9 1'], wrong: [r`int n, a, b; cin >> n >> a >> b; cout << (n + 4) / 5 * b;`] }),
  warm('Swap the Case', 600, 'Turn every small letter into a capital letter and every capital letter into a small one.',
    'n:1..100 | s<n>:a-cA-C', 'Print the new word.', [['4\naBcA', 'AbCa']],
    'Use `islower`, `toupper` and `tolower`.', r`
int n;
string s;
cin >> n >> s;
for (char &c : s) c = islower(c) ? toupper(c) : tolower(c);
cout << s << '\n';`),
  warm('Higher Than Average', 700, r`How many of the $n$ numbers are larger than the average of all of them?`,
    'n:1..100 | a[n]:1..100', 'Print the count.', [['4\n1 2 3 10', '1', 'The average is $4$.']],
    r`Compare $a_i \cdot n$ with the sum, so you do not need fractions.`, r`
int n, sum = 0, above = 0;
cin >> n;
vector<int> a(n);
for (int &x : a) {
  cin >> x;
  sum += x;
}
for (int x : a)
  if (x * n > sum) above++;
cout << above << '\n';`, { small: ['3\n5 5 5', '2\n1 2', '3\n1 2 2'], wrong: [r`int n, s = 0, c = 0; cin >> n; vector<int> a(n); for (int &x : a) cin >> x, s += x; for (int x : a) c += x > s / n + 1; cout << c;`, r`int n, s = 0, c = 0; cin >> n; vector<int> a(n); for (int &x : a) cin >> x, s += x; for (int x : a) c += x * n >= s; cout << c;`] }),
  warm('Alarm Clock', 700, r`You go to bed at hour $a$ and get up at hour $b$, on a 24-hour clock. How many hours do you sleep? If both are equal, you sleep $24$ hours.`,
    'a:0..23 b:0..23', 'Print the number of hours.', [['22 6', '8'], ['1 9', '8']],
    r`If $b \le a$, add $24$.`, r`
int a, b;
cin >> a >> b;
cout << (b > a ? b - a : b - a + 24) << '\n';`, { small: ['5 5', '23 0', '0 23'], wrong: [r`int a, b; cin >> a >> b; cout << (b - a + 24) % 24;`] }),
  warm('Sorted Shelf', 700, 'Are the books on the shelf sorted from smallest to largest? Equal neighbors are fine.',
    'n:1..100 | a[n]:1..100', 'Print YES or NO.', [['4\n1 3 3 8', 'YES'], ['3\n2 5 4', 'NO']],
    'Look for a place where a number is smaller than the one before.', r`
int n;
cin >> n;
vector<int> a(n);
for (int &x : a) cin >> x;
cout << (is_sorted(a.begin(), a.end()) ? "YES" : "NO") << '\n';`, { small: ['1\n5', '3\n1 2 3', '3\n7 7 7', '4\n1 2 9 8'], wrong: [r`int n; cin >> n; vector<int> a(n); for (int &x : a) cin >> x; cout << (a[0] <= a[n - 1] ? "YES" : "NO");`, r`int n; cin >> n; vector<int> a(n); for (int &x : a) cin >> x; bool ok = true; for (int i = 1; i < n; i++) ok &= a[i] > a[i - 1]; cout << (ok ? "YES" : "NO");`] }),
  warm('Tallest Stack', 700, r`You have boxes of $n$ sizes. You stack all boxes of the same size. How many boxes are in the tallest stack?`,
    'n:1..100 | a[n]:1..10', 'Print the number of boxes.', [['6\n2 5 2 7 2 5', '3']],
    'Count each size and print the largest count.', r`
int n, best = 0;
cin >> n;
map<int, int> size;
while (n--) {
  int a;
  cin >> a;
  best = max(best, ++size[a]);
}
cout << best << '\n';`, { small: ['1\n4', '4\n1 2 3 4'] }),
  warm('Exact Cube', 700, r`Can you build a full cube from exactly $n$ small cubes?`,
    'n:1..1000000', 'Print YES or NO.', [['27', 'YES', '$3 \\times 3 \\times 3$.'], ['16', 'NO']],
    r`Increase the side until $side^3 \ge n$ and check if it is equal.`, r`
int n, side = 1;
cin >> n;
while (side * side * side < n) side++;
cout << (side * side * side == n ? "YES" : "NO") << '\n';`, { small: ['1', '2', '8', '9', '970299', '1000000'], wrong: [r`int n; cin >> n; int s = pow(n, 1.0 / 3); cout << (s * s * s == n ? "YES" : "NO");`] }),
  warm('Turn Around', 700, 'A robot looks north. For each `R` it turns right and for each `L` it turns left. Where does it look at the end?',
    'n:1..100 | s<n>:LR', 'Print N, E, S or W.', [['3\nRRL', 'E'], ['1\nL', 'W']],
    r`Number the directions N, E, S, W from $0$ to $3$. Right adds $1$ and left adds $3$, modulo $4$.`, r`
int n, at = 0;
string s;
cin >> n >> s;
for (char c : s) at = (at + (c == 'R' ? 1 : 3)) % 4;
cout << "NESW"[at] << '\n';`, { small: ['4\nLLLL', '2\nLL', '3\nLLL', '5\nRRRRR'], wrong: [r`int n, a = 0; string s; cin >> n >> s; for (char c : s) a += c == 'R' ? 1 : -1; cout << "NESW"[abs(a) % 4];`] }),
  warm('Split the Bill', 700, r`Two people paid $a$ and $b$ coins. They want to have paid the same. How many coins must one person give the other?`,
    'a:0..1000 b:0..1000', r`Print the number of coins, or $-1$ if it is impossible with whole coins.`, [['10 4', '3'], ['5 2', '-1']],
    r`They need half of the difference. It works only if the difference is even.`, r`
int a, b;
cin >> a >> b;
int d = abs(a - b);
cout << (d % 2 ? -1 : d / 2) << '\n';`, { small: ['7 7', '1 9', '0 1'], wrong: [r`int a, b; cin >> a >> b; cout << ((a - b) % 2 == 1 ? -1 : abs(a - b) / 2);`] }),
  warm('Middle Letter', 700, 'Print the middle of a word. If the length is odd, that is one letter. If it is even, it is two letters.',
    'n:1..100 | s<n>:a-z', 'Print the middle.', [['5\nlaser', 's'], ['4\nbeam', 'ea']],
    r`Start at $(n - 1) / 2$ and end at $n / 2$.`, r`
int n;
string s;
cin >> n >> s;
for (int i = (n - 1) / 2; i <= n / 2; i++) cout << s[i];
cout << '\n';`, { small: ['1\na', '2\nab'] }),
  warm('Closed Loop', 700, r`A robot walks \`U\`, \`D\`, \`L\` and \`R\`, one meter each. Does it end where it started?`,
    'n:1..100 | s<n>:UDLR', 'Print YES or NO.', [['4\nURDL', 'YES'], ['2\nUU', 'NO']],
    'It needs as many `U` as `D`, and as many `L` as `R`.', r`
int n, x = 0, y = 0;
string s;
cin >> n >> s;
for (char c : s) {
  if (c == 'U') y++;
  if (c == 'D') y--;
  if (c == 'L') x--;
  if (c == 'R') x++;
}
cout << (x == 0 && y == 0 ? "YES" : "NO") << '\n';`, { small: ['2\nUD', '2\nLR', '2\nUL', '4\nUUDL', '6\nLLRRUD'], wrong: [r`int n, x = 0; string s; cin >> n >> s; for (char c : s) x += c == 'U' || c == 'R' ? 1 : -1; cout << (x ? "NO" : "YES");`] }),
  warm('Pairs of Socks', 700, r`You have $n$ socks with colors. Two socks of the same color make a pair. How many pairs can you make?`,
    'n:1..100 | a[n]:1..10', 'Print the number of pairs.', [['7\n1 2 1 1 3 2 1', '3']],
    r`A color with $c$ socks gives $c / 2$ pairs.`, r`
int n, pairs = 0;
cin >> n;
map<int, int> color;
while (n--) {
  int a;
  cin >> a;
  if (++color[a] % 2 == 0) pairs++;
}
cout << pairs << '\n';`, { small: ['1\n5', '3\n4 4 4'], wrong: [r`int n; cin >> n; map<int, int> m; while (n--) { int a; cin >> a; m[a]++; } int c = 0; for (auto [x, k] : m) c += k > 1; cout << c;`] }),
  warm('Lucky Seven', 700, r`How many numbers from $1$ to $n$ have a digit $7$?`,
    'n:1..10000', 'Print the count.', [['20', '2', 'They are $7$ and $17$.']],
    'Check every number. Use `to_string` and `find`.', r`
int n, lucky = 0;
cin >> n;
for (int i = 1; i <= n; i++)
  if (to_string(i).find('7') != string::npos) lucky++;
cout << lucky << '\n';`, { small: ['6', '7', '79', '700'], wrong: [r`int n, c = 0; cin >> n; for (int i = 1; i <= n; i++) c += i % 10 == 7; cout << c;`] }),
  warm('Tug of War', 700, 'Two teams pull a rope. `<` pulls it one step to the left and `>` one step to the right. Who wins at the end?',
    'n:1..100 | s<n>:<>', 'Print LEFT, RIGHT or DRAW.', [['3\n<><', 'LEFT'], ['2\n<>', 'DRAW']],
    'Count both signs and compare.', r`
int n, left = 0, right = 0;
string s;
cin >> n >> s;
for (char c : s) c == '<' ? left++ : right++;
cout << (left > right ? "LEFT" : left < right ? "RIGHT" : "DRAW") << '\n';`, { small: ['1\n>', '4\n>><<', '3\n>><'] }),
  warm('Empty Seats', 700, 'Seats are in a row. `1` is taken and `0` is free. Is there a free seat where nobody sits right next to you?',
    'n:1..100 | s<n>:0111', 'Print YES or NO.', [['5\n10001', 'YES'], ['4\n1001', 'NO']],
    'Check each free seat and its neighbors. The first and the last seat have only one neighbor.', r`
int n;
string s;
cin >> n >> s;
s = "0" + s + "0";
bool good = false;
for (int i = 1; i <= n; i++) good |= s[i - 1] == '0' && s[i] == '0' && s[i + 1] == '0';
cout << (good ? "YES" : "NO") << '\n';`, { small: ['1\n0', '1\n1', '3\n001', '3\n100', '3\n010', '6\n101101', '7\n1100111'], wrong: [r`int n; string s; cin >> n >> s; cout << (s.find("000") != string::npos ? "YES" : "NO");`] }),
  warm('Cheaper Shop', 700, r`Shop A sells $a$ apples for $p$ coins. Shop B sells $b$ apples for $q$ coins. Which shop has the lower price for one apple?`,
    'a:1..100 p:1..1000 b:1..100 q:1..1000', 'Print A, B or SAME.', [['3 10 4 12', 'B'], ['2 4 3 6', 'SAME']],
    r`Compare $p \cdot b$ with $q \cdot a$, so you do not need fractions.`, r`
int a, p, b, q;
cin >> a >> p >> b >> q;
int x = p * b, y = q * a;
cout << (x < y ? "A" : x > y ? "B" : "SAME") << '\n';`, { small: ['3 10 3 10', '3 10 3 11', '2 3 2 2'], wrong: [r`int a, p, b, q; cin >> a >> p >> b >> q; int x = p / a, y = q / b; cout << (x < y ? "A" : x > y ? "B" : "SAME");`] }),
  warm('Ones and Tens', 700, r`Write $n$ as a sum of ones and tens, using as few numbers as possible. How many numbers do you need?`,
    'n:1..10^9', 'Print how many numbers you need.', [['34', '7', r`$10 + 10 + 10 + 1 + 1 + 1 + 1$.`]],
    r`Use $n / 10$ tens and $n \bmod 10$ ones.`, r`
int n;
cin >> n;
cout << n / 10 + n % 10 << '\n';`, { small: ['9', '10', '100'], wrong: [r`string n; cin >> n; int s = 0; for (char c : n) s += c - '0'; cout << s;`] }),
  warm('Row Winner', 700, r`$n$ teams played $m$ games. Row $i$ has the points of team $i$. Which team has the most points in total? If there is a tie, print the first one.`,
    'n:1..20 m:1..20 | n* a[m]:0..9', r`Print the number of the team, starting from $1$.`, [['3 2\n1 5\n4 4\n8 0', '2']],
    'Add up each row. Change the winner only for a strictly larger sum.', r`
int n, m, best = -1, at = 0;
cin >> n >> m;
for (int i = 1; i <= n; i++) {
  int sum = 0;
  for (int j = 0; j < m; j++) {
    int a;
    cin >> a;
    sum += a;
  }
  if (sum > best) {
    best = sum;
    at = i;
  }
}
cout << at << '\n';`, { small: ['2 1\n0\n0', '3 1\n5\n5\n5'], wrong: [r`int n, m, b = 0, at = 0; cin >> n >> m; for (int i = 1; i <= n; i++) { int s = 0; for (int j = 0; j < m; j++) { int a; cin >> a; s += a; } if (s >= b) b = s, at = i; } cout << at;`] }),
  warm('Low Battery', 600, r`Robots with less than $20$ percent battery must be charged to $100$ percent. How many percent do you charge in total?`,
    'n:1..100 | a[n]:0..100', 'Print the total.', [['4\n15 20 90 5', '180', r`$85 + 95$.`]],
    r`Add $100 - a$ for every $a < 20$.`, r`
int n, total = 0;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  if (a < 20) total += 100 - a;
}
cout << total << '\n';`, { small: ['2\n19 20', '1\n0'], wrong: [r`int n, t = 0; cin >> n; while (n--) { int a; cin >> a; if (a <= 20) t += 100 - a; } cout << t;`] }),
]
