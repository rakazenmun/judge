import { fix } from './write-kit.js'

const sum = (a) => a.reduce((x, y) => x + y, 0)
const up = (a) => [...a].sort((x, y) => x - y)
const links = (name, i, loops) => [`Every number in ${name} is less than n${loops ? '' : ', and the two numbers in a row are different'}`, (...d) => d[i].every(([a, b]) => a < d[0] && b < d[0] && (loops || a !== b)), (d) => { d[i] = d[i].map(([a, b]) => [a % d[0], b % d[0]]).filter(([a, b]) => loops || a !== b) }]
const near = (n, e, one) => { const g = Array.from({ length: n }, () => []); for (const [a, b] of e) { g[a].push(b); if (!one) g[b].push(a) } return g }
const square = ['g has as many rows as columns', (g) => g.length === g[0].length, (d) => { const n = Math.min(d[0].length, d[0][0].length); d[0] = d[0].slice(0, n).map((x) => x.slice(0, n)) }]
const reach = (g, s) => { const d = g.map(() => -1); d[s] = 0; const q = [s]; for (const x of q) for (const y of g[x]) if (d[y] < 0) { d[y] = d[x] + 1; q.push(y) } return d }
const tree = ['p[0] is -1, and p[i] is less than i for every other i', (p) => p[0] === -1 && p.every((x, i) => !i || (x >= 0 && x < i)), ([p]) => p.forEach((x, i) => (p[i] = i ? Math.abs(x) % i : -1))]

export const shapes = [
  // Stacks and queues
  fix('open-hatches', 'Open hatches', 'Stacks and queues', 1, 'In `s`, ( opens a hatch and ) closes the last open one. Return true if no ) comes when all hatches are closed, and all hatches are closed at the end.', ['s has 0 to 1000 characters, each ( or )'],
    `bool safe(string s) {
	int open = 0;
	for (char c : s) {
		open += c == '(' ? 1 : -1;
		@
	}
	return open == 0;
}`, 'if (open < 0) open = 0;', 'if (open < 0) return false;', [['all closed', '(()())'], ['closed too early', '())('], ['one stays open', '(()'], ['no hatches', ''], ['only one close', ')']], (s) => { let o = 0; for (const c of s) { o += c === '(' ? 1 : -1; if (o < 0) return false } return !o }),
  fix('undo-button', 'Undo button', 'Stacks and queues', 1, 'You type the letters in `keys`. The key < removes the last letter that is still there. If there is no letter, < does nothing. Return the final text.', ['keys has 0 to 1000 characters, each a, b, c or <'],
    `string type(string keys) {
	string s;
	for (char c : keys) {
		if (c != '<') s += c;
		@
	}
	return s;
}`, 'else if (s.size() > 1) s.pop_back();', 'else if (!s.empty()) s.pop_back();', [['one undo', 'ab<c'], ['undo on empty text', '<<a'], ['all removed', 'ab<<'], ['no keys', ''], ['too many undos', 'a<<<bc']], (s) => { const o = []; for (const c of s) c === '<' ? o.pop() : o.push(c); return o.join('') }),
  fix('taller-on-the-right', 'Taller on the right', 'Stacks and queues', 2, 'For each tower in `h`, find the first tower on its right that is taller. Return a list with their heights. Use -1 if there is none.', ['h has 1 to 1000 numbers, each from 1 to 1000'],
    `vector<int> taller(vector<int> h) {
	int n = h.size();
	vector<int> out(n, -1);
	stack<int> st;
	for (int i = n - 1; i >= 0; i--) {
		@
			st.pop();
		if (!st.empty()) out[i] = st.top();
		st.push(h[i]);
	}
	return out;
}`, 'while (!st.empty() && st.top() < h[i])', 'while (!st.empty() && st.top() <= h[i])', [['five towers', [3, 1, 4, 2, 5]], ['equal towers', [6, 6, 8]], ['one tower', [2]], ['going down', [9, 5, 1]], ['all equal', [4, 4, 4]]], (h) => h.map((x, i) => h.slice(i + 1).find((y) => y > x) ?? -1)),
  fix('snack-queue', 'Snack queue', 'Stacks and queues', 1, 'Player i wants `need`[i] snacks. They stand in a line. The first player gets one snack. If they want more, they go to the back. Return the player numbers in the order they leave the line.', ['need has 1 to 100 numbers, each from 1 to 10'],
    `vector<int> leave(vector<int> need) {
	queue<int> q;
	for (int i = 0; i < (int)need.size(); i++) q.push(i);
	vector<int> out;
	while (!q.empty()) {
		int i = q.front();
		q.pop();
		@
		else q.push(i);
	}
	return out;
}`, 'if (--need[i] <= 1) out.push_back(i);', 'if (--need[i] == 0) out.push_back(i);', [['three players', [2, 1, 3]], ['one player', [4]], ['all want one', [1, 1, 1]], ['the last one wants less', [3, 3, 2]]],
    (a) => { const q = a.map((_, i) => i); const o = []; while (q.length) { const i = q.shift(); --a[i] ? q.push(i) : o.push(i) } return o }),
  fix('slime-fusion', 'Slime fusion', 'Stacks and queues', 2, 'The slimes have the sizes in `a`. Again and again, the two smallest slimes become one slime with their total size. This costs that size. Return the total cost to get one slime.', ['a has 1 to 100000 numbers, each from 1 to 1000'],
    `long long fuse(vector<int> a) {
	@
	for (int x : a) q.push(x);
	long long cost = 0;
	while (q.size() > 1) {
		int x = q.top(); q.pop();
		x += q.top(); q.pop();
		cost += x;
		q.push(x);
	}
	return cost;
}`, 'priority_queue<int> q;', 'priority_queue<int, vector<int>, greater<int>> q;', [['three slimes', [5, 1, 2]], ['one slime', [7]], ['two slimes', [3, 4]], ['equal slimes', [2, 2, 2, 2]], ['already sorted', [1, 2, 3, 9]]], (a) => { let c = 0; if (a.length > 3000) { const s = up(a), t = []; let [i, j] = [0, 0]; const take = () => (j >= t.length || (i < s.length && s[i] <= t[j]) ? s[i++] : t[j++]); for (let k = 1; k < s.length; k++) { const x = take() + take(); c += x; t.push(x) } return c } while (a.length > 1) { a.sort((x, y) => x - y); const x = a.shift() + a.shift(); c += x; a.push(x) } return c }),
  fix('card-cancel', 'Card cancel', 'Stacks and queues', 1, 'You put the cards in `a` on a pile one by one. If the new card equals the top card, both disappear. Return how many cards are on the pile at the end.', ['a has 0 to 1000 numbers, each from 1 to 9'],
    `int pile(vector<int> a) {
	stack<int> st;
	for (int x : a) {
		if (!st.empty() && st.top() == x) st.pop();
		@
	}
	return st.size();
}`, 'st.push(x);', 'else st.push(x);', [['a chain', [2, 3, 3, 2, 5]], ['everything disappears', [4, 4]], ['three equal cards', [7, 7, 7]], ['no cards', []], ['no pairs', [1, 2, 1]]], (a) => { const s = []; for (const x of a) s.at(-1) === x ? s.pop() : s.push(x); return s.length }),
  fix('last-visitors', 'Last visitors', 'Stacks and queues', 1, 'A game remembers only the last `k` visitors. The visitors in `a` come in order. Return the visitors it remembers at the end, oldest first.', ['a has 0 to 1000 numbers, each from 1 to 1000', 'k is from 1 to 1000'],
    `vector<int> visitors(vector<int> a, int k) {
	deque<int> q;
	for (int x : a) {
		q.push_back(x);
		@
	}
	return vector<int>(q.begin(), q.end());
}`, 'if ((int)q.size() > k) q.pop_back();', 'if ((int)q.size() > k) q.pop_front();', [['five visitors', [4, 8, 1, 6, 2], 3], ['fewer than k', [9, 7], 5], ['no visitors', [], 2], ['remember one', [3, 5], 1]], (a, k) => a.slice(-k)),

  // Sets and maps
  fix('first-repeat', 'First repeat', 'Sets and maps', 0, 'Read `a` from left to right. Return the first number that you have already seen. Return -1 if all numbers are different.', ['a has 0 to 1000 numbers, each from 1 to 1000'],
    `int repeat(vector<int> a) {
	set<int> seen;
	for (int x : a) {
		if (seen.count(x)) return x;
		@
	}
	return -1;
}`, 'seen = {x};', 'seen.insert(x);', [['two repeats', [5, 3, 8, 3, 5]], ['no repeats', [1, 2, 3]], ['an empty list', []], ['next to each other', [7, 7]], ['first and last', [4, 1, 2, 4]]], (a) => a.find((x, i) => a.indexOf(x) < i) ?? -1),
  fix('locker-search', 'Locker search', 'Sets and maps', 1, '`a` has the lockers that exist. `ask` has the lockers people look for. Return two numbers: how many searches find a locker, and how many different lockers exist at the end. A search never makes a new locker.', ['a has 0 to 1000 numbers, each from 1 to 1000', 'ask has 0 to 1000 numbers, each from 1 to 1000'],
    `vector<int> lockers(vector<int> a, vector<int> ask) {
	map<int, int> m;
	int found = 0;
	for (int x : a) m[x]++;
	for (int x : ask)
		@
	return {found, (int)m.size()};
}`, 'if (m[x] > 0) found++;', 'if (m.count(x)) found++;', [['one search finds nothing', [3, 5], [5, 8]], ['no searches', [1, 1, 2], []], ['no lockers', [], [4, 6]], ['every search works', [7, 9], [9, 7]]], (a, ask) => [ask.filter((x) => a.includes(x)).length, new Set(a).size]),
  fix('lose-one-key', 'Lose one key', 'Sets and maps', 1, 'You have the keys in `a`. For each number in `lost`, you lose one key with that number. If you do not have it, nothing happens. Return how many keys are left.', ['a has 0 to 1000 numbers, each from 1 to 100', 'lost has 0 to 1000 numbers, each from 1 to 100'],
    `int keys(vector<int> a, vector<int> lost) {
	multiset<int> s(a.begin(), a.end());
	for (int x : lost)
		if (s.count(x))
			@
	return s.size();
}`, 's.erase(x);', 's.erase(s.find(x));', [['two equal keys', [4, 4, 7], [4]], ['a key you do not have', [1, 2], [3]], ['no keys', [], [5]], ['nothing lost', [6, 6], []], ['lose the same key twice', [2, 2, 2], [2, 2]]], (a, l) => { for (const x of l) if (a.includes(x)) a.splice(a.indexOf(x), 1); return a.length }),
  fix('top-vote', 'Top vote', 'Sets and maps', 1, 'Each number in `votes` is a vote for that player. Return the player with the most votes. If there is a tie, return the smaller number.', ['votes has 1 to 1000 numbers, each from 1 to 1000'],
    `int winner(vector<int> votes) {
	map<int, int> cnt;
	for (int x : votes) cnt[x]++;
	int best = 0, who = 0;
	for (auto [x, c] : cnt)
		@
	return who;
}`, 'if (c >= best) best = c, who = x;', 'if (c > best) best = c, who = x;', [['a tie', [3, 8, 8, 3, 5]], ['one vote', [6]], ['a clear winner', [2, 9, 9]], ['all different', [7, 4, 5]]], (v) => { const c = (x) => v.filter((y) => y === x).length; const s = up([...new Set(v)]); const m = Math.max(...s.map(c)); return s.find((x) => c(x) === m) }),
  fix('shared-items', 'Shared items', 'Sets and maps', 0, 'Return how many different numbers are in both `a` and `b`.', ['a has 0 to 1000 numbers, each from 1 to 100', 'b has 0 to 1000 numbers, each from 1 to 100'],
    `int shared(vector<int> a, vector<int> b) {
	set<int> s(a.begin(), a.end());
	int c = 0;
	for (int x : b)
		@
	return c;
}`, 'if (s.count(x)) c++;', 'if (s.erase(x)) c++;', [['two shared', [1, 2, 3], [3, 4, 1]], ['the same number twice in b', [5, 6], [5, 5]], ['nothing shared', [1], [2]], ['a is empty', [], [1, 1]], ['b is empty', [9], []]], (a, b) => new Set(b.filter((x) => a.includes(x))).size),
  fix('next-bus', 'Next bus', 'Sets and maps', 1, 'Buses leave at the minutes in `bus`. You are at the stop at minute `t`. Return the minute of the first bus you can take. A bus at minute t is fine. Return -1 if there is none.', ['bus has 0 to 1000 numbers, each from 0 to 1440', 't is from 0 to 1440'],
    `int next_bus(vector<int> bus, int t) {
	set<int> s(bus.begin(), bus.end());
	@
	if (it == s.end()) return -1;
	return *it;
}`, 'auto it = s.upper_bound(t);', 'auto it = s.lower_bound(t);', [['a bus right now', [50, 20, 35], 35], ['wait a little', [10, 90], 40], ['the last bus is gone', [5, 15], 16], ['no buses', [], 3], ['the first minute', [0, 9], 0]], (b, t) => up(b).find((x) => x >= t) ?? -1),
  fix('secret-name', 'Secret name', 'Sets and maps', 1, 'Return the number of different words in `w`. Big and small letters are the same, so Bob and bOB are one word.', ['w has 0 to 100 words, each with 1 to 10 letters'],
    `int names(vector<string> w) {
	set<string> s;
	for (string x : w) {
		@
			c = tolower(c);
		s.insert(x);
	}
	return s.size();
}`, 'for (char c : x)', 'for (char& c : x)', [['one name twice', ['Bob', 'eve', 'bOB']], ['no words', []], ['one word', ['Max']], ['all equal', ['A', 'a', 'A']], ['all different', ['x', 'Y']]], (w) => new Set(w.map((x) => x.toLowerCase())).size),
  fix('stair-builder', 'Stair builder', 'Sets and maps', 1, 'You want two blocks from `a` with a height difference of exactly `x`. Return true if two different places in a have such blocks.', ['a has 1 to 1000 numbers, each from 0 to 1000', 'x is from 0 to 1000'],
    `bool stair(vector<int> a, int x) {
	set<int> s;
	for (int y : a) {
		@
		s.insert(y);
	}
	return false;
}`, 'if (s.count(y - x)) return true;', 'if (s.count(y - x) || s.count(y + x)) return true;', [['the higher block comes last', [4, 9, 6], 5], ['the higher block comes first', [8, 2], 6], ['two equal blocks', [5, 5], 0], ['one block', [3], 0], ['no pair', [1, 2, 4], 5]], (a, x) => a.some((p, i) => a.some((q, j) => i < j && Math.abs(p - q) === x))),
  // Recursion
  fix('rocket-stages', 'Rocket stages', 'Recursion', 0, 'A rocket with `n` stages: stage 1 weighs 1 ton, and every next stage weighs twice as much as the one before. Return the total weight.', ['n is from 0 to 30'],
    `int weight(int n) {
	@
	return 2 * weight(n - 1) + 1;
}`, 'if (n == 0) return 1;', 'if (n == 0) return 0;', [['three stages', 3], ['no stages', 0], ['one stage', 1], ['a huge rocket', 30]], (n) => 2 ** n - 1),
  fix('fast-power', 'Fast power', 'Recursion', 1, 'Return `x` to the power `n`. Any number to the power 0 is 1.', ['x is from 1 to 10', 'n is from 0 to 15'],
    `long long power(long long x, int n) {
	if (n == 0) return 1;
	long long h = power(x, n / 2);
	@
	return h * h;
}`, 'if (n % 2 == 1) return h * h + x;', 'if (n % 2 == 1) return h * h * x;', [['an odd power', 2, 5], ['an even power', 3, 4], ['power 0', 7, 0], ['the largest', 10, 15], ['power 1', 9, 1]], (x, n) => x ** n),
  fix('nested-dolls', 'Nested dolls', 'Recursion', 1, 'Doll i has doll `in`[i] inside it, or nothing if in[i] is -1. Return how many dolls you see if you open doll `at` and every doll inside it. Count doll at too.', ['in has 1 to 1000 numbers, each from -1 to 999', 'at is from 0 to 999', ['in[i] is less than i', (a) => a.every((x, i) => x < i), (d) => { d[0].forEach((x, i) => (d[0][i] = x % (i || 1) || -1)); d[1] %= d[0].length }], ['at is an index of in', (a, i) => i < a.length]],
    `int dolls(vector<int> in, int at) {
	@
	return 1 + dolls(in, in[at]);
}`, 'if (in[at] == -1) return 0;', 'if (at == -1) return 0;', [['three dolls', [-1, 0, -1, 1], 3], ['nothing inside', [-1, 0, -1, 1], 2], ['one doll', [-1], 0], ['two dolls', [-1, 0], 1]], (a, i) => { let c = 0; while (i >= 0) { c++; i = a[i] } return c }),
  fix('common-tile', 'Common tile', 'Recursion', 1, 'A floor is `a` cm by `b` cm. Return the side of the largest square tile that covers it with no cuts. This is the greatest common divisor of a and b.', ['a is from 1 to 1000000', 'b is from 1 to 1000000'],
    `int tile(int a, int b) {
	if (b == 0) return a;
	@
}`, 'return tile(b, a / b);', 'return tile(b, a % b);', [['a small floor', 12, 18], ['a square floor', 7, 7], ['only tile size 1', 9, 10], ['one side fits in the other', 5, 100], ['a side of 1', 1, 8]], (a, b) => { while (b) [a, b] = [b, a % b]; return a }),
  fix('frog-jumps', 'Frog jumps', 'Recursion', 1, 'A frog jumps 1 or 3 steps up at a time. Return how many ways it can go from step 0 to exactly step `n`. The order of the jumps matters.', ['n is from 0 to 25'],
    `int ways(int n) {
	if (n == 0) return 1;
	@
	return ways(n - 1) + ways(n - 3);
}`, 'if (n < 0) return 1;', 'if (n < 0) return 0;', [['four steps', 4], ['already there', 0], ['one step', 1], ['two steps', 2], ['a long stair', 20]], (n) => { const d = [1, 1, 1]; for (let i = 3; i <= n; i++) d[i] = d[i - 1] + d[i - 3]; return d[n] }),
  fix('coin-flips', 'Coin flips', 'Recursion', 2, 'Return all texts of length `n` made of H and T, in alphabet order.', ['n is from 1 to 8'],
    `void go(int n, string& s, vector<string>& out) {
	if ((int)s.size() == n) {
		out.push_back(s);
		return;
	}
	for (char c : {'H', 'T'}) {
		s += c;
		go(n, s, out);
		@
	}
}
vector<string> flips(int n) {
	string s; vector<string> out; go(n, s, out); return out;
}`, 's.clear();', 's.pop_back();', [['two flips', 2], ['one flip', 1], ['three flips', 3], ['four flips', 4]], (n) => Array.from({ length: 2 ** n }, (_, i) => i.toString(2).padStart(n, '0').replaceAll('0', 'H').replaceAll('1', 'T'))),
  fix('exact-load', 'Exact load', 'Recursion', 2, 'You can take some of the weights in `a`, maybe none. Return true if their total can be exactly `x`.', ['a has 0 to 12 numbers, each from 1 to 100', 'x is from 0 to 1200'],
    `bool can(vector<int> a, int x) {
	if (x == 0) return true;
	@
	int y = a.back();
	a.pop_back();
	return can(a, x - y) || can(a, x);
}`, 'if (a.empty()) return true;', 'if (a.empty()) return false;', [['two weights fit', [3, 7, 5], 8], ['not possible', [4, 6], 5], ['take none', [9], 0], ['no weights', [], 3], ['take all', [1, 2, 3], 6]], (a, x) => { const s = new Set([0]); for (const y of a) for (const z of [...s]) s.add(y + z); return s.has(x) }),
  fix('family-size', 'Family size', 'Recursion', 1, '`p`[i] is the parent of person i. Person 0 has no parent. Return how many people are in the family below person `x`. Count x too.', ['p has 1 to 100 numbers, each from -1 to 98', tree, 'x is from 0 to 99', ['x is an index of p', (p, x) => x < p.length, (d) => (d[1] %= d[0].length)]],
    `int family(vector<int> p, int x) {
	int c = 1;
	for (int i = 0; i < (int)p.size(); i++)
		@
	return c;
}`, 'if (p[i] == x) c++;', 'if (p[i] == x) c += family(p, i);', [['a small tree', [-1, 0, 0, 1, 1, 3], 1], ['no children', [-1, 0, 0], 2], ['one person', [-1], 0], ['everybody', [-1, 0, 1, 2], 0]], (p, x) => { const f = p.map((_, i) => i === x); p.forEach((y, i) => { if (y >= 0 && f[y]) f[i] = true }); return f.filter(Boolean).length }),

  // Graphs
  fix('cave-steps', 'Cave steps', 'Graphs', 2, 'If `g`[i][j] is 1, a tunnel goes from cave i to cave j. Return the fewest tunnels you need from cave 0 to every cave. Use -1 if you cannot get there.', ['g has 1 to 100 rows and 1 to 100 columns, each number is from 0 to 1', square],
    `vector<int> steps(vector<vector<int>> g) {
	int n = g.size();
	vector<int> d(n, -1), q = {0};
	d[0] = 0;
	for (int i = 0; i < (int)q.size(); i++)
		for (int y = 0; y < n; y++)
			if (g[q[i]][y] == 1 && d[y] == -1) {
				@
				q.push_back(y);
			}
	return d;
}`, 'd[y] = i + 1;', 'd[y] = d[q[i]] + 1;', [['four caves', [[0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 1], [0, 0, 0, 0]]], ['one cave', [[0]]], ['no tunnels', [[0, 0], [0, 0]]], ['only a tunnel to cave 0', [[0, 0], [1, 0]]], ['a loop', [[0, 1, 0], [0, 0, 1], [1, 0, 0]]]], (g) => reach(g.map((r) => r.flatMap((x, j) => (x ? [j] : []))), 0)),
  fix('island-groups', 'Island groups', 'Graphs', 2, 'There are `n` islands, numbered from 0. Each row {a, b} in `e` is a bridge you can use both ways. Return how many groups of connected islands there are. An island with no bridge is a group.', ['n is from 1 to 100', 'e has 0 to 1000 rows of 2 numbers, each from 0 to 99', links('e', 1)],
    `int top(vector<int>& p, int x) {
	return p[x] == x ? x : top(p, p[x]);
}
int groups(int n, vector<vector<int>> e) {
	vector<int> p(n);
	iota(p.begin(), p.end(), 0);
	int c = n;
	for (auto& x : e) {
		int a = top(p, x[0]), b = top(p, x[1]);
		@
	}
	return c;
}`, 'p[a] = b, c--;', 'if (a != b) p[a] = b, c--;', [['two groups', 5, [[2, 0], [3, 4], [1, 2]]], ['a loop', 3, [[0, 1], [1, 2], [2, 0]]], ['no bridges', 3, []], ['one island', 1, []], ['the same bridge twice', 2, [[1, 0], [0, 1]]]], (n, e) => { const g = near(n, e); const s = new Set(); let c = 0; for (let i = 0; i < n; i++) if (!s.has(i)) { c++; reach(g, i).forEach((d, j) => d >= 0 && s.add(j)) } return c }),
  fix('lonely-players', 'Lonely players', 'Graphs', 0, 'There are `n` players, numbered from 0. Each row {a, b} in `e` makes players a and b friends. Return how many players have no friends.', ['n is from 1 to 100', 'e has 0 to 1000 rows of 2 numbers, each from 0 to 99', links('e', 1)],
    `int lonely(int n, vector<vector<int>> e) {
	vector<int> cnt(n);
	for (auto& x : e) {
		cnt[x[0]]++;
		@
	}
	return count(cnt.begin(), cnt.end(), 0);
}`, 'cnt[x[0]]++;', 'cnt[x[1]]++;', [['one lonely player', 4, [[0, 1], [1, 3]]], ['nobody has friends', 3, []], ['one player', 1, []], ['all are friends', 2, [[1, 0]]]], (n, e) => n - new Set(e.flat()).size),
  fix('quest-order', 'Quest order', 'Graphs', 2, 'There are `n` quests, numbered from 0. Each row {a, b} in `e` means quest a must be done before quest b. Return true if you can do all quests.', ['n is from 1 to 100', 'e has 0 to 1000 rows of 2 numbers, each from 0 to 99', links('e', 1)],
    `bool quests(int n, vector<vector<int>> e) {
	vector<int> need(n), q;
	for (auto& x : e) need[x[1]]++;
	for (int i = 0; i < n; i++) if (!need[i]) q.push_back(i);
	for (int i = 0; i < (int)q.size(); i++)
		for (auto& x : e)
			@
	return (int)q.size() == n;
}`, 'if (x[0] == q[i]) q.push_back(x[1]);', 'if (x[0] == q[i] && --need[x[1]] == 0) q.push_back(x[1]);', [['a quest with two needs', 3, [[0, 2], [1, 2]]], ['a loop', 3, [[0, 1], [1, 2], [2, 1]]], ['no rules', 4, []], ['the same rule twice', 2, [[1, 0], [1, 0]]], ['two quests that wait for each other', 2, [[0, 1], [1, 0]]]], (n, e) => { const done = new Set(); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (e.every(([a, b]) => b !== i || done.has(a))) done.add(i); return done.size === n }),
  fix('tree-depth', 'Tree depth', 'Graphs', 1, 'A tree has `p`[i] as the parent of node i. Node 0 is the root and has depth 0. A child is one deeper than its parent. Return the largest depth.', ['p has 1 to 1000 numbers, each from -1 to 998', tree],
    `int deepest(vector<int> p) {
	int n = p.size(), best = 0;
	vector<int> d(n);
	for (int i = 1; i < n; i++) {
		@
		best = max(best, d[i]);
	}
	return best;
}`, 'd[i] = d[i - 1] + 1;', 'd[i] = d[p[i]] + 1;', [['a small tree', [-1, 0, 0, 1, 3]], ['only the root', [-1]], ['a star', [-1, 0, 0, 0]], ['a line', [-1, 0, 1, 2]]], (p) => { const d = []; p.forEach((x, i) => (d[i] = i ? d[x] + 1 : 0)); return Math.max(...d) }),
  fix('teleport-chain', 'Teleport chain', 'Graphs', 1, 'Pad i sends you to pad `to`[i]. You start on pad 0. Return how many different pads you visit before you land on a pad again. Count pad 0.', ['to has 1 to 1000 numbers, each from 0 to 999', ['Every number in to is an index of to', (a) => a.every((x) => x < a.length), ([a]) => a.forEach((x, i) => (a[i] = x % a.length))]],
    `int chain(vector<int> to) {
	vector<bool> seen(to.size());
	int at = 0, c = 0;
	@
		seen[at] = true;
		c++;
		at = to[at];
	}
	return c;
}`, 'while (at != 0 || c == 0) {', 'while (!seen[at]) {', [['a loop back to pad 0', [2, 0, 1]], ['a loop that skips pad 0', [1, 2, 1, 0]], ['one pad', [0]], ['pad 0 sends to itself', [0, 0]], ['stuck on the next pad', [1, 1, 0]]], (t) => { const s = new Set(); let a = 0; while (!s.has(a)) { s.add(a); a = t[a] } return s.size }),
  fix('spread-the-news', 'Spread the news', 'Graphs', 2, 'There are `n` people, numbered from 0. Each row {a, b} in `e` means a tells every news to b, but b tells nothing to a. Person `s` hears some news. Return how many people know it in the end. Count s.', ['n is from 1 to 100', 'e has 0 to 1000 rows of 2 numbers, each from 0 to 99', links('e', 1), 's is from 0 to 99', ['s is less than n', (n, e, s) => s < n]],
    `int news(int n, vector<vector<int>> e, int s) {
	vector<bool> know(n);
	know[s] = true;
	for (int k = 0; k < n; k++)
		for (auto& x : e) {
			int a = x[0], b = x[1];
			@
		}
	return count(know.begin(), know.end(), true);
}`, 'if (know[a] || know[b]) know[a] = know[b] = true;', 'if (know[a]) know[b] = true;', [['a chain of three', 4, [[1, 2], [0, 1], [3, 0]], 0], ['nobody to tell', 3, [[0, 1]], 1], ['one person', 1, [], 0], ['a loop', 3, [[0, 1], [1, 2], [2, 0]], 2]], (n, e, s) => reach(near(n, e, true), s).filter((x) => x >= 0).length),
]
