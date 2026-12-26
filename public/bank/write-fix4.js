import { fix } from './write-kit.js'

const sum = (a) => a.reduce((x, y) => x + y, 0)
const up = (a) => [...a].sort((x, y) => x - y)
const turn = (g) => g[0].map((_, j) => g.map((r) => r[j]))
const spans = (name, i) => [`In every row of ${name}, the first number is at most the second`, (...d) => d[i].every(([a, b]) => a <= b), (d) => d[i].forEach((x) => x.sort((p, q) => p - q))]
const spots = (g) => g.flatMap((r, i) => [...r].map((x, j) => [i, j, x]))

export const mixed = [
  // Grids
  fix('gem-neighbors', 'Gem neighbors', 'Grids', 1, 'In `g`, * is a gem and . is a rock. Return how many gems are above, below, left or right of row `r`, column `c`. Only these 4 cells count.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is * or .', 'r is from 0 to 49', 'c is from 0 to 49', ['Row r and column c are inside g', (g, r, c) => r < g.length && c < g[0].length, (d) => { d[1] %= d[0].length; d[2] %= d[0][0].length }]],
    `int gems(vector<string> g, int r, int c) {
	int n = g.size(), m = g[0].size(), t = 0;
	int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
	for (int k = 0; k < 4; k++) {
		int x = r + dx[k], y = c + dy[k];
		if (x < 0 || y < 0 || x >= n || y >= m) continue;
		@
	}
	return t;
}`, 'if (g[y][x] == \'*\') t++;', 'if (g[x][y] == \'*\') t++;', [['three gems', ['.*..*', '*.*..', '.....'], 1, 1], ['a corner', ['.*', '*.'], 0, 0], ['one cell', ['*'], 0, 0], ['one row', ['*.*.*'], 0, 3], ['no gems', ['...', '...'], 1, 2]], (g, r, c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => g[r + a]?.[c + b] === '*').length),
  fix('other-diagonal', 'Other diagonal', 'Grids', 0, 'Return the sum of the numbers in `g` on the line from the top right corner to the bottom left corner.', ['g has 1 to 50 rows and 1 to 50 columns, each number is from 0 to 100', ['g has as many rows as columns', (g) => g.length === g[0].length, (d) => { const n = Math.min(d[0].length, d[0][0].length); d[0] = d[0].slice(0, n).map((x) => x.slice(0, n)) }]],
    `int diagonal(vector<vector<int>> g) {
	int n = g.size(), s = 0;
	for (int i = 0; i < n; i++)
		@
	return s;
}`, 's += g[i][n - i];', 's += g[i][n - 1 - i];', [['three rows', [[1, 2, 3], [4, 5, 6], [7, 8, 9]]], ['one cell', [[6]]], ['two rows', [[1, 7], [2, 1]]], ['only zeros', [[0, 0], [0, 0]]]], (g) => sum(g.map((r, i) => r.at(-1 - i)))),
  fix('turn-the-map', 'Turn the map', 'Grids', 2, 'Turn the map `g` to the right by a quarter turn. The left column becomes the top row, and its bottom cell comes first. Return the new map.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is # or .'],
    `vector<string> turn(vector<string> g) {
	int n = g.size(), m = g[0].size();
	vector<string> t(m, string(n, ' '));
	for (int i = 0; i < n; i++)
		for (int j = 0; j < m; j++)
			@
	return t;
}`, 't[j][i] = g[i][j];', 't[j][n - 1 - i] = g[i][j];', [['two rows', ['##.', '...']], ['one cell', ['#']], ['one row', ['#..']], ['one column', ['#', '.', '.']], ['a square', ['#.', '..']]], (g) => [...g[0]].map((_, j) => g.map((r) => r[j]).reverse().join(''))),
  fix('fence-tiles', 'Fence tiles', 'Grids', 1, 'A field has `n` rows and `m` columns. Return how many cells are on its border.', ['n is from 1 to 1000', 'm is from 1 to 1000'],
    `int fence(int n, int m) {
	int c = 0;
	for (int i = 0; i < n; i++)
		for (int j = 0; j < m; j++)
			@
				c++;
	return c;
}`, 'if (i == 0 || j == 0 || i == m - 1 || j == n - 1)', 'if (i == 0 || j == 0 || i == n - 1 || j == m - 1)', [['a small field', 3, 5], ['one cell', 1, 1], ['one row', 1, 4], ['a square field', 4, 4], ['two columns', 6, 2]], (n, m) => n * m - Math.max(0, n - 2) * Math.max(0, m - 2)),
  fix('tallest-in-column', 'Tallest in column', 'Grids', 1, 'Return a list with the largest number of every column of `g`, from left to right.', ['g has 1 to 50 rows and 1 to 50 columns, each number is from -100 to 100'],
    `vector<int> tallest(vector<vector<int>> g) {
	int n = g.size(), m = g[0].size();
	vector<int> t;
	for (int j = 0; j < m; j++) {
		@
		for (int i = 0; i < n; i++) best = max(best, g[i][j]);
		t.push_back(best);
	}
	return t;
}`, 'int best = 0;', 'int best = g[0][j];', [['two rows', [[1, -5, 3], [4, -2, 0]]], ['one cell', [[7]]], ['all negative', [[-3, -4], [-1, -9]]], ['one row', [[5, 0, 6]]]], (g) => turn(g).map((c) => Math.max(...c))),
  fix('robot-and-walls', 'Robot and walls', 'Grids', 2, 'In `g`, # is a wall and . is free. A robot starts at the top left cell and follows `path`: L, R, U, D. If a move goes into a wall or out of the grid, the robot stays. Return its last {row, column}.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is # or .', ['The top left cell is free', (g) => g[0][0] === '.', (d) => (d[0][0] = '.' + d[0][0].slice(1))], 'path has 0 to 1000 characters, each L, R, U or D'],
    `vector<int> robot(vector<string> g, string path) {
	int n = g.size(), m = g[0].size(), r = 0, c = 0;
	for (char p : path) {
		int x = r + (p == 'D') - (p == 'U');
		int y = c + (p == 'R') - (p == 'L');
		if (x < 0 || y < 0 || x >= n || y >= m) continue;
		@
	}
	return {r, c};
}`, 'if (g[r][c] != \'#\') r = x, c = y;', 'if (g[x][y] != \'#\') r = x, c = y;', [['a wall in the way', ['..#', '...'], 'RRD'], ['no moves', ['.'], ''], ['one cell', ['.'], 'UDLR'], ['out of the grid', ['...', '...'], 'LURDDD'], ['closed in', ['.#', '#.'], 'RD']], (g, p) => { let [r, c] = [0, 0]; for (const k of p) { const [x, y] = [r + (k === 'D') - (k === 'U'), c + (k === 'R') - (k === 'L')]; if (g[x]?.[y] === '.') [r, c] = [x, y] } return [r, c] }),
  fix('lava-flood', 'Lava flood', 'Grids', 2, 'Lava starts in the top left cell of `g`. It flows up, down, left and right into free cells (.), never into walls (#). Return how many cells have lava at the end.', ['g has 1 to 30 rows and 1 to 30 columns, each cell is # or .', ['The top left cell is free', (g) => g[0][0] === '.', (d) => (d[0][0] = '.' + d[0][0].slice(1))]],
    `int flow(vector<string>& g, int r, int c) {
	int n = g.size(), m = g[0].size();
	if (r < 0 || c < 0 || r >= n || c >= m) return 0;
	if (g[r][c] != '.') return 0;
	@
	return 1 + flow(g, r + 1, c) + flow(g, r - 1, c)
		+ flow(g, r, c + 1) + flow(g, r, c - 1);
}
int lava(vector<string> g) {
	return flow(g, 0, 0);
}`, 'g[0][0] = \'#\';', 'g[r][c] = \'#\';', [['a wall stops it', ['..#.', '.##.']], ['one cell', ['.']], ['an open room', ['...', '...']], ['closed in', ['.#', '#.']], ['around a corner', ['.#.', '...']]], (g) => { const a = g.map((r) => [...r]); const q = [[0, 0]]; a[0][0] = '#'; for (const [r, c] of q) for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (a[x]?.[y] === '.') { a[x][y] = '#'; q.push([x, y]) } return q.length }),
  fix('flip-the-photo', 'Flip the photo', 'Grids', 1, 'Return the photo `g` with left and right swapped in every row.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is # or .'],
    `vector<string> flip(vector<string> g) {
	int m = g[0].size();
	for (string& row : g)
		@
			swap(row[j], row[m - 1 - j]);
	return g;
}`, 'for (int j = 0; j < m; j++)', 'for (int j = 0; j < m / 2; j++)', [['two rows', ['#..', '##.']], ['one cell', ['#']], ['one row', ['##..']], ['one column', ['#', '.']], ['odd width', ['#.#..']]], (g) => g.map((r) => [...r].reverse().join(''))),
  fix('chess-paint', 'Chess paint', 'Grids', 1, 'Return a board with `n` rows and `m` columns like on a chess board. The top left cell is B. Cells next to each other are different, B or W.', ['n is from 1 to 20', 'm is from 1 to 20'],
    `vector<string> board(int n, int m) {
	vector<string> g(n, string(m, 'B'));
	for (int i = 0; i < n; i++)
		for (int j = 0; j < m; j++)
			@
	return g;
}`, 'if ((i * m + j) % 2 == 1) g[i][j] = \'W\';', 'if ((i + j) % 2 == 1) g[i][j] = \'W\';', [['an even width', 3, 4], ['an odd width', 2, 3], ['one cell', 1, 1], ['one row', 1, 5], ['two columns', 3, 2]], (n, m) => Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => 'BW'[(i + j) % 2]).join(''))),

  // Greedy
  fix('candy-budget', 'Candy budget', 'Greedy', 0, 'Each candy has a price in `price`. You have `money` coins. Return the largest number of candies you can buy.', ['price has 0 to 1000 numbers, each from 1 to 1000', 'money is from 0 to 1000000'],
    `int candy(vector<int> price, int money) {
	@
	int c = 0;
	for (int x : price) {
		if (x > money) break;
		money -= x;
		c++;
	}
	return c;
}`, 'sort(price.rbegin(), price.rend());', 'sort(price.begin(), price.end());', [['four candies', [7, 2, 5, 3], 10], ['no money', [1, 2], 0], ['no candies', [], 9], ['buy all', [4, 4], 8], ['one is too expensive', [100, 1], 50]], (p, m) => { let c = 0; for (const x of up(p)) if (x <= m) (m -= x), c++; else break; return c }),
  fix('lamp-post-plan', 'Lamp post plan', 'Greedy', 2, 'Houses stand at the places in `x`. A lamp at place p lights every house from p - `d` to p + `d`. A lamp can stand at any place. Return the fewest lamps that light all houses.', ['x has 1 to 1000 numbers, each from 0 to 100000', 'd is from 0 to 1000'],
    `int lamps(vector<int> x, int d) {
	sort(x.begin(), x.end());
	int c = 0, last = -1;
	for (int h : x)
		if (h > last) {
			c++;
			@
		}
	return c;
}`, 'last = h + d;', 'last = h + 2 * d;', [['five houses', [1, 3, 5, 12, 14], 2], ['one house', [7], 0], ['lamps with no reach', [4, 4, 6], 0], ['one lamp is enough', [10, 0], 5], ['one step too far', [0, 11], 5]], (x, d) => { let [c, l] = [0, -1]; for (const h of up(x)) if (h > l) { c++; l = h + 2 * d } return c }),
  fix('movie-day', 'Movie day', 'Greedy', 2, 'Each row {s, e} in `m` is a movie from hour s to hour e. You can watch one movie at a time. A movie can start when another ends. Return the most movies you can watch in full.', ['m has 0 to 1000 rows of 2 numbers, each from 0 to 1000', ['In every row of m, the first number is less than the second', (m) => m.every(([a, b]) => a < b), (d) => (d[0] = d[0].map((x) => up(x)).filter(([a, b]) => a < b))]],
    `int movies(vector<vector<int>> m) {
	sort(m.begin(), m.end(), [](auto& a, auto& b) {
		@
	});
	int t = 0, c = 0;
	for (auto& x : m)
		if (x[0] >= t) t = x[1], c++;
	return c;
}`, 'return a[0] < b[0];', 'return a[1] < b[1];', [['a long movie starts first', [[0, 9], [1, 3], [3, 5]]], ['no movies', []], ['one movie', [[2, 4]]], ['one starts when the other ends', [[5, 8], [1, 5]]], ['all at the same time', [[1, 2], [1, 2]]]], (m) => { let [t, c] = [0, 0]; for (const [a, b] of [...m].sort((x, y) => x[1] - y[1])) if (a >= t) { t = b; c++ } return c }),
  fix('monster-tour', 'Monster tour', 'Greedy', 2, 'You start with `power`. You can beat a monster if your power is at least its number in `m`. Then your power grows by 1. Choose the order. Return how many monsters you can beat. You can beat each one once.', ['power is from 0 to 1000', 'm has 0 to 1000 numbers, each from 0 to 2000'],
    `int tour(int power, vector<int> m) {
	sort(m.begin(), m.end());
	int c = 0;
	for (int x : m)
		@
	return c;
}`, 'if (power++ >= x) c++;', 'if (power >= x) power++, c++;', [['four monsters', 2, [4, 1, 9, 3]], ['too strong', 1, [5, 6]], ['no monsters', 3, []], ['a chain', 0, [2, 0, 1]], ['one gap', 1, [1, 3, 3, 4]]], (p, m) => { let c = 0; for (const x of up(m)) if (p >= x) { p++; c++ } return c }),
  fix('sale-at-the-shop', 'Sale at the shop', 'Greedy', 1, 'You buy all items in `price`. Put them into groups of 3. In each full group, the cheapest item is free. Return the smallest total you can pay.', ['price has 1 to 1000 numbers, each from 1 to 1000'],
    `int sale(vector<int> price) {
	sort(price.rbegin(), price.rend());
	int t = 0;
	for (int i = 0; i < (int)price.size(); i++)
		@
	return t;
}`, 'if (i % 3 != 0) t += price[i];', 'if (i % 3 != 2) t += price[i];', [['four items', [5, 9, 2, 7]], ['one item', [8]], ['two items', [3, 4]], ['two full groups', [6, 5, 4, 3, 2, 1]], ['equal prices', [2, 2, 2]]], (p) => sum(up(p).reverse().filter((_, i) => i % 3 < 2))),
  fix('fair-duels', 'Fair duels', 'Greedy', 1, 'Put the players in `skill` into pairs for duels. The gap of a duel is the difference of the two skills. Return the smallest possible sum of all gaps.', ['skill has 2 to 1000 numbers, each from 1 to 1000', ['The size of skill is even', (a) => a.length % 2 === 0, ([a]) => { if (a.length % 2) a.push(a[0]) }]],
    `int duels(vector<int> skill) {
	sort(skill.begin(), skill.end());
	int n = skill.size(), t = 0;
	@
		t += skill[i] - skill[i - 1];
	return t;
}`, 'for (int i = 1; i < n; i++)', 'for (int i = 1; i < n; i += 2)', [['two duels', [6, 1, 5, 3]], ['one duel', [3, 9]], ['equal players', [4, 4, 4, 4]], ['far apart pairs', [1, 2, 50, 51]]], (a) => sum(up(a).map((x, i) => (i % 2 ? x : -x)))),
  // Bits
  fix('power-of-the-gate', 'Power of the gate', 'Bits', 0, 'Gate number `n` needs 2 to the power n energy. Return that energy.', ['n is from 0 to 50'],
    `long long energy(int n) {
	@
}`, 'return 1 << n;', 'return 1LL << n;', [['gate 5', 5], ['gate 0', 0], ['the result does not fit in an int', 40], ['the last gate', 50]], (n) => 2 ** n),
  fix('is-switch-on', 'Is switch on', 'Bits', 1, 'The bits of `x` are switches. Switch 0 is the lowest bit. Return true if switch `i` is on (1).', ['x is from 0 to 1000000', 'i is from 0 to 20'],
    `bool on(int x, int i) {
	@
}`, 'return (x & (1 << i)) == 1;', 'return (x >> i & 1) == 1;', [['switch 2 of 101', 5, 2], ['switch 0', 1, 0], ['it is off', 5, 1], ['all are off', 0, 7], ['a high switch', 524288, 19]], (x, i) => Math.floor(x / 2 ** i) % 2 === 1),
  fix('even-key', 'Even key', 'Bits', 0, 'A door opens if the lowest bit of `x` is 0. Return true if it opens.', ['x is from 0 to 1000000'],
    `bool opens(int x) {
	@
}`, 'return x & 1 == 0;', 'return (x & 1) == 0;', [['key 6', 6], ['key 7', 7], ['key 0', 0], ['key 1', 1], ['a big key', 1000000]], (x) => x % 2 === 0),
  fix('pure-crystal', 'Pure crystal', 'Bits', 1, 'A crystal is pure if its size `n` has exactly one bit that is 1. Return true if it is pure.', ['n is from 0 to 1000000000'],
    `bool pure(int n) {
	@
}`, 'return (n & (n - 1)) == 0;', 'return n > 0 && (n & (n - 1)) == 0;', [['size 16', 16], ['size 12', 12], ['size 0', 0], ['size 1', 1], ['a big pure size', 536870912]], (n) => n.toString(2).replaceAll('0', '') === '1'),
  fix('odd-sock', 'Odd sock', 'Bits', 1, 'Each number in `a` is the color of a sock. One color is there an odd number of times. Every other color is there an even number of times. Return the odd color.', ['a has 1 to 999 numbers, each from 0 to 1000', ['One color is there an odd number of times, and all others an even number of times', (a) => [...new Set(a)].filter((x) => a.filter((y) => y === x).length % 2).length === 1, (d) => { const s = [...new Set(d[0])]; d[0] = [...s, ...s.slice(1)] }]],
    `int odd(vector<int> a) {
	int x = 0;
	for (int y : a)
		@
	return x;
}`, 'x |= y;', 'x ^= y;', [['five socks', [4, 7, 4, 2, 7]], ['one sock', [9]], ['the odd color is 0', [3, 0, 3]], ['three of one color', [5, 5, 5]], ['four of one color', [8, 8, 1, 8, 8]]], (a) => a.find((x) => a.filter((y) => y === x).length % 2)),
  fix('lights-in-a-word', 'Lights in a word', 'Bits', 1, 'Return how many bits of `x` are 1.', ['x is from 0 to 1000000000000'],
    `int lights(long long x) {
	int c = 0;
	while (x > 0) {
		@
		x >>= 1;
	}
	return c;
}`, 'c += x;', 'c += x & 1;', [['11 is 1011 in bits', 11], ['zero', 0], ['one light', 64], ['all lights on', 255], ['a big number', 999999999999]], (x) => x.toString(2).replaceAll('0', '').length),
  fix('switch-off', 'Switch off', 'Bits', 2, 'The bits of `x` are switches. Turn off all switches in `off`. A switch that is already off stays off. Switch 0 is the lowest bit. Return the new number.', ['x is from 0 to 1000000', 'off has 0 to 20 numbers, each from 0 to 19'],
    `int turn(int x, vector<int> off) {
	for (int i : off)
		@
	return x;
}`, 'x ^= 1 << i;', 'x &= ~(1 << i);', [['turn off 0 and 2 of 1101', 13, [0, 2]], ['already off', 4, [1]], ['the same switch twice', 7, [1, 1]], ['nothing to do', 9, []], ['all switches', 3, [0, 1]]], (x, off) => { for (const i of off) if (Math.floor(x / 2 ** i) % 2) x -= 2 ** i; return x }),
  fix('every-loadout', 'Every loadout', 'Bits', 2, 'You can take any items from `w`, maybe none. Return how many different choices have a total weight of at most `most`.', ['w has 1 to 12 numbers, each from 1 to 100', 'most is from 0 to 1200'],
    `int loadouts(vector<int> w, int most) {
	int n = w.size(), c = 0;
	for (int m = 0; m < 1 << n; m++) {
		int s = 0;
		for (int i = 0; i < n; i++)
			@
		if (s <= most) c++;
	}
	return c;
}`, 'if (m & i) s += w[i];', 'if (m >> i & 1) s += w[i];', [['three items', [2, 3, 4], 5], ['take none', [5, 6], 0], ['one item', [7], 7], ['everything is fine', [1, 1, 1], 9]], (w, m) => { let s = [0]; for (const x of w) s = [...s, ...s.map((y) => y + x)]; return s.filter((x) => x <= m).length }),

  // Dynamic programming
  fix('broken-stairs', 'Broken stairs', 'Dynamic programming', 1, 'You start on step 0 and go up 1 or 2 steps at a time. `ok`[i] is 1 if step i is safe and 0 if it is broken. Never stand on a broken step. Return the number of ways to the last step.', ['ok has 2 to 30 numbers, each from 0 to 1', ['Step 0 is safe', (a) => a[0] === 1, ([a]) => (a[0] = 1)]],
    `int stairs(vector<int> ok) {
	int n = ok.size();
	vector<int> dp(n);
	dp[0] = 1;
	for (int i = 1; i < n; i++) {
		@
		dp[i] = dp[i - 1] + (i > 1 ? dp[i - 2] : 0);
	}
	return dp[n - 1];
}`, 'if (ok[i] == 0) break;', 'if (ok[i] == 0) continue;', [['one broken step', [1, 1, 0, 1, 1]], ['two broken steps in a row', [1, 0, 0, 1]], ['two steps', [1, 1]], ['the last step is broken', [1, 1, 0]], ['all are safe', [1, 1, 1, 1]]], (ok) => { const d = [1]; for (let i = 1; i < ok.length; i++) d[i] = ok[i] ? d[i - 1] + (d[i - 2] || 0) : 0; return d.at(-1) }),
  fix('sleepy-miner', 'Sleepy miner', 'Dynamic programming', 2, 'Day i gives `gold`[i] gold if you work. After a day of work you must rest for the next two days. Return the most gold you can get.', ['gold has 1 to 1000 numbers, each from 0 to 1000'],
    `int miner(vector<int> gold) {
	int n = gold.size();
	vector<int> dp(n + 3);
	for (int i = 0; i < n; i++)
		@
	return dp[n + 2];
}`, 'dp[i + 3] = max(dp[i + 2], dp[i + 1] + gold[i]);', 'dp[i + 3] = max(dp[i + 2], dp[i] + gold[i]);', [['five days', [5, 1, 2, 9, 3]], ['four days', [6, 1, 8, 5]], ['one day', [4]], ['no gold', [0, 0]], ['three days', [7, 2, 8]]], (g) => { const d = [0, 0, 0]; g.forEach((x) => d.push(Math.max(d.at(-1), d.at(-3) + x))); return d.at(-1) }),
  fix('exact-change', 'Exact change', 'Dynamic programming', 2, 'You have coins with the values in `c`, as many of each as you want. Return the fewest coins with a total of exactly `x`. Return -1 if it is not possible.', ['c has 1 to 10 numbers, each from 1 to 100', 'x is from 0 to 1000'],
    `int change(vector<int> c, int x) {
	@
	dp[0] = 0;
	for (int i = 1; i <= x; i++)
		for (int y : c)
			if (y <= i) dp[i] = min(dp[i], dp[i - y] + 1);
	return dp[x] > x ? -1 : dp[x];
}`, 'vector<int> dp(x + 1, 0);', 'vector<int> dp(x + 1, 1000000);', [['three kinds of coins', [1, 5, 8], 15], ['not possible', [4, 6], 9], ['no money needed', [3], 0], ['one kind', [7], 21], ['the largest coin does not help', [1, 5, 8], 10]], (c, x) => { const d = [0]; for (let i = 1; i <= x; i++) d[i] = 1 + Math.min(...c.map((y) => d[i - y] ?? Infinity)); return d[x] === Infinity ? -1 : d[x] }),
  fix('backpack-once', 'Backpack once', 'Dynamic programming', 2, 'Item i weighs `w`[i] and is worth `v`[i]. You can take each item at most once. Return the largest total worth with a total weight of at most `most`.', ['w has 1 to 100 numbers, each from 1 to 100', 'v has 1 to 100 numbers, each from 1 to 1000', ['w and v have the same size', (w, v) => w.length === v.length, (d) => { const n = Math.min(d[0].length, d[1].length); d[0].length = d[1].length = n }], 'most is from 0 to 1000'],
    `int pack(vector<int> w, vector<int> v, int most) {
	vector<int> dp(most + 1);
	for (int i = 0; i < (int)w.size(); i++)
		@
			dp[j] = max(dp[j], dp[j - w[i]] + v[i]);
	return dp[most];
}`, 'for (int j = w[i]; j <= most; j++)', 'for (int j = most; j >= w[i]; j--)', [['three items', [3, 4, 2], [5, 6, 3], 6], ['an item fits twice', [2], [5], 4], ['nothing fits', [8, 9], [1, 1], 5], ['no space', [1], [7], 0], ['take all', [1, 2], [3, 4], 10]], (w, v, m) => { let d = Array(m + 1).fill(0); w.forEach((x, i) => (d = d.map((y, j) => (j >= x ? Math.max(y, d[j - x] + v[i]) : y)))); return d[m] }),
  fix('cheapest-path', 'Cheapest path', 'Dynamic programming', 2, 'Walk from the top left cell of `g` to the bottom right cell. You can go only right or down. Each cell costs its number, also the first and the last. Return the smallest total cost.', ['g has 1 to 50 rows and 1 to 50 columns, each number is from 0 to 100'],
    `int cheapest(vector<vector<int>> g) {
	int n = g.size(), m = g[0].size();
	for (int i = 0; i < n; i++)
		for (int j = 0; j < m; j++) {
			if (i == 0 && j == 0) continue;
			int a = i ? g[i - 1][j] : 1000000;
			@
			g[i][j] += min(a, b);
		}
	return g[n - 1][m - 1];
}`, 'int b = j ? g[i][j - 1] : 0;', 'int b = j ? g[i][j - 1] : 1000000;', [['three rows', [[1, 9, 1], [2, 1, 9], [9, 1, 1]]], ['one cell', [[5]]], ['one row', [[1, 2, 3]]], ['one column', [[4], [5], [6]]], ['free cells', [[0, 0], [7, 0]]]], (g) => { const d = {}; for (const [i, j, x] of spots(g)) d[[i, j]] = x + (i + j ? Math.min(d[[i - 1, j]] ?? 1e9, d[[i, j - 1]] ?? 1e9) : 0); return d[[g.length - 1, g[0].length - 1]] }),
  fix('growing-tower', 'Growing tower', 'Dynamic programming', 2, 'Take some numbers from `a` in the order they stand. Each one must be larger than the one you took before. Return the most numbers you can take.', ['a has 1 to 1000 numbers, each from 1 to 1000'],
    `int grow(vector<int> a) {
	int n = a.size();
	vector<int> dp(n, 1);
	for (int i = 0; i < n; i++)
		for (int j = 0; j < i; j++)
			if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
	@
}`, 'return dp[n - 1];', 'return *max_element(dp.begin(), dp.end());', [['the last number is small', [3, 1, 4, 8, 2]], ['one number', [6]], ['all equal', [5, 5, 5]], ['going down', [9, 7, 4]], ['going up', [1, 2, 3]]], (a) => { const d = []; for (const x of a) { const i = d.findIndex((y) => y >= x); d[i < 0 ? d.length : i] = x } return d.length }),
  fix('paint-the-fence', 'Paint the fence', 'Dynamic programming', 1, 'You paint `n` boards red or blue. Two red boards can never be next to each other. Return the number of ways.', ['n is from 1 to 40'],
    `int paint(int n) {
	int red = 1, blue = 1;
	for (int i = 2; i <= n; i++) {
		int both = red + blue;
		@
		blue = both;
	}
	return red + blue;
}`, 'red = both;', 'red = blue;', [['three boards', 3], ['one board', 1], ['two boards', 2], ['ten boards', 10], ['a long fence', 40]], (n) => { let [a, b] = [1, 2]; while (n--) [a, b] = [b, a + b]; return a }),

  // Intervals
  fix('do-they-meet', 'Do they meet', 'Intervals', 0, 'Robot A works from minute `a` to minute `b`. Robot B works from minute `c` to minute `d`. Both ends count as work. Return true if there is a minute when both work.', ['a is from 0 to 1000', 'b is from 0 to 1000', 'c is from 0 to 1000', 'd is from 0 to 1000', ['a is at most b, and c is at most d', (a, b, c, d) => a <= b && c <= d]],
    `bool meet(int a, int b, int c, int d) {
	@
}`, 'return a < d && c < b;', 'return a <= d && c <= b;', [['they share some minutes', 2, 6, 4, 9], ['they share one minute', 1, 5, 5, 8], ['B is first', 7, 9, 1, 3], ['A is inside B', 3, 4, 1, 8], ['one minute each', 2, 2, 2, 2]], (a, b, c, d) => Math.max(a, c) <= Math.min(b, d)),
  fix('painted-wall', 'Painted wall', 'Intervals', 2, 'Each row {l, r} in `p` paints a wall from meter l to meter r. Some parts are painted many times. Return how many meters are painted.', ['p has 0 to 1000 rows of 2 numbers, each from 0 to 100000', spans('p', 0)],
    `int painted(vector<vector<int>> p) {
	sort(p.begin(), p.end());
	int t = 0, end = 0;
	for (auto& x : p) {
		if (x[1] > end) t += x[1] - max(end, x[0]);
		@
	}
	return t;
}`, 'end = x[1];', 'end = max(end, x[1]);', [['two parts overlap', [[1, 4], [3, 7]]], ['one part is inside another', [[0, 9], [2, 3], [5, 8]]], ['no paint', []], ['a gap', [[5, 6], [1, 2]]], ['a part with no length', [[4, 4]]]], (p) => { const s = [...p].sort((x, y) => x[0] - y[0]); let [t, e] = [0, 0]; for (const [l, r] of s) { t += Math.max(0, r - Math.max(e, l)); e = Math.max(e, r) } return t }),
  fix('safe-zone', 'Safe zone', 'Intervals', 1, 'Each row {l, r} in `z` is a safe area from place l to place r. Both ends are included. Return how many whole places are inside all areas.', ['z has 1 to 1000 rows of 2 numbers, each from 0 to 100000', spans('z', 0)],
    `int safe(vector<vector<int>> z) {
	int l = 0, r = 100000;
	for (auto& x : z) {
		l = max(l, x[0]);
		r = min(r, x[1]);
	}
	@
}`, 'return r - l + 1;', 'return max(0, r - l + 1);', [['three areas', [[1, 9], [4, 12], [0, 7]]], ['nothing in common', [[1, 2], [8, 9]]], ['one place', [[3, 5], [5, 6]]], ['one area', [[2, 2]]], ['one step apart', [[1, 3], [4, 6]]]], (z) => Math.max(0, Math.min(...z.map((x) => x[1])) - Math.max(...z.map((x) => x[0])) + 1)),
  fix('merge-the-shifts', 'Merge the shifts', 'Intervals', 2, 'Each row {s, e} in `a` is a shift from hour s to hour e. Shifts that overlap or touch become one shift. {1, 3} and {3, 5} touch. Return the shifts after that, earliest first.', ['a has 0 to 1000 rows of 2 numbers, each from 0 to 1000', spans('a', 0)],
    `vector<vector<int>> shifts(vector<vector<int>> a) {
	sort(a.begin(), a.end());
	vector<vector<int>> out;
	for (auto& x : a) {
		@
			out.push_back(x);
		else out.back()[1] = max(out.back()[1], x[1]);
	}
	return out;
}`, 'if (out.empty() || x[0] >= out.back()[1])', 'if (out.empty() || x[0] > out.back()[1])', [['four shifts', [[6, 8], [1, 3], [2, 5], [10, 11]]], ['they touch', [[1, 3], [3, 5]]], ['no shifts', []], ['one inside another', [[0, 9], [2, 4]]], ['one hour apart', [[1, 2], [3, 4]]]], (a) => { const o = []; for (const [s, e] of [...a].sort((x, y) => x[0] - y[0] || x[1] - y[1])) o.length && s <= o.at(-1)[1] ? (o.at(-1)[1] = Math.max(o.at(-1)[1], e)) : o.push([s, e]); return o }),
  fix('longest-break', 'Longest break', 'Intervals', 1, 'A guard looks at the minutes in `t`. The night is from minute 0 to minute `end`. Return the longest time with no look. The time before the first look and after the last look counts too.', ['t has 0 to 1000 numbers, each from 0 to 1000', 'end is from 1 to 1000', ['Every number in t is at most end', (t, e) => t.every((x) => x <= e), (d) => (d[1] = Math.max(d[1], ...d[0]))]],
    `int nap(vector<int> t, int end) {
	@
	sort(t.begin(), t.end());
	int best = 0, last = 0;
	for (int x : t) {
		best = max(best, x - last);
		last = x;
	}
	return best;
}`, 't.push_back(0);', 't.push_back(end);', [['a break in the middle', [30, 80, 95], 100], ['the end is longest', [10, 20], 90], ['the guard sleeps', [], 60], ['the start is longest', [50], 70], ['a look at the end', [5, 9], 9]], (t, e) => { const s = up([0, ...t, e]); return Math.max(...s.slice(1).map((x, i) => x - s[i])) }),

  // Time complexity
  fix('bunny-boom', 'Bunny boom', 'Time complexity', 1, 'There is 1 bunny in month 1 and 1 in month 2. After that, each month has as many bunnies as the two months before it together. Return the bunnies in month `n`. The code must be fast for n = 70.', ['n is from 1 to 70'],
    `long long bunnies(int n) {
	static map<int, long long> seen;
	if (n <= 2) return 1;
	@
	return seen[n] = bunnies(n - 1) + bunnies(n - 2);
}`, 'if (seen.count(0)) return seen[n];', 'if (seen.count(n)) return seen[n];', [['month 6', 6], ['month 1', 1], ['month 2', 2], ['month 70 must be fast', 70]], (n) => { let [a, b] = [1, 1]; while (--n) [a, b] = [b, a + b]; return a }),
  fix('big-stamp-count', 'Big stamp count', 'Time complexity', 1, 'Return how many numbers from 1 to `n` can be divided by `k`. The code must be fast for every allowed n.', ['n is from 1 to 1000000000000000', 'k is from 1 to 1000'],
    `long long stamps(long long n, int k) {
	long long c = 0;
	@
	return c;
}`, 'for (long long i = 1; i <= n; i++) if (i % k == 0) c++;', 'c = n / k;', [['up to 20', 20, 6], ['k is larger than n', 3, 5], ['n is one', 1, 1], ['a huge n', 1000000000000000, 7]], (n, k) => Math.floor(n / k)),
  fix('huge-prime-door', 'Huge prime door', 'Time complexity', 1, 'Return the smallest divisor of `n` that is larger than 1. The code must be fast for every allowed n.', ['n is from 2 to 1000000000000'],
    `long long smallest(long long n) {
	@
		if (n % i == 0) return i;
	return n;
}`, 'for (long long i = 2; i < n; i++)', 'for (long long i = 2; i * i <= n; i++)', [['number 35', 35], ['number 2', 2], ['the square of a prime', 49], ['a huge prime', 999999999989]], (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return i; return n }),
  fix('last-digit-power', 'Last digit power', 'Time complexity', 2, 'Return the last digit of `x` to the power `n`. The code must be fast for every allowed n.', ['x is from 0 to 9', 'n is from 1 to 1000000000000'],
    `int digit(int x, long long n) {
	int out = 1;
	while (n > 0) {
		if (n % 2 == 1) out = out * x % 10;
		x = x * x % 10;
		@
	}
	return out;
}`, 'n--;', 'n /= 2;', [['7 to the power 3', 7, 3], ['power 1', 4, 1], ['zero', 0, 5], ['a huge power', 3, 1000000000000]], (x, n) => { let o = 1; for (let i = 0; i < ((n - 1) % 4) + 1; i++) o = (o * x) % 10; return o }),

  // Edge cases
  fix('empty-shelf', 'Empty shelf', 'Edge cases', 1, 'Return how many neighbors in `a` have the same number. The list can be empty.', ['a has 0 to 1000 numbers, each from 1 to 9'],
    `int same(vector<int> a) {
	int c = 0;
	@
		if (a[i] == a[i + 1]) c++;
	return c;
}`, 'for (int i = 0; i < a.size() - 1; i++)', 'for (int i = 0; i + 1 < (int)a.size(); i++)', [['two pairs', [4, 4, 1, 1, 2]], ['an empty list', []], ['one number', [3]], ['three in a row', [5, 5, 5]]], (a) => a.filter((x, i) => i && x === a[i - 1]).length),
  fix('shy-minimum', 'Shy minimum', 'Edge cases', 0, 'Return the lowest temperature in `t`.', ['t has 1 to 1000 numbers, each from -100 to 5000'],
    `int lowest(vector<int> t) {
	@
	for (int x : t)
		if (x < low) low = x;
	return low;
}`, 'int low = 1000;', 'int low = t[0];', [['a cold day', [12, -4, 30]], ['very hot metal', [4200, 3900]], ['one number', [5000]], ['all equal', [0, 0]]], (t) => Math.min(...t)),
  fix('second-place', 'Second place', 'Edge cases', 1, 'Return the largest number in `a` that is smaller than the maximum. Return -1 if all numbers are equal.', ['a has 1 to 1000 numbers, each from 0 to 1000'],
    `int second(vector<int> a) {
	int best = -1, next = -1;
	for (int x : a) {
		if (x > best) {
			@
			best = x;
		}
		else if (x < best && x > next) next = x;
	}
	return next;
}`, 'next = -1;', 'next = best;', [['the maximum comes last', [3, 7, 9]], ['the maximum twice', [9, 4, 9]], ['all equal', [5, 5]], ['one number', [8]], ['the maximum comes first', [6, 1, 2]]], (a) => Math.max(-1, ...a.filter((x) => x < Math.max(...a)))),
  fix('far-apart', 'Far apart', 'Edge cases', 1, 'Return the distance between the numbers `a` and `b`. A distance is never negative.', ['a is from -2000000000 to 2000000000', 'b is from -2000000000 to 2000000000'],
    `long long apart(int a, int b) {
	@
}`, 'return abs(a - b);', 'return abs(1LL * a - b);', [['a small distance', 3, -4], ['equal numbers', 9, 9], ['the distance does not fit in an int', -2000000000, 2000000000], ['b is larger', 5, 12]], (a, b) => Math.abs(a - b)),
  fix('zero-divider', 'Zero divider', 'Edge cases', 0, 'A team shares `gold` coins. Each of the `n` members gets the same whole number of coins, as many as possible. Return the coins that are left. If the team has no members, all coins are left.', ['gold is from 0 to 1000000', 'n is from 0 to 1000'],
    `int left_over(int gold, int n) {
	@
	return gold % n;
}`, 'if (n == 0) return 0;', 'if (n == 0) return gold;', [['three members', 20, 3], ['no members', 15, 0], ['one member', 8, 1], ['more members than coins', 5, 9], ['no coins', 0, 4]], (g, n) => (n ? g % n : g)),
]
