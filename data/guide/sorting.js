import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('hr-BubbleSort', {
    legend: r`Bubble sort works like this. Go through the list from left to right. Whenever a number is larger than the next one, swap the two. Do this again and again until the list is sorted.

Run bubble sort on a list and count the swaps.`,
    input: r`The first line contains one integer $n$ ($2 \le n \le 600$).

The second line contains $n$ integers $a_1, a_2, \ldots, a_n$ ($1 \le a_i \le 2 \cdot 10^6$).`,
    output: r`Print three lines like in the example: the number of swaps, the first number and the last number of the sorted list.`,
    lines: 'n:2..600 | a[n]:1..2000000',
    gen: r`
int n = kind == 0 ? rnd.next(2, 8) : 600, top = kind == 0 ? 6 : kind == 1 ? 2000000 : 30;
vector<int> a(n);
for (int &x : a) x = rnd.next(1, top);
if (kind == 3) sort(a.rbegin(), a.rend());
cout << n << '\n';
println(a);`,
    runs: [8, 4, 2, 1],
    own: [['4\n2 4 1 3', 'Array is sorted in 3 swaps.\nFirst Element: 1\nLast Element: 4', 'The first round swaps $4$ with $1$ and then with $3$. The second round swaps $2$ with $1$.']],
    hint: 'Write the loop exactly as described and add one to a counter at every swap.',
    how: r`Use two loops. With $n = 600$ this is only $360\,000$ steps.`,
    solution: r`
int n;
cin >> n;
vector<int> a(n);
for (int &x : a) cin >> x;
int swaps = 0;
for (int round = 0; round < n; round++)
  for (int i = 0; i + 1 < n; i++)
    if (a[i] > a[i + 1]) {
      swap(a[i], a[i + 1]);
      swaps++;
    }
cout << "Array is sorted in " << swaps << " swaps.\n";
cout << "First Element: " << a[0] << '\n';
cout << "Last Element: " << a[n - 1] << '\n';`,
  }),
  bronze('cf-1808B', {
    legend: r`$n$ players play cards, and each player has $m$ cards in a fixed order. Every two players play against each other once. In such a game, they compare their first cards, then their second cards, and so on. For each comparison, the winner gets as many chips as the difference between the two numbers.

How many chips are won in all games together?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 1000$), the number of test cases.

Each test case starts with a line with two integers $n$ and $m$ ($1 \le n \cdot m \le 3 \cdot 10^5$). Each of the next $n$ lines contains $m$ integers from $1$ to $10^6$: the cards of one player.

The sum of $n \cdot m$ over all test cases is at most $3 \cdot 10^5$.`,
    output: 'For each test case, print the number of chips on its own line.',
    valid: r`
int t = inf.readInt(1, 1000, "t"), all = 0;
inf.readEoln();
while (t--) {
  int n = inf.readInt(1, 300000, "n");
  inf.readSpace();
  int m = inf.readInt(1, 300000, "m");
  inf.readEoln();
  ensuref(1LL * n * m <= 300000 && (all += n * m) <= 300000, "there are too many cards");
  while (n--) {
    inf.readInts(m, 1, 1000000, "card");
    inf.readEoln();
  }
}`,
    gen: r`
int t = kind == 0 ? 20 : kind == 1 ? 5 : 1;
cout << t << '\n';
while (t--) {
  int n = kind == 0 ? rnd.next(1, 5) : kind == 1 ? rnd.next(1, 60) : kind == 2 ? 50000 : 1, m = kind == 0 ? rnd.next(1, 4) : kind == 1 ? rnd.next(1, 60) : kind == 2 ? 2 : 1000;
  cout << n << ' ' << m << '\n';
  for (int i = 0; i < n; i++) {
    vector<int> a(m);
    for (int &x : a) x = kind == 0 ? rnd.next(1, 9) : kind == 2 ? (i % 2 ? 1000000 : rnd.next(1, 9)) : rnd.next(1, 1000000);
    println(a);
  }
}`,
    runs: [7, 5, 1, 1],
    own: [['1\n3 2\n1 4\n2 2\n5 1', '14', r`Players $1$ and $2$ play for $1 + 2$ chips, players $1$ and $3$ for $4 + 3$, and players $2$ and $3$ for $3 + 1$.`]],
    hint: 'The cards at different places have nothing to do with each other. Solve one column alone. What changes if you sort it?',
    how: r`Take one column and sort it. In sorted order, the number at index $i$ (starting with $0$) is larger than $i$ numbers and smaller than $n - 1 - i$ numbers. So it adds $x \cdot (i - (n - 1 - i))$ to the total. Do this for every column. The answer needs a \`long long\`.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int n, m;
  cin >> n >> m;
  vector<vector<int>> column(m, vector<int>(n));
  for (int i = 0; i < n; i++)
    for (int j = 0; j < m; j++) cin >> column[j][i];
  long long total = 0;
  for (auto &a : column) {
    sort(a.begin(), a.end());
    for (int i = 0; i < n; i++) total += 1LL * a[i] * (2 * i - n + 1);
  }
  cout << total << '\n';
}`,
    wrong: [r`
int t;
cin >> t;
while (t--) {
  int n, m;
  cin >> n >> m;
  vector<vector<int>> a(n, vector<int>(m));
  for (auto &row : a)
    for (int &x : row) cin >> x;
  long long total = 0;
  for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++)
      for (int k = 0; k < m; k++) total += abs(a[i][k] - a[j][k]);
  cout << total << '\n';
}`],
  }),
  bronze('cf-863B', {
    legend: r`$2n$ people want to go kayaking, and person $i$ weighs $w_i$. They have $n - 1$ boats for two people and two boats for one person.

A boat for two people is less stable if the two weights are different: its instability is the difference between them. A boat for one person always has the instability $0$. Put the people into the boats so that the total instability is as small as possible.`,
    output: 'Print the smallest total instability.',
    lines: 'n:2..50 | w[2n]:1..1000',
    own: [['2\n5 1 8 6', '1', r`The people with the weights $1$ and $8$ go alone.`]],
    hint: r`Who goes alone? There are at most $4950$ pairs. What do you do with all the others?`,
    how: r`Sort the weights. Try every pair of people who go alone. The others go in sorted order, always the next two together. This takes $(2n)^3$ steps, about a million.`,
    solution: r`
int n;
cin >> n;
vector<int> w(2 * n);
for (int &x : w) cin >> x;
sort(w.begin(), w.end());
int best = INT_MAX;
for (int i = 0; i < 2 * n; i++)
  for (int j = 0; j < i; j++) {
    vector<int> rest;
    for (int k = 0; k < 2 * n; k++)
      if (k != i && k != j) rest.push_back(w[k]);
    int total = 0;
    for (int k = 0; k < rest.size(); k += 2) total += rest[k + 1] - rest[k];
    best = min(best, total);
  }
cout << best;`,
  }),
  bronze('usaco-713', {
    legend: r`$n$ cows want to enter a farm through one gate. Cow $i$ arrives at time $a_i$, and the guard needs $b_i$ seconds to ask her some questions. He talks to one cow at a time. The others wait in the order in which they arrived.

When have all cows entered the farm?`,
    output: 'Print the time when the last cow is done.',
    lines: 'n:1..100 | n* a:1..10^6 b:1..10^6',
    gen: r`
int n = kind == 0 ? rnd.next(1, 6) : 100, top = kind == 0 ? 12 : 1000000, slow = kind == 1 ? 20000 : kind == 2 ? 3000 : kind == 3 ? 1000000 : 5;
cout << n << '\n';
while (n--) cout << rnd.next(1, top) << ' ' << rnd.next(1, slow) << '\n';`,
    runs: [8, 4, 3, 2],
    own: [['3\n5 2\n1 3\n6 1', '8', r`The first cow is done at time $4$. The next one arrives at $5$ and is done at $7$. The last one waits from $6$ to $7$ and is done at $8$.`]],
    hint: 'Sort the cows by the time when they arrive. When can the guard start with the next one?',
    how: r`Go through the cows in the order of $a_i$ and keep the time when the guard is free again. For the next cow he starts at the later one of these two times: when he is free, and when she arrives.`,
    solution: r`
int n;
cin >> n;
vector<pair<int, int>> cows(n);
for (auto &[a, b] : cows) cin >> a >> b;
sort(cows.begin(), cows.end());
int time = 0;
for (auto [a, b] : cows) time = max(time, a) + b;
cout << time;`,
  }),
  bronze('usaco-1251', {
    legend: r`Farmer John opens a college for cows. There are $n$ cows, and cow $i$ comes only if the price is at most $c_i$. Every cow pays the same price.

Which price brings the most money? If there is more than one, take the lowest.`,
    output: 'Print the largest amount of money and the price for it.',
    lines: 'n:1..10^5 | c[n]:1..10^6',
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : kind == 1 ? rnd.next(100, 1000) : 100000;
vector<int> c(n);
for (int i = 0; i < n; i++) c[i] = kind == 0 ? rnd.next(1, 9) : kind == 1 ? rnd.next(1, 1000000) : kind == 2 ? 900000 + i : rnd.next(1, 60);
cout << n << '\n';
println(c);`,
    runs: [9, 5, 1, 1],
    small: ['1\n1', '2\n2 1', '4\n4 2 4 1', '6\n6 3 2 1 1 1'],
    own: [['3\n2 5 3', '6 2', r`For the price $2$, all three cows pay $6$ in total. The price $3$ also brings $6$, but $2$ is lower.`]],
    hint: r`The best price is one of the numbers $c_i$. Why?`,
    how: r`Between two numbers $c_i$ you can raise the price without losing a cow, so only these numbers matter. Sort them. For the number at index $i$ (starting with $0$), $n - i$ cows come. The money can be as much as $10^{11}$, so use \`long long\`.`,
    solution: r`
int n;
cin >> n;
vector<long long> c(n);
for (long long &x : c) cin >> x;
sort(c.begin(), c.end());
long long best = 0, price = 0;
for (int i = 0; i < n; i++)
  if (c[i] * (n - i) > best) {
    best = c[i] * (n - i);
    price = c[i];
  }
cout << best << ' ' << price;`,
    wrong: [r`
int n;
cin >> n;
vector<long long> c(n);
for (long long &x : c) cin >> x;
long long best = 0, price = 0;
for (long long p : c) {
  long long total = 0;
  for (long long x : c) total += x >= p ? p : 0;
  if (total > best || (total == best && p < price)) best = total, price = p;
}
cout << best << ' ' << price;`],
  }),
  bronze('usaco-592', {
    legend: r`There are $n$ hay bales on a line at different integer positions. Bessie shoots one of them, and it explodes at time $1$ with the radius $1$. All bales within this radius explode at time $2$ with the radius $2$. All bales within their radius explode at time $3$ with the radius $3$, and so on. A bale explodes only once.

How many bales can explode if she chooses the best one?`,
    note: 'All positions are different.',
    output: 'Print the largest number of bales that can explode.',
    lines: 'n:1..100 | n* x:0..10^9 ?seen.insert({x}).second',
    gen: r`
int n = kind == 0 ? rnd.next(1, 9) : 100;
set<int> x;
if (kind < 2) while (x.size() < n) x.insert(rnd.next(0, kind == 0 ? 25 : 1000000000));
int at = 500000;
for (int step = 0; x.size() < n; step = rnd.next(12) ? step + 1 : 0) x.insert(at += kind == 2 ? max(1, step - rnd.next(0, 2)) : rnd.next(1, 2 + step));
vector<int> list(x.begin(), x.end());
if (kind == 2 && rnd.next(2)) for (int &v : list) v = 1000000 - v;
shuffle(list.begin(), list.end());
cout << n << '\n';
for (int v : list) cout << v << '\n';`,
    runs: [11, 1, 6, 4],
    small: ['1\n0', '3\n0\n1\n1000000000', '6\n10\n11\n13\n16\n20\n25'],
    own: [['5\n1\n2\n4\n9\n20', '3', r`She shoots the bale at $1$, and it reaches the bale at $2$. That one has the radius $2$ and reaches the bale at $4$. The last one has the radius $3$ and reaches nothing new.`]],
    hint: 'Sort the bales. What happens on the left and what happens on the right do not change each other.',
    how: r`Sort the positions and try every bale as the first one. To the right, keep the furthest bale that exploded and the current radius. In each step, find the furthest bale within the radius, then make the radius larger by one. Stop if there is no new bale. Do the same to the left. All bales between the two ends have exploded.`,
    solution: r`
int n;
cin >> n;
vector<long long> x(n);
for (long long &v : x) cin >> v;
sort(x.begin(), x.end());
int best = 0;
for (int s = 0; s < n; s++) {
  int left = s, right = s;
  for (int radius = 1; ; radius++) {
    int k = right;
    while (k + 1 < n && x[k + 1] - x[right] <= radius) k++;
    if (k == right) break;
    right = k;
  }
  for (int radius = 1; ; radius++) {
    int k = left;
    while (k > 0 && x[left] - x[k - 1] <= radius) k--;
    if (k == left) break;
    left = k;
  }
  best = max(best, right - left + 1);
}
cout << best;`,
  }),
  bronze('cf-104520H', {
    legend: r`You are given two lists $a$ and $b$ with $n$ numbers each. You may put the numbers of $b$ into any order.

Then, for every part of the lists from place $l$ to place $r$ ($1 \le l \le r \le n$), calculate $a_l b_l + a_{l+1} b_{l+1} + \ldots + a_r b_r$, and add up all these results. Make the total as small as possible.`,
    output: 'Print the smallest total.',
    lines: 'n:2..10^5 | a[n]:-100..100 | b[n]:-100..100',
    gen: r`
int n = kind == 0 ? rnd.next(2, 8) : kind == 1 ? rnd.next(100, 2000) : 100000, wide = kind == 0 ? 9 : 100;
cout << n << '\n';
for (int k = 0; k < 2; k++) {
  vector<int> a(n);
  for (int &x : a) x = kind == 2 ? (k ? 100 : -100) : kind == 3 ? 100 : rnd.next(rnd.next(3) ? -wide : 1, wide);
  println(a);
}`,
    runs: [8, 6, 1, 1],
    own: [['2\n1 2\n3 4', '20', r`With $b = 4, 3$, the three parts give $1 \cdot 4 = 4$, $2 \cdot 3 = 6$ and $4 + 6 = 10$.`]],
    hint: r`In how many parts is place $i$? This does not depend on the order of $b$.`,
    how: r`Place $i$ is in $i \cdot (n - i + 1)$ parts, because there are $i$ ways to choose $l$ and $n - i + 1$ ways to choose $r$. So the total is the sum of $a_i \cdot i \cdot (n - i + 1) \cdot b_i$. To make it small, the largest factor must meet the smallest $b$. Sort one list up and the other one down.`,
    solution: r`
int n;
cin >> n;
vector<long long> a(n), b(n);
for (int i = 0; i < n; i++) {
  cin >> a[i];
  a[i] *= 1LL * (i + 1) * (n - i);
}
for (long long &x : b) cin >> x;
sort(a.begin(), a.end());
sort(b.rbegin(), b.rend());
long long total = 0;
for (int i = 0; i < n; i++) total += a[i] * b[i];
cout << total;`,
  }),
]
