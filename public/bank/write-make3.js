import { write } from './write-kit.js'

const sum = (a) => a.reduce((x, y) => x + y, 0)
const up = (a) => [...a].sort((x, y) => x - y)
const links = (name, i, loops) => [`Every number in ${name} is less than n${loops ? '' : ', and the two numbers in a row are different'}`, (...d) => d[i].every(([a, b]) => a < d[0] && b < d[0] && (loops || a !== b)), (d) => { d[i] = d[i].map(([a, b]) => [a % d[0], b % d[0]]).filter(([a, b]) => loops || a !== b) }]
const near = (n, e, one) => { const g = Array.from({ length: n }, () => []); for (const [a, b] of e) { g[a].push(b); if (!one) g[b].push(a) } return g }
const reach = (g, s) => { const d = g.map(() => -1); d[s] = 0; const q = [s]; for (const x of q) for (const y of g[x]) if (d[y] < 0) { d[y] = d[x] + 1; q.push(y) } return d }
const tree = ['p[0] is -1, and p[i] is less than i for every other i', (p) => p[0] === -1 && p.every((x, i) => !i || (x >= 0 && x < i)), ([p]) => p.forEach((x, i) => (p[i] = i ? Math.abs(x) % i : -1))]
const spot = (g, i) => (d) => { d[i] %= d[g].length; d[i + 1] %= d[g][0].length }
const spots = (g) => g.flatMap((r, i) => [...r].map((x, j) => [i, j, x]))
const four = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const spans = (name, i) => [`In every row of ${name}, the first number is less than the second`, (...d) => d[i].every(([a, b]) => a < b), (d) => (d[i] = d[i].map((x) => up(x)).filter(([a, b]) => a < b))]
const pow = (n) => 2 ** n

export const worlds = [
  // Graphs
  write('most-friends', 'Most friends', 'Graphs', 1, 'There are `n` players, numbered from 0. Each row {a, b} in `e` makes a and b friends. No two rows are the same friendship. Return the player with the most friends. If there is a tie, return the smallest number.', ['n is from 1 to 100', 'e has 0 to 1000 rows of 2 numbers, each from 0 to 99', links('e', 1), ['No friendship is there twice', (n, e) => new Set(e.map((x) => up(x).join())).size === e.length, (d) => (d[1] = [...new Map(d[1].map((x) => [up(x).join(), x])).values()])]],
    `int popular(int n, vector<vector<int>> e) {
	vector<int> c(n);
	for (auto& x : e) c[x[0]]++, c[x[1]]++;
	return max_element(c.begin(), c.end()) - c.begin();
}`, [['four players', 4, [[0, 2], [2, 3], [1, 2]]], ['no friends', 3, []], ['a tie', 3, [[2, 1]]], ['one player', 1, []]], (n, e) => { const c = near(n, e).map((x) => x.length); return c.indexOf(Math.max(...c)) }),
  write('tour-check', 'Tour check', 'Graphs', 1, 'If `g`[i][j] is 1, a road goes from city i to city j. If it is 0, there is no road that way. Return true if you can visit the cities in `path` in this order, with one road between each two.', ['g has 1 to 50 rows and 1 to 50 columns, each number is from 0 to 1', ['g has as many rows as columns', (g) => g.length === g[0].length, (d) => { const n = Math.min(d[0].length, d[0][0].length); d[0] = d[0].slice(0, n).map((x) => x.slice(0, n)) }], 'path has 1 to 100 numbers, each from 0 to 49', ['Every number in path is a city', (g, p) => p.every((x) => x < g.length), (d) => (d[1] = d[1].map((x) => x % d[0].length))]],
    `bool tour(vector<vector<int>> g, vector<int> path) {
	for (int i = 1; i < (int)path.size(); i++)
		if (g[path[i - 1]][path[i]] == 0) return false;
	return true;
}`, [['a good tour', [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [0, 1, 2, 0]], ['the wrong way', [[0, 1], [0, 0]], [1, 0]], ['stay in one city', [[0]], [0]], ['no road from a city to itself', [[0, 1], [1, 1]], [0, 0]], ['a road to itself', [[1]], [0, 0]]], (g, p) => p.every((x, i) => !i || g[p[i - 1]][x] === 1)),
  write('two-teams', 'Two teams', 'Graphs', 2, 'If `g`[i][j] is 1, the players i and j do not want to be in one team. Return true if you can make two teams and everybody is happy. A team can be empty.', ['g has 1 to 50 rows and 1 to 50 columns, each number is from 0 to 1', ['g has as many rows as columns, and g[i][j] equals g[j][i]', (g) => g.length === g[0].length && g.every((r, i) => r.every((x, j) => x === g[j][i])), (d) => { const n = Math.min(d[0].length, d[0][0].length); d[0] = d[0].slice(0, n).map((r, i) => r.slice(0, n).map((x, j) => (i === j ? 0 : i < j ? x : d[0][j][i]))) }], ['g[i][i] is 0', (g) => g.every((r, i) => !r[i])]],
    `bool teams(vector<vector<int>> g) {
	int n = g.size();
	vector<int> t(n), q;
	for (int s = 0, i = 0; s < n; s++) {
		if (!t[s]) t[s] = 1, q.push_back(s);
		for (; i < (int)q.size(); i++)
			for (int x = q[i], y = 0; y < n; y++)
				if (g[x][y] && !t[y]) t[y] = -t[x], q.push_back(y);
				else if (g[x][y] && t[y] == t[x]) return false;
	}
	return true;
}`, [['a chain', [[0, 1, 0], [1, 0, 1], [0, 1, 0]]], ['three who all fight', [[0, 1, 1], [1, 0, 1], [1, 1, 0]]], ['no fights', [[0, 0], [0, 0]]], ['one player', [[0]]], ['a ring of four', [[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]]], (g) => { const e = g.map((r) => r.flatMap((x, j) => (x ? [j] : []))); return g.every((_, s) => { const d = reach(e, s); return e.every((r, i) => d[i] < 0 || r.every((j) => d[i] % 2 !== d[j] % 2)) }) }),
  write('count-the-leaves', 'Count the leaves', 'Graphs', 1, 'In a tree, `p`[i] is the parent of node i. Node 0 is the root. A leaf is a node with no children. Return the number of leaves.', ['p has 1 to 1000 numbers, each from -1 to 998', tree],
    `int leaves(vector<int> p) {
	set<int> s(p.begin() + 1, p.end());
	return p.size() - s.size();
}`, [['a small tree', [-1, 0, 0, 1, 1]], ['only the root', [-1]], ['a line', [-1, 0, 1]], ['a star', [-1, 0, 0, 0]]], (p) => p.filter((_, i) => !p.includes(i)).length),
  write('message-hops', 'Message hops', 'Graphs', 2, 'There are `n` people, numbered from 0. Each row {a, b} in `e` makes a and b friends. A message goes from friend to friend. Return the fewest hops from person `s` to person `t`, or -1 if it cannot get there.', ['n is from 1 to 100', 'e has 0 to 500 rows of 2 numbers, each from 0 to 99', links('e', 1), 's is from 0 to 99', 't is from 0 to 99', ['s and t are less than n', (n, e, s, t) => s < n && t < n, (d) => { d[2] %= d[0]; d[3] %= d[0] }]],
    `int hops(int n, vector<vector<int>> e, int s, int t) {
	vector<int> d(n, n);
	d[s] = 0;
	for (int k = 0; k < n; k++)
		for (auto& x : e) {
			d[x[0]] = min(d[x[0]], d[x[1]] + 1);
			d[x[1]] = min(d[x[1]], d[x[0]] + 1);
		}
	return d[t] == n ? -1 : d[t];
}`, [['two hops', 4, [[0, 1], [1, 2], [2, 3], [0, 2]], 0, 3], ['no way', 3, [[0, 1]], 0, 2], ['the same person', 1, [], 0, 0], ['a friend', 2, [[1, 0]], 0, 1]], (n, e, s, t) => reach(near(n, e), s)[t]),
  write('undefeated-robot', 'Undefeated robot', 'Graphs', 1, 'There are `n` robots, numbered from 0. Each row {a, b} in `e` means a won against b. Return the only robot that never lost. Return -1 if there is no such robot or more than one.', ['n is from 1 to 100', 'e has 0 to 1000 rows of 2 numbers, each from 0 to 99', links('e', 1)],
    `int champion(int n, vector<vector<int>> e) {
	vector<bool> lost(n);
	for (auto& x : e) lost[x[1]] = true;
	int who = -1;
	for (int i = 0; i < n; i++)
		if (!lost[i]) {
			if (who != -1) return -1;
			who = i;
		}
	return who;
}`, [['robot 1 never lost', 3, [[1, 0], [0, 2]]], ['two never lost', 3, [[0, 1]]], ['all lost', 2, [[0, 1], [1, 0]]], ['one robot', 1, []]], (n, e) => { const s = new Set(e.map((x) => x[1])); return n - s.size === 1 ? [...Array(n).keys()].find((i) => !s.has(i)) : -1 }),
  write('way-to-the-root', 'Way to the root', 'Graphs', 1, 'In a tree, `p`[i] is the parent of node i. Node 0 is the root. Return all nodes on the way from node `x` to the root. Start with x and end with 0.', ['p has 1 to 1000 numbers, each from -1 to 998', tree, 'x is from 0 to 999', ['x is a node', (p, x) => x < p.length, (d) => (d[1] %= d[0].length)]],
    `vector<int> way(vector<int> p, int x) {
	vector<int> out;
	for (; x != -1; x = p[x]) out.push_back(x);
	return out;
}`, [['a small tree', [-1, 0, 0, 1, 3], 4], ['at the root', [-1, 0], 0], ['one step', [-1, 0, 0], 2], ['a line', [-1, 0, 1, 2], 3]], (p, x) => (x < 0 ? [] : (() => { const o = [x]; while (o.at(-1)) o.push(p[o.at(-1)]); return o })())),
  write('building-time', 'Building time', 'Graphs', 2, 'House i takes `t`[i] days to build. You can start it when house `p`[i] is done. House 0 can start at once. You can build many houses at the same time. Return the day when all are done.', ['t has 1 to 1000 numbers, each from 1 to 1000', 'p has 1 to 1000 numbers, each from -1 to 998', ['t and p have the same size', (t, p) => t.length === p.length, (d) => (d[0].length = d[1].length = Math.min(d[0].length, d[1].length))], ['p[0] is -1, and p[i] is less than i for every other i', (t, p) => tree[1](p), (d) => tree[2]([d[1]])]],
    `int build(vector<int> t, vector<int> p) {
	int best = t[0];
	for (int i = 1; i < (int)t.size(); i++) {
		t[i] += t[p[i]];
		best = max(best, t[i]);
	}
	return best;
}`, [['four houses', [3, 2, 5, 1], [-1, 0, 0, 1]], ['one house', [7], [-1]], ['one after another', [1, 2, 3], [-1, 0, 1]], ['all wait for house 0', [4, 1, 1], [-1, 0, 0]]], (t, p) => { const d = []; t.forEach((x, i) => (d[i] = x + (i ? d[p[i]] : 0))); return Math.max(...d) }),
  write('key-chain', 'Key chain', 'Graphs', 2, 'Room 0 is open and all other rooms are locked. Room i has one key for room `a`[i] and one key for room `b`[i]. Return how many rooms you can enter.', ['a has 1 to 1000 numbers, each from 0 to 999', 'b has 1 to 1000 numbers, each from 0 to 999', ['a and b have the same size, and every number in them is a room', (a, b) => a.length === b.length && [...a, ...b].every((x) => x < a.length), (d) => { const n = Math.min(d[0].length, d[1].length); [0, 1].forEach((i) => (d[i] = d[i].slice(0, n).map((x) => x % n))) }]],
    `int rooms(vector<int> a, vector<int> b) {
	set<int> seen = {0};
	vector<int> q = {0};
	for (int i = 0; i < (int)q.size(); i++)
		for (int y : {a[q[i]], b[q[i]]})
			if (seen.insert(y).second) q.push_back(y);
	return q.size();
}`, [['four of five rooms', [1, 2, 0, 3, 4], [3, 1, 2, 0, 4]], ['one room', [0], [0]], ['only useless keys', [0, 1], [0, 0]], ['all rooms', [1, 2, 0], [0, 0, 0]]], (a, b) => reach(a.map((x, i) => [x, b[i]]), 0).filter((x) => x >= 0).length),

  // Grids
  write('mine-count', 'Mine count', 'Grids', 1, 'In `g`, * is a mine and . is safe. Return how many mines touch row `r`, column `c`. Count all 8 cells around it, but not the cell itself.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is * or .', 'r is from 0 to 49', 'c is from 0 to 49', ['Row r and column c are inside g', (g, r, c) => r < g.length && c < g[0].length, spot(0, 1)]],
    `int mines(vector<string> g, int r, int c) {
	int n = g.size(), m = g[0].size(), t = 0;
	for (int i = max(0, r - 1); i <= min(n - 1, r + 1); i++)
		for (int j = max(0, c - 1); j <= min(m - 1, c + 1); j++)
			if ((i != r || j != c) && g[i][j] == '*') t++;
	return t;
}`, [['three mines', ['*..*.', '..*..', '.*...'], 1, 1], ['a corner', ['..', '.*'], 0, 0], ['the cell is a mine', ['*'], 0, 0], ['mines on all sides', ['***', '***', '***'], 1, 1]], (g, r, c) => spots(g).filter(([i, j, x]) => x === '*' && Math.max(Math.abs(i - r), Math.abs(j - c)) === 1).length),
  write('four-in-a-drop', 'Four in a drop', 'Grids', 1, 'In `g`, x is a stone and . is free. The first row is the top. You drop a stone into column `c`. It falls until it lands on a stone or the floor. Return the row where it stops, or -1 if the column is full.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is x or .', 'c is from 0 to 49', ['Column c is inside g, and no stone is above a free cell', (g, c) => c < g[0].length && g[0].split('').every((_, j) => g.every((r, i) => !i || r[j] === 'x' || g[i - 1][j] === '.')), (d) => { d[1] %= d[0][0].length; const n = d[0].length; const h = [...d[0][0]].map((_, j) => d[0].filter((r) => r[j] === 'x').length); d[0] = d[0].map((r, i) => h.map((x) => (i >= n - x ? 'x' : '.')).join('')) }]],
    `int drop(vector<string> g, int c) {
	int r = -1;
	while (r + 1 < (int)g.size() && g[r + 1][c] == '.') r++;
	return r;
}`, [['on a stone', ['.....', '.....', '.x..x'], 1], ['on the floor', ['..', '..'], 0], ['a full column', ['x.', 'x.'], 0], ['one cell', ['.'], 0]], (g, c) => g.filter((r) => r[c] === '.').length - 1),
  write('laser-row', 'Laser row', 'Grids', 1, 'A laser stands at row `r`, column `c` of `g` and shoots to the right. # is a wall and . is free. The beam stops at the first wall or at the edge. Return how many free cells it lights. Do not count the laser cell.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is # or .', 'r is from 0 to 49', 'c is from 0 to 49', ['The laser is inside g, on a free cell', (g, r, c) => g[r]?.[c] === '.', spot(0, 1)]],
    `int beam(vector<string> g, int r, int c) {
	int t = 0;
	while (++c < (int)g[r].size() && g[r][c] == '.') t++;
	return t;
}`, [['a wall stops it', ['......', '...#..'], 1, 0], ['to the edge', ['.....'], 0, 2], ['at the edge', ['..', '#.'], 1, 1], ['a wall next to it', ['.#.'], 0, 0]], (g, r, c) => g[r].slice(c + 1).split('#')[0].length),
  write('snake-carpet', 'Snake carpet', 'Grids', 1, 'Fill a grid with `n` rows and `m` columns with the numbers 1, 2, 3 and so on. Row 0 goes from left to right, row 1 from right to left, row 2 from left to right, and so on. Return the grid.', ['n is from 1 to 20', 'm is from 1 to 20'],
    `vector<vector<int>> snake(int n, int m) {
	vector<vector<int>> g(n, vector<int>(m));
	for (int i = 0; i < n; i++)
		for (int j = 0; j < m; j++)
			g[i][i % 2 ? m - 1 - j : j] = i * m + j + 1;
	return g;
}`, [['three rows', 3, 3], ['one cell', 1, 1], ['one column', 3, 1], ['one row', 1, 4], ['two rows', 2, 4]], (n, m) => Array.from({ length: n }, (_, i) => { const r = Array.from({ length: m }, (_, j) => i * m + j + 1); return i % 2 ? r.reverse() : r })),
  write('big-blast', 'Big blast', 'Grids', 1, 'A bomb at row `r`, column `c` destroys its whole row and its whole column. In `g`, * is a box and . is empty. Return how many boxes it destroys.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is * or .', 'r is from 0 to 49', 'c is from 0 to 49', ['Row r and column c are inside g', (g, r, c) => r < g.length && c < g[0].length, spot(0, 1)]],
    `int blast(vector<string> g, int r, int c) {
	int t = count(g[r].begin(), g[r].end(), '*');
	for (int i = 0; i < (int)g.size(); i++)
		if (i != r && g[i][c] == '*') t++;
	return t;
}`, [['three boxes', ['.*..*', '*.*..', '.**..'], 1, 1], ['a box under the bomb', ['.*.', '***', '.*.'], 1, 1], ['one cell', ['*'], 0, 0], ['no boxes', ['..', '..'], 0, 1]], (g, r, c) => spots(g).filter(([i, j, x]) => x === '*' && (i === r || j === c)).length),
  write('tic-tac-winner', 'Tic tac winner', 'Grids', 2, '`g` is a small board with X, O and . (empty). A player wins with 3 equal signs in a row, a column or a diagonal. Return true if player `p` wins.', ['g has exactly 3 rows and 3 columns, each cell is X, O or .', 'p is X or O'],
    `bool wins(vector<string> g, char p) {
	string w(3, p), x, y;
	for (int i = 0; i < 3; i++) {
		string c = {g[0][i], g[1][i], g[2][i]};
		if (g[i] == w || c == w) return true;
		x += g[i][i];
		y += g[i][2 - i];
	}
	return x == w || y == w;
}`, [['a row', ['XXX', 'OO.', '...'], 'X'], ['the other player wins', ['XXX', 'OO.', '...'], 'O'], ['a column', ['XO.', 'XO.', '.OX'], 'O'], ['nobody', ['XOX', 'XOO', 'OXX'], 'X'], ['the other diagonal', ['OOX', '.X.', 'X..'], 'X'], ['an empty board', ['...', '...', '...'], 'O']], (g, p) => { const s = g.join(''); return ['012', '345', '678', '036', '147', '258', '048', '246'].some((l) => [...l].every((i) => s[i] === p)) }),
  write('stone-rain', 'Stone rain', 'Grids', 2, 'In `g`, o is a stone and . is air. The first row is the top. All stones fall down in their columns as far as they can. Return the new grid.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is o or .'],
    `vector<string> rain(vector<string> g) {
	int n = g.size(), m = g[0].size();
	for (int j = 0; j < m; j++) {
		int to = n - 1;
		for (int i = n - 1; i >= 0; i--)
			if (g[i][j] == 'o') swap(g[i][j], g[to--][j]);
	}
	return g;
}`, [['three rows', ['oo.', '.o.', '...']], ['one stone', ['o']], ['one column', ['o', '.', 'o', '.']], ['already down', ['...', 'ooo']]], (g) => g.map((r, i) => [...r].map((_, j) => (g.filter((q) => q[j] === 'o').length >= g.length - i ? 'o' : '.')).join(''))),
  write('maze-runner', 'Maze runner', 'Grids', 2, 'Walk in the maze `g` from the top left cell to the bottom right cell. # is a wall and . is free. A step goes up, down, left or right. Return true if there is a way.', ['g has 1 to 20 rows and 1 to 20 columns, each cell is # or .', ['The first and the last cell are free', (g) => g[0][0] === '.' && g.at(-1).at(-1) === '.', ([g]) => { g[0] = '.' + g[0].slice(1); g[g.length - 1] = g.at(-1).slice(0, -1) + '.' }]],
    `void walk(vector<string>& g, int r, int c) {
	if (r < 0 || c < 0 || r >= (int)g.size()) return;
	if (c >= (int)g[0].size() || g[r][c] != '.') return;
	g[r][c] = 'x';
	walk(g, r + 1, c), walk(g, r - 1, c);
	walk(g, r, c + 1), walk(g, r, c - 1);
}
bool maze(vector<string> g) {
	walk(g, 0, 0);
	return g.back().back() == 'x';
}`, [['around a wall', ['.#...', '.#.#.', '...#.']], ['no way', ['.#', '#.']], ['one cell', ['.']], ['you must go up', ['.#...#.', '.#.#.#.', '...#...']], ['a closed door', ['.#..', '.#..']]], (g) => { const w = g[0].length; const f = g.join(''); const e = [...f].map((c, i) => (c === '#' ? [] : four.map(([a, b]) => [Math.floor(i / w) + a, (i % w) + b]).filter(([a, b]) => g[a]?.[b] === '.').map(([a, b]) => a * w + b))); return reach(e, 0).at(-1) >= 0 }),
  write('window-pane', 'Window pane', 'Grids', 1, 'Return how many 2 x 2 squares in `g` have four free cells (.). Squares can overlap. A # is a wall.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is # or .'],
    `int panes(vector<string> g) {
	int c = 0;
	for (int i = 1; i < (int)g.size(); i++)
		for (int j = 1; j < (int)g[0].size(); j++)
			if (g[i][j] == '.' && g[i][j - 1] == '.')
				c += g[i - 1][j] == '.' && g[i - 1][j - 1] == '.';
	return c;
}`, [['two squares', ['...#.', '...#.']], ['one row', ['.....']], ['one wall in the middle', ['...', '.#.', '...']], ['one cell', ['.']], ['a small room', ['..', '..']]], (g) => spots(g).filter(([i, j]) => [[0, 0], [0, 1], [1, 0], [1, 1]].every(([a, b]) => g[i + a]?.[j + b] === '.')).length),
  write('sunny-side', 'Sunny side', 'Grids', 2, 'Every number in `g` is the height of a building. The sun shines from the left. A building has sun if all buildings on its left in its row are lower. Return how many buildings have sun.', ['g has 1 to 50 rows and 1 to 50 columns, each number is from 1 to 100'],
    `int sunny(vector<vector<int>> g) {
	int c = 0;
	for (auto& row : g) {
		int top = 0;
		for (int x : row)
			if (x > top) top = x, c++;
	}
	return c;
}`, [['two rows', [[3, 1, 4], [2, 2, 1]]], ['one building', [[5]]], ['equal heights', [[7, 7, 7]]], ['one column', [[1], [1]]]], (g) => sum(g.map((r) => r.filter((x, i) => r.slice(0, i).every((y) => y < x)).length))),
  write('fullest-row', 'Fullest row', 'Grids', 1, 'In `g`, x is a taken seat and . is a free seat. Return the index of the row with the most free seats. If there is a tie, return the smallest index.', ['g has 1 to 50 rows and 1 to 50 columns, each cell is x or .'],
    `int row(vector<string> g) {
	int best = -1, at = 0;
	for (int i = 0; i < (int)g.size(); i++) {
		int c = count(g[i].begin(), g[i].end(), '.');
		if (c > best) best = c, at = i;
	}
	return at;
}`, [['three rows', ['x.x.x', '..x..', 'xxxxx']], ['a tie', ['x.', '.x']], ['no free seats', ['xx', 'xx']], ['one row', ['.']], ['the last row', ['xx', 'x.', '..']]], (g) => { const c = g.map((r) => r.split('.').length); return c.indexOf(Math.max(...c)) }),

  // Greedy
  write('stone-hopper', 'Stone hopper', 'Greedy', 2, 'Stones lie at the places in `x`, sorted. You stand on the first stone and can jump at most `d`. Return the fewest jumps to the last stone, or -1 if you cannot get there.', ['x has 1 to 1000 numbers, each from 0 to 1000000', ['x goes strictly up', (x) => x.every((y, i) => !i || y > x[i - 1]), (d) => (d[0] = up([...new Set(d[0])]))], 'd is from 1 to 1000000'],
    `int hops(vector<int> x, int d) {
	int at = x[0], c = 0;
	for (int i = 1; i < (int)x.size(); i++) {
		if (x[i] - at > d) at = x[i - 1], c++;
		if (x[i] - at > d) return -1;
	}
	return x.size() > 1 ? c + 1 : 0;
}`, [['five stones', [0, 2, 4, 5, 9], 5], ['one stone', [7], 3], ['too far', [1, 10], 4], ['every stone', [0, 3, 6], 3], ['one long jump', [2, 3, 4], 100]], (x, d) => { const b = [0]; x.forEach((y, i) => { if (i) { const j = x.findIndex((z) => y - z <= d); b[i] = j < i ? b[j] + 1 : Infinity } }); return b.at(-1) === Infinity ? -1 : b.at(-1) }),
  write('on-on-off', 'On on off', 'Greedy', 0, 'The lamps in `s` should repeat the pattern on, on, off from the left. 1 is on and 0 is off, so 110110 is right. Return how many lamps are wrong.', ['s has 1 to 1000 characters, each 0 or 1'],
    `int wrong(string s) {
	int c = 0;
	for (int i = 0; i < (int)s.size(); i++)
		c += s[i] != (i % 3 == 2 ? '0' : '1');
	return c;
}`, [['two are wrong', '100111'], ['all right', '110110'], ['one lamp', '0'], ['the pattern stops early', '1101'], ['all on', '111111']], (s) => [...s].filter((c, i) => c !== '110'[i % 3]).length),
  write('raise-the-road', 'Raise the road', 'Greedy', 1, 'A road has the heights `h`. It must never go down from left to right. In one move you make one height larger by 1. Return the fewest moves.', ['h has 1 to 1000 numbers, each from 0 to 1000000000'],
    `long long raise_all(vector<int> h) {
	long long c = 0;
	int top = 0;
	for (int x : h) {
		top = max(top, x);
		c += top - x;
	}
	return c;
}`, [['five heights', [3, 1, 4, 2, 4]], ['one height', [7]], ['already good', [1, 1, 2]], ['the result does not fit in an int', [1000000000, 0, 0, 0]]], (h) => { let [t, c] = [0, 0]; for (const x of h) { t = Math.max(t, x); c += t - x } return c }),
  write('meteor-shields', 'Meteor shields', 'Greedy', 2, 'Meteors fall on the places in `x`. A shield covers `w` places in a row. Return the fewest shields that cover all meteors.', ['x has 0 to 1000 numbers, each from 0 to 100000', 'w is from 1 to 1000'],
    `int shields(vector<int> x, int w) {
	sort(x.begin(), x.end());
	int c = 0, end = -1;
	for (int p : x)
		if (p > end) end = p + w - 1, c++;
	return c;
}`, [['two shields', [7, 1, 3, 8], 3], ['no meteors', [], 5], ['one place each', [4, 5, 4], 1], ['the edge of a shield', [0, 4], 5], ['one step outside', [0, 5], 5]], (x, w) => { let c = 0; let s = up(x); while (s.length) { const p = s[0]; s = s.filter((y) => y >= p + w); c++ } return c }),
  write('digit-swap', 'Digit swap', 'Greedy', 1, 'You can swap two digits of `n` that are next to each other. You can do this one time or not at all. Return the largest number you can get.', ['n is from 1 to 100000000'],
    `int swapped(int n) {
	string s = to_string(n);
	for (int i = 0; i + 1 < (int)s.size(); i++)
		if (s[i] < s[i + 1]) {
			swap(s[i], s[i + 1]);
			break;
		}
	return stoi(s);
}`, [['swap 1 and 7', 9175], ['no swap helps', 8532], ['one digit', 3], ['equal digits first', 5568], ['zeros', 1002]], (n) => Math.max(n, ...[...String(n)].slice(1).map((_, i) => { const a = [...String(n)]; [a[i], a[i + 1]] = [a[i + 1], a[i]]; return +a.join('') }))),
  write('stack-of-crates', 'Stack of crates', 'Greedy', 2, 'You stack the crates in `a` in this order. A crate can only go on a stack if its top crate is at least as large. If it does not fit on the newest stack, you start a new one. Return the size of the highest stack.', ['a has 1 to 1000 numbers, each from 1 to 100'],
    `int highest(vector<int> a) {
	int cur = 1, best = 1;
	for (int i = 1; i < (int)a.size(); i++) {
		cur = a[i] <= a[i - 1] ? cur + 1 : 1;
		best = max(best, cur);
	}
	return best;
}`, [['six crates', [5, 3, 3, 8, 2, 4]], ['one crate', [6]], ['one big stack', [9, 9, 1]], ['only new stacks', [1, 2, 3]]], (a) => { let b = 0; a.forEach((_, i) => { let j = i + 1; while (j < a.length && a[j] <= a[j - 1]) j++; b = Math.max(b, j - i) }); return b }),
  write('oxygen-stops', 'Oxygen stops', 'Greedy', 2, 'A diver has 10 oxygen and needs 1 for each meter. Full bottles are at the places in `x`, sorted. At a bottle the diver can fill up to 10 again. Return the fewest bottles needed to reach place `end` from place 0, or -1 if it is not possible.', ['x has 0 to 100 numbers, each from 1 to 999', 'end is from 1 to 1000', ['x goes strictly up, and every number in it is less than end', (x, e) => x.every((y, i) => y < e && (!i || y > x[i - 1])), (d) => (d[0] = up([...new Set(d[0])]).filter((y) => y < d[1]))]],
    `int dive(vector<int> x, int end) {
	x.push_back(end);
	int from = 0, last = 0, c = 0;
	for (int p : x) {
		if (p - from > 10) from = last, c++;
		if (p - from > 10) return -1;
		last = p;
	}
	return c;
}`, [['two bottles', [4, 9, 15, 18], 24], ['no bottle needed', [5], 10], ['too far', [3], 20], ['no bottles', [], 11], ['exactly 10 meters each', [10, 20], 30]], (x, e) => { const p = [0, ...x, e]; const b = [0]; p.forEach((y, i) => { if (i) b[i] = 1 + Math.min(Infinity, ...p.slice(0, i).map((z, j) => (y - z <= 10 ? b[j] : Infinity))) }); return b.at(-1) === Infinity ? -1 : b.at(-1) - 1 }),

  // Bits
  write('different-switches', 'Different switches', 'Bits', 1, 'Two robots have the switch settings `a` and `b`. Each bit is one switch. Return how many switches are different.', ['a is from 0 to 1000000000', 'b is from 0 to 1000000000'],
    `int differ(int a, int b) {
	return __builtin_popcount(a ^ b);
}`, [['1100 and 1010', 12, 10], ['equal', 7, 7], ['all different', 0, 15], ['the highest switch', 0, 536870912]], (a, b) => [...(a ^ b).toString(2)].filter((c) => c === '1').length),
  write('turn-on-a-range', 'Turn on a range', 'Bits', 2, 'Return the number where bits `l` to `r` are 1 and all other bits are 0. Bit 0 is the lowest. Both ends are included.', ['l is from 0 to 40', 'r is from 0 to 40', ['l is at most r', (l, r) => l <= r]],
    `long long range(int l, int r) {
	long long x = 0;
	for (int i = l; i <= r; i++) x |= 1LL << i;
	return x;
}`, [['1110', 1, 3], ['only bit 0', 0, 0], ['one high bit', 40, 40], ['all bits', 0, 40]], (l, r) => pow(r + 1) - pow(l)),
  write('items-in-the-mask', 'Items in the mask', 'Bits', 1, 'Bit i of `m` is 1 if you have item i. Bit 0 is the lowest. Return the numbers of all items you have, smallest first.', ['m is from 0 to 1000000'],
    `vector<int> items(int m) {
	vector<int> out;
	for (int i = 0; i < 20; i++)
		if (m >> i & 1) out.push_back(i);
	return out;
}`, [['1101 in bits', 13], ['no items', 0], ['only item 0', 1], ['only item 19', 524288]], (m) => [...m.toString(2)].reverse().flatMap((c, i) => (c === '1' ? [i] : []))),
  write('zeros-at-the-end', 'Zeros at the end', 'Bits', 1, 'Return how many zeros are at the end of `n` when you write it in binary. For 12, which is 1100, return 2.', ['n is from 1 to 1000000000'],
    `int zeros(int n) {
	int c = 0;
	while (n % 2 == 0) n /= 2, c++;
	return c;
}`, [['1100 in bits', 12], ['an odd number', 7], ['one', 1], ['many zeros', 536870912]], (n) => n.toString(2).match(/0*$/)[0].length),
  write('secret-xor', 'Secret xor', 'Bits', 1, 'A machine keeps `first`. For each number in `keys` it writes down the xor of its last written number and the key. The first written number is `first`. Return all written numbers.', ['first is from 0 to 1000', 'keys has 0 to 1000 numbers, each from 0 to 1000'],
    `vector<int> written(int first, vector<int> keys) {
	vector<int> out = {first};
	for (int k : keys) out.push_back(out.back() ^ k);
	return out;
}`, [['two keys', 5, [3, 6]], ['no keys', 9, []], ['the same key twice', 4, [7, 7]], ['the key 0', 8, [0]]], (f, k) => { const o = [f]; for (const x of k) o.push(o.at(-1) ^ x); return o }),
  write('next-tank-size', 'Next tank size', 'Bits', 1, 'Tanks have the sizes 1, 2, 4, 8 and so on. Each size is twice the size before. Return the smallest tank that holds `n` liters.', ['n is from 1 to 2000000000'],
    `long long tank(int n) {
	long long t = 1;
	while (t < n) t *= 2;
	return t;
}`, [['20 liters', 20], ['one liter', 1], ['exactly a tank size', 64], ['the result does not fit in an int', 2000000000]], (n) => pow(Math.ceil(Math.log2(n)))),
  write('mirror-bits', 'Mirror bits', 'Bits', 2, 'Write `n` as 8 bits, with zeros at the front if needed. Read the bits from right to left. Return the new number.', ['n is from 0 to 255'],
    `int mirrored(int n) {
	int x = 0;
	for (int i = 0; i < 8; i++) {
		x = x * 2 + n % 2;
		n /= 2;
	}
	return x;
}`, [['00001101', 13], ['zero', 0], ['one', 1], ['all ones', 255], ['the same both ways', 129]], (n) => parseInt([...n.toString(2).padStart(8, '0')].reverse().join(''), 2)),
  write('lamp-toggles', 'Lamp toggles', 'Bits', 1, 'Eight lamps are numbered 0 to 7 and are all off. Each number in `a` is a button that changes that lamp from off to on or from on to off. Return the state as a number. Lamp i is worth 2 to the power i if it is on.', ['a has 0 to 1000 numbers, each from 0 to 7'],
    `int lamps(vector<int> a) {
	int x = 0;
	for (int i : a) x ^= 1 << i;
	return x;
}`, [['lamp 1 is on and off', [1, 3, 1, 0]], ['no buttons', []], ['the last lamp', [7]], ['three times', [2, 2, 2]]], (a) => sum(Array.from({ length: 8 }, (_, i) => (a.filter((x) => x === i).length % 2) * pow(i)))),

  // Dynamic programming
  write('floor-planks', 'Floor planks', 'Dynamic programming', 1, 'You fill a line of length `n` with planks. You have many planks of length 2, 3 and 4. The order matters. Return the number of ways to fill it exactly.', ['n is from 1 to 40'],
    `int ways(int n) {
	vector<int> dp(n + 1);
	dp[0] = 1;
	for (int i = 1; i <= n; i++)
		for (int x : {2, 3, 4})
			if (i >= x) dp[i] += dp[i - x];
	return dp[n];
}`, [['length 6', 6], ['length 1 is not possible', 1], ['length 2', 2], ['a long line', 40]], (n) => { const f = [1]; for (let i = 1; i <= n; i++) f[i] = (f[i - 2] || 0) + (f[i - 3] || 0) + (f[i - 4] || 0); return f[n] }),
  write('toll-stairs', 'Toll stairs', 'Dynamic programming', 2, 'Step i costs `c`[i] coins when you stand on it. Start on step 0 and pay for it. Go up 1, 2 or 3 steps at a time until you stand on the last step. Return the smallest total cost.', ['c has 1 to 1000 numbers, each from 0 to 1000'],
    `int toll(vector<int> c) {
	int n = c.size();
	for (int i = 1; i < n; i++) {
		int best = c[i - 1];
		if (i >= 2) best = min(best, c[i - 2]);
		if (i >= 3) best = min(best, c[i - 3]);
		c[i] += best;
	}
	return c[n - 1];
}`, [['six steps', [1, 9, 4, 8, 2, 3]], ['one step', [5]], ['two steps', [2, 6]], ['free steps', [0, 0, 0]], ['jump over three', [1, 50, 50, 2]]], (c) => { const d = []; c.forEach((x, i) => (d[i] = x + (i ? Math.min(...d.slice(Math.max(0, i - 3))) : 0))); return d.at(-1) }),
  write('best-mood', 'Best mood', 'Dynamic programming', 2, 'Each song changes your mood by `a`[i]. You listen to at least two songs, and all your songs are next to each other. Return the best total change.', ['a has 2 to 100000 numbers, each from -10000 to 10000'],
    `int mood(vector<int> a) {
	int cur = a[0], best = a[0] + a[1];
	for (int i = 1; i < (int)a.size(); i++) {
		best = max(best, cur + a[i]);
		cur = max(cur, 0) + a[i];
	}
	return best;
}`, [['six songs', [2, -5, 4, -1, 3, -2]], ['two bad songs', [-7, -1]], ['only bad songs', [-4, -2, -3, -9]], ['one great song', [-3, 9, -2]], ['all good', [1, 2, 3]]], (a) => { let [s, m, l, b] = [a[0], 0, a[0], -Infinity]; for (const x of a.slice(1)) { s += x; b = Math.max(b, s - m); m = Math.min(m, l); l = s } return b }),
  write('shared-song', 'Shared song', 'Dynamic programming', 2, 'Remove letters from `a` and from `b` until both are equal. The other letters keep their order. Return the longest possible length of the result.', ['a has 0 to 100 small letters', 'b has 0 to 100 small letters'],
    `int shared(string a, string b) {
	int m = b.size();
	vector<int> dp(m + 1);
	for (char c : a) {
		vector<int> p = dp;
		for (int j = 1; j <= m; j++)
			if (c == b[j - 1]) dp[j] = p[j - 1] + 1;
			else dp[j] = max(p[j], dp[j - 1]);
	}
	return dp[m];
}`, [['three letters', 'planet', 'magnet'], ['nothing in common', 'abc', 'xyz'], ['an empty word', '', 'go'], ['equal words', 'moon', 'moon'], ['order matters', 'ab', 'ba']], (a, b) => { const d = {}; for (let i = a.length; i >= 0; i--) for (let j = b.length; j >= 0; j--) d[i * 999 + j] = i === a.length || j === b.length ? 0 : a[i] === b[j] ? 1 + d[(i + 1) * 999 + j + 1] : Math.max(d[(i + 1) * 999 + j], d[i * 999 + j + 1]); return d[0] }),
  write('gem-pyramid', 'Gem pyramid', 'Dynamic programming', 2, 'Start in the top row of `g`, in any column. Go one row down at a time, to the same column or to a column next to it. Collect all gems on your cells. Return the most gems.', ['g has 1 to 50 rows and 1 to 50 columns, each number is from 0 to 100'],
    `int gems(vector<vector<int>> g) {
	int n = g.size(), m = g[0].size();
	for (int i = 1; i < n; i++)
		for (int j = 0; j < m; j++) {
			int best = g[i - 1][j];
			if (j > 0) best = max(best, g[i - 1][j - 1]);
			if (j + 1 < m) best = max(best, g[i - 1][j + 1]);
			g[i][j] += best;
		}
	return *max_element(g[n - 1].begin(), g[n - 1].end());
}`, [['three rows', [[1, 5, 2], [4, 0, 1], [0, 3, 9]]], ['one cell', [[8]]], ['one row', [[3, 7, 5]]], ['one column', [[1], [2], [3]]], ['no gems', [[0, 0], [0, 0]]]], (g) => Math.max(...g.reduce((p, r) => r.map((x, j) => x + Math.max(...p.slice(Math.max(0, j - 1), j + 2)))))),
  write('ways-to-pay', 'Ways to pay', 'Dynamic programming', 2, 'You have many coins of each value in `c`. Return how many ways you can pay exactly `x`. The order of the coins does not matter, so 1 + 2 and 2 + 1 are one way.', ['c has 1 to 5 numbers, each from 1 to 20', ['All values in c are different', (c) => new Set(c).size === c.length, (d) => (d[0] = [...new Set(d[0])])], 'x is from 0 to 200'],
    `int pay(vector<int> c, int x) {
	vector<int> dp(x + 1);
	dp[0] = 1;
	for (int y : c)
		for (int i = y; i <= x; i++) dp[i] += dp[i - y];
	return dp[x];
}`, [['coins 1, 2 and 5', [1, 2, 5], 6], ['nothing to pay', [3], 0], ['not possible', [4, 6], 7], ['one way', [5], 15]], (c, x) => { const m = {}; const f = (i, y) => (y === 0 ? 1 : y < 0 || i === c.length ? 0 : (m[i + ',' + y] ??= f(i + 1, y) + f(i, y - c[i]))); return f(0, x) }),
  write('mood-swings', 'Mood swings', 'Dynamic programming', 2, 'A list is a swing if it goes up, down, up, down and so on, or down, up, down and so on. Equal neighbors are not allowed. Return the length of the longest swing in `a` made of places next to each other.', ['a has 1 to 1000 numbers, each from 0 to 100'],
    `int swing(vector<int> a) {
	int up = 1, down = 1, best = 1;
	for (int i = 1; i < (int)a.size(); i++) {
		int u = a[i] > a[i - 1] ? down + 1 : 1;
		int d = a[i] < a[i - 1] ? up + 1 : 1;
		up = u, down = d;
		best = max({best, up, down});
	}
	return best;
}`, [['four numbers swing', [1, 5, 2, 8, 9]], ['one number', [4]], ['equal numbers', [3, 3, 3]], ['only up', [1, 2, 3]], ['all swing', [5, 1, 6, 2]]], (a) => { let b = 1; a.forEach((_, i) => { let j = i + 1; while (j < a.length && a[j] !== a[j - 1] && (j === i + 1 || a[j] > a[j - 1] !== a[j - 1] > a[j - 2])) j++; b = Math.max(b, j - i) }); return b }),
  write('locked-grid-paths', 'Locked grid paths', 'Dynamic programming', 2, 'Walk from the top left cell of `g` to the bottom right cell, only right or down. # is a wall and . is free. Return the number of different paths.', ['g has 1 to 12 rows and 1 to 12 columns, each cell is # or .'],
    `int paths(vector<string> g) {
	int m = g[0].size();
	vector<int> dp(m);
	dp[0] = 1;
	for (string& row : g)
		for (int j = 0; j < m; j++)
			if (row[j] == '#') dp[j] = 0;
			else if (j > 0) dp[j] += dp[j - 1];
	return dp[m - 1];
}`, [['one wall', ['...', '.#.', '...']], ['the start is a wall', ['#.', '..']], ['one free cell', ['.']], ['no way', ['.#', '#.']], ['an open room', ['...', '...', '...']], ['the end is a wall', ['..', '.#']]], (g) => { const m = {}; const f = (i, j) => (g[i]?.[j] !== '.' ? 0 : i === g.length - 1 && j === g[0].length - 1 ? 1 : (m[i * 99 + j] ??= f(i + 1, j) + f(i, j + 1))); return f(0, 0) }),
  // Intervals
  write('busiest-minute', 'Busiest minute', 'Intervals', 2, 'Each row {s, e} in `a` is a player who comes at minute s and leaves at minute e. At minute e the player is not there anymore. Return the largest number of players at the same time.', ['a has 0 to 1000 rows of 2 numbers, each from 0 to 1000', spans('a', 0)],
    `int busiest(vector<vector<int>> a) {
	vector<int> d(1001);
	for (auto& x : a) d[x[0]]++, d[x[1]]--;
	int cur = 0, best = 0;
	for (int x : d) best = max(best, cur += x);
	return best;
}`, [['three players', [[1, 5], [3, 8], [4, 6]]], ['nobody', []], ['one leaves when one comes', [[1, 3], [3, 5]]], ['one player', [[0, 1000]]]], (a) => Math.max(0, ...a.map(([s]) => a.filter(([x, y]) => x <= s && s < y).length))),
  write('shared-shift', 'Shared shift', 'Intervals', 0, 'Mia works from hour `a` to hour `b`. Leo works from hour `c` to hour `d`. Return how many hours they work at the same time.', ['a is from 0 to 1000', 'b is from 0 to 1000', 'c is from 0 to 1000', 'd is from 0 to 1000', ['a is less than b, and c is less than d', (a, b, c, d) => a < b && c < d]],
    `int together(int a, int b, int c, int d) {
	return max(0, min(b, d) - max(a, c));
}`, [['three hours', 8, 14, 11, 18], ['no shared hour', 1, 3, 5, 9], ['one starts when the other ends', 2, 4, 4, 6], ['one shift inside the other', 0, 10, 3, 4]], (a, b, c, d) => { let t = 0; for (let h = a; h < b; h++) t += h >= c && h < d; return t }),
  write('can-one-guard', 'Can one guard', 'Intervals', 1, 'Each row {s, e} in `a` is a job from hour s to hour e. One guard can do only one job at a time. A job can start when another one ends. Return true if one guard can do all jobs.', ['a has 0 to 1000 rows of 2 numbers, each from 0 to 1000', spans('a', 0)],
    `bool guard(vector<vector<int>> a) {
	sort(a.begin(), a.end());
	for (int i = 1; i < (int)a.size(); i++)
		if (a[i][0] < a[i - 1][1]) return false;
	return true;
}`, [['three jobs', [[5, 7], [1, 3], [3, 5]]], ['two jobs overlap', [[1, 4], [3, 6]]], ['no jobs', []], ['one job', [[2, 9]]], ['the same job twice', [[1, 2], [1, 2]]]], (a) => a.every((x, i) => a.every((y, j) => i === j || x[1] <= y[0] || y[1] <= x[0]))),
  write('hit-by-lasers', 'Hit by lasers', 'Intervals', 1, 'You stand at place `x`. Each row {l, r} in `a` is a laser that hits every place from l to r. Both ends are included. Return the indexes of all lasers that hit you.', ['x is from 0 to 1000', 'a has 0 to 1000 rows of 2 numbers, each from 0 to 1000', ['In every row of a, the first number is at most the second', (x, a) => a.every(([l, r]) => l <= r), (d) => d[1].forEach((x) => x.sort((p, q) => p - q))]],
    `vector<int> lasers(int x, vector<vector<int>> a) {
	vector<int> out;
	for (int i = 0; i < (int)a.size(); i++)
		if (a[i][0] <= x && x <= a[i][1]) out.push_back(i);
	return out;
}`, [['two of three', 5, [[1, 5], [6, 9], [2, 7]]], ['no lasers', 3, []], ['a laser on one place', 4, [[4, 4]]], ['all miss', 0, [[1, 2], [3, 9]]]], (x, a) => a.flatMap(([l, r], i) => (l <= x && x <= r ? [i] : []))),
  write('first-free-hour', 'First free hour', 'Intervals', 2, 'A studio is open from hour 0. Each row {s, e} in `a` is a booking from hour s to hour e. You need `k` free hours in a row. Return the earliest hour when you can start. After the last booking the studio is free forever.', ['a has 0 to 1000 rows of 2 numbers, each from 0 to 1000', spans('a', 0), 'k is from 1 to 1000'],
    `int free_hour(vector<vector<int>> a, int k) {
	sort(a.begin(), a.end());
	int t = 0;
	for (auto& x : a) {
		if (x[0] - t >= k) return t;
		t = max(t, x[1]);
	}
	return t;
}`, [['between two bookings', [[6, 9], [0, 2]], 3], ['no bookings', [], 5], ['free at the start', [[4, 5]], 4], ['after the last one', [[1, 3], [4, 6]], 2], ['one booking inside another', [[0, 9], [2, 3]], 4]], (a, k) => { for (let t = 0; ; t++) if (a.every(([s, e]) => t + k <= s || t >= e)) return t }),
  write('swallowed-fish', 'Swallowed fish', 'Intervals', 2, 'Each row {l, r} in `a` is a fish from place l to place r. A fish is hidden if a different fish starts at l or before and ends at r or after. No two fish are equal. Return how many fish are hidden.', ['a has 0 to 100 rows of 2 numbers, each from 0 to 1000', spans('a', 0), ['No row is there twice', (a) => new Set(a.map(String)).size === a.length, (d) => (d[0] = [...new Map(d[0].map((x) => [String(x), x])).values()])]],
    `int hidden(vector<vector<int>> a) {
	int c = 0;
	for (auto& x : a)
		for (auto& y : a)
			if (x != y && y[0] <= x[0] && y[1] >= x[1]) {
				c++;
				break;
			}
	return c;
}`, [['one is hidden', [[1, 9], [2, 5], [6, 12]]], ['no fish', []], ['the same start', [[3, 4], [3, 7]]], ['only overlap', [[1, 4], [2, 6]]], ['a chain', [[0, 9], [1, 8], [2, 7]]]], (a) => { const s = [...a].sort((x, y) => x[0] - y[0] || y[1] - x[1]); let [m, c] = [-1, 0]; for (const [, r] of s) r <= m ? c++ : (m = r); return c }),

  // Time complexity
  write('light-show', 'Light show', 'Time complexity', 1, 'A sign shows the letters of `s` again and again, one letter each second. The first letter is at second 0. Return the letter at second `t`. t can be very large, so do not count every second.', ['s has 1 to 100 small letters', 't is from 0 to 1000000000000'],
    `char show(string s, long long t) {
	return s[t % s.size()];
}`, [['second 7', 'moon', 7], ['second 0', 'abc', 0], ['one letter', 'x', 99], ['exactly one round', 'go', 2], ['very late', 'laser', 999999999999]], (s, t) => s[t % s.length]),
  write('odd-street', 'Odd street', 'Math', 1, 'One side of a street has the house numbers 1, 3, 5, 7 and so on. Return the sum of the first `n` house numbers. Try to find a way without a loop.', ['n is from 1 to 50000000'],
    `long long street(long long n) {
	return n * n;
}`, [['four houses', 4], ['one house', 1], ['ten houses', 10], ['a very long street', 50000000]], (n) => n * n),
  write('red-letters-forever', 'Red letters forever', 'Time complexity', 2, 'The text `s` repeats forever. Return how many times r is in the first `n` letters. n can be very large, so do not build the text.', ['s has 1 to 100 characters, each r, g or b', 'n is from 0 to 1000000000000'],
    `long long reds(string s, long long n) {
	long long m = s.size(), all = 0, part = 0;
	for (int i = 0; i < m; i++)
		if (s[i] == 'r') {
			all++;
			if (i < n % m) part++;
		}
	return n / m * all + part;
}`, [['ten letters', 'rgr', 10], ['no letters', 'r', 0], ['no r', 'gb', 50], ['shorter than s', 'grrr', 2], ['very many letters', 'rb', 999999999999]], (s, n) => { const c = (t) => t.split('r').length - 1; const m = s.length; return Math.floor(n / m) * c(s) + c(s.slice(0, n % m)) }),
  write('lucky-tickets', 'Lucky tickets', 'Time complexity', 1, 'Tickets are numbered from 1 to `n`. A ticket is lucky if its number can be divided by 3 or by 7. Return how many are lucky. Count a ticket only once. n can be very large, so a loop is too slow.', ['n is from 1 to 1000000000000'],
    `long long lucky(long long n) {
	return n / 3 + n / 7 - n / 21;
}`, [['ten tickets', 10], ['no lucky ticket', 2], ['ticket 21 counts once', 21], ['very many tickets', 1000000000000]], (n) => { const f = (m) => { let c = 0; for (let i = 1; i <= m; i++) c += i % 3 === 0 || i % 7 === 0; return c }; return Math.floor(n / 21) * 9 + f(n % 21) }),
  write('full-squares', 'Full squares', 'Time complexity', 2, 'Return how many numbers from `a` to `b` are square numbers, like 1, 4 and 9. Both ends are included. Do not look at every number, that is too slow.', ['a is from 1 to 1000000000000', 'b is from 1 to 1000000000000', ['a is at most b', (a, b) => a <= b]],
    `int squares(long long a, long long b) {
	int c = 0;
	for (long long i = 1; i * i <= b; i++)
		if (i * i >= a) c++;
	return c;
}`, [['from 3 to 20', 3, 20], ['one square number', 9, 9], ['no square number', 5, 8], ['all of them', 1, 1000000000000]], (a, b) => Math.floor(Math.sqrt(b)) - Math.floor(Math.sqrt(a - 1))),

  // Edge cases
  write('camera-limits', 'Camera limits', 'Edge cases', 0, 'A camera wants to go to place `x`, but it must stay between place `lo` and place `hi`. Return the allowed place that is closest to x.', ['x is from -1000 to 1000', 'lo is from -1000 to 1000', 'hi is from -1000 to 1000', ['lo is at most hi', (x, l, h) => l <= h]],
    `int camera(int x, int lo, int hi) {
	return max(lo, min(x, hi));
}`, [['too far right', 50, 0, 40], ['too far left', -9, -5, 5], ['already fine', 3, 1, 8], ['only one place', 7, 2, 2]], (x, l, h) => (x < l ? l : x > h ? h : x)),
  write('spread-of-scores', 'Spread of scores', 'Edge cases', 1, 'Return the largest number in `a` minus the smallest one. If the list is empty, return 0.', ['a has 0 to 1000 numbers, each from -2000000000 to 2000000000'],
    `long long spread(vector<int> a) {
	if (a.empty()) return 0;
	sort(a.begin(), a.end());
	return 1LL * a.back() - a[0];
}`, [['four scores', [3, 9, -2, 5]], ['an empty list', []], ['one score', [8]], ['the result does not fit in an int', [-2000000000, 2000000000]]], (a) => (a.length ? Math.max(...a) - Math.min(...a) : 0)),
  write('middle-letters', 'Middle letters', 'Edge cases', 1, 'Return the middle letter of `s`. If the length is even, return the two middle letters.', ['s has 1 to 1000 small letters'],
    `string middle(string s) {
	int n = s.size();
	if (n % 2) return s.substr(n / 2, 1);
	return s.substr(n / 2 - 1, 2);
}`, [['odd length', 'laser'], ['even length', 'moon'], ['one letter', 'x'], ['two letters', 'go']], (s) => { while (s.length > 2) s = s.slice(1, -1); return s }),
  write('safe-product', 'Safe product', 'Edge cases', 1, 'Return true if `a` times `b` is larger than `limit`.', ['a is from 0 to 2000000000', 'b is from 0 to 1000000', 'limit is from 0 to 1000000000000000'],
    `bool too_big(int a, int b, long long limit) {
	return 1LL * a * b > limit;
}`, [['30 is larger than 20', 5, 6, 20], ['equal is not larger', 4, 5, 20], ['zero', 0, 9, 0], ['the product does not fit in an int', 2000000000, 3, 5000000000]], (a, b, l) => a * b > l),
  write('trim-the-edges', 'Trim the edges', 'Edge cases', 1, 'Return `s` without the spaces at the start and at the end. Spaces between words stay.', ['s has 0 to 1000 small letters and spaces'],
    `string trim(string s) {
	while (!s.empty() && s.back() == ' ') s.pop_back();
	int i = 0;
	while (i < (int)s.size() && s[i] == ' ') i++;
	return s.substr(i);
}`, [['spaces at both ends', '  red car '], ['empty text', ''], ['only spaces', '   '], ['nothing to do', 'go  home'], ['spaces at the end', 'hi  ']], (s) => s.trim()),
]
