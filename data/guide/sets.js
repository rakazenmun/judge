import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('cses-1621', {
    legend: r`You are given $n$ numbers. How many different values are there?`,
    output: 'Print the number of different values.',
    lines: 'n:1..10^5 | x[n]:1..10^9',
    gen: r`
int n = kind == 0 ? rnd.next(1, 10) : kind == 1 ? rnd.next(100, 1000) : 100000;
int top = kind == 0 ? 6 : kind == 1 ? rnd.any(vector<int>{1, 100, 1000000000}) : 50;
vector<int> x(n);
for (int i = 0; i < n; i++) x[i] = kind == 3 ? 1000000000 - i : rnd.next(1, top);
cout << n << '\n';
println(x);`,
    runs: [6, 6, 1, 1],
    samples: [['5\n2 3 2 2 3', '2', 'The values are $2$ and $3$.']],
    hint: 'Which container keeps every value only once?',
    how: 'Put all numbers into a set and print its size.',
    solution: r`
int n;
cin >> n;
set<int> seen;
while (n--) {
  int x;
  cin >> x;
  seen.insert(x);
}
cout << seen.size();`,
  }),
  bronze('ys-AssociativeArray', {
    legend: r`There is a very long array $a$. Every value in it is $0$ at first. Answer $q$ queries of two kinds:

- \`0 k v\`: set $a_k$ to $v$.
- \`1 k\`: print $a_k$.`,
    input: r`The first line contains one integer $q$ ($1 \le q \le 10^5$).

Each of the next $q$ lines contains a query, \`0 k v\` or \`1 k\` ($0 \le k, v \le 10^{18}$).`,
    output: r`Print the answer to every query \`1 k\` on its own line.`,
    valid: r`
int q = inf.readInt(1, 100000, "q");
inf.readEoln();
while (q--) {
  int type = inf.readInt(0, 1, "type");
  inf.readSpace();
  inf.readLong(0, 1000000000000000000LL, "k");
  if (type == 0) {
    inf.readSpace();
    inf.readLong(0, 1000000000000000000LL, "v");
  }
  inf.readEoln();
}`,
    gen: r`
int q = kind == 0 ? rnd.next(2, 10) : kind == 1 ? 1000 : 100000;
long long top = kind == 0 ? 3 : 1000000000000000000LL;
vector<long long> keys(rnd.next(1, 300));
for (long long &k : keys) k = rnd.next(0LL, top);
cout << q << '\n';
for (int i = 0; i < q; i++) {
  if (kind == 2) {
    if (i < q / 2) cout << "0 " << 1000000000 + i << ' ' << i % 10 << '\n';
    else cout << "1 " << 1000000000 + q - i << '\n';
  } else if (i < q - 1 && rnd.next(2)) cout << "0 " << rnd.any(keys) << ' ' << rnd.next(0LL, top) << '\n';
  else cout << "1 " << rnd.any(keys) << '\n';
}`,
    runs: [6, 6, 1],
    samples: [['6\n1 5\n0 5 3\n1 5\n0 5 9\n0 1 7\n1 5', '0\n3\n9', r`At first $a_5 = 0$. Then it is $3$, and later $9$.`]],
    hint: r`An array with $10^{18}$ places is too big. Only the places that you use matter.`,
    how: 'Use a map from the place to its value. A map gives $0$ for a place that was never set.',
    solution: r`
int q;
cin >> q;
map<long long, long long> a;
while (q--) {
  long long type, k, v;
  cin >> type >> k;
  if (type == 0) {
    cin >> v;
    a[k] = v;
  } else cout << a[k] << '\n';
}`,
  }),
  bronze('cses-1640', {
    legend: r`You are given $n$ numbers and a target $x$. Find two numbers at different positions that add up to $x$.`,
    output: r`Print the two positions in any order. The first number has position $1$. If there is more than one answer, print any of them. If there is none, print \`IMPOSSIBLE\`.`,
    time: 1000,
    lines: 'n:1..200000 x:1..10^9 | a[n]:1..10^9',
    gen: r`
int n = kind == 0 ? rnd.next(1, 7) : kind == 1 ? rnd.next(100, 1000) : 200000;
int top = kind == 0 ? 9 : 1000000000;
vector<int> a(n);
for (int &v : a) v = rnd.next(1, top);
int x = rnd.next(1, kind ? top : 2 * top);
if (kind == 1 && rnd.next(3)) {
  int i = rnd.next(0, n - 1), j = rnd.next(0, n - 1);
  a[i] = rnd.next(1, x - 1), a[j] = x - a[i];
}
if (kind == 2)
  for (int i = 0; i < n; i++) a[i] = 2 * i + 2, x = 199999;
if (kind == 3) {
  for (int &v : a) v = 1;
  x = 1000, a[n - 2] = 600, a[n - 1] = 400;
}
cout << n << ' ' << x << '\n';
println(a);`,
    runs: [9, 5, 1, 1],
    small: ['1 2\n1', '2 2\n1 1', '3 4\n2 1 5', '4 4\n1 2 5 2'],
    samples: [['4 8\n2 7 5 1', '2 4', '$7 + 1 = 8$, and these numbers are at positions $2$ and $4$.']],
    checker: r`
int n = inf.readInt(), x = inf.readInt();
vector<int> a = inf.readInts(n);
if (ans.readToken() == "IMPOSSIBLE") {
  if (ouf.readToken() != "IMPOSSIBLE") quitf(_wa, "there is no answer");
  quitf(_ok, "no answer");
}
int i = ouf.readInt(1, n), j = ouf.readInt(1, n);
if (i == j) quitf(_wa, "the positions are equal");
if (a[i - 1] + a[j - 1] != x) quitf(_wa, "the sum is %d", a[i - 1] + a[j - 1]);
quitf(_ok, "correct");`,
    hint: 'If you know one number, you also know the other one. How fast can you find it?',
    how: r`Go through the numbers and keep a map from each value to its position. For $a_i$, look for $x - a_i$ among the numbers before it.`,
    solution: r`
int main() {
  int n, x;
  cin >> n >> x;
  map<int, int> at;
  for (int i = 1; i <= n; i++) {
    int a;
    cin >> a;
    if (at.count(x - a)) {
      cout << at[x - a] << ' ' << i;
      return 0;
    }
    at[a] = i;
  }
  cout << "IMPOSSIBLE";
}`,
    wrong: [r`
int main() {
  int n, x;
  cin >> n >> x;
  vector<int> a(n);
  for (int &v : a) cin >> v;
  for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++)
      if (a[i] + a[j] == x) {
        cout << i + 1 << ' ' << j + 1;
        return 0;
      }
  cout << "IMPOSSIBLE";
}`],
  }),
  bronze('usaco-964', {
    legend: r`Farmer John walks along a road with $n$ mailboxes. Each mailbox has a color, and a color is an uppercase letter. He is lost, so he looks at the next $k$ mailboxes in a row. He wants to know from their colors where he is.

Find the smallest $k$ that always works: no two groups of $k$ mailboxes in a row, starting at different places, may look the same.`,
    output: r`Print the smallest $k$.`,
    lines: 'n:1..100 | s<n>:A-Z',
    gen: r`
int n = kind == 0 ? rnd.next(1, 9) : rnd.next(60, 100);
string s = rnd.next(kind == 0 ? "[A-C]{1,1}" : "[A-D]{1,1}");
int period = kind == 2 ? rnd.next(1, 12) : n;
while (s.size() < n) s += s.size() >= period ? s[s.size() - period] : rnd.next(kind == 0 ? "[AB]" : "[A-D]")[0];
if (kind == 2) s[rnd.next(0, n - 1)] = 'Z';
if (kind == 3) s = string(100, 'Q'), n = 100;
cout << n << '\n' << s << '\n';`,
    runs: [7, 5, 6, 1],
    samples: [['6\nAABAAC', '3', r`\`AA\` is there twice, so $k = 2$ is not enough. All groups of $3$ are different: \`AAB\`, \`ABA\`, \`BAA\` and \`AAC\`.`]],
    hint: r`Try $k = 1, 2, 3, \ldots$. How do you find out if all groups are different?`,
    how: r`For each $k$, put all groups of $k$ letters into a set. If the set has $n - k + 1$ groups, they are all different.`,
    solution: r`
int n;
string s;
cin >> n >> s;
for (int k = 1; k <= n; k++) {
  set<string> seen;
  for (int i = 0; i + k <= n; i++) seen.insert(s.substr(i, k));
  if (seen.size() == n - k + 1) {
    cout << k;
    break;
  }
}`,
  }),
  bronze('usaco-1107', {
    legend: r`Every year has an animal. The animals repeat every $12$ years in this order: Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, Pig, Rat. Then Ox comes again.

Bessie was born in a year of the Ox. You know $n$ facts about other cows, such as:

\`Mildred born in previous Dragon year from Bessie\`

This means that Mildred was born in the last Dragon year before the year when Bessie was born. The word \`next\` means the first such year after it. If both cows have the same animal, their years are $12$ years apart.

How many years are between the births of Bessie and Elsie?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 100$).

Each of the next $n$ lines contains one fact with $8$ words, as shown above. The first cow is always new, and the last one is Bessie or a cow from a fact before. Names have from $1$ to $10$ letters. One fact is about Elsie.`,
    output: 'Print the number of years between Bessie and Elsie. It is never negative.',
    valid: r`
int n = inf.readInt(1, 100, "n");
inf.readEoln();
set<string> known = {"Bessie"};
while (n--) {
  string name = inf.readToken("[A-Za-z]{1,10}", "name");
  ensuref(!known.count(name), "this cow is not new");
  inf.readSpace();
  inf.readToken("born");
  inf.readSpace();
  inf.readToken("in");
  inf.readSpace();
  inf.readToken("previous|next");
  inf.readSpace();
  inf.readToken("Ox|Tiger|Rabbit|Dragon|Snake|Horse|Goat|Monkey|Rooster|Dog|Pig|Rat");
  inf.readSpace();
  inf.readToken("year");
  inf.readSpace();
  inf.readToken("from");
  inf.readSpace();
  ensuref(known.count(inf.readToken("[A-Za-z]{1,10}", "other")), "this cow is not known yet");
  known.insert(name);
  inf.readEoln();
}
ensuref(known.count("Elsie"), "there is no fact about Elsie");`,
    gen: r`
vector<string> animals = {"Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig", "Rat"};
int n = kind == 0 ? rnd.next(1, 5) : 100, elsie = kind == 0 ? rnd.next(0, n - 1) : rnd.next(n / 2, n - 1);
vector<string> cows = {"Bessie"};
cout << n << '\n';
for (int i = 0; i < n; i++) {
  string name = i == elsie ? "Elsie" : rnd.next("[A-Z][a-z]{2,5}") + "abcdefghij"[i / 10] + "abcdefghij"[i % 10];
  string from = kind == 2 ? cows.back() : rnd.any(cows);
  bool back = kind == 2 ? rnd.next(10) > 0 : rnd.next(2);
  cout << name << " born in " << (back ? "previous " : "next ") << rnd.any(animals) << " year from " << from << '\n';
  cows.push_back(name);
}`,
    runs: [9, 4, 4],
    small: ['1\nElsie born in next Ox year from Bessie', '1\nElsie born in previous Ox year from Bessie', '1\nElsie born in next Rat year from Bessie', '2\nAnn born in previous Rat year from Bessie\nElsie born in next Ox year from Ann'],
    samples: [
      ['3\nMildred born in previous Dragon year from Bessie\nGretta born in previous Monkey year from Mildred\nElsie born in next Ox year from Gretta', '12', 'Mildred is $9$ years older than Bessie, and Gretta is $8$ years older than Mildred. Elsie is $5$ years younger than Gretta. So she is $9 + 8 - 5 = 12$ years older than Bessie.'],
    ],
    hint: 'Store the year of every cow as a number. Bessie has $0$.',
    how: 'Keep a map from the name to the year. For each fact, start at the year of the known cow and go one year back or forward until the animal is right. Go at least one year.',
    solution: r`
int n;
cin >> n;
vector<string> animals = {"Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig", "Rat"};
map<string, int> year;
year["Bessie"] = 0;
while (n--) {
  string name, way, animal, other, skip;
  cin >> name >> skip >> skip >> way >> animal >> skip >> skip >> other;
  int step = way == "next" ? 1 : -1, y = year[other] + step;
  while (animals[(y % 12 + 12) % 12] != animal) y += step;
  year[name] = y;
}
cout << abs(year["Elsie"]);`,
  }),
  bronze('usaco-687', {
    legend: r`Seven cows give milk: Bessie, Elsie, Daisy, Gertie, Annabelle, Maggie and Henrietta. A list has $n$ entries. Each entry says which cow was milked and how much milk she gave. A cow that is not in the list gave $0$.

Look at the total for each cow. Leave out every cow with the smallest total. Which of the other cows has the smallest total now?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 100$).

Each of the next $n$ lines contains the name of a cow and an integer from $1$ to $100$, the milk that she gave.`,
    output: r`Print the name of that cow. If several cows have this total, or if no cow is left, print \`Tie\`.`,
    valid: r`
int n = inf.readInt(1, 100, "n");
inf.readEoln();
while (n--) {
  inf.readToken("Bessie|Elsie|Daisy|Gertie|Annabelle|Maggie|Henrietta", "name");
  inf.readSpace();
  inf.readInt(1, 100, "milk");
  inf.readEoln();
}`,
    gen: r`
vector<string> cows = {"Bessie", "Elsie", "Daisy", "Gertie", "Annabelle", "Maggie", "Henrietta"}, list;
shuffle(cows.begin(), cows.end());
int n = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(0, 4) : 93;
if (kind) list = cows;
if (kind == 0) cows.resize(rnd.next(1, 6));
while (n--) list.push_back(rnd.any(cows));
shuffle(list.begin(), list.end());
cout << list.size() << '\n';
for (string &s : list) cout << s << ' ' << rnd.next(1, kind == 2 ? 100 : 3) << '\n';`,
    runs: [6, 9, 3],
    small: ['1\nBessie 5', '2\nBessie 5\nElsie 5', '2\nBessie 5\nElsie 6', '7\nBessie 5\nElsie 5\nDaisy 5\nGertie 5\nAnnabelle 5\nMaggie 5\nHenrietta 5', '7\nBessie 5\nElsie 5\nDaisy 5\nGertie 5\nAnnabelle 5\nMaggie 5\nHenrietta 6'],
    samples: [
      ['8\nBessie 2\nMaggie 4\nGertie 3\nElsie 4\nDaisy 6\nAnnabelle 2\nHenrietta 5\nBessie 1', 'Tie', 'Annabelle has the smallest total, $2$. Among the others, Bessie and Gertie both have $3$.'],
    ],
    hint: 'Put all seven cows into a map at the start, so that a cow without entries has $0$.',
    how: 'Add up the milk for each cow. Find the smallest total, and then the smallest total that is larger than it. If exactly one cow has it, print her name.',
    solution: r`
int n;
cin >> n;
map<string, int> milk;
for (string s : {"Bessie", "Elsie", "Daisy", "Gertie", "Annabelle", "Maggie", "Henrietta"}) milk[s] = 0;
while (n--) {
  string s;
  int x;
  cin >> s >> x;
  milk[s] += x;
}
map<int, vector<string>> by;
for (auto &[s, x] : milk) by[x].push_back(s);
if (by.size() == 1 || next(by.begin())->second.size() > 1) cout << "Tie";
else cout << next(by.begin())->second[0];`,
  }),
  bronze('usaco-1468', {
    legend: r`You are given a list $a_1, a_2, \ldots, a_n$. Take three numbers from it without changing their order. The result is a *moo* if the last two numbers are equal and the first one is different, like $1, 5, 5$.

How many different moos can you make? Two moos are the same if they have the same numbers, even if you took them from other places.`,
    output: 'Print the number of different moos.',
    lines: 'n:1..10^5 | a[n]:1..n',
    gen: r`
int n = kind == 0 ? rnd.next(1, 9) : kind == 1 ? rnd.next(100, 1000) : 100000;
int top = kind == 0 ? min(n, 4) : kind == 1 ? rnd.any(vector<int>{5, 60, n}) : 40;
top = min(top, n);
vector<int> a(n);
for (int i = 0; i < n; i++) a[i] = kind == 3 ? i % (n / 2) + 1 : rnd.next(1, top);
cout << n << '\n';
println(a);`,
    runs: [8, 6, 1, 1],
    samples: [['6\n1 2 3 2 3 3', '3', 'The moos are $1, 2, 2$, then $1, 3, 3$ and $2, 3, 3$.']],
    hint: r`Take a number $y$ for the end of the moo. Which two places of $y$ are the best ones, and which numbers can come first?`,
    how: r`For the last two numbers, always use the last two places of $y$. Then every different number before them can be the first one, except $y$ itself. Go through the list and count the different numbers so far. At the second last place of $y$, add this count without $y$.`,
    solution: r`
int n;
cin >> n;
vector<int> a(n), left(n + 1);
for (int &x : a) {
  cin >> x;
  left[x]++;
}
set<int> before;
long long total = 0;
for (int x : a) {
  if (left[x] == 2) total += before.size() - before.count(x);
  left[x]--;
  before.insert(x);
}
cout << total;`,
  }),
  bronze('usaco-667', {
    legend: r`There are $n$ cities. Each one has a name and a state code of two letters, for example \`MIAMI FL\`.

Two cities from different states are special if the first two letters of each city are the state code of the other one. For example, \`MIAMI FL\` and \`FLINT MI\` are special.

How many special pairs are there?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 5 \cdot 10^4$).

Each of the next $n$ lines contains the name of a city, from $2$ to $10$ uppercase letters, and its state code, $2$ uppercase letters.`,
    output: 'Print the number of special pairs.',
    valid: r`
int n = inf.readInt(1, 50000, "n");
inf.readEoln();
while (n--) {
  inf.readToken("[A-Z]{2,10}", "city");
  inf.readSpace();
  inf.readToken("[A-Z]{2}", "state");
  inf.readEoln();
}`,
    gen: r`
int n = kind == 0 ? rnd.next(2, 12) : kind == 1 ? rnd.next(100, 1000) : 50000;
string code = kind == 0 ? "[AB]{2}" : kind == 1 ? "[A-E]{2}" : "[A-C]{2}";
cout << n << '\n';
while (n--) cout << rnd.next(code) << (kind < 2 ? rnd.next("[A-Z]{0,8}") : "") << ' ' << rnd.next(code) << '\n';`,
    runs: [9, 5, 1],
    small: ['2\nFLORA FL\nFLINT FL', '3\nMIAMI FL\nMILAN FL\nFLINT MI'],
    samples: [
      ['6\nMIAMI FL\nDALLAS TX\nFLINT MI\nCLEMSON SC\nBOSTON MA\nORLANDO FL', '1', 'Miami and Flint are the only special pair.'],
    ],
    hint: 'Only the first two letters of a city matter. What must the partner of a city look like?',
    how: 'Join the first two letters and the state code of each city, like `MIFL`. Its partner is `FLMI`. Go through the cities, add how many partners came before, and count this city in a map. Skip a city whose first two letters are its own state.',
    solution: r`
int n;
cin >> n;
map<string, int> seen;
long long pairs = 0;
while (n--) {
  string city, state;
  cin >> city >> state;
  city = city.substr(0, 2);
  if (city == state) continue;
  pairs += seen[state + city];
  seen[city + state]++;
}
cout << pairs;`,
    wrong: [r`
int n;
cin >> n;
map<string, int> seen;
long long pairs = 0;
while (n--) {
  string city, state;
  cin >> city >> state;
  pairs += seen[state + city.substr(0, 2)];
  seen[city.substr(0, 2) + state]++;
}
cout << pairs;`],
  }),
  bronze('cf-831C', {
    legend: r`A singer starts with some number of points $x$. Then $k$ judges change it one after another: judge $i$ adds $a_i$ points, and $a_i$ can be negative.

Polycarp watched the show, but he forgot $x$. He only remembers $n$ different numbers $b_1, b_2, \ldots, b_n$. Each of them was the number of points right after some judge. He does not know after which one.

How many values of $x$ are possible?`,
    output: r`Print the number of possible values of $x$.`,
    lines: 'k:1..2000 n:1..k | a[k]:-2000..2000 | b[n]:-4*10^6..4*10^6~different',
    gen: r`
int k = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(50, 300) : 2000, wide = kind == 0 ? 3 : rnd.any(vector<int>{1, 50, 2000});
vector<int> a(k);
set<int> sums;
int at = 0;
for (int &x : a) {
  x = rnd.next(-wide, wide);
  if (kind == 3) x = 1;
  sums.insert(at += x);
}
vector<int> b(sums.begin(), sums.end());
shuffle(b.begin(), b.end());
b.resize(kind == 3 ? 1000 : rnd.next(1, min((int)b.size(), rnd.any(vector<int>{3, 2000}))));
int start = rnd.next(-9, 9);
for (int &x : b) x += start;
if (kind == 0 && rnd.next(3) == 0) b[0] = 40;
cout << k << ' ' << b.size() << '\n';
println(a);
println(b);`,
    runs: [9, 5, 3, 1],
    samples: [['3 2\n2 -1 4\n5 1', '1', r`If $x = 0$, the points are $2$, $1$ and $5$. For any other $x$, one of the numbers $5$ and $1$ is missing.`]],
    hint: r`The number $b_1$ was the score after some judge. If you guess the judge, you know $x$.`,
    how: r`Let $p_i$ be the sum of the first $i$ changes. Then $b_1 = x + p_i$ for some $i$, so there are at most $k$ values to try. For each different $x$, check that every $b_j - x$ is one of the sums. A set of the sums makes this fast.`,
    solution: r`
int k, n;
cin >> k >> n;
unordered_set<int> sums;
int at = 0;
while (k--) {
  int a;
  cin >> a;
  sums.insert(at += a);
}
vector<int> b(n);
for (int &x : b) cin >> x;
int count = 0;
for (int p : sums) {
  int x = b[0] - p;
  bool good = true;
  for (int v : b)
    if (!sums.count(v - x)) {
      good = false;
      break;
    }
  count += good;
}
cout << count;`,
  }),
  bronze('usaco-1445', {
    legend: r`A *moo* is a group of three letters next to each other: one letter, and then another letter twice, like \`moo\` or \`abb\`. The three letters can not all be the same.

Elsie wrote a text with $n$ letters. Some moo was in it at least $f$ times. But perhaps one letter of the text was changed later, to any other letter. You see the text as it is now.

Which moos could Elsie mean?`,
    output: r`Print the number of possible moos. Then print each of them on its own line, in alphabetical order.`,
    lines: 'n:3..20000 f:1..n | s<n>:a-z',
    gen: r`
int n = kind == 0 ? rnd.next(3, 10) : kind == 1 ? rnd.next(50, 500) : 20000;
int top = kind == 0 ? 2 : rnd.next(1, 3);
string s;
while (s.size() < n) {
  char a = 'a' + rnd.next(0, top), b = 'a' + rnd.next(0, top);
  s += rnd.next(3) ? string({a, b, b}) : string({a, b});
}
s.resize(n);
map<string, int> seen;
for (int i = 0; i + 2 < n; i++)
  if (s[i] != s[i + 1] && s[i + 1] == s[i + 2]) seen[s.substr(i, 3)]++;
vector<int> sizes = {1};
for (auto &[moo, x] : seen) sizes.push_back(x);
cout << n << ' ' << min(n, rnd.any(sizes) + rnd.next(0, 1)) << '\n' << s << '\n';`,
    runs: [9, 6, 3],
    samples: [
      ['7 2\nabbacbb', '2\nabb\ncbb', r`The text has one \`abb\` and one \`cbb\`. If the letter \`c\` was an \`a\` before, there were two \`abb\`. If the first \`a\` was a \`c\` before, there were two \`cbb\`.`],
    ],
    hint: 'One letter is part of at most three groups. So you can try every change of one letter.',
    how: r`Count all moos in the text. For each place and each new letter, only the three groups around this place change. Update the counts, write down every moo that now has at least $f$, and undo the change. This is about $26 \cdot 6 \cdot n$ steps.`,
    solution: r`
int main() {
  int n, f;
  string s;
  cin >> n >> f >> s;
  vector<int> count(26 * 26);
  set<string> found;
  auto add = [&](int i, int by) {
    if (i < 0 || i + 2 >= n || s[i] == s[i + 1] || s[i + 1] != s[i + 2]) return;
    int &x = count[(s[i] - 'a') * 26 + s[i + 1] - 'a'];
    x += by;
    if (x >= f) found.insert(s.substr(i, 3));
  };
  auto around = [&](int i, int by) {
    for (int k = i - 2; k <= i; k++) add(k, by);
  };
  for (int i = 0; i < n; i++) add(i, 1);
  for (int i = 0; i < n; i++) {
    char old = s[i];
    around(i, -1);
    for (char c = 'a'; c <= 'z'; c++) {
      s[i] = c;
      around(i, 1);
      around(i, -1);
    }
    s[i] = old;
    around(i, 1);
  }
  cout << found.size() << '\n';
  for (string x : found) cout << x << '\n';
}`,
  }),
  bronze('ac-MadeUp', {
    legend: r`You are given three lists $a$, $b$ and $c$ with $n$ numbers each. Count the pairs $(i, j)$ from $1$ to $n$ with $a_i = b_{c_j}$.`,
    output: 'Print the number of pairs.',
    lines: 'n:1..10^5 | a[n]:1..n | b[n]:1..n | c[n]:1..n',
    gen: r`
int n = kind == 0 ? rnd.next(1, 6) : kind == 1 ? rnd.next(100, 1000) : 100000, top = kind == 1 ? rnd.any(vector<int>{3, 50, n}) : min(n, 4);
top = min(top, n);
cout << n << '\n';
for (int k = 0; k < 3; k++) {
  vector<int> a(n);
  for (int i = 0; i < n; i++) a[i] = kind == 2 ? (k == 2 ? i + 1 : 7) : rnd.next(1, k == 2 ? n : top);
  println(a);
}`,
    runs: [8, 6, 1],
    samples: [['3\n1 2 2\n3 1 2\n2 3 2', '4', r`$b_{c_1} = b_2 = 1$, $b_{c_2} = b_3 = 2$ and $b_{c_3} = b_2 = 1$. The value $1$ is in $a$ once and the value $2$ is there twice, so there are $1 + 2 + 1 = 4$ pairs.`]],
    hint: r`Fix $j$. How many $i$ fit?`,
    how: r`Count how often each value is in $a$. For every $j$, add the count of the value $b_{c_j}$. The answer can be as large as $10^{10}$, so use \`long long\`.`,
    solution: r`
int n;
cin >> n;
vector<int> count(n + 1), b(n + 1);
for (int i = 0; i < n; i++) {
  int a;
  cin >> a;
  count[a]++;
}
for (int i = 1; i <= n; i++) cin >> b[i];
long long pairs = 0;
for (int j = 0; j < n; j++) {
  int c;
  cin >> c;
  pairs += count[b[c]];
}
cout << pairs;`,
  }),
  bronze('cf-1209G1', {
    legend: r`A list is *nice* if equal numbers always stand next to each other. For example, $3, 3, 3, 1, 4, 4$ is nice, but $3, 3, 1, 3$ is not.

You may change numbers to make a list nice, but there is a rule: if you change one number with the value $x$ into $y$, you must change all other numbers with the value $x$ into $y$ too.

What is the smallest number of places that change?`,
    input: r`The first line contains two integers $n$ and $q$ ($1 \le n \le 10^5$). In this version, $q$ is always $0$.

The second line contains $n$ integers $a_1, a_2, \ldots, a_n$ ($1 \le a_i \le 2 \cdot 10^5$).`,
    output: 'Print the smallest number of places that change.',
    lines: 'n:1..10^5 q:0..0 | a[n]:1..200000',
    gen: r`
int n = kind == 0 ? rnd.next(1, 9) : kind == 1 ? rnd.next(50, 500) : 100000;
int block = kind == 0 ? 5 : rnd.next(3, 60), top = rnd.next(2, 5);
vector<int> a(n);
for (int i = 0; i < n; i++) a[i] = i / block * 5 + rnd.next(1, top);
if (kind == 2) a[n - 1] = a[n / 2];
cout << n << " 0\n";
println(a);`,
    runs: [9, 6, 2],
    samples: [['6 0\n1 2 1 3 4 3', '2', r`Change the $2$ into $1$ and the $4$ into $3$. The list becomes $1, 1, 1, 3, 3, 3$.`]],
    hint: 'If two values overlap, they must become the same value. Which groups of values belong together?',
    how: r`For each value, look at the part of the list from its first to its last place. If two such parts overlap, both values must become equal. So the list splits into blocks: a block ends when every value in it has already had its last place. In a block, keep the value that is there most often and change all others.`,
    solution: r`
int n, q;
cin >> n >> q;
vector<int> a(n);
map<int, int> last, count;
for (int i = 0; i < n; i++) {
  cin >> a[i];
  last[a[i]] = i;
  count[a[i]]++;
}
int answer = 0, start = 0, end = 0, most = 0;
for (int i = 0; i < n; i++) {
  end = max(end, last[a[i]]);
  most = max(most, count[a[i]]);
  if (i == end) {
    answer += i - start + 1 - most;
    start = end = i + 1;
    most = 0;
  }
}
cout << answer;`,
  }),
]
