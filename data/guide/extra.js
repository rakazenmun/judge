import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('cf-1593A', {
    legend: r`Three people take part in an election, and they have $a$, $b$ and $c$ votes. For each of them, find the smallest number of extra votes that makes this person win. To win, a person must have more votes than each of the two others. Look at each person alone: the others do not get extra votes.`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 10^4$), the number of test cases.

Each of the next $t$ lines contains three integers $a$, $b$ and $c$ ($0 \le a, b, c \le 10^9$).`,
    output: 'For each test case, print three numbers: the extra votes for the first, the second and the third person.',
    lines: 't:1..10^4 | t* a:0..10^9 b:0..10^9 c:0..10^9',
    gen: r`
int t = kind == 0 ? 200 : 2000, top = kind == 0 ? 4 : 1000000000;
cout << t << '\n';
while (t--) cout << rnd.next(0, top) << ' ' << rnd.next(0, top) << ' ' << rnd.next(0, top) << '\n';`,
    runs: [3, 2],
    hint: 'How many votes does the first person need if the best of the others has $m$ votes?',
    how: r`A person with $x$ votes must reach $m + 1$, where $m$ is the larger number of the two others. So the answer is $\max(0, m + 1 - x)$.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int a, b, c;
  cin >> a >> b >> c;
  cout << max(0, max(b, c) + 1 - a) << ' ';
  cout << max(0, max(a, c) + 1 - b) << ' ';
  cout << max(0, max(a, b) + 1 - c) << '\n';
}`,
  }),
  bronze('cf-1560B', {
    legend: r`An even number of people stand in a circle. They have the numbers $1, 2, 3, \ldots$ in this order. Everybody looks at the person on the opposite side of the circle.

You know that person $a$ looks at person $b$. At whom does person $c$ look?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 10^4$), the number of test cases.

Each of the next $t$ lines contains three different integers $a$, $b$ and $c$ ($1 \le a, b, c \le 10^8$).`,
    output: r`For each test case, print the number of the person, or $-1$ if there is no such circle.`,
    lines: 't:1..10^4 | t* a:1..10^8 b:1..10^8 c:1..10^8 ?a!=b&&a!=c&&b!=c',
    gen: r`
int t = kind == 0 ? 500 : 2000, top = kind == 0 ? 9 : 100000000;
cout << t << '\n';
while (t--) {
  auto x = rnd.distinct(3, 1, top);
  if (kind && rnd.next(2)) {
    int half = rnd.next(2, top / 2);
    x[0] = rnd.next(1, half), x[1] = x[0] + half, x[2] = x[0];
    while (x[2] == x[0] || x[2] == x[1]) x[2] = rnd.next(1, 2 * half);
    if (rnd.next(2)) swap(x[0], x[1]);
  }
  cout << x[0] << ' ' << x[1] << ' ' << x[2] << '\n';
}`,
    runs: [3, 3],
    hint: r`How many people are between $a$ and $b$? This gives you the size of the circle.`,
    how: r`Half of the circle has $h = |a - b|$ people, so there are $2h$ people. If one of the three numbers is larger than $2h$, there is no such circle. Otherwise, person $c$ looks at $c + h$ or at $c - h$, whichever is in the circle.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int a, b, c;
  cin >> a >> b >> c;
  int half = abs(a - b);
  if (max({a, b, c}) > 2 * half) cout << -1 << '\n';
  else cout << (c > half ? c - half : c + half) << '\n';
}`,
  }),
  bronze('cses-1631', {
    legend: r`Kotivalo and Justiina want to read the same $n$ books. For each book, you know how many minutes it takes to read it, and this is the same for both. They have only one copy of each book, so they can not read the same book at the same time. Each of them reads a book from the start to the end without a break.

How many minutes do they need until both have read all books?`,
    output: 'Print the smallest total time.',
    lines: 'n:1..200000 | t[n]:1..10^9',
    gen: r`
int n = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(100, 1000) : 100000;
vector<int> t(n);
for (int &x : t) x = rnd.next(1, kind == 0 ? 9 : kind == 1 ? 1000000000 : 90);
if (kind == 2) for (int &x : t) x = 999999900 + x % 9;
if (rnd.next(2)) t[rnd.next(0, n - 1)] = kind == 0 ? 20 : 1000000000;
cout << n << '\n';
println(t);`,
    runs: [9, 5, 1],
    small: ['1\n7', '2\n5 5', '2\n1 9'],
    hint: 'What can force them to wait? Think about one very long book.',
    how: r`If one book takes longer than all the others together, one person must wait while the other one reads it. Then the answer is two times the longest book. Otherwise they can always plan it without waiting, and the answer is the sum of all books. So take the larger one of these two numbers.`,
    solution: r`
int n;
cin >> n;
long long sum = 0, longest = 0;
while (n--) {
  long long t;
  cin >> t;
  sum += t;
  longest = max(longest, t);
}
cout << max(sum, 2 * longest);`,
  }),
  bronze('cf-1914C', {
    legend: r`A game has $n$ quests. Monocarp gets $a_i$ points when he does quest $i$ for the first time, and $b_i$ points each time that he does it again.

Quest $1$ is open from the start. Quest $i$ is open only after he has done all quests before it at least once. He has time for at most $k$ quests in total. How many points can he get?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 10^4$), the number of test cases.

Each test case has three lines. The first one contains two integers $n$ and $k$ ($1 \le n, k \le 2 \cdot 10^5$). The second one contains $n$ integers $a_1, \ldots, a_n$, and the third one contains $n$ integers $b_1, \ldots, b_n$ ($1 \le a_i, b_i \le 1000$).

The sum of $n$ over all test cases is at most $2 \cdot 10^5$.`,
    output: 'For each test case, print the largest number of points on its own line.',
    valid: r`
int t = inf.readInt(1, 10000, "t"), all = 0;
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 200000, "n");
  inf.readSpace();
  inf.readInt(1, 200000, "k");
  inf.readEoln();
  ensuref((all += n) <= 200000, "there are too many quests");
  for (int i = 0; i < 2; i++) {
    inf.readInts(n, 1, 1000, "points");
    inf.readEoln();
  }
}`,
    gen: r`
int t = kind == 0 ? 200 : kind == 1 ? 20 : 1;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(50, 200) : 100000, k = kind == 0 ? rnd.next(1, 9) : rnd.next(1, 2 * n);
  cout << n << ' ' << k << '\n';
  for (int i = 0; i < 2; i++) {
    vector<int> a(n);
    for (int j = 0; j < n; j++) a[j] = kind == 0 ? rnd.next(1, 9) : i && rnd.next(3) ? rnd.next(1, min(1000, 9 + j)) : rnd.next(1, kind == 2 ? 9 : 1000);
    println(a);
  }
}`,
    runs: [5, 4, 1],
    hint: r`Suppose he does exactly the first $i$ quests. What does he do with the rest of his time?`,
    how: r`Try every $i$ up to $\min(n, k)$. He does the first $i$ quests once and gets the sum of $a_1, \ldots, a_i$. Then he repeats the best one of them, the one with the largest $b$, for the other $k - i$ times. Keep the sum and the largest $b$ while $i$ grows.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int n, k;
  cin >> n >> k;
  vector<int> a(n), b(n);
  for (int &x : a) cin >> x;
  for (int &x : b) cin >> x;
  int sum = 0, most = 0, best = 0;
  for (int i = 0; i < min(n, k); i++) {
    sum += a[i];
    most = max(most, b[i]);
    best = max(best, sum + most * (k - i - 1));
  }
  cout << best << '\n';
}`,
  }),
  bronze('cf-1566B', {
    legend: r`The MEX of a binary string is the smallest of the numbers $0$, $1$ and $2$ that is not in it. For example, the MEX of \`001011\` is $2$, the MEX of \`111\` is $0$, and the MEX of \`0\` is $1$.

You can cut a string into parts, or leave it as it is. Then add up the MEX of all parts. What is the smallest possible sum?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 10^4$), the number of test cases.

Each of the next $t$ lines contains a string of the characters \`0\` and \`1\`. It has from $1$ to $10^5$ characters.

All strings together have at most $10^5$ characters.`,
    output: 'For each test case, print the smallest sum on its own line.',
    valid: r`
int t = inf.readInt(1, 10000, "t"), all = 0;
inf.readEoln();
while (t--) {
  all += inf.readToken("[01]{1,100000}", "s").size();
  inf.readEoln();
}
ensuref(all <= 100000, "the strings are too long");`,
    gen: r`
int t = kind == 0 ? 300 : kind == 1 ? 40 : 3;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 7) : kind == 1 ? rnd.next(20, 200) : 30000, a = rnd.next(0, n - 1), b = rnd.next(0, n - 1);
  string s(n, kind && rnd.next(2) ? '0' : '1');
  for (int i = min(a, b); i <= max(a, b); i++) s[i] = kind == 0 ? '0' + rnd.next(2) : '0' + '1' - s[i];
  cout << s << '\n';
}`,
    runs: [5, 4, 2],
    hint: 'The whole string never has a MEX above $2$. When can you do better?',
    how: r`Put every group of zeros into its own part. Each of these parts has the MEX $1$, and the parts with ones have the MEX $0$. So with no zeros the answer is $0$, and with one group it is $1$. With two or more groups, do not cut at all: the answer is $2$.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  string s;
  cin >> s;
  int groups = 0;
  for (int i = 0; i < s.size(); i++) groups += s[i] == '0' && (i == 0 || s[i - 1] == '1');
  cout << min(groups, 2) << '\n';
}`,
  }),
  bronze('usaco-642', {
    legend: r`Farmer John has $n$ cows at different points of a map. He needs one field in the shape of a rectangle that has all of them inside or on its border. Its sides go straight up and straight to the right.

He wants a smaller field, so he sells up to three cows. What is the smallest possible area of the field for the cows that are left? The area can be $0$ if they stand on one line.`,
    output: 'Print the smallest area.',
    lines: 'n:5..50000 | n* x:1..40000 y:1..40000',
    gen: r`
int n = kind == 0 ? rnd.next(5, 9) : kind == 1 ? 200 : 30000, top = kind == 0 ? 9 : kind == 1 ? 40000 : 90;
cout << n << '\n';
for (int i = 0; i < n; i++) {
  int x = rnd.next(1, top), y = rnd.next(1, top);
  if (kind && i < 5) (rnd.next(2) ? x : y) = 40000 - rnd.next(0, 9) * 700;
  if (kind == 1 && i >= 5 && rnd.next(3)) x = rnd.next(9000, 20000), y = rnd.next(9000, 20000);
  cout << x << ' ' << y << '\n';
}`,
    runs: [10, 6, 1],
    hint: 'Selling a cow only helps if she is at the border of the field. Which cows can that be?',
    how: r`Only the three cows furthest to the left, right, top or bottom can matter, so there are at most $12$ candidates. Try all ways to sell three of them. For each way, find the new border: go through the first four cows of each sorted order and take the first one that is not sold.`,
    solution: r`
int main() {
  int n;
  cin >> n;
  vector<pair<int, int>> x(n), y(n);
  for (int i = 0; i < n; i++) {
    int a, b;
    cin >> a >> b;
    x[i] = {a, i};
    y[i] = {b, i};
  }
  sort(x.begin(), x.end());
  sort(y.begin(), y.end());
  vector<int> who;
  for (int i = 0; i < 3; i++)
    for (int cow : {x[i].second, x[n - 1 - i].second, y[i].second, y[n - 1 - i].second}) who.push_back(cow);
  auto size = [&](vector<pair<int, int>> &list, set<int> &sold) {
    int low = 0, high = n - 1;
    while (sold.count(list[low].second)) low++;
    while (sold.count(list[high].second)) high--;
    return list[high].first - list[low].first;
  };
  long long best = LLONG_MAX;
  for (int a : who)
    for (int b : who)
      for (int c : who) {
        set<int> sold = {a, b, c};
        best = min(best, 1LL * size(x, sold) * size(y, sold));
      }
  cout << best;
}`,
  }),
  bronze('cf-1624D', {
    legend: r`You have a string $s$ with $n$ lowercase letters and $k$ colors. Give some letters a color, at most one color per letter. You must use every color at least once, and some letters can stay without a color.

Then, for each color, you may swap letters of this color with each other as often as you want. After that, the letters of each color must form a palindrome when you read them from left to right.

Make the shortest of these $k$ palindromes as long as possible.`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 10^4$), the number of test cases.

Each test case has two lines. The first one contains two integers $n$ and $k$ ($1 \le k \le n \le 2 \cdot 10^5$). The second one contains the string $s$ with $n$ lowercase letters.

The sum of $n$ over all test cases is at most $2 \cdot 10^5$.`,
    output: 'For each test case, print the length of the shortest palindrome on its own line.',
    valid: r`
int t = inf.readInt(1, 10000, "t"), all = 0;
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 200000, "n");
  inf.readSpace();
  inf.readInt(1, n, "k");
  inf.readEoln();
  ensuref((int)inf.readToken("[a-z]{1,200000}", "s").size() == n, "the length is wrong");
  inf.readEoln();
  ensuref((all += n) <= 200000, "the strings are too long");
}`,
    gen: r`
int t = kind == 0 ? 300 : kind == 1 ? 30 : 1;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 12) : kind == 1 ? rnd.next(50, 300) : 100000, k = rnd.next(1, rnd.next(2) ? n : max(1, n / 5));
  string letters = string("abcdefghijklmnopqrstuvwxyz").substr(0, rnd.any(vector<int>{1, 3, 26})), s;
  if (kind == 2) letters = "ab", k = 777;
  while (s.size() < n) s += rnd.any(letters);
  cout << n << ' ' << k << '\n' << s << '\n';
}`,
    runs: [5, 4, 1],
    hint: 'A palindrome is made of pairs of equal letters, and it can have one more letter in the middle.',
    how: r`Count the pairs of equal letters. Give each color the same number of pairs, $\lfloor \text{pairs} / k \rfloor$. All letters that are left can be used as middle letters. If there are at least $k$ of them, every palindrome gets one letter longer.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int n, k;
  string s;
  cin >> n >> k >> s;
  vector<int> count(26);
  for (char c : s) count[c - 'a']++;
  int pairs = 0;
  for (int x : count) pairs += x / 2;
  int size = pairs / k * 2;
  if (n - size * k >= k) size++;
  cout << size << '\n';
}`,
  }),
  bronze('cf-1772D', {
    legend: r`You are given a list of integers $a_1, a_2, \ldots, a_n$. Find an integer $x$ so that the list $|a_1 - x|, |a_2 - x|, \ldots, |a_n - x|$ is sorted: no number in it is larger than the next one.`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 2 \cdot 10^4$), the number of test cases.

Each test case has two lines. The first one contains one integer $n$ ($2 \le n \le 2 \cdot 10^5$). The second one contains $n$ integers $a_1, \ldots, a_n$ ($1 \le a_i \le 10^8$).

The sum of $n$ over all test cases is at most $2 \cdot 10^5$.`,
    output: r`For each test case, print an integer $x$ with $0 \le x \le 10^9$, or $-1$ if there is none. If there is more than one answer, print any of them.`,
    valid: r`
int t = inf.readInt(1, 20000, "t"), all = 0;
inf.readEoln();
while (t--) {
  int n = inf.readInt(2, 200000, "n");
  inf.readEoln();
  inf.readInts(n, 1, 100000000, "a");
  inf.readEoln();
  ensuref((all += n) <= 200000, "the lists are too long");
}`,
    gen: r`
int t = kind == 0 ? 400 : kind == 1 ? 40 : 1;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(2, 5) : kind == 1 ? rnd.next(20, 100) : 60000, top = kind == 0 ? 7 : kind == 1 ? 100000000 : 1000;
  int x = rnd.next(1, top);
  vector<int> a(n);
  for (int &v : a) v = rnd.next(1, top);
  if (rnd.next(4)) sort(a.begin(), a.end(), [&](int p, int q) { return abs(p - x) < abs(q - x); });
  if (rnd.next(4) == 0) swap(a[0], a[rnd.next(1, n - 1)]);
  cout << n << '\n';
  println(a);
}`,
    runs: [5, 4, 1],
    checker: r`
int t = inf.readInt();
for (int test = 1; test <= t; test++) {
  auto a = inf.readInts(inf.readInt());
  int want = ans.readInt(), x = ouf.readInt(-1, 1000000000);
  if (want == -1 && x == -1) continue;
  if (x == -1) quitf(_wa, "test case %d: there is an answer", test);
  for (int i = 0; i + 1 < (int)a.size(); i++)
    if (abs(a[i] - x) > abs(a[i + 1] - x)) quitf(_wa, "test case %d: the list is not sorted", test);
}
quitf(_ok, "correct");`,
    hint: r`Look at only two neighbors, $a_i$ and $a_{i+1}$. For which $x$ are they in the right order?`,
    how: r`The number $|a_i - x|$ is the distance from $a_i$ to $x$. If $a_i < a_{i+1}$, then $x$ must not be closer to $a_{i+1}$, so $x \le \lfloor (a_i + a_{i+1}) / 2 \rfloor$. If $a_i > a_{i+1}$, then $x \ge \lceil (a_i + a_{i+1}) / 2 \rceil$. Keep the largest lower limit and the smallest upper limit. If they do not cross, the lower limit is an answer.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int n;
  cin >> n;
  vector<int> a(n);
  for (int &x : a) cin >> x;
  int low = 0, high = 1e9;
  for (int i = 0; i + 1 < n; i++) {
    int sum = a[i] + a[i + 1];
    if (a[i] < a[i + 1]) high = min(high, sum / 2);
    if (a[i] > a[i + 1]) low = max(low, (sum + 1) / 2);
  }
  cout << (low <= high ? low : -1) << '\n';
}`,
  }),
  bronze('usaco-509', {
    legend: r`Bessie wrote down a number in base $x$, and then the same number in base $y$. She forgot both bases, but she knows that they are from $10$ to $15\,000$. In both bases, the number has exactly three digits, and each digit is from $1$ to $9$.

Find $x$ and $y$.`,
    input: r`The first line contains one integer $k$ ($1 \le k \le 10$), the number of test cases.

Each of the next $k$ lines contains two numbers with three digits from $1$ to $9$: the number in base $x$ and the number in base $y$. There is always exactly one answer.`,
    output: r`For each test case, print $x$ and $y$ on its own line.`,
    valid: r`
int k = inf.readInt(1, 10, "k");
inf.readEoln();
while (k--) {
  inf.readToken("[1-9]{3}", "first");
  inf.readSpace();
  inf.readToken("[1-9]{3}", "second");
  inf.readEoln();
}`,
    gen: r`
cout << "10\n";
for (int k = 0; k < 10;) {
  string p = rnd.next("[1-9]{3}"), q = rnd.next("[1-9]{3}");
  auto value = [](string &s, long long b) { return ((s[0] - '0') * b + s[1] - '0') * b + s[2] - '0'; };
  int found = 0;
  long long y = 10;
  for (long long x = 10; x <= 15000; x++) {
    while (y < 15000 && value(q, y) < value(p, x)) y++;
    found += value(q, y) == value(p, x);
  }
  if (found != 1) continue;
  cout << p << ' ' << q << '\n';
  k++;
}`,
    runs: [11],
    hint: r`If the base $x$ gets larger, the number gets larger. How can you find the matching $y$ quickly?`,
    how: r`Go through all $x$ from $10$ to $15\,000$ and keep a pointer for $y$. The value in base $y$ must be at least the value in base $x$, so move $y$ forward while it is too small. It never has to go back. When both values are equal, you have the answer. The values are at most about $2 \cdot 10^9$, so use \`long long\`.`,
    solution: r`
long long value(string s, long long base) {
  return ((s[0] - '0') * base + s[1] - '0') * base + s[2] - '0';
}

int main() {
  int k;
  cin >> k;
  while (k--) {
    string p, q;
    cin >> p >> q;
    int y = 10;
    for (int x = 10; x <= 15000; x++) {
      while (y < 15000 && value(q, y) < value(p, x)) y++;
      if (value(q, y) == value(p, x)) cout << x << ' ' << y << '\n';
    }
  }
}`,
  }),
  bronze('cf-1873G', {
    legend: r`You have a string of the letters \`A\` and \`B\`. In one step you can do one of these two things, and you get one coin for it:

- Change \`AB\` into \`BC\`.
- Change \`BA\` into \`CB\`.

The two letters must stand next to each other. How many coins can you get?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 1000$), the number of test cases.

Each of the next $t$ lines contains a string of the letters \`A\` and \`B\`. It has from $1$ to $2 \cdot 10^5$ letters.

All strings together have at most $2 \cdot 10^5$ letters.`,
    output: 'For each test case, print the largest number of coins on its own line.',
    valid: r`
int t = inf.readInt(1, 1000, "t"), all = 0;
inf.readEoln();
while (t--) {
  all += inf.readToken("[AB]{1,200000}", "s").size();
  inf.readEoln();
}
ensuref(all <= 200000, "the strings are too long");`,
    gen: r`
int t = kind == 0 ? 400 : kind == 1 ? 40 : 2;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 9) : kind == 1 ? rnd.next(20, 300) : 80000, gap = rnd.any(vector<int>{1, 4, 30});
  string s;
  while (s.size() < n) s += string(rnd.next(kind ? 1 : 0, gap), 'A') + "B";
  s.resize(n);
  if (kind && rnd.next(2)) s.back() = 'A';
  cout << s << '\n';
}`,
    runs: [5, 4, 1],
    hint: r`Look at one \`B\`. What happens if it eats all the \`A\` on one side of it?`,
    how: r`A \`B\` can walk over all \`A\` on one side, and it gets one coin for each of them. But it leaves a \`C\` behind, so it can not go to the other side any more. The \`B\` letters cut the string into groups of \`A\`, and some groups can be empty. There is one group more than there are \`B\` letters, so exactly one group stays. Leave the smallest one.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  string s;
  cin >> s;
  int total = 0, group = 0, least = INT_MAX;
  for (char c : s + "B") {
    if (c == 'A') group++;
    else {
      total += group;
      least = min(least, group);
      group = 0;
    }
  }
  cout << total - least << '\n';
}`,
  }),
  bronze('kattis-gmo', {
    legend: r`A biologist wants to change the DNA of an apple. DNA is a string of the letters \`A\`, \`C\`, \`G\` and \`T\`. She wants a gene of a pig to appear in the DNA of the apple, as one piece without gaps.

She can only insert letters into the DNA of the apple, at any place. She can not remove letters. Each kind of letter has its own price. What is the smallest total price?`,
    input: r`The first line contains the DNA of the apple, from $1$ to $10\,000$ letters.

The second line contains the gene of the pig, from $1$ to $5000$ letters.

The third line contains four integers from $0$ to $1000$: the prices for one \`A\`, one \`C\`, one \`G\` and one \`T\`.`,
    output: 'Print the smallest total price.',
    valid: r`
inf.readToken("[ACGT]{1,10000}", "apple");
inf.readEoln();
inf.readToken("[ACGT]{1,5000}", "pig");
inf.readEoln();
inf.readInts(4, 0, 1000, "price");
inf.readEoln();`,
    gen: r`
int n = kind == 0 ? rnd.next(1, 9) : kind == 1 ? rnd.next(50, 500) : 10000, m = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(5, 200) : 5000;
string letters = kind == 0 ? "AC" : "ACGT", a, b;
if (kind == 2) letters = "AC";
while (a.size() < n) a += rnd.any(letters);
while (b.size() < m) b += rnd.any(letters);
if (kind == 1) {
  int from = rnd.next(0, n - 5);
  string part = a.substr(from, rnd.next(4, 40));
  for (char c : part) b.insert(rnd.next(0, (int)b.size()), 1, c);
}
cout << a << '\n' << b << '\n';
for (int i = 0; i < 4; i++) cout << rnd.next(0, kind == 0 ? 9 : 1000) << (i < 3 ? ' ' : '\n');`,
    runs: [9, 6, 2],
    hint: 'Some letters of the gene are already in the DNA. What must be true for them?',
    how: r`The letters that she can use again stand next to each other in the apple DNA, because nothing can be removed between them. In the gene, they must appear in the same order, but there can be gaps, which she fills. So try every start in the apple DNA. Take letter after letter and match each one with the next possible place in the gene. Add up the prices of the matched letters. The answer is the price of the whole gene minus the best such sum.`,
    solution: r`
string a, b;
cin >> a >> b;
map<char, int> cost;
for (char c : {'A', 'C', 'G', 'T'}) cin >> cost[c];
int total = 0, best = 0;
for (char c : b) total += cost[c];
for (int start = 0; start < a.size(); start++) {
  int i = start, saved = 0;
  for (char c : b) {
    if (i < a.size() && a[i] == c) {
      saved += cost[c];
      i++;
    }
  }
  best = max(best, saved);
}
cout << total - best;`,
  }),
  bronze('cses-2431', {
    legend: r`Write all positive integers one after another: $123456789101112131415\ldots$ Which digit is at place $k$?`,
    input: r`The first line contains one integer $q$ ($1 \le q \le 1000$), the number of queries.

Each of the next $q$ lines contains one integer $k$ ($1 \le k \le 10^{18}$).`,
    output: 'Print the digit for each query on its own line.',
    lines: 'q:1..1000 | q* k:1..10^18',
    gen: r`
int q = kind == 0 ? 200 : 300;
cout << q << '\n';
for (int i = 1; i <= q; i++) {
  long long k = i;
  if (kind == 1) k = 9 + rnd.next(1, 40) * 1LL * rnd.next(1, 90);
  if (kind == 2) k = rnd.next(1LL, (long long)pow(10, rnd.next(1, 18)));
  if (kind == 3) {
    long long end = 0, size = 9;
    for (int d = 1, most = rnd.next(1, 16); d <= most; d++, size *= 10) end += d * size;
    k = max(1LL, end + rnd.next(-20, 20));
  }
  cout << k << '\n';
}`,
    runs: [1, 3, 4, 4],
    small: ['2\n1000000000000000000\n1'],
    hint: r`There are $9$ numbers with one digit, $90$ with two digits, $900$ with three digits, and so on.`,
    how: r`First find out how many digits the number at place $k$ has: subtract $9 \cdot 1$, then $90 \cdot 2$, then $900 \cdot 3$, as long as $k$ is larger. Now the place is among the numbers with $d$ digits. The number is $10^{d-1} + \lfloor (k - 1) / d \rfloor$, and its digit is at index $(k - 1) \bmod d$.`,
    solution: r`
int q;
cin >> q;
while (q--) {
  long long k, digits = 1, first = 1;
  cin >> k;
  while (k > 9 * first * digits) {
    k -= 9 * first * digits;
    digits++;
    first *= 10;
  }
  string number = to_string(first + (k - 1) / digits);
  cout << number[(k - 1) % digits] << '\n';
}`,
  }),
  bronze('cf-2292B', {
    legend: r`Sunny and Aubrey have $n$ grapefruits for their picnic. They can use each one in one of two ways:

- They eat grapefruit $i$ fresh and get $a_i$ points of joy.
- They take any $k$ grapefruits, make a glass of juice from them, and get $p$ points of joy.

They can make as many glasses as they want. How many points can they get in total?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 10^4$), the number of test cases.

Each test case has two lines. The first one contains three integers $n$, $k$ and $p$ ($1 \le n \le 2 \cdot 10^5$, $1 \le k \le n$, $1 \le p \le 10^9$). The second one contains $n$ integers $a_1, a_2, \ldots, a_n$ ($1 \le a_i \le 10^9$).

The sum of $n$ over all test cases is at most $2 \cdot 10^5$.`,
    output: 'For each test case, print the largest total. It can be larger than an `int`.',
    valid: r`
int t = inf.readInt(1, 10000, "t"), all = 0;
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 200000, "n");
  inf.readSpace();
  inf.readInt(1, n, "k");
  inf.readSpace();
  inf.readInt(1, 1000000000, "p");
  inf.readEoln();
  inf.readInts(n, 1, 1000000000, "a");
  inf.readEoln();
  ensuref((all += n) <= 200000, "there are too many grapefruits");
}`,
    gen: r`
int t = kind == 0 ? 300 : kind == 1 ? 40 : 1;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 8) : kind == 1 ? rnd.next(20, 200) : 100000, k = kind == 2 ? rnd.next(1, 3) : rnd.next(1, rnd.next(2) ? n : max(1, n / 5));
  int top = kind == 0 ? 9 : kind == 1 ? 1000000000 : 90;
  long long p = min(1000000000LL, rnd.next(1LL, 1LL * top * k));
  cout << n << ' ' << k << ' ' << p << '\n';
  vector<int> a(n);
  for (int &x : a) x = rnd.next(1, top);
  if (kind == 3) for (int &x : a) x = 1000000000;
  println(a);
}`,
    runs: [5, 4, 2, 1],
    hint: 'Which grapefruits should go into the juice? When is one more glass worth it?',
    how: r`Always use the grapefruits with the smallest values for juice. So sort the list and look at groups of $k$ from the start. If a group is worth less than $p$ when it is eaten fresh, make a glass from it. The groups get better and better, so stop at the first group that is worth at least $p$, and eat all the rest fresh.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  long long n, k, p;
  cin >> n >> k >> p;
  vector<long long> a(n);
  for (long long &x : a) cin >> x;
  sort(a.begin(), a.end());
  long long total = accumulate(a.begin(), a.end(), 0LL);
  for (int i = 0; i + k <= n; i += k) {
    long long fresh = accumulate(a.begin() + i, a.begin() + i + k, 0LL);
    if (fresh >= p) break;
    total += p - fresh;
  }
  cout << total << '\n';
}`,
    wrong: [r`
int t;
cin >> t;
while (t--) {
  long long n, k, p;
  cin >> n >> k >> p;
  vector<long long> a(n);
  for (long long &x : a) cin >> x;
  sort(a.begin(), a.end());
  long long total = accumulate(a.begin(), a.end(), 0LL), glasses = n / k;
  long long juice = glasses * p + accumulate(a.begin() + glasses * k, a.end(), 0LL);
  cout << max(total, juice) << '\n';
}`],
  }),
  bronze('cses-3399', {
    legend: r`Two players each have $n$ cards with the numbers from $1$ to $n$. In each round, both players put one of their cards on the table. The player with the larger number gets one point. If the numbers are equal, nobody gets a point. After $n$ rounds, all cards are used.

You know that the first player got $a$ points and the second one got $b$ points. How could the game have gone?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 1000$), the number of test cases.

Each of the next $t$ lines contains three integers $n$, $a$ and $b$ ($1 \le n \le 100$, $0 \le a, b \le n$).`,
    output: r`For each test case, print \`YES\` if such a game is possible, and \`NO\` if not. After \`YES\`, print two more lines: the cards of the first player in the order of the rounds, and the cards of the second player. If there is more than one answer, print any of them.`,
    lines: 't:1..1000 | t* n:1..100 a:0..n b:0..n',
    gen: r`
int t = kind == 0 ? 120 : kind == 1 ? 60 : 30;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 5) : rnd.next(50, 100), a = rnd.next(0, n), b = rnd.next(0, rnd.next(4) ? n - a : n);
  if (kind == 2) n = 100, a = rnd.any(vector<int>{0, 1, 50, 99, 100}), b = rnd.any(vector<int>{0, 1, 50, 99, 100});
  cout << n << ' ' << a << ' ' << b << '\n';
}`,
    runs: [5, 4, 2],
    checker: r`
int t = inf.readInt();
for (int test = 1; test <= t; test++) {
  int n = inf.readInt(), a = inf.readInt(), b = inf.readInt();
  string want = ans.readToken(), got = ouf.readToken();
  if (want == "YES") ans.readInts(2 * n);
  if (got != "YES" && got != "NO") quitf(_wa, "test case %d: expected YES or NO", test);
  if (got != want) quitf(_wa, "test case %d: expected %s, found %s", test, want.c_str(), got.c_str());
  if (got == "NO") continue;
  auto p = ouf.readInts(n, 1, n), q = ouf.readInts(n, 1, n);
  if ((int)set<int>(p.begin(), p.end()).size() < n || (int)set<int>(q.begin(), q.end()).size() < n) quitf(_wa, "test case %d: a card is used twice", test);
  for (int i = 0; i < n; i++) a -= p[i] > q[i], b -= p[i] < q[i];
  if (a || b) quitf(_wa, "test case %d: the points are wrong", test);
}
quitf(_ok, "correct");`,
    hint: r`First make $n - a - b$ rounds without a point. What is left? Can one player win all the other rounds?`,
    how: r`If $a + b > n$, there are not enough rounds. If exactly one of $a$ and $b$ is $0$, it is not possible either: the cards of both players have the same sum, so one player can not win all rounds that count. In all other cases it works. Let $m = a + b$. The largest $n - m$ cards make equal rounds. With the cards from $1$ to $m$, the first player plays them in order, and the second one plays the same cards moved by $a$ places in a circle: $a + 1, a + 2, \ldots, m, 1, 2, \ldots, a$. Then the second player wins the first $b$ rounds and loses the other $a$ rounds.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int n, a, b;
  cin >> n >> a >> b;
  int m = a + b;
  if (m > n || (m > 0 && (a == 0 || b == 0))) {
    cout << "NO\n";
    continue;
  }
  cout << "YES\n";
  for (int i = 1; i <= n; i++) cout << i << ' ';
  cout << '\n';
  for (int i = 1; i <= n; i++) {
    if (i > m) cout << i << ' ';
    else cout << (i + a - 1) % m + 1 << ' ';
  }
  cout << '\n';
}`,
  }),
  bronze('usaco-1181', {
    legend: r`$n$ hungry cows stand in a line, and cow $i$ has the hunger $h_i$. Farmer John chooses two cows next to each other and gives one bag of corn to each of them. Then the hunger of both cows gets smaller by $1$. He can do this as often as he wants.

At the end, all cows must have the same hunger, and it can not be below $0$. How many bags of corn does he need?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 100$), the number of test cases.

Each test case has two lines. The first one contains one integer $n$ ($1 \le n \le 10^5$). The second one contains $n$ integers $h_1, \ldots, h_n$ ($0 \le h_i \le 10^9$).

The sum of $n$ over all test cases is at most $10^5$.`,
    output: r`For each test case, print the smallest number of bags, or $-1$ if it is not possible. The answer can be larger than an \`int\`.`,
    valid: r`
int t = inf.readInt(1, 100, "t"), all = 0;
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 100000, "n");
  inf.readEoln();
  inf.readInts(n, 0, 1000000000, "h");
  inf.readEoln();
  ensuref((all += n) <= 100000, "there are too many cows");
}`,
    gen: r`
int t = kind == 0 ? 100 : kind == 1 ? 30 : 2;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(20, 100) : 40000, top = kind == 0 ? 4 : kind == 1 ? 400000000 : 40;
  vector<int> h(n, rnd.next(0, kind == 0 ? 2 : 100000000));
  if (rnd.next(3)) for (int i = 0; i + 1 < n; i++) {
    int more = rnd.next(0, top);
    h[i] += more, h[i + 1] += more;
  } else for (int &x : h) x = rnd.next(0, top);
  if (rnd.next(4) == 0) h[rnd.next(0, n - 1)]++;
  cout << n << '\n';
  println(h);
}`,
    runs: [6, 5, 1],
    own: [['3\n3\n2 4 2\n3\n1 3 1\n2\n1 4', '8\n-1\n-1', r`In the first test case, he feeds the first two cows two times and the last two cows two times.`]],
    small: ['4\n1\n5\n2\n3 3\n3\n1 0 0\n4\n5 5 5 5'],
    hint: r`If cow $2$ is hungrier than cow $1$, whom must you feed together with cow $2$?`,
    how: r`Go from left to right. If a cow is hungrier than the cow before her, feed her together with the next cow until both are equal. There is no other way, because feeding her with the cow before her would not change the difference. After this, no cow is hungrier than the one before her. Do the same from right to left. If the last cow is still too hungry in one of the two passes, or if a number gets below $0$, it is not possible.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int n;
  cin >> n;
  vector<long long> h(n);
  for (long long &x : h) cin >> x;
  long long bags = 0;
  bool good = true;
  for (int pass = 0; pass < 2; pass++) {
    for (int i = 1; i + 1 < n; i++) {
      long long more = max(0LL, h[i] - h[i - 1]);
      h[i] -= more;
      h[i + 1] -= more;
      bags += 2 * more;
    }
    if (n > 1 && h[n - 1] > h[n - 2]) good = false;
    reverse(h.begin(), h.end());
  }
  if (h[0] < 0) good = false;
  cout << (good ? bags : -1) << '\n';
}`,
  }),
  bronze('dmoj-spirale', {
    legend: r`A board has $n$ rows and $m$ columns. There are $k$ people, and each one starts in some cell and walks in a spiral. First the person goes $1$ cell up. Then the person turns and goes $1$ cell, turns and goes $2$ cells, turns and goes $2$ cells, turns and goes $3$ cells, and so on. A person either always turns right (clockwise) or always turns left. The spiral can leave the board and come back.

Each person counts the cells on the way: the first cell gets $1$, the next one $2$, and so on. For each cell of the board, write down the smallest number that it gets from anybody.`,
    input: r`The first line contains three integers $n$, $m$ and $k$ ($1 \le n, m \le 50$, $1 \le k \le n \cdot m$).

Each of the next $k$ lines contains three integers $x$, $y$ and $t$ ($1 \le x \le n$, $1 \le y \le m$, $0 \le t \le 1$): a person starts in row $x$ and column $y$. If $t = 0$, the person turns right, and if $t = 1$, the person turns left.`,
    output: r`Print the board: $n$ lines with $m$ numbers.`,
    lines: 'n:1..50 m:1..50 k:1..n*m | k* x:1..n y:1..m t:0..1',
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : 50, m = kind == 0 ? rnd.next(1, 5) : kind == 1 ? rnd.next(1, 50) : 50;
int k = kind == 0 ? rnd.next(1, min(4, n * m)) : kind == 1 ? rnd.next(1, min(5, n * m)) : 2500;
cout << n << ' ' << m << ' ' << k << '\n';
while (k--) cout << (kind == 1 && rnd.next(3) == 0 ? 1 : rnd.next(1, n)) << ' ' << rnd.next(1, m) << ' ' << rnd.next(0, 1) << '\n';`,
    runs: [10, 5, 1],
    hint: r`How long must a spiral be until it has surely seen every cell of a board with $50 \times 50$ cells?`,
    how: r`Walk every spiral step by step. The lengths of its straight parts are $1, 1, 2, 2, 3, 3, \ldots$ When the parts are longer than $2 \cdot 50$, the spiral has covered every cell of the board. This takes about $10\,000$ steps per person, so $25$ million in total. For each cell on the board, keep the smallest number.`,
    solution: r`
int n, m, k;
cin >> n >> m >> k;
vector<vector<int>> best(n, vector<int>(m, INT_MAX));
int dx[] = {-1, 0, 1, 0}, dy[] = {0, 1, 0, -1};
while (k--) {
  int x, y, t;
  cin >> x >> y >> t;
  x--, y--;
  int now = 1, way = 0;
  best[x][y] = 1;
  for (int part = 0; part < 2 * (2 * max(n, m) + 1); part++) {
    for (int s = 0; s < part / 2 + 1; s++) {
      x += dx[way], y += dy[way];
      now++;
      if (x >= 0 && x < n && y >= 0 && y < m) best[x][y] = min(best[x][y], now);
    }
    way = (way + (t ? 3 : 1)) % 4;
  }
}
for (auto &row : best)
  for (int y = 0; y < m; y++) cout << row[y] << (y + 1 < m ? ' ' : '\n');`,
  }),
  bronze('usaco-1085', {
    legend: r`Farmer John has $n$ cows with the heights $a_1, a_2, \ldots, a_n$ and $n$ stalls with the limits $b_1, b_2, \ldots, b_n$. A cow fits into a stall if her height is at most the limit of the stall.

In how many ways can he put the cows into the stalls, one cow per stall, so that every cow fits?`,
    output: r`Print the number of ways. It fits into a \`long long\`.`,
    lines: 'n:1..20 | a[n]:1..10^9 | b[n]:1..10^9',
    gen: r`
int n = kind == 0 ? rnd.next(1, 6) : 20, top = kind == 0 ? 6 : 1000000000;
vector<int> a(n), b(n);
for (int i = 0; i < n; i++) {
  a[i] = rnd.next(1, top);
  b[i] = kind == 2 ? top : rnd.next(3) ? rnd.next(a[i], top) : a[i];
}
if (kind == 0 && rnd.next(3) == 0) b[0] = 1;
shuffle(b.begin(), b.end());
cout << n << '\n';
println(a);
println(b);`,
    runs: [11, 6, 1],
    own: [['3\n1 2 2\n2 1 3', '2', r`Cow $1$ must go into the second stall. The two others can swap.`]],
    hint: 'Start with the tallest cow. How many stalls can she use? And how many are left for the next one?',
    how: r`Sort the cows from the tallest to the smallest. The tallest cow can use every stall with a limit of at least her height. The next cow can use all of these stalls and perhaps some more, but one of them is already taken. So for the cow with index $i$ (starting with $0$), there are (number of stalls that are large enough) $- i$ ways. Multiply all these numbers.`,
    solution: r`
int n;
cin >> n;
vector<int> a(n), b(n);
for (int &x : a) cin >> x;
for (int &x : b) cin >> x;
sort(a.rbegin(), a.rend());
long long ways = 1;
for (int i = 0; i < n; i++) {
  int fits = 0;
  for (int limit : b) fits += limit >= a[i];
  ways *= max(0, fits - i);
}
cout << ways;`,
  }),
]
