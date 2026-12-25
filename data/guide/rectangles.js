import { bronze } from './lib.js'
const r = String.raw

export default [
  bronze('usaco-759', {
    legend: r`There are two billboards along a road, and a truck stands in front of them. Everything has the shape of a rectangle. The billboards do not cover each other, but the truck can hide parts of them.

Which area of the two billboards can you still see?`,
    input: r`There are three lines with four integers $x_1, y_1, x_2, y_2$ each, from $-1000$ to $1000$ ($x_1 < x_2$, $y_1 < y_2$). The point $(x_1, y_1)$ is the lower left corner and $(x_2, y_2)$ is the upper right corner of a rectangle. The first two lines are the billboards, and the third one is the truck.`,
    output: 'Print the total area that you can see.',
    lines: 'a:-1000..999 b:-1000..999 c:a+1..1000 d:b+1..1000 | e:-1000..999 f:-1000..999 g:e+1..1000 h:f+1..1000 | i:-1000..999 j:-1000..999 k:i+1..1000 l:j+1..1000',
    extra: 'ensuref(c <= e || g <= a || d <= f || h <= b, "the billboards cover each other");',
    gen: r`
int top = kind == 0 ? 6 : kind == 1 ? 30 : 1000;
auto box = [&] {
  auto x = rnd.distinct(2, -top, top), y = rnd.distinct(2, -top, top);
  return vector<int>{min(x[0], x[1]), min(y[0], y[1]), max(x[0], x[1]), max(y[0], y[1])};
};
auto a = box(), b = box();
while (!(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1])) a = box(), b = box();
println(a);
println(b);
println(box());`,
    runs: [9, 6, 6],
    own: [['0 0 4 4\n6 0 9 3\n2 1 7 3', '19', r`The truck hides an area of $4$ on the first billboard and of $2$ on the second one: $16 + 9 - 4 - 2 = 19$.`]],
    hint: 'Which part of a billboard is behind the truck? It is a rectangle too.',
    how: r`The common part of two rectangles goes from the larger left side to the smaller right side, and the same for the height. If a length is negative, there is no common part. Subtract the common part with the truck from the area of each billboard.`,
    solution: r`
int box[3][4];
for (auto &b : box)
  for (int &v : b) cin >> v;
int total = 0;
auto &t = box[2];
for (int i = 0; i < 2; i++) {
  auto &b = box[i];
  int w = max(0, min(b[2], t[2]) - max(b[0], t[0]));
  int h = max(0, min(b[3], t[3]) - max(b[1], t[1]));
  total += (b[2] - b[0]) * (b[3] - b[1]) - w * h;
}
cout << total;`,
  }),
  bronze('usaco-663', {
    legend: r`Farmer John has two fields in the shape of rectangles. He wants to replace them with one field in the shape of a square that covers both of them. The sides of the square go in the same directions as the sides of the old fields.

What is the smallest possible area of the square?`,
    input: r`There are two lines with four integers $x_1, y_1, x_2, y_2$ each, from $0$ to $10$ ($x_1 < x_2$, $y_1 < y_2$): the lower left corner and the upper right corner of a field. The fields do not cover each other.`,
    output: 'Print the area of the square.',
    lines: 'a:0..9 b:0..9 c:a+1..10 d:b+1..10 | e:0..9 f:0..9 g:e+1..10 h:f+1..10',
    extra: 'ensuref(c <= e || g <= a || d <= f || h <= b, "the fields cover each other");',
    gen: r`
auto box = [&] {
  auto x = rnd.distinct(2, 0, 10), y = rnd.distinct(2, 0, 10);
  return vector<int>{min(x[0], x[1]), min(y[0], y[1]), max(x[0], x[1]), max(y[0], y[1])};
};
auto a = box(), b = box();
while (!(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1])) a = box(), b = box();
println(a);
println(b);`,
    runs: [16],
    own: [['0 0 2 1\n3 3 4 5', '25', r`Together, the fields are $4$ wide and $5$ high. So the square needs the side $5$.`]],
    hint: 'How wide and how high is the smallest rectangle that covers both fields?',
    how: r`Take the smallest and the largest $x$ and $y$ of all corners. The side of the square is the larger one of the width and the height.`,
    solution: r`
int a, b, c, d, e, f, g, h;
cin >> a >> b >> c >> d >> e >> f >> g >> h;
int side = max(max(c, g) - min(a, e), max(d, h) - min(b, f));
cout << side * side;`,
  }),
  bronze('usaco-783', {
    legend: r`Bessie wants to hide an old billboard. A new billboard already stands in front of a part of it, or perhaps in front of all of it, or of nothing. Both have the shape of a rectangle.

She will put one more rectangle over the old billboard, so that nobody can see any part of it. The sides of her rectangle go in the same directions as the sides of the billboards. How small can its area be?`,
    input: r`There are two lines with four integers $x_1, y_1, x_2, y_2$ each, from $-1000$ to $1000$ ($x_1 < x_2$, $y_1 < y_2$): the lower left corner and the upper right corner of a rectangle. The first line is the old billboard, and the second line is the new one.`,
    output: r`Print the smallest area. Print $0$ if the old billboard is already hidden.`,
    lines: 'a:-1000..999 b:-1000..999 c:a+1..1000 d:b+1..1000 | e:-1000..999 f:-1000..999 g:e+1..1000 h:f+1..1000',
    gen: r`
int top = kind == 0 ? 4 : 1000;
auto box = [&] {
  auto x = rnd.distinct(2, -top, top), y = rnd.distinct(2, -top, top);
  return vector<int>{min(x[0], x[1]), min(y[0], y[1]), max(x[0], x[1]), max(y[0], y[1])};
};
auto a = box(), b = box();
if (kind == 1) {
  int side = rnd.next(0, 3), more = rnd.next(0, 9);
  a = {rnd.next(-900, 0), rnd.next(-900, 0), rnd.next(1, 900), rnd.next(1, 900)};
  b = {a[0] - more, a[1] - rnd.next(0, 9), a[2] + rnd.next(0, 9), a[3] + more};
  if (rnd.next(4)) b[side] = rnd.next(side % 2 ? a[1] : a[0], side % 2 ? a[3] : a[2]) + (side < 2 ? -1 : 1);
  if (rnd.next(4) == 0) b[rnd.next(0, 1)] += 30;
  if (b[0] >= b[2]) b[2] = b[0] + 1;
  if (b[1] >= b[3]) b[3] = b[1] + 1;
}
println(a);
println(b);`,
    runs: [12, 10, 4],
    own: [['0 0 6 4\n4 -1 8 5', '16', r`The new billboard hides the right part, from $x = 4$ to $x = 6$. The rest is a square with the area $16$.`]],
    hint: 'When does the new billboard really help? How many corners of the old one must it cover?',
    how: r`Count the corners of the old billboard that the new one covers. With $4$ corners, everything is hidden. With $0$ or $1$ corner, the part that is still visible reaches all four sides, so Bessie must cover the whole old billboard. With $2$ corners, a strip along one side is hidden, and the rest is a smaller rectangle: subtract the area of the common part.`,
    solution: r`
int a, b, c, d, e, f, g, h;
cin >> a >> b >> c >> d >> e >> f >> g >> h;
int corners = 0;
for (int x : {a, c})
  for (int y : {b, d}) corners += e <= x && x <= g && f <= y && y <= h;
int area = (c - a) * (d - b);
if (corners == 4) area = 0;
if (corners == 2) area -= (min(c, g) - max(a, e)) * (min(d, h) - max(b, f));
cout << area;`,
  }),
  bronze('usaco-737', {
    legend: r`A cow paints on a canvas with $n \times n$ cells. At first, every cell is empty. Each time, she takes a new color and paints a rectangle that is filled completely, and its sides go along the cells. A new rectangle can cover older ones, or parts of them. She never uses a color twice.

You see the finished picture. For how many of the colors in it is it possible that this color was painted first?`,
    input: r`The first line contains one integer $n$ ($1 \le n \le 10$).

Each of the next $n$ lines contains $n$ digits. The digits $1$ to $9$ are colors, and $0$ is an empty cell. It is possible to paint this picture.`,
    output: 'Print the number of colors that can be the first one.',
    lines: 'n:1..10 | g<n,n>:0-9',
    gen: r`
int n = kind == 0 ? rnd.next(1, 5) : rnd.next(8, 10), count = kind == 0 ? rnd.next(1, 4) : rnd.next(4, 9);
vector<string> g(n, string(n, '0'));
auto color = rnd.perm(9, 1);
for (int k = 0; k < count; k++) {
  int a = rnd.next(0, n - 1), b = rnd.next(0, n - 1), c = rnd.next(0, n - 1), d = rnd.next(0, n - 1);
  if (kind == 2) c = min(n - 1, a + rnd.next(0, 3)), d = min(n - 1, b + rnd.next(0, 3));
  for (int i = min(a, c); i <= max(a, c); i++)
    for (int j = min(b, d); j <= max(b, d); j++) g[i][j] = '0' + color[k];
}
cout << n << '\n';
for (string &s : g) cout << s << '\n';`,
    runs: [9, 8, 7],
    own: [['4\n2200\n2330\n0330\n0004', '2', r`Color $3$ lies on top of color $2$, so it was not first. The colors $2$ and $4$ can both be first.`]],
    hint: 'How can you see that one color lies on top of another one?',
    how: r`For each color, find the smallest rectangle around all its cells. The cow painted at least this rectangle. If another color is inside it, that color came later, so it was not first. Every color that is never inside the rectangle of another color can be first.`,
    solution: r`
int n;
cin >> n;
vector<string> g(n);
for (string &s : g) cin >> s;
set<char> seen, later;
for (char c = '1'; c <= '9'; c++) {
  int top = n, bottom = -1, left = n, right = -1;
  for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
      if (g[i][j] == c) {
        seen.insert(c);
        top = min(top, i), bottom = max(bottom, i);
        left = min(left, j), right = max(right, j);
      }
  for (int i = top; i <= bottom; i++)
    for (int j = left; j <= right; j++)
      if (g[i][j] != c) later.insert(g[i][j]);
}
int count = 0;
for (char c : seen) count += !later.count(c);
cout << count;`,
  }),
  bronze('cf-1216C', {
    legend: r`A white sheet of paper lies on a table. Then somebody puts two black sheets onto the table. All three are rectangles, and their sides go in the same directions.

Can you still see a part of the white sheet? A part must have an area larger than $0$.`,
    input: r`There are three lines with four integers $x_1, y_1, x_2, y_2$ each, from $0$ to $10^6$ ($x_1 < x_2$, $y_1 < y_2$): the lower left corner and the upper right corner of a sheet. The first line is the white sheet, and the two others are the black ones.`,
    output: r`Print \`YES\` or \`NO\`. Upper and lower case do not matter.`,
    compare: 'nocase',
    lines: 'a:0..999999 b:0..999999 c:a+1..10^6 d:b+1..10^6 | e:0..999999 f:0..999999 g:e+1..10^6 h:f+1..10^6 | i:0..999999 j:0..999999 k:i+1..10^6 l:j+1..10^6',
    gen: r`
int top = kind == 0 ? 4 : kind == 1 ? 12 : 1000000;
auto box = [&] {
  auto x = rnd.distinct(2, 0, top), y = rnd.distinct(2, 0, top);
  return vector<int>{min(x[0], x[1]), min(y[0], y[1]), max(x[0], x[1]), max(y[0], y[1])};
};
auto a = box(), b = box(), c = box();
if (rnd.next(4)) {
  int cut = rnd.next(0, 1), mid = rnd.next(a[cut], a[cut + 2]);
  b = c = {rnd.next(0, a[0]), rnd.next(0, a[1]), rnd.next(a[2], top), rnd.next(a[3], top)};
  b[cut + 2] = min(top, max(b[cut] + 1, mid + rnd.next(0, 2)));
  c[cut] = max(0, min(c[cut + 2] - 1, mid + rnd.next(-1, 1)));
  if (rnd.next(2)) swap(b, c);
}
println(a);
println(b);
println(c);`,
    runs: [16, 8, 8],
    own: [
      ['2 2 4 4\n1 1 3 5\n3 1 5 5', 'NO', 'Each black sheet covers one half.'],
      ['2 2 4 4\n1 1 3 5\n3 3 5 5', 'YES', r`You can see the part from $(3, 2)$ to $(4, 3)$.`],
    ],
    hint: 'Look only at the parts of the black sheets that lie on the white one. When do two rectangles fill a third one?',
    how: r`Calculate the part of each black sheet that lies on the white sheet, and the part where both black sheets lie on it. The covered area is the first two minus the last one. If it is smaller than the area of the white sheet, you can see something. The areas go up to $10^{12}$, so use \`long long\`.`,
    solution: r`
typedef array<long long, 4> Box;

Box common(Box a, Box b) {
  Box c = {max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])};
  if (c[0] >= c[2] || c[1] >= c[3]) return {0, 0, 0, 0};
  return c;
}

long long area(Box a) {
  return (a[2] - a[0]) * (a[3] - a[1]);
}

int main() {
  Box white, one, two;
  for (Box *b : {&white, &one, &two})
    for (long long &v : *b) cin >> v;
  one = common(white, one);
  two = common(white, two);
  long long covered = area(one) + area(two) - area(common(one, two));
  cout << (covered < area(white) ? "YES" : "NO");
}`,
  }),
  bronze('cf-1555B', {
    legend: r`A room is $w$ wide and $h$ high. A table in the shape of a rectangle stands in it. You want to put a second table into the room, with the width $a$ and the height $b$. You cannot turn the tables, and they may not cover each other. But they may touch each other and the walls.

You can move the first table, but it must stay in the room and you cannot turn it. How far must you move it at least?`,
    input: r`The first line contains one integer $t$ ($1 \le t \le 5000$), the number of test cases.

Each test case has three lines. The first one contains $w$ and $h$ ($1 \le w, h \le 10^8$). The second one contains four integers $x_1, y_1, x_2, y_2$ ($0 \le x_1 < x_2 \le w$, $0 \le y_1 < y_2 \le h$), the lower left corner and the upper right corner of the first table. The third one contains $a$ and $b$ ($1 \le a \le w$, $1 \le b \le h$).`,
    output: r`For each test case, print the smallest distance, or $-1$ if there is no way. An error of up to $10^{-6}$ is fine.`,
    compare: 'float',
    valid: r`
int t = inf.readInt(1, 5000, "t");
inf.readEoln();
while (t--) {
  int w = inf.readInt(1, 100000000, "w");
  inf.readSpace();
  int h = inf.readInt(1, 100000000, "h");
  inf.readEoln();
  int x = inf.readInt(0, w - 1, "x1");
  inf.readSpace();
  int y = inf.readInt(0, h - 1, "y1");
  inf.readSpace();
  inf.readInt(x + 1, w, "x2");
  inf.readSpace();
  inf.readInt(y + 1, h, "y2");
  inf.readEoln();
  inf.readInt(1, w, "a");
  inf.readSpace();
  inf.readInt(1, h, "b");
  inf.readEoln();
}`,
    gen: r`
int t = kind == 0 ? 100 : 1000, top = kind == 0 ? 6 : kind == 1 ? 20 : 100000000;
cout << t << '\n';
while (t--) {
  int w = rnd.next(max(1, top / 2), top), h = rnd.next(max(1, top / 2), top);
  auto x = rnd.distinct(2, 0, w), y = rnd.distinct(2, 0, h);
  cout << w << ' ' << h << '\n';
  cout << min(x[0], x[1]) << ' ' << min(y[0], y[1]) << ' ' << max(x[0], x[1]) << ' ' << max(y[0], y[1]) << '\n';
  cout << rnd.next(1, w) << ' ' << rnd.next(1, h) << '\n';
}`,
    runs: [6, 3, 2],
    own: [
      ['3\n4 4\n1 1 3 3\n3 3\n6 5\n0 0 2 2\n3 3\n7 5\n2 1 5 4\n3 2', '-1\n0.000000000\n1.000000000', 'In the first room, the two tables are $2 + 3 = 5$ wide and $5$ high together, which is too much. In the second room there is already enough space. In the third one, move the first table up or to the right by $1$.'],
    ],
    hint: 'If the second table fits, it can stand next to the first one or above or below it. It is best in a corner.',
    how: r`If the tables stand next to each other, they need the width $(x_2 - x_1) + a \le w$. The second table goes to the left or to the right wall. On the left, the first table must start at $a$ or later, so you move it by $\max(0, a - x_1)$. On the right, it must end at $w - a$, so you move it by $\max(0, x_2 - (w - a))$. The same works for the height. Take the smallest of all these numbers.`,
    solution: r`
int t;
cin >> t;
while (t--) {
  int w, h, x1, y1, x2, y2, a, b;
  cin >> w >> h >> x1 >> y1 >> x2 >> y2 >> a >> b;
  int best = INT_MAX;
  if (x2 - x1 + a <= w) best = min({best, max(0, a - x1), max(0, x2 - (w - a))});
  if (y2 - y1 + b <= h) best = min({best, max(0, b - y1), max(0, y2 - (h - b))});
  if (best == INT_MAX) cout << "-1\n";
  else cout << fixed << setprecision(9) << (double)best << '\n';
}`,
  }),
]
