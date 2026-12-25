import { bronze } from '../guide/lib.js'
const r = String.raw
let count = 0
const quick = (name, rating, legend, lines, output, own, how, solution, more) =>
  bronze('lab-' + String(++count).padStart(3, '0'), { name, rating, legend, lines, output, own, how, solution, ...more })

export default [
  quick('Half a Flask', 500, r`A flask holds $n$ milliliters. Can you pour it into two flasks that hold the same whole number of milliliters?`,
    'n:1..1000', 'Print YES or NO.', [['8', 'YES', 'Each flask gets $4$.'], ['5', 'NO']],
    'The answer is YES when $n$ is even.', r`
int n;
cin >> n;
cout << (n % 2 == 0 ? "YES" : "NO") << '\n';`, { small: ['1', '2'], wrong: [r`int n; cin >> n; cout << (n % 2 ? "YES" : "NO");`] }),
  quick('Safe Samples', 500, r`Every sample goes through three tests. $1$ means passed and $0$ means failed. A sample is safe if it passed all three. How many samples are safe?`,
    'n:1..100 | n* a:0..1 b:0..1 c:0..1', 'Print the number of safe samples.', [['3\n1 1 1\n1 0 1\n1 1 1', '2', 'The second sample failed one test.']],
    'Add one to a counter for each row with three ones.', r`
int n, safe = 0;
cin >> n;
while (n--) {
  int a, b, c;
  cin >> a >> b >> c;
  if (a + b + c == 3) safe++;
}
cout << safe << '\n';`, { wrong: [r`int n, s = 0; cin >> n; while (n--) { int a, b, c; cin >> a >> b >> c; if (a + b + c >= 2) s++; } cout << s;`] }),
  quick('Cold Room', 500, r`A sensor wrote down $n$ temperatures. How many of them are below zero?`,
    'n:1..100 | a[n]:-50..50', 'Print one number.', [['4\n-3 0 5 -1', '2', '$-3$ and $-1$ are below zero. $0$ is not.']],
    'Count the numbers that are smaller than $0$.', r`
int n, cold = 0;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  if (a < 0) cold++;
}
cout << cold << '\n';`, { small: ['3\n0 0 0'], wrong: [r`int n, c = 0; cin >> n; while (n--) { int a; cin >> a; c += a <= 0; } cout << c;`] }),
  quick('Last Digit Lock', 500, r`A lock opens with the last digit of $a + b$. Which digit is it?`,
    'a:0..1000 b:0..1000', 'Print one digit.', [['17 8', '5', '$17 + 8 = 25$.']],
    r`Print $(a + b) \bmod 10$.`, r`
int a, b;
cin >> a >> b;
cout << (a + b) % 10 << '\n';`, { small: ['0 0', '9 1'] }),
  quick('Narrow Door', 600, r`A flat box is $w$ wide and $h$ high. You may turn it on its side. The door is $d$ wide. The box fits if the side facing the door is at most $d$. Does it fit?`,
    'w:1..100 h:1..100 d:1..100', 'Print YES or NO.', [['9 4 5', 'YES', 'Turn it. The side of $4$ fits.'], ['6 7 5', 'NO']],
    'Compare the shorter side with the door.', r`
int w, h, d;
cin >> w >> h >> d;
cout << (min(w, h) <= d ? "YES" : "NO") << '\n';`, { small: ['5 9 5', '9 5 5', '3 3 2'], wrong: [r`int w, h, d; cin >> w >> h >> d; cout << (w <= d ? "YES" : "NO");`] }),
  quick('Battery Hours', 600, r`A battery has charge $c$ and loses $k$ every hour. After how many hours is it empty? It counts as empty when the charge is $0$ or less.`,
    'c:1..1000 k:1..1000', 'Print the number of hours.', [['10 4', '3', 'The charge goes $10, 6, 2, -2$.']],
    r`Divide and round up: $(c + k - 1) / k$.`, r`
int c, k;
cin >> c >> k;
cout << (c + k - 1) / k << '\n';`, { small: ['8 4', '1 9', '7 1'], wrong: [r`int c, k; cin >> c >> k; cout << c / k + 1;`, r`int c, k; cin >> c >> k; cout << c / k;`] }),
  quick('Loud Speaker', 500, 'The speaker shouts every word. Print the word in uppercase letters.',
    'n:1..100 | s<n>:a-z', 'Print the word in uppercase.', [['4\ndoor', 'DOOR']],
    'Change every letter with `toupper`.', r`
int n;
string s;
cin >> n >> s;
for (char &c : s) c = toupper(c);
cout << s << '\n';`),
  quick('Middle Tube', 600, r`Three tubes have different heights. Print the height of the one in the middle when you line them up by height.`,
    'a[3]:1..100~different', 'Print one number.', [['7 2 5', '5']],
    'Sort the three numbers and print the second one.', r`
int a[3];
for (int &x : a) cin >> x;
sort(a, a + 3);
cout << a[1] << '\n';`, { small: ['1 2 3', '3 2 1', '2 1 3', '2 3 1', '1 3 2', '3 1 2'] }),
  quick('One Color', 500, 'A row of lamps is written as `R` (red) and `B` (blue). Do all lamps have the same color?',
    'n:1..100 | s<n>:RB', 'Print YES or NO.', [['4\nRRRR', 'YES'], ['3\nRBR', 'NO']],
    'Compare every letter with the first one.', r`
int n;
string s;
cin >> n >> s;
bool same = true;
for (char c : s) same &= c == s[0];
cout << (same ? "YES" : "NO") << '\n';`, { small: ['1\nB', '5\nBBBBB', '5\nBBBBR', '4\nRBBR'], wrong: [r`int n; string s; cin >> n >> s; cout << (s[0] == s.back() ? "YES" : "NO");`] }),
  quick('Elevator', 500, r`You are on floor $a$ and want to go to floor $b$. How many floors does the elevator move?`,
    'a:-100..100 b:-100..100', 'Print the number of floors.', [['3 -2', '5']],
    r`Print $|a - b|$.`, r`
int a, b;
cin >> a >> b;
cout << abs(a - b) << '\n';`, { small: ['4 4', '-5 -9'], wrong: [r`int a, b; cin >> a >> b; cout << b - a;`] }),
  quick('Glove Box', 600, r`A box has $n$ gloves. Each of $k$ people needs two. How many gloves are missing?`,
    'n:0..1000 k:1..1000', 'Print the number of missing gloves, or $0$ if there are enough.', [['5 4', '3', r`They need $8$ gloves.`], ['9 4', '0']],
    r`Print $\max(0, 2k - n)$.`, r`
int n, k;
cin >> n >> k;
cout << max(0, 2 * k - n) << '\n';`, { small: ['8 4', '100 2'], wrong: [r`int n, k; cin >> n >> k; cout << 2 * k - n;`] }),
  quick('Countdown', 500, r`Count down from $n$ to $1$.`,
    'n:1..100', r`Print the numbers $n, n-1, \ldots, 1$ with spaces between them.`, [['4', '4 3 2 1']],
    'Use a loop that goes down.', r`
int n;
cin >> n;
for (int i = n; i >= 1; i--) cout << i << ' ';
cout << '\n';`),
  quick('Double Beep', 600, 'A broken machine types every letter twice. What does it type for the given word?',
    'n:1..100 | s<n>:a-z', 'Print the typed text.', [['3\nlab', 'llaabb']],
    'Print each letter two times.', r`
int n;
string s;
cin >> n >> s;
for (char c : s) cout << c << c;
cout << '\n';`),
  quick('Vowel Scan', 500, 'How many vowels are in the word? The vowels are `a`, `e`, `i`, `o` and `u`.',
    'n:1..100 | s<n>:a-z', 'Print the number of vowels.', [['5\nrobot', '2']],
    'Check each letter against the five vowels.', r`
int n, found = 0;
string s;
cin >> n >> s;
for (char c : s)
  if (string("aeiou").find(c) != string::npos) found++;
cout << found << '\n';`, { small: ['5\naeiou', '1\ny'] }),
  quick('Duck Your Head', 500, r`A door is $h$ high. A person has to duck if they are taller than the door. How many of the $n$ people have to duck?`,
    'n:1..100 h:1..300 | a[n]:1..300', 'Print the number of people.', [['3 180\n170 180 195', '1', 'A person of exactly $180$ does not duck.']],
    'Count the heights that are larger than $h$.', r`
int n, h, duck = 0;
cin >> n >> h;
while (n--) {
  int a;
  cin >> a;
  if (a > h) duck++;
}
cout << duck << '\n';`, { small: ['3 5\n5 5 5'], wrong: [r`int n, h, d = 0; cin >> n >> h; while (n--) { int a; cin >> a; d += a >= h; } cout << d;`] }),
  quick('Hot and Cold', 500, r`Print the difference between the largest and the smallest of $n$ temperatures.`,
    'n:1..100 | a[n]:-1000..1000', 'Print one number.', [['4\n3 -2 8 5', '10', '$8 - (-2) = 10$.']],
    'Keep the smallest and the largest number while reading.', r`
int n;
cin >> n;
vector<int> a(n);
for (int &x : a) cin >> x;
cout << *max_element(a.begin(), a.end()) - *min_element(a.begin(), a.end()) << '\n';`,
    { small: ['3\n-9 -5 -7'], wrong: [r`int n, lo = 1e9, hi = 0; cin >> n; while (n--) { int a; cin >> a; lo = min(lo, a); hi = max(hi, a); } cout << hi - lo;`] }),
  quick('Lab Hours', 500, r`An experiment takes $m$ minutes. How many full hours and extra minutes is that?`,
    'm:0..10000', 'Print the hours and the minutes.', [['135', '2 15']],
    r`Print $m / 60$ and $m \bmod 60$.`, r`
int m;
cin >> m;
cout << m / 60 << ' ' << m % 60 << '\n';`, { small: ['59', '60'] }),
  quick('Even Jars', 500, r`Print the sum of all even numbers in the list.`,
    'n:1..100 | a[n]:1..1000', 'Print the sum, or $0$ if there are no even numbers.', [['5\n1 2 3 4 5', '6']],
    'Add a number only if it is even.', r`
int n, sum = 0;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  if (a % 2 == 0) sum += a;
}
cout << sum << '\n';`, { small: ['2\n1 3'] }),
  quick('Twin Neighbors', 700, 'How many times does a letter stand right next to the same letter?',
    'n:1..100 | s<n>:abc', 'Print the number of such places.', [['5\naabbb', '3', 'One pair of `a` and two pairs of `b`.']],
    'Compare each letter with the one before it.', r`
int n, twins = 0;
string s;
cin >> n >> s;
for (int i = 1; i < n; i++)
  if (s[i] == s[i - 1]) twins++;
cout << twins << '\n';`, { small: ['1\na', '4\ncccc'] }),
  quick('First Alarm', 600, r`An alarm rings at the first reading that is larger than $k$. Which reading is it?`,
    'n:1..100 k:1..100 | a[n]:1..100', r`Print its position, starting from $1$. Print $-1$ if the alarm never rings.`, [['4 5\n2 5 9 7', '3'], ['2 8\n1 8', '-1']],
    'Go from left to right and stop at the first large number.', r`
int n, k, at = -1;
cin >> n >> k;
for (int i = 1; i <= n; i++) {
  int a;
  cin >> a;
  if (a > k && at == -1) at = i;
}
cout << at << '\n';`, { small: ['1 1\n2'], wrong: [r`int n, k, at = -1; cin >> n >> k; for (int i = 1; i <= n; i++) { int a; cin >> a; if (a > k) at = i; } cout << at;`] }),
  quick('Square Floor', 700, r`You have $n$ square tiles. What is the side of the largest square floor you can cover?`,
    'n:1..10000', 'Print the side.', [['10', '3', 'A $3 \\times 3$ floor needs $9$ tiles.']],
    r`Increase the side while $side^2 \le n$.`, r`
int n, side = 0;
cin >> n;
while ((side + 1) * (side + 1) <= n) side++;
cout << side << '\n';`, { small: ['1', '3', '4', '9999'] }),
  quick('Exact Scale', 700, r`You have three weights $a$, $b$ and $c$. Can you put all three on a scale so that both sides weigh the same?`,
    'a:1..100 b:1..100 c:1..100', 'Print YES or NO.', [['3 8 5', 'YES', '$3 + 5 = 8$.'], ['2 2 2', 'NO']],
    'One weight must equal the sum of the other two.', r`
int a, b, c;
cin >> a >> b >> c;
cout << (a + b == c || a + c == b || b + c == a ? "YES" : "NO") << '\n';`,
    { small: ['1 1 2', '1 2 1', '2 1 1', '5 5 9'], wrong: [r`int a, b, c; cin >> a >> b >> c; cout << (a + b == c ? "YES" : "NO");`] }),
  quick('Coat Rack', 700, r`A rack has $n$ hooks, numbered from $1$ to $n$. Each of $m$ coats hangs on some hook. More than one coat can share a hook. How many hooks are empty?`,
    'n:1..100 m:1..100 | a[m]:1..n', 'Print the number of empty hooks.', [['5 3\n2 4 2', '3', 'Hooks $1$, $3$ and $5$ are empty.']],
    'Put the used hooks in a set. The rest are empty.', r`
int n, m;
cin >> n >> m;
set<int> used;
while (m--) {
  int a;
  cin >> a;
  used.insert(a);
}
cout << n - used.size() << '\n';`, { small: ['2 2\n1 1'], wrong: [r`int n, m; cin >> n >> m; cout << max(0, n - m);`] }),
  quick('Rewind the Tape', 500, 'Print the word backwards.',
    'n:1..100 | s<n>:a-z', 'Print the reversed word.', [['4\ntape', 'epat']],
    'Use `reverse` or a loop from the end.', r`
int n;
string s;
cin >> n >> s;
reverse(s.begin(), s.end());
cout << s << '\n';`),
  quick('Three Pipes', 700, r`Can three pipes with lengths $a$, $b$ and $c$ form a triangle? The two shorter ones together must be longer than the longest one.`,
    'a:1..100 b:1..100 c:1..100', 'Print YES or NO.', [['3 4 5', 'YES'], ['1 2 3', 'NO', r`$1 + 2$ is not larger than $3$.`]],
    'Sort the lengths and compare the first two with the last.', r`
int a[3];
for (int &x : a) cin >> x;
sort(a, a + 3);
cout << (a[0] + a[1] > a[2] ? "YES" : "NO") << '\n';`,
    { small: ['3 1 2', '5 1 1', '7 7 7'], wrong: [r`int a, b, c; cin >> a >> b >> c; cout << (a + b > c ? "YES" : "NO");`, r`int a[3]; for (int &x : a) cin >> x; sort(a, a + 3); cout << (a[0] + a[1] >= a[2] ? "YES" : "NO");`] }),
  quick('Digit Sum', 600, r`Add up all digits of $n$.`,
    'n:0..10^18', 'Print the sum of the digits.', [['4071', '12']],
    'Read the number as a string and add the digits.', r`
string n;
cin >> n;
int sum = 0;
for (char c : n) sum += c - '0';
cout << sum << '\n';`, { small: ['0'], wrong: [r`int n, s = 0; cin >> n; while (n) s += n % 10, n /= 10; cout << s;`] }),
  quick('Night Timer', 600, r`A clock shows hour $h$ on a 24-hour clock. Which hour does it show after $k$ hours?`,
    'h:0..23 k:0..1000', r`Print the hour, from $0$ to $23$.`, [['22 5', '3']],
    r`Print $(h + k) \bmod 24$.`, r`
int h, k;
cin >> h >> k;
cout << (h + k) % 24 << '\n';`, { small: ['23 1', '0 48'], wrong: [r`int h, k; cin >> h >> k; h += k; if (h >= 24) h -= 24; cout << h;`] }),
  quick('Pipe Pieces', 500, r`You cut a pipe of length $n$ into pieces of length $k$. How many full pieces do you get, and how much is left?`,
    'n:1..1000 k:1..1000', 'Print the number of pieces and the length left.', [['17 5', '3 2']],
    r`Print $n / k$ and $n \bmod k$.`, r`
int n, k;
cin >> n >> k;
cout << n / k << ' ' << n % k << '\n';`, { small: ['3 7', '8 4'] }),
  quick('Light Switch', 600, 'The light is off. For each `1` in the string you press the switch. For each `0` you do nothing. Is the light on at the end?',
    'n:1..100 | s<n>:01', 'Print ON or OFF.', [['4\n1011', 'ON', 'Three presses.'], ['2\n11', 'OFF']],
    'The light is on after an odd number of presses.', r`
int n;
string s;
cin >> n >> s;
cout << (count(s.begin(), s.end(), '1') % 2 ? "ON" : "OFF") << '\n';`, { small: ['1\n0'], wrong: [r`int n; string s; cin >> n >> s; cout << (s.back() == '1' ? "ON" : "OFF");`] }),
  quick('Two Cheapest', 700, r`You buy two different items from a list of $n$ prices. What is the lowest total price?`,
    'n:2..100 | a[n]:1..1000', 'Print the lowest total.', [['4\n8 3 9 3', '6']],
    'Sort the prices and add the first two.', r`
int n;
cin >> n;
vector<int> a(n);
for (int &x : a) cin >> x;
sort(a.begin(), a.end());
cout << a[0] + a[1] << '\n';`, { small: ['2\n5 1', '3\n1 9 2'], wrong: [r`int n; cin >> n; set<int> s; while (n--) { int a; cin >> a; s.insert(a); } auto i = s.begin(); int x = *i; if (++i == s.end()) i--; cout << x + *i;`] }),
  quick('Strongest Magnet', 600, r`Which of the $n$ magnets is the strongest? If there is a tie, take the first one.`,
    'n:1..100 | a[n]:1..100', r`Print its position, starting from $1$.`, [['5\n4 9 2 9 1', '2']],
    'Change the best position only when a number is strictly larger.', r`
int n, best = 0, at = 0;
cin >> n;
for (int i = 1; i <= n; i++) {
  int a;
  cin >> a;
  if (a > best) best = a, at = i;
}
cout << at << '\n';`, { small: ['3\n7 7 7'], wrong: [r`int n, b = 0, at = 0; cin >> n; for (int i = 1; i <= n; i++) { int a; cin >> a; if (a >= b) b = a, at = i; } cout << at;`] }),
  quick('Which Corner', 600, r`The lab has its center at $(0, 0)$. You stand at $(x, y)$. The four rooms are: $1$ if both numbers are positive, $2$ if only $y$ is positive, $3$ if both are negative, $4$ if only $x$ is positive. In which room are you?`,
    'x:-100..100 y:-100..100', 'Print the room number.', [['3 5', '1'], ['-2 4', '2']],
    'Use four cases.', r`
int x, y;
cin >> x >> y;
if (x > 0) cout << (y > 0 ? 1 : 4) << '\n';
else cout << (y > 0 ? 2 : 3) << '\n';`, {
      note: r`$x \ne 0$ and $y \ne 0$.`, small: ['-1 -1', '7 -7', '-7 7'], lines: 'x:-100..100 y:-100..100 ?x&&y',
      gen: r`int x = rnd.next(1, 100), y = rnd.next(1, 100); cout << (kind % 2 ? x : -x) << ' ' << (kind / 2 ? y : -y) << '\n';`, runs: [3, 3, 3, 3] }),
  quick('Going Up', 700, r`How many times is a height larger than the height right before it?`,
    'n:1..100 | a[n]:1..100', 'Print the number of times.', [['5\n1 3 3 2 6', '2', '$1 \\to 3$ and $2 \\to 6$.']],
    'Compare neighbors.', r`
int n, up = 0;
cin >> n;
vector<int> a(n);
for (int &x : a) cin >> x;
for (int i = 1; i < n; i++)
  if (a[i] > a[i - 1]) up++;
cout << up << '\n';`, { small: ['1\n5', '3\n4 4 4'], wrong: [r`int n, u = 0; cin >> n; vector<int> a(n); for (int &x : a) cin >> x; for (int i = 1; i < n; i++) u += a[i] >= a[i - 1]; cout << u;`] }),
  quick('Good Password', 700, r`A password is good if it has at least $8$ characters and at least one digit. Is it good?`,
    'n:1..20 | s<n>:a-e0-1', 'Print YES or NO.', [['9\nabcde1abc', 'YES'], ['4\na1b0', 'NO', 'It is too short.']],
    'Check both conditions.', r`
int n;
string s;
cin >> n >> s;
bool digit = false;
for (char c : s) digit |= isdigit(c) != 0;
cout << (n >= 8 && digit ? "YES" : "NO") << '\n';`, { small: ['8\nabcdeabc', '8\nabcdeab0', '7\nabcdeb0', '12\nabcdeabcdeab'], wrong: [r`int n; string s; cin >> n >> s; cout << (n >= 8 ? "YES" : "NO");`, r`int n; string s; cin >> n >> s; bool d = false; for (char c : s) d |= c < 'a'; cout << (n > 8 && d ? "YES" : "NO");`] }),
  quick('Passing Grade', 700, r`A robot passes if the average of its $n$ scores is at least $p$. Does it pass?`,
    'n:1..100 p:0..100 | a[n]:0..100', 'Print YES or NO.', [['3 70\n60 70 80', 'YES'], ['2 71\n70 71', 'NO', 'The average is $70.5$.']],
    r`Compare the sum with $p \cdot n$, so you do not need fractions.`, r`
int n, p, sum = 0;
cin >> n >> p;
for (int i = 0; i < n; i++) {
  int a;
  cin >> a;
  sum += a;
}
cout << (sum >= p * n ? "YES" : "NO") << '\n';`, { small: ['3 34\n33 33 34', '1 0\n0', '2 50\n50 50'], wrong: [r`int n, p, s = 0; cin >> n >> p; for (int i = 0; i < n; i++) { int a; cin >> a; s += a; } cout << (s > p * n ? "YES" : "NO");`] }),
  quick('Vending Machine', 600, r`A snack costs $p$ cents. You put in $a$ coins of $10$ cents and $b$ coins of $5$ cents. How much change do you get?`,
    'p:1..1000 a:0..100 b:0..100', r`Print the change, or $-1$ if you did not pay enough.`, [['32 3 1', '3', 'You paid $35$.'], ['50 2 2', '-1']],
    r`You paid $10a + 5b$.`, r`
int p, a, b;
cin >> p >> a >> b;
int paid = 10 * a + 5 * b;
cout << (paid >= p ? paid - p : -1) << '\n';`, { small: ['15 1 1', '1 0 0'], wrong: [r`int p, a, b; cin >> p >> a >> b; cout << 10 * a + 5 * b - p;`] }),
  quick('Laser Gate', 700, r`Two lasers are at positions $a$ and $b$. You stand at $x$. Are you strictly between the lasers?`,
    'a:1..100 b:1..100 x:1..100', 'Print YES or NO.', [['9 2 5', 'YES'], ['3 8 3', 'NO', 'You are on a laser.']],
    r`Check $\min(a, b) < x < \max(a, b)$.`, r`
int a, b, x;
cin >> a >> b >> x;
cout << (min(a, b) < x && x < max(a, b) ? "YES" : "NO") << '\n';`, { small: ['1 5 3', '5 1 3', '5 1 1', '4 4 4', '1 5 5'], wrong: [r`int a, b, x; cin >> a >> b >> x; cout << (a < x && x < b ? "YES" : "NO");`, r`int a, b, x; cin >> a >> b >> x; cout << (min(a, b) <= x && x <= max(a, b) ? "YES" : "NO");`] }),
  quick('Blinking Lights', 700, r`At second $s$, a light blinks if $s$ is divisible by $a$ or by $b$. How many times does it blink in seconds $1$ to $n$?`,
    'n:1..10000 a:1..100 b:1..100', 'Print the number of blinks.', [['10 2 3', '7', 'It blinks at $2, 3, 4, 6, 8, 9, 10$.']],
    'Check every second in a loop.', r`
int n, a, b, blinks = 0;
cin >> n >> a >> b;
for (int s = 1; s <= n; s++)
  if (s % a == 0 || s % b == 0) blinks++;
cout << blinks << '\n';`, { small: ['6 6 6', '3 5 7'], wrong: [r`int n, a, b; cin >> n >> a >> b; cout << n / a + n / b;`] }),
  quick('Mirror Plate', 700, 'Does the plate read the same forwards and backwards?',
    'n:1..100 | s<n>:AB1', 'Print YES or NO.', [['5\nA1B1A', 'YES'], ['3\nAAB', 'NO']],
    'Reverse the string and compare.', r`
int n;
string s;
cin >> n >> s;
string t(s.rbegin(), s.rend());
cout << (s == t ? "YES" : "NO") << '\n';`, { small: ['1\nB', '4\nABBA', '4\nABAA', '6\n1AABB1'], wrong: [r`int n; string s; cin >> n >> s; cout << (s[0] == s.back() ? "YES" : "NO");`] }),
  quick('Swap the Ends', 600, r`Swap the first and the last number of the list.`,
    'n:1..100 | a[n]:1..1000', 'Print the new list.', [['4\n5 6 7 8', '8 6 7 5']],
    'Use `swap(a[0], a[n - 1])`.', r`
int n;
cin >> n;
vector<int> a(n);
for (int &x : a) cin >> x;
swap(a[0], a[n - 1]);
for (int x : a) cout << x << ' ';
cout << '\n';`),
  quick('Plus, Minus, Zero', 500, r`Count how many numbers are positive, how many are negative, and how many are zero.`,
    'n:1..100 | a[n]:-3..3', 'Print the three counts in this order.', [['5\n1 0 -2 3 -1', '2 2 1']],
    'Use three counters.', r`
int n, plus = 0, minus = 0, zero = 0;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  if (a > 0) plus++;
  else if (a < 0) minus++;
  else zero++;
}
cout << plus << ' ' << minus << ' ' << zero << '\n';`),
  quick('Power Bill', 600, r`The first $100$ units of power cost $1$ coin each. Every unit after that costs $2$ coins. How much do $n$ units cost?`,
    'n:0..1000', 'Print the price.', [['130', '160', r`$100 + 30 \cdot 2 = 160$.`], ['40', '40']],
    'Use two cases.', r`
int n;
cin >> n;
cout << (n <= 100 ? n : 100 + (n - 100) * 2) << '\n';`, { small: ['100', '101', '0'], wrong: [r`int n; cin >> n; cout << (n <= 100 ? n : n * 2);`] }),
  quick('Hide the Digits', 600, 'Replace every digit in the text with `#`.',
    'n:1..100 | s<n>:a-z0-9', 'Print the new text.', [['6\nlab123', 'lab###']],
    'Check each character with `isdigit`.', r`
int n;
string s;
cin >> n >> s;
for (char &c : s)
  if (isdigit(c)) c = '#';
cout << s << '\n';`),
  quick('Every Other Locker', 500, r`You open lockers $1, 3, 5, \ldots$ and add up the numbers inside. What is the sum?`,
    'n:1..100 | a[n]:1..1000', 'Print the sum.', [['5\n4 9 1 9 2', '7']],
    'Move two steps at a time.', r`
int n, sum = 0;
cin >> n;
for (int i = 1; i <= n; i++) {
  int a;
  cin >> a;
  if (i % 2) sum += a;
}
cout << sum << '\n';`),
  quick('Balanced Tray', 700, r`A tray holds $2n$ jars in a row. Do the first $n$ jars weigh the same in total as the last $n$?`,
    'n:1..100 | a[2n]:1..5', 'Print YES or NO.', [['2\n3 1 2 2', 'YES'], ['1\n4 5', 'NO']],
    'Add the first half and subtract the second half.', r`
int n, left = 0;
cin >> n;
for (int i = 0; i < 2 * n; i++) {
  int a;
  cin >> a;
  left += i < n ? a : -a;
}
cout << (left == 0 ? "YES" : "NO") << '\n';`, { small: ['1\n2 2', '3\n1 2 3 3 2 1', '3\n1 1 5 5 1 2'] }),
  quick('Echo', 600, r`An echo repeats a word $k$ times. Print the word $k$ times with \`-\` between the copies.`,
    'n:1..20 k:1..20 | s<n>:a-z', 'Print the text.', [['2 3\nhi', 'hi-hi-hi']],
    'Print the dash before every copy except the first.', r`
int n, k;
string s;
cin >> n >> k >> s;
for (int i = 0; i < k; i++) cout << (i ? "-" : "") << s;
cout << '\n';`, { small: ['1 1\na'] }),
  quick('Climbing Robot', 800, r`A robot climbs a wall of height $h$. Every day it climbs $u$. Every night it slides down $d$. On which day does it reach the top?`,
    'h:1..1000 u:1..100 d:0..u-1', 'Print the day.', [['10 4 1', '3', 'At the end of the days it is at $4$, $7$ and $10$.']],
    'Simulate day by day and stop as soon as the robot is at the top, before it slides.', r`
int h, u, d, at = 0, day = 0;
cin >> h >> u >> d;
while (true) {
  day++;
  at += u;
  if (at >= h) break;
  at -= d;
}
cout << day << '\n';`, { small: ['1 5 0', '5 5 4', '6 5 4', '9 3 0'], wrong: [r`int h, u, d; cin >> h >> u >> d; cout << (h + u - d - 1) / (u - d);`] }),
  quick('Close to Zero', 800, r`Print the number that is closest to $0$. If two numbers are equally close, print the positive one.`,
    'n:1..100 | a[n]:-1000..1000', 'Print one number.', [['4\n-3 7 3 9', '3']],
    'Compare absolute values first. On a tie, take the larger number.', r`
int n, best = 1e9;
cin >> n;
while (n--) {
  int a;
  cin >> a;
  if (abs(a) < abs(best) || (abs(a) == abs(best) && a > best)) best = a;
}
cout << best << '\n';`, { small: ['2\n4 -4', '2\n-4 4', '2\n-5 -2', '1\n-9'], wrong: [r`int n, b = 1e9; cin >> n; while (n--) { int a; cin >> a; if (abs(a) < abs(b)) b = a; } cout << b;`] }),
  quick('Full Shelves', 800, 'A shelf plan has `#` for a box and `.` for an empty place. How many rows are completely full?',
    'n:1..20 m:1..20 | g<n,m>:#.', 'Print the number of full rows.', [['3 3\n###\n#.#\n###', '2']],
    'A row is full if it has no `.`.', r`
int n, m, full = 0;
cin >> n >> m;
while (n--) {
  string row;
  cin >> row;
  if (row.find('.') == string::npos) full++;
}
cout << full << '\n';`, { small: ['4 1\n#\n.\n#\n#', '2 2\n..\n##', '3 2\n##\n##\n##'], wrong: [r`int n, m, f = 0; cin >> n >> m; while (n--) { string s; cin >> s; f += s[0] == '#'; } cout << f;`] }),
  quick('Overtime', 500, r`A robot should work at most $40$ hours in five days. You know the hours of each day. How many hours of overtime did it work?`,
    'a[5]:0..12', 'Print the hours above $40$, or $0$.', [['9 9 9 9 9', '5'], ['8 8 8 0 8', '0']],
    'Add the five numbers and compare with $40$.', r`
int sum = 0;
for (int i = 0; i < 5; i++) {
  int a;
  cin >> a;
  sum += a;
}
cout << max(0, sum - 40) << '\n';`, { small: ['8 8 8 8 8', '12 12 12 5 0'], wrong: [r`int s = 0; for (int i = 0; i < 5; i++) { int a; cin >> a; s += a; } cout << s - 40;`] }),
]
