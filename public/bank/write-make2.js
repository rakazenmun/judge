import { write } from './write-kit.js'

const sum = (a) => a.reduce((x, y) => x + y, 0)
const up = (a) => [...a].sort((x, y) => x - y)
const many = (a, x) => a.filter((y) => y === x).length
const inside = (name, i) => [`Every number in ${name} is less than the size of a`, (...d) => d[i].every((x) => x < d[0].length), (d) => (d[i] = d[i].map((x) => x % d[0].length))]
const fits = [['k is at most the size of a', (a, k) => k <= a.length, (d) => (d[1] = Math.min(d[1], d[0].length))]]
const sorted = (name, i = 0) => [`${name} is sorted, smallest first`, (...d) => d[i].every((x, j) => !j || x >= d[i][j - 1]), (d) => d[i].sort((x, y) => x - y)]

export const tools = [
  // Sorting
  write('close-to-zero', 'Close to zero', 'Sorting', 1, 'You write the rule for a sort. Numbers closer to 0 go first. If two numbers are equally close, the negative one goes first. Return true if `a` must go before `b`.', ['a is from -1000 to 1000', 'b is from -1000 to 1000'],
    `bool before(int a, int b) {
	if (abs(a) != abs(b)) return abs(a) < abs(b);
	return a < b;
}`, [['-2 is closer', -2, 5], ['equally close', 3, -3], ['the negative one is a', -4, 4], ['equal numbers must give false', 6, 6], ['zero', 1, 0]], (a, b) => Math.abs(a) < Math.abs(b) || (a < 0 && a === -b)),
  write('even-line-up', 'Even line up', 'Sorting', 1, 'Sort `a` like this: first all even numbers, then all odd numbers. In each of the two groups the smallest goes first. Return the list.', ['a has 0 to 1000 numbers, each from 0 to 1000'],
    `vector<int> line_up(vector<int> a) {
	sort(a.begin(), a.end(), [](int x, int y) {
		if (x % 2 != y % 2) return x % 2 == 0;
		return x < y;
	});
	return a;
}`, [['five numbers', [3, 8, 1, 6, 2]], ['only odd', [9, 5]], ['no numbers', []], ['zero is even', [1, 0]], ['equal numbers', [4, 7, 4, 7]]], (a) => [...up(a).filter((x) => x % 2 === 0), ...up(a).filter((x) => x % 2)]),
  write('medal-ranks', 'Medal ranks', 'Sorting', 2, 'The rank of a player is 1 plus the number of players with a higher score. Return the rank of every player in `score`, in the same order. Equal scores have equal ranks.', ['score has 1 to 1000 numbers, each from 0 to 1000'],
    `vector<int> ranks(vector<int> score) {
	vector<int> out;
	for (int x : score) {
		int r = 1;
		for (int y : score) r += y > x;
		out.push_back(r);
	}
	return out;
}`, [['four players', [50, 80, 50, 90]], ['one player', [0]], ['all equal', [7, 7, 7]], ['lowest first', [1, 2, 3]]], (s) => { const d = up(s).reverse(); return s.map((x) => d.indexOf(x) + 1) }),
  write('bubble-work', 'Bubble work', 'Sorting', 2, 'You sort `a`, smallest first. In one move you swap two neighbors. Return the fewest moves you need. This is the number of pairs where a larger number stands before a smaller one.', ['a has 1 to 1000 numbers, each from 1 to 1000'],
    `int moves(vector<int> a) {
	int c = 0;
	for (int i = 0; i < (int)a.size(); i++)
		for (int j = i + 1; j < (int)a.size(); j++)
			if (a[i] > a[j]) c++;
	return c;
}`, [['four numbers', [3, 1, 4, 2]], ['sorted already', [1, 2, 3]], ['going down', [4, 3, 2, 1]], ['one number', [5]], ['equal numbers need no move', [2, 2, 1]]], (a) => { let c = 0; for (let k = a.length; k; k--) for (let i = 1; i < k; i++) if (a[i - 1] > a[i]) { [a[i - 1], a[i]] = [a[i], a[i - 1]]; c++ } return c }),
  write('wrong-places', 'Wrong places', 'Sorting', 1, 'The students in `h` should stand sorted by height, shortest first. Return how many places have a different height after sorting.', ['h has 1 to 1000 numbers, each from 1 to 300'],
    `int places(vector<int> h) {
	vector<int> s = h;
	sort(s.begin(), s.end());
	int c = 0;
	for (int i = 0; i < (int)h.size(); i++) c += h[i] != s[i];
	return c;
}`, [['three wrong places', [1, 5, 3, 4]], ['all right', [2, 2, 8]], ['one student', [170]], ['two swapped', [9, 3]]], (h) => up(h).filter((x, i) => x !== h[i]).length),
  write('wave-of-numbers', 'Wave of numbers', 'Sorting', 1, 'Build a list from `a`: the smallest number, the largest, the second smallest, the second largest, and so on, until all are used. Return it.', ['a has 1 to 1000 numbers, each from 0 to 1000'],
    `vector<int> wave(vector<int> a) {
	sort(a.begin(), a.end());
	vector<int> out;
	int l = 0, r = a.size() - 1;
	while (l <= r) {
		out.push_back(a[l++]);
		if (l <= r) out.push_back(a[r--]);
	}
	return out;
}`, [['five numbers', [5, 1, 4, 2, 3]], ['one number', [6]], ['two numbers', [9, 3]], ['equal numbers', [7, 7, 7]], ['four numbers', [10, 40, 20, 30]]], (a) => { const s = up(a), o = []; while (s.length) { o.push(s.shift()); if (s.length) o.push(s.pop()) } return o }),
  write('top-loot', 'Top loot', 'Sorting', 0, 'You can carry `k` items. Return the largest total worth. `a` has the worth of every item.', ['a has 1 to 1000 numbers, each from 0 to 1000', 'k is from 0 to 1000', ...fits],
    `int loot(vector<int> a, int k) {
	sort(a.rbegin(), a.rend());
	return accumulate(a.begin(), a.begin() + k, 0);
}`, [['two items', [4, 9, 2, 7], 2], ['carry nothing', [5, 6], 0], ['carry all', [1, 2, 3], 3], ['equal items', [8, 8, 8], 2]], (a, k) => sum(up(a).slice(a.length - k))),
  write('different-prizes', 'Different prizes', 'Sorting', 1, 'Return the `k`-th smallest different number in `a`. In 2 2 5 the 2nd smallest different number is 5. Return -1 if there are fewer than k different numbers.', ['a has 1 to 1000 numbers, each from 0 to 1000', 'k is from 1 to 1000'],
    `int prize(vector<int> a, int k) {
	set<int> s(a.begin(), a.end());
	if ((int)s.size() < k) return -1;
	return *next(s.begin(), k - 1);
}`, [['the 2nd one', [7, 2, 2, 5], 2], ['too few', [4, 4, 4], 2], ['one number', [0], 1], ['the last one', [3, 1, 2], 3]], (a, k) => up([...new Set(a)])[k - 1] ?? -1),
  write('sort-by-age', 'Sort by age', 'Sorting', 1, 'Each row in `p` is {age, id}. Sort the people, oldest first. If two have the same age, the smaller id goes first. Return only the ids.', ['p has 0 to 1000 rows of 2 numbers, each from 0 to 1000'],
    `vector<int> ids(vector<vector<int>> p) {
	sort(p.begin(), p.end(), [](auto& a, auto& b) {
		return a[0] != b[0] ? a[0] > b[0] : a[1] < b[1];
	});
	vector<int> out;
	for (auto& x : p) out.push_back(x[1]);
	return out;
}`, [['three people', [[20, 5], [35, 2], [20, 1]]], ['nobody', []], ['one person', [[9, 9]]], ['all the same age', [[4, 3], [4, 1], [4, 2]]]], (p) => p.sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[1])),
  write('almost-sorted', 'Almost sorted', 'Sorting', 2, 'Return true if `a` is sorted, smallest first, or if it is sorted after you remove exactly one number.', ['a has 1 to 1000 numbers, each from 0 to 1000'],
    `bool almost(vector<int> a) {
	int n = a.size(), bad = 0;
	for (int i = 1; i < n; i++)
		if (a[i] < a[i - 1]) {
			bad++;
			if (i > 1 && a[i] < a[i - 2]) a[i] = a[i - 1];
		}
	return bad <= 1;
}`, [['remove the 9', [1, 9, 3, 4]], ['remove the 2', [5, 6, 2, 7]], ['two problems', [4, 3, 2]], ['sorted', [1, 1, 2]], ['one number', [8]], ['one swap is not enough', [3, 4, 1, 2]]], (a) => { const ok = (b) => b.every((x, i) => !i || x >= b[i - 1]); if (a.length > 60) { const i = a.findIndex((x, j) => j && x < a[j - 1]); return i < 0 || ok(a.filter((_, j) => j !== i)) || ok(a.filter((_, j) => j !== i - 1)) } return ok(a) || a.some((_, i) => ok(a.filter((_, j) => j !== i))) }),

  // Prefix sums
  write('red-cars', 'Red cars', 'Prefix sums', 1, 'A train has the cars `s`. R is red and B is blue. Question i asks for the number of red cars from index `l`[i] to index `r`[i]. Both ends are included. Return all answers.', ['s has 1 to 1000 characters, each R or B', 'l has 1 to 1000 numbers, each from 0 to 999', 'r has 1 to 1000 numbers, each from 0 to 999', ['l and r have the same size', (s, l, r) => l.length === r.length, (d) => (d[1].length = d[2].length = Math.min(d[1].length, d[2].length))], ['l[i] is at most r[i], and r[i] is less than the length of s', (s, l, r) => l.every((x, i) => x <= r[i] && r[i] < s.length), ([s, l, r]) => l.forEach((x, i) => ([l[i], r[i]] = up([x % s.length, r[i] % s.length])))]],
    `vector<int> red(string s, vector<int> l, vector<int> r) {
	vector<int> p(s.size() + 1), out;
	for (int i = 0; i < (int)s.size(); i++)
		p[i + 1] = p[i] + (s[i] == 'R');
	for (int i = 0; i < (int)l.size(); i++)
		out.push_back(p[r[i] + 1] - p[l[i]]);
	return out;
}`, [['two questions', 'RBRRB', [0, 1], [2, 4]], ['one car', 'R', [0], [0]], ['no red cars', 'BBB', [0], [2]], ['the last car', 'BBR', [2, 0], [2, 2]]], (s, l, r) => l.map((x, i) => s.slice(x, r[i] + 1).split('R').length - 1)),
  write('first-rich-day', 'First rich day', 'Prefix sums', 1, 'On day i you get `a`[i] coins. Days are numbered from 0. For each goal in `q`, return the first day when your total is at least the goal. Use -1 if that never happens.', ['a has 1 to 1000 numbers, each from 0 to 1000', 'q has 0 to 1000 numbers, each from 1 to 1000000'],
    `vector<int> rich(vector<int> a, vector<int> q) {
	int n = a.size();
	for (int i = 1; i < n; i++) a[i] += a[i - 1];
	vector<int> out;
	for (int x : q) {
		int i = lower_bound(a.begin(), a.end(), x) - a.begin();
		out.push_back(i < n ? i : -1);
	}
	return out;
}`, [['three goals', [3, 0, 5, 2], [3, 4, 11]], ['no goals', [7], []], ['exactly the total', [1, 2], [3]], ['days with no coins', [0, 0, 4], [1]]], (a, q) => { let s = 0; const p = a.map((x) => (s += x)); return q.map((x) => p.findIndex((y) => y >= x)) }),
  write('debt-days', 'Debt days', 'Prefix sums', 1, 'You start with 0 coins. `a`[i] is added on day i and can be negative. Return how many days end with less than 0 coins.', ['a has 0 to 1000 numbers, each from -1000 to 1000'],
    `int debt(vector<int> a) {
	int s = 0, c = 0;
	for (int x : a) {
		s += x;
		if (s < 0) c++;
	}
	return c;
}`, [['four days', [5, -8, 1, 4]], ['no days', []], ['zero is no debt', [3, -3]], ['always in debt', [-1, -1, -1]]], (a) => a.filter((_, i) => sum(a.slice(0, i + 1)) < 0).length),
  write('biggest-crash', 'Biggest crash', 'Prefix sums', 2, 'A rocket has the heights `h` over time. A crash goes from one height to any later, lower height. Return the largest drop. Return 0 if it never goes down.', ['h has 1 to 1000 numbers, each from 0 to 1000'],
    `int crash(vector<int> h) {
	int top = 0, best = 0;
	for (int x : h) {
		top = max(top, x);
		best = max(best, top - x);
	}
	return best;
}`, [['six heights', [5, 9, 6, 8, 2, 7]], ['only up', [1, 2, 5]], ['one height', [4]], ['the lowest comes first', [0, 7, 3]], ['down to 0', [8, 0]]], (h) => Math.max(0, ...h.map((x, i) => x - Math.min(...h.slice(i))))),
  write('sea-view', 'Sea view', 'Prefix sums', 1, 'The houses in `h` stand in a row and the sea is on the right. A house sees the sea if every house on its right is lower. Return the heights of these houses from left to right.', ['h has 1 to 1000 numbers, each from 1 to 1000'],
    `vector<int> view(vector<int> h) {
	vector<int> out;
	int top = 0;
	for (int i = (int)h.size() - 1; i >= 0; i--)
		if (h[i] > top) out.push_back(top = h[i]);
	reverse(out.begin(), out.end());
	return out;
}`, [['five houses', [4, 9, 3, 6, 2]], ['one house', [5]], ['equal houses block', [7, 7]], ['going down', [3, 2, 1]], ['going up', [1, 2, 3]]], (h) => h.filter((x, i) => h.slice(i + 1).every((y) => y < x))),
  write('paint-buckets', 'Paint buckets', 'Prefix sums', 2, 'A wall has `n` boards, numbered from 0. Each row {l, r, c} in `p` adds c drops of paint to every board from l to r. Both ends are included. Return the drops on every board.', ['n is from 1 to 1000', 'p has 0 to 1000 rows of 3 numbers, each from 0 to 999', ['In every row, l is at most r, and r is less than n', (n, p) => p.every(([l, r]) => l <= r && r < n), ([n, p]) => p.forEach((x) => ([x[0], x[1]] = up([x[0] % n, x[1] % n])))]],
    `vector<int> paint(int n, vector<vector<int>> p) {
	vector<int> d(n + 1);
	for (auto& x : p) {
		d[x[0]] += x[2];
		d[x[1] + 1] -= x[2];
	}
	for (int i = 1; i <= n; i++) d[i] += d[i - 1];
	d.pop_back();
	return d;
}`, [['two buckets', 5, [[0, 2, 3], [2, 4, 1]]], ['no buckets', 2, []], ['one board', 1, [[0, 0, 7]]], ['all boards', 3, [[0, 2, 5], [0, 2, 5]]]], (n, p) => Array.from({ length: n }, (_, i) => sum(p.filter(([l, r]) => l <= i && i <= r).map((x) => x[2])))),
  write('even-parts', 'Even parts', 'Prefix sums', 2, 'Return how many groups of neighbors in `a` have an even sum. A group has at least one number.', ['a has 1 to 1000 numbers, each from 0 to 1000'],
    `int parts(vector<int> a) {
	int cnt[2] = {1, 0}, s = 0, c = 0;
	for (int x : a) {
		s = (s + x) % 2;
		c += cnt[s]++;
	}
	return c;
}`, [['three numbers', [1, 2, 3]], ['one odd number', [5]], ['all even', [2, 4, 6]], ['two odd numbers', [1, 1]], ['one zero', [0]]], (a) => { let c = 0; a.forEach((_, i) => { let s = 0; for (let j = i; j < a.length; j++) { s += a[j]; c += s % 2 === 0 } }); return c }),
  write('best-shop-place', 'Best shop place', 'Prefix sums', 2, 'House i has `a`[i] people and stands at place i. You build a shop at one house. Each person walks to it. Return the smallest total distance of all people.', ['a has 1 to 100 numbers, each from 0 to 100'],
    `int shop(vector<int> a) {
	int n = a.size(), best = 1e9;
	for (int s = 0; s < n; s++) {
		int t = 0;
		for (int i = 0; i < n; i++) t += a[i] * abs(i - s);
		best = min(best, t);
	}
	return best;
}`, [['four houses', [2, 0, 1, 3]], ['one house', [9]], ['nobody lives here', [0, 0]], ['one full house', [1, 1, 50]]], (a) => Math.min(...a.map((_, s) => sum(a.map((x, i) => x * Math.abs(i - s)))))),

  // Two pointers
  write('sleepers-first', 'Sleepers first', 'Two pointers', 1, 'A 0 in `a` is a sleeping robot. Move all zeros to the front. The other numbers keep their order. Return the list.', ['a has 0 to 1000 numbers, each from 0 to 9'],
    `vector<int> sleepers(vector<int> a) {
	int k = (int)a.size() - 1;
	for (int i = k; i >= 0; i--)
		if (a[i] != 0) a[k--] = a[i];
	while (k >= 0) a[k--] = 0;
	return a;
}`, [['two sleepers', [5, 0, 3, 0, 8]], ['all asleep', [0, 0]], ['all awake', [4, 1]], ['no robots', []]], (a) => [...a.filter((x) => !x), ...a.filter((x) => x)]),
  write('closest-duo', 'Closest duo', 'Two pointers', 2, 'Pick two different places in the sorted list `a`. Their sum should be as close to `x` as possible. Return the distance from that sum to x.', ['a has 2 to 1000 numbers, each from 0 to 1000', sorted('a'), 'x is from 0 to 2000'],
    `int closest(vector<int> a, int x) {
	int l = 0, r = a.size() - 1, best = 1e9;
	while (l < r) {
		int s = a[l] + a[r];
		best = min(best, abs(s - x));
		if (s < x) l++;
		else r--;
	}
	return best;
}`, [['four numbers', [1, 4, 6, 9], 12], ['an exact sum', [2, 3, 5], 8], ['two numbers', [10, 20], 0], ['x is very large', [1, 2, 3], 100]], (a, x) => { let b = 1e9; a.forEach((p, i) => a.forEach((q, j) => { if (i < j) b = Math.min(b, Math.abs(p + q - x)) })); return b }),
  write('red-light-run', 'Red light run', 'Two pointers', 2, 'In `s`, G is a green light and R is a red one. You can drive through at most `k` red lights. Return the longest part of the road you can drive without a stop. You can start and end anywhere.', ['s has 1 to 1000 characters, each G or R', 'k is from 0 to 1000'],
    `int road(string s, int k) {
	int l = 0, red = 0, best = 0;
	for (int r = 0; r < (int)s.size(); r++) {
		red += s[r] == 'R';
		while (red > k) red -= s[l++] == 'R';
		best = max(best, r - l + 1);
	}
	return best;
}`, [['one red light', 'GRGGRRG', 1], ['no red light', 'GGRG', 0], ['nowhere to drive', 'RR', 0], ['k is large', 'RGR', 9], ['one light', 'G', 0]], (s, k) => { let b = 0; for (let i = 0; i < s.length; i++) { let r = 0; for (let j = i; j < s.length; j++) { r += s[j] === 'R'; if (r <= k) b = Math.max(b, j - i + 1) } } return b }),
  write('shortest-feast', 'Shortest feast', 'Two pointers', 2, 'Table i has `food`[i] food. You eat at some tables in a row. Return the fewest tables you need to get at least `need` food. Return -1 if there is not enough.', ['food has 1 to 1000 numbers, each from 0 to 1000', 'need is from 1 to 1000000'],
    `int feast(vector<int> food, int need) {
	int n = food.size(), l = 0, cur = 0, best = n + 1;
	for (int r = 0; r < n; r++) {
		cur += food[r];
		while (cur >= need) {
			best = min(best, r - l + 1);
			cur -= food[l++];
		}
	}
	return best > n ? -1 : best;
}`, [['five tables', [2, 1, 5, 4, 1], 8], ['not enough', [1, 1], 5], ['one table', [6], 6], ['all tables', [1, 2, 3], 6], ['empty tables', [0, 9, 0], 9]], (f, n) => { let b = Infinity; f.forEach((_, i) => { let s = 0; for (let j = i; j < f.length; j++) { s += f[j]; if (s >= n) { b = Math.min(b, j - i + 1); break } } }); return b === Infinity ? -1 : b }),
  write('common-days', 'Common days', 'Two pointers', 1, 'Two friends have free days. The lists `a` and `b` are sorted and have no number twice. Return the days when both are free, in order.', ['a has 0 to 1000 numbers, each from 1 to 366', 'b has 0 to 1000 numbers, each from 1 to 366', ['Both lists go strictly up', (a, b) => [a, b].every((x) => x.every((y, i) => !i || y > x[i - 1])), (d) => d.forEach((x, i) => (d[i] = up([...new Set(x)])))]],
    `vector<int> common(vector<int> a, vector<int> b) {
	vector<int> out;
	int i = 0, j = 0;
	while (i < (int)a.size() && j < (int)b.size())
		if (a[i] < b[j]) i++;
		else if (a[i] > b[j]) j++;
		else out.push_back(a[i]), i++, j++;
	return out;
}`, [['two days', [3, 7, 9, 20], [1, 7, 20]], ['a is never free', [], [5]], ['no common day', [1, 3], [2, 4]], ['the same days', [6, 8], [6, 8]]], (a, b) => a.filter((x) => b.includes(x))),
  write('flip-the-letters', 'Flip the letters', 'Two pointers', 2, 'Reverse only the letters of `s`. Every - stays in its place. Return the new text. For ab-c return cb-a.', ['s has 0 to 1000 characters, each a, b, c, d or -'],
    `string flip(string s) {
	int l = 0, r = (int)s.size() - 1;
	while (l < r)
		if (s[l] == '-') l++;
		else if (s[r] == '-') r--;
		else swap(s[l++], s[r--]);
	return s;
}`, [['one dash', 'ab-c'], ['dashes at the ends', '-ab-'], ['only dashes', '---'], ['empty text', ''], ['no dashes', 'abcd']], (s) => { const l = [...s].filter((c) => c !== '-'); return [...s].map((c) => (c === '-' ? c : l.pop())).join('') }),
  write('two-lumberjacks', 'Two lumberjacks', 'Two pointers', 2, 'Ann cuts trees from the left and Bob from the right. `t`[i] is the time for tree i. Both start together. The one with less total time takes the next tree. If the times are equal, Ann takes it. Return how many trees Ann cuts.', ['t has 1 to 1000 numbers, each from 1 to 1000'],
    `int trees(vector<int> t) {
	int l = 0, r = t.size() - 1, a = 0, b = 0;
	while (l <= r)
		if (a <= b) a += t[l++];
		else b += t[r--];
	return l;
}`, [['five trees', [5, 1, 2, 2, 1]], ['one tree', [9]], ['equal trees', [3, 3, 3, 3]], ['Ann has a big tree', [50, 1, 1, 1]]], (t) => { let [a, b, c] = [0, 0, 0]; while (t.length) if (a <= b) { a += t.shift(); c++ } else b += t.pop(); return c }),
  write('near-twins', 'Near twins', 'Two pointers', 2, 'The list `a` is sorted. Return how many pairs of places have a difference of at most `d`.', ['a has 1 to 1000 numbers, each from 0 to 1000', sorted('a'), 'd is from 0 to 1000'],
    `int twins(vector<int> a, int d) {
	int l = 0, c = 0;
	for (int r = 0; r < (int)a.size(); r++) {
		while (a[r] - a[l] > d) l++;
		c += r - l;
	}
	return c;
}`, [['four numbers', [1, 3, 4, 9], 2], ['one number', [5], 3], ['only equal numbers', [2, 2, 2, 3], 0], ['all pairs', [1, 2, 3], 10]], (a, d) => { let c = 0; a.forEach((x, i) => a.forEach((y, j) => (c += i < j && y - x <= d))); return c }),

  // Binary search
  write('peak-of-the-hill', 'Peak of the hill', 'Binary search', 1, 'The heights in `h` go strictly up to one top and then strictly down. One of the two sides can be missing. Return the index of the top.', ['h has 1 to 1000 numbers, each from 0 to 1000', ['h goes strictly up, then strictly down', (h) => { const t = h.indexOf(Math.max(...h)); return h.every((x, i) => !i || (i <= t ? x > h[i - 1] : x < h[i - 1])) }, (d) => { const s = up([...new Set(d[0])]); const k = d[0][0] % s.length; d[0] = [...s.filter((_, i) => i % (k + 1) === 0 || i === s.length - 1), ...s.filter((_, i) => i % (k + 1) && i !== s.length - 1).reverse()] }]],
    `int top(vector<int> h) {
	int l = 0, r = h.size() - 1;
	while (l < r) {
		int m = (l + r) / 2;
		if (h[m] < h[m + 1]) l = m + 1;
		else r = m;
	}
	return l;
}`, [['five heights', [1, 4, 8, 6, 2]], ['one height', [3]], ['only up', [2, 5, 9]], ['only down', [7, 1]]], (h) => h.indexOf(Math.max(...h))),
  write('equal-ropes', 'Equal ropes', 'Binary search', 2, 'You need at least `k` pieces of rope with the same whole length. You can cut the ropes in `a`, but you cannot join them. Return the largest length. Return 0 if length 1 is too long.', ['a has 1 to 1000 numbers, each from 1 to 1000000', 'k is from 1 to 1000000'],
    `int ropes(vector<int> a, int k) {
	int l = 0, r = 1000000;
	while (l < r) {
		int m = (l + r + 1) / 2, c = 0;
		for (int x : a) c += x / m;
		if (c >= k) l = m;
		else r = m - 1;
	}
	return l;
}`, [['four pieces', [10, 7, 5], 4], ['not possible', [1, 2], 9], ['one piece', [3, 8], 1], ['many equal pieces', [100], 10]], (a, k) => { let l = 0; for (let b = 1 << 19; b; b >>= 1) if (sum(a.map((x) => Math.floor(x / (l + b)))) >= k) l += b; return l }),
  write('tall-pyramid', 'Tall pyramid', 'Binary search', 2, 'A can pyramid with r rows needs 1 + 2 + ... + r cans. You have `n` cans. Return the most rows you can build.', ['n is from 0 to 1000000000000'],
    `int rows(long long n) {
	long long l = 0, r = 2000000;
	while (l < r) {
		long long m = (l + r + 1) / 2;
		if (m * (m + 1) / 2 <= n) l = m;
		else r = m - 1;
	}
	return l;
}`, [['12 cans', 12], ['no cans', 0], ['a perfect pyramid', 15], ['one can is missing', 14], ['very many cans', 1000000000000]], (n) => { let r = 0; for (let b = 2 ** 20; b >= 1; b /= 2) if (((r + b) * (r + b + 1)) / 2 <= n) r += b; return r }),
  write('scores-between', 'Scores between', 'Binary search', 1, 'The scores in `a` are sorted. For question i, return how many scores are from `x`[i] to `y`[i]. Both ends are included.', ['a has 0 to 1000 numbers, each from 0 to 1000', sorted('a'), 'x has 1 to 1000 numbers, each from 0 to 1000', 'y has 1 to 1000 numbers, each from 0 to 1000', ['x and y have the same size, and x[i] is at most y[i]', (a, l, h) => l.length === h.length && l.every((x, i) => x <= h[i]), ([a, l, h]) => { l.length = h.length = Math.min(l.length, h.length); l.forEach((x, i) => ([l[i], h[i]] = up([x, h[i]]))) }]],
    `vector<int> ask(vector<int> a, vector<int> x, vector<int> y) {
	vector<int> out;
	for (int i = 0; i < (int)x.size(); i++) {
		auto r = upper_bound(a.begin(), a.end(), y[i]);
		auto l = lower_bound(a.begin(), a.end(), x[i]);
		out.push_back(r - l);
	}
	return out;
}`, [['two questions', [2, 5, 5, 8], [3, 5], [8, 5]], ['no scores', [], [0], [9]], ['nothing between', [1, 9], [2], [8]], ['all scores', [4, 4, 4], [0], [1000]]], (a, l, h) => l.map((x, i) => a.filter((y) => x <= y && y <= h[i]).length)),
  write('broken-sensor', 'Broken sensor', 'Binary search', 1, 'A sensor writes 1 every second. At some second it breaks and writes only 0 after that. `s` has all its output. Return the index of the first 0. If it never breaks, return the length of s.', ['s has 1 to 1000 characters, each 0 or 1', ['No 1 comes after a 0', (s) => !s.includes('01'), (d) => (d[0] = [...d[0]].sort().reverse().join(''))]],
    `int broken(string s) {
	int l = 0, r = s.size();
	while (l < r) {
		int m = (l + r) / 2;
		if (s[m] == '0') r = m;
		else l = m + 1;
	}
	return l;
}`, [['it breaks', '111000'], ['never broken', '1111'], ['broken at once', '00'], ['one good second', '1'], ['the last second', '1110']], (s) => s.replaceAll('0', '').length),
  write('ferry-size', 'Ferry size', 'Binary search', 2, 'The cars in `w` must cross a river in this order. A ferry takes some of the next cars, with a total weight of at most its size. It makes at most `trips` trips. Return the smallest size that works.', ['w has 1 to 1000 numbers, each from 1 to 1000', 'trips is from 1 to 1000'],
    `int ferry(vector<int> w, int trips) {
	int l = *max_element(w.begin(), w.end()), r = 1000000;
	while (l < r) {
		int m = (l + r) / 2, c = 1, cur = 0;
		for (int x : w) {
			if (cur + x > m) c++, cur = 0;
			cur += x;
		}
		c <= trips ? r = m : l = m + 1;
	}
	return l;
}`, [['two trips', [4, 2, 6, 3], 2], ['one trip', [5, 5], 1], ['more trips than cars', [7, 9], 5], ['one car', [8], 1], ['equal cars', [3, 3, 3, 3], 2]], (w, t) => { for (let m = Math.max(...w); ; m++) { let [c, s] = [1, 0]; for (const x of w) if (s + x > m) (c++, (s = x)); else s += x; if (c <= t) return m } }),
  write('page-finder', 'Page finder', 'Binary search', 1, 'Chapter i starts on page `start`[i]. For page `p`, return the index of its chapter. The first chapter starts on page 1.', ['start has 1 to 1000 numbers, each from 1 to 10000', ['start goes strictly up, and start[0] is 1', (a) => a[0] === 1 && a.every((x, i) => !i || x > a[i - 1]), (d) => (d[0] = up([...new Set([1, ...d[0]])]).slice(0, 1000))], 'p is from 1 to 10000'],
    `int chapter(vector<int> start, int p) {
	auto it = upper_bound(start.begin(), start.end(), p);
	return it - start.begin() - 1;
}`, [['a page inside a chapter', [1, 10, 25], 12], ['the first page of a chapter', [1, 10, 25], 25], ['page 1', [1, 2], 1], ['one chapter', [1], 500]], (s, p) => s.filter((x) => x <= p).length - 1),

  // Stacks and queues
  write('deepest-cave', 'Deepest cave', 'Stacks and queues', 0, 'In `s`, ( goes one level down and ) goes one level up. You start at level 0. Return the deepest level.', ['s has 0 to 1000 characters, each ( or )', ['You never go above level 0', (s) => { let d = 0; return [...s].every((c) => (d += c === '(' ? 1 : -1) >= 0) }, (d) => { let x = 0; d[0] = [...d[0]].filter((c) => (c === '(' ? ++x : x > 0 && x--)).join('') }]],
    `int deepest(string s) {
	int d = 0, best = 0;
	for (char c : s) {
		d += c == '(' ? 1 : -1;
		best = max(best, d);
	}
	return best;
}`, [['level 2', '(()())('], ['no moves', ''], ['level 1', '()()'], ['only down', '(((']], (s) => { let d = 0; return Math.max(0, ...[...s].map((c) => (d += c === '(' ? 1 : -1))) }),
  write('three-kinds-of-doors', 'Three kinds of doors', 'Stacks and queues', 2, 'A big letter opens a door. The same small letter closes it. You must always close the door that you opened last. Return true if `s` follows this rule and all doors are closed at the end.', ['s has 0 to 1000 characters, each A, B, C, a, b or c'],
    `bool doors(string s) {
	string st;
	for (char c : s)
		if (isupper(c)) st += c;
		else {
			if (st.empty() || st.back() != toupper(c)) return false;
			st.pop_back();
		}
	return st.empty();
}`, [['all good', 'ABbCca'], ['the wrong door', 'ABab'], ['one stays open', 'AaB'], ['no doors', ''], ['nothing to close', 'a']], (s) => { let t; do { t = s; s = s.replace(/Aa|Bb|Cc/g, '') } while (t !== s); return !s }),
  write('robot-calculator', 'Robot calculator', 'Stacks and queues', 2, 'A robot reads `s` from left to right. It puts every digit on a stack. For + or * it takes the top two numbers, adds or multiplies them, and puts the result back. Return the number at the end.', ['s has 1 to 15 characters, each 1, 2, 3, + or *', ['There are always two numbers for + and *, and one number is left at the end', (s) => { let c = 0; return [...s].every((x) => (c += '+*'.includes(x) ? -1 : 1) >= 1) && c === 1 }, (d) => { let c = 0; d[0] = [...d[0]].filter((x) => ('+*'.includes(x) ? c > 1 && c-- : ++c)).join(''); if (!d[0]) d[0] = '2'; else d[0] = (d[0] + '+'.repeat(c - 1)).slice(0, 15) }]],
    `int calc(string s) {
	vector<int> st;
	for (char c : s) {
		if (isdigit(c)) {
			st.push_back(c - '0');
			continue;
		}
		int x = st.back(); st.pop_back();
		st.back() = c == '+' ? st.back() + x : st.back() * x;
	}
	return st[0];
}`, [['1 + 2, then times 3', '12+3*'], ['one digit', '3'], ['two digits', '23*'], ['many digits first', '2312*++']], (s) => { const t = []; for (const c of s) t.push(c === '+' ? t.pop() + t.pop() : c === '*' ? t.pop() * t.pop() : +c); return t[0] }),
  write('ticket-line', 'Ticket line', 'Stacks and queues', 2, 'Person i wants `a`[i] tickets. The first person in line buys 2 tickets, or 1 if they need only 1 more. This takes 1 minute. If they need more, they go to the back. Return the minute when person `k` has all tickets.', ['a has 1 to 100 numbers, each from 1 to 100', 'k is from 0 to 99', ['k is an index of a', (a, k) => k < a.length, (d) => (d[1] %= d[0].length)]],
    `int minutes(vector<int> a, int k) {
	queue<int> q;
	for (int i = 0; i < (int)a.size(); i++) q.push(i);
	for (int t = 1;; t++) {
		int i = q.front();
		q.pop();
		a[i] -= 2;
		if (a[i] > 0) q.push(i);
		else if (i == k) return t;
	}
}`, [['three people', [5, 2, 3], 2], ['one person', [5], 0], ['the first person', [3, 1, 4], 0], ['one ticket each', [1, 1, 1], 1]], (a, k) => { const m = a.map((x) => Math.ceil(x / 2)); return sum(m.map((x, i) => Math.min(x, i <= k ? m[k] : m[k] - 1))) }),
  write('tired-dragons', 'Tired dragons', 'Stacks and queues', 1, 'Dragon i has the power `a`[i]. In each of `k` rounds, the strongest dragon attacks. It deals damage equal to its power. Then its power becomes half, rounded down. Return the total damage.', ['a has 1 to 1000 numbers, each from 0 to 1000', 'k is from 0 to 1000'],
    `int attack(vector<int> a, int k) {
	priority_queue<int> q(a.begin(), a.end());
	int t = 0;
	while (k--) {
		int x = q.top();
		q.pop();
		t += x;
		q.push(x / 2);
	}
	return t;
}`, [['three rounds', [9, 6, 2], 3], ['no rounds', [5], 0], ['one dragon', [7], 4], ['no power', [0, 0], 3]], (a, k) => { let t = 0; for (; k; k--) { const m = Math.max(...a); t += m; a[a.indexOf(m)] = m >> 1 } return t }),
  write('left-shadow', 'Left shadow', 'Stacks and queues', 2, 'For each tower in `h`, find the nearest tower on its left that is taller. Return a list with the distances in places. Use 0 if there is none.', ['h has 1 to 1000 numbers, each from 1 to 1000'],
    `vector<int> shadow(vector<int> h) {
	vector<int> st, out;
	for (int i = 0; i < (int)h.size(); i++) {
		while (!st.empty() && h[st.back()] <= h[i]) st.pop_back();
		out.push_back(st.empty() ? 0 : i - st.back());
		st.push_back(i);
	}
	return out;
}`, [['five towers', [6, 2, 4, 3, 7]], ['one tower', [5]], ['equal towers', [4, 4]], ['going down', [3, 2, 1]]], (h) => h.map((x, i) => { for (let j = i - 1; j >= 0; j--) if (h[j] > x) return i - j; return 0 })),
  write('back-button', 'Back button', 'Stacks and queues', 1, 'A number larger than 0 in `a` opens that page. A 0 goes back to the page before. On the first page, 0 does nothing. You start on page 1. Return the page at the end.', ['a has 0 to 1000 numbers, each from 0 to 100'],
    `int page(vector<int> a) {
	vector<int> st = {1};
	for (int x : a)
		if (x) st.push_back(x);
		else if (st.size() > 1) st.pop_back();
	return st.back();
}`, [['back once', [5, 8, 0]], ['no clicks', []], ['back too often', [4, 0, 0, 0]], ['a new page after back', [7, 0, 9]]], (a) => { const s = []; for (const x of a) x ? s.push(x) : s.pop(); return s.at(-1) ?? 1 }),
  write('hot-potato', 'Hot potato', 'Stacks and queues', 1, 'The players in `a` stand in a line. In each round, the first two play. The one with the larger number stays at the front. The other goes to the back. If they are equal, the first one stays. Return the number at the front after `k` rounds.', ['a has 2 to 1000 numbers, each from 1 to 1000', 'k is from 0 to 1000'],
    `int front(vector<int> a, int k) {
	deque<int> q(a.begin(), a.end());
	while (k--) {
		int x = q[0], y = q[1];
		q.pop_front(), q.pop_front();
		q.push_front(max(x, y));
		q.push_back(min(x, y));
	}
	return q[0];
}`, [['two rounds', [3, 5, 9, 1], 2], ['no rounds', [4, 8], 0], ['many rounds', [2, 1, 7], 50], ['equal players', [6, 6], 3]], (a, k) => Math.max(...a.slice(0, k + 1))),

  // Sets and maps
  write('sock-drawer', 'Sock drawer', 'Sets and maps', 1, 'Each number in `a` is the color of a sock. A pair is two socks with the same color. Each sock can be in one pair. Return the most pairs you can make.', ['a has 0 to 1000 numbers, each from 1 to 1000'],
    `int pairs(vector<int> a) {
	map<int, int> c;
	for (int x : a) c[x]++;
	int t = 0;
	for (auto& p : c) t += p.second / 2;
	return t;
}`, [['two pairs', [4, 1, 4, 1, 1]], ['no socks', []], ['four equal socks', [3, 3, 3, 3]], ['all different', [1, 2, 3]]], (a) => sum([...new Set(a)].map((x) => many(a, x) >> 1))),
  write('even-side-house', 'Even side house', 'Sets and maps', 1, 'You build a house on the even side of a street. The numbers in `a` are taken. Return the smallest even number from 2 up that is free.', ['a has 0 to 1000 numbers, each from 1 to 1000000'],
    `int house(vector<int> a) {
	set<int> s(a.begin(), a.end());
	int x = 2;
	while (s.count(x)) x += 2;
	return x;
}`, [['6 is free', [4, 1, 2, 8]], ['nothing is taken', []], ['only odd numbers', [1, 3, 5]], ['the same number twice', [2, 2]], ['a list out of order', [6, 4, 2]]], (a) => { for (let i = 2; ; i += 2) if (!a.includes(i)) return i }),
  write('one-of-a-kind', 'One of a kind', 'Sets and maps', 1, 'Return the first number in `a` that is there exactly once. Return -1 if there is none.', ['a has 0 to 1000 numbers, each from 0 to 1000'],
    `int only(vector<int> a) {
	map<int, int> c;
	for (int x : a) c[x]++;
	for (int x : a)
		if (c[x] == 1) return x;
	return -1;
}`, [['five numbers', [7, 3, 7, 9, 5]], ['none', [2, 2]], ['no numbers', []], ['zero is first', [0, 1]], ['the last one', [8, 8, 4]]], (a) => a.find((x) => many(a, x) === 1) ?? -1),
  write('no-echo', 'No echo', 'Sets and maps', 1, 'Remove every number from `a` that was already there before. The first one of each number stays. Keep the order. Return the list.', ['a has 0 to 1000 numbers, each from 0 to 100'],
    `vector<int> quiet(vector<int> a) {
	set<int> seen;
	vector<int> out;
	for (int x : a)
		if (seen.insert(x).second) out.push_back(x);
	return out;
}`, [['two echoes', [5, 2, 5, 9, 2]], ['no numbers', []], ['all equal', [4, 4, 4]], ['no echo', [3, 1, 2]]], (a) => [...new Set(a)]),
  write('missing-friends', 'Missing friends', 'Sets and maps', 1, 'You invited the people in `all`. The people in `came` came. Return the invited people who did not come, in the order of all.', ['all has 0 to 100 words, each with 1 to 10 small letters', 'came has 0 to 100 words, each with 1 to 10 small letters', ['No name is in one list twice', (a, b) => [a, b].every((x) => new Set(x).size === x.length), (d) => { d[0] = [...new Set(d[0])]; d[1] = [...new Set([...d[0].filter((_, i) => i % 2), ...d[1]])] }]],
    `vector<string> gone(vector<string> all, vector<string> came) {
	set<string> s(came.begin(), came.end());
	vector<string> out;
	for (string x : all)
		if (!s.count(x)) out.push_back(x);
	return out;
}`, [['one is missing', ['mia', 'leo', 'kai'], ['kai', 'mia']], ['nobody came', ['bo', 'al'], []], ['nobody was invited', [], ['max']], ['all came', ['eve'], ['eve', 'tom']]], (a, b) => a.filter((x) => !b.includes(x))),
  write('letter-families', 'Letter families', 'Sets and maps', 2, 'Two words are in one family if they have the same letters, in any order. So tea and eat are in one family, but tea and teas are not. Return the size of the largest family in `w`.', ['w has 1 to 100 words, each with 1 to 10 small letters'],
    `int family(vector<string> w) {
	map<string, int> c;
	int best = 0;
	for (string x : w) {
		sort(x.begin(), x.end());
		best = max(best, ++c[x]);
	}
	return best;
}`, [['a family of 3', ['tea', 'dog', 'eat', 'ate', 'god']], ['one word', ['hi']], ['all different', ['a', 'b', 'ab']], ['equal words', ['go', 'go']], ['letter counts matter', ['aab', 'abb']]], (w) => { const k = w.map((x) => [...x].sort().join('')); return Math.max(...k.map((x) => many(k, x))) }),
  write('tiles-visited', 'Tiles visited', 'Sets and maps', 1, 'A robot starts on a tile and follows `s`: U, D, L and R move it one tile. Return how many different tiles it stands on. Count the first tile.', ['s has 0 to 1000 characters, each U, D, L or R'],
    `int tiles(string s) {
	int x = 0, y = 0;
	set<pair<int, int>> seen = {{0, 0}};
	for (char c : s) {
		x += (c == 'R') - (c == 'L');
		y += (c == 'U') - (c == 'D');
		seen.insert({x, y});
	}
	return seen.size();
}`, [['a small loop', 'RULDR'], ['no moves', ''], ['back and forth', 'LRLR'], ['always new', 'UUU']], (s) => { let [x, y] = [0, 0]; const t = new Set(['0,0']); for (const c of s) { if (c === 'R') x++; if (c === 'L') x--; if (c === 'U') y++; if (c === 'D') y--; t.add(x + ',' + y) } return t.size }),
  write('shrink-the-numbers', 'Shrink the numbers', 'Sets and maps', 2, 'Replace the smallest number in `a` with 0, the next larger one with 1, and so on. Equal numbers get the same value. Return the list.', ['a has 1 to 1000 numbers, each from -1000000 to 1000000'],
    `vector<int> shrink(vector<int> a) {
	map<int, int> id;
	for (int x : a) id[x];
	int k = 0;
	for (auto& p : id) p.second = k++;
	for (int& x : a) x = id[x];
	return a;
}`, [['four numbers', [50, 7, 50, 900]], ['one number', [42]], ['negative numbers', [0, -5, 5]], ['all equal', [3, 3]]], (a) => { const s = up([...new Set(a)]); return a.map((x) => s.indexOf(x)) }),
  write('inside-the-club', 'Inside the club', 'Sets and maps', 1, 'A door reads the cards in `a` one by one. If the person is outside, they go in. If they are inside, they go out. Everybody is outside at the start. Return the largest number of people inside at one time.', ['a has 0 to 1000 numbers, each from 1 to 1000'],
    `int club(vector<int> a) {
	set<int> in;
	int best = 0;
	for (int x : a) {
		if (!in.erase(x)) in.insert(x);
		best = max(best, (int)in.size());
	}
	return best;
}`, [['one goes out', [3, 8, 3, 5]], ['no cards', []], ['in and out', [4, 4, 4]], ['everybody goes in', [1, 2, 3]]], (a) => { const s = new Set(); let b = 0; for (const x of a) { s.has(x) ? s.delete(x) : s.add(x); b = Math.max(b, s.size) } return b }),
  write('loyal-guests', 'Loyal guests', 'Sets and maps', 1, 'Each number in `a` is one visit of that guest. Return all guests with at least `k` visits, smallest number first.', ['a has 0 to 1000 numbers, each from 1 to 1000', 'k is from 1 to 1000'],
    `vector<int> loyal(vector<int> a, int k) {
	map<int, int> c;
	for (int x : a) c[x]++;
	vector<int> out;
	for (auto& [x, n] : c)
		if (n >= k) out.push_back(x);
	return out;
}`, [['two visits', [9, 4, 9, 4, 7], 2], ['no visits', [], 1], ['nobody is loyal', [1, 2], 3], ['one visit is enough', [6, 2], 1]], (a, k) => up([...new Set(a)]).filter((x) => many(a, x) >= k)),

  // Recursion
  write('splitting-slime', 'Splitting slime', 'Recursion', 1, 'A slime of size `n` splits into two slimes. One has size n / 2 rounded down, the other has the rest. Slimes of size 3 or less do not split. Return the number of slimes at the end.', ['n is from 1 to 1000000'],
    `int slimes(int n) {
	if (n <= 3) return 1;
	return slimes(n / 2) + slimes(n - n / 2);
}`, [['size 10', 10], ['it never splits', 3], ['size 4', 4], ['size 1', 1], ['a huge slime', 1000000]], (n) => { const m = {}; const f = (x) => (x < 4 ? 1 : (m[x] ??= f(Math.floor(x / 2)) + f(Math.ceil(x / 2)))); return f(n) }),
  write('dust-pattern', 'Dust pattern', 'Recursion', 2, 'Pattern 0 is #. To get the next pattern, write the last one, then the same number of dots, then the last one again. So pattern 1 is #.#. Return pattern `n`.', ['n is from 0 to 5'],
    `string dust(int n) {
	if (n == 0) return "#";
	string s = dust(n - 1);
	return s + string(s.size(), '.') + s;
}`, [['pattern 2', 2], ['pattern 0', 0], ['pattern 1', 1], ['pattern 3', 3]], (n) => Array.from({ length: 3 ** n }, (_, i) => (i.toString(3).includes('1') ? '.' : '#')).join('')),
  write('say-the-line', 'Say the line', 'Recursion', 2, 'Line 1 is 1. The next line reads the last line aloud: for each group of equal digits, write its length and then the digit. So line 2 is 11, line 3 is 21, line 4 is 1211. Return line `n`.', ['n is from 1 to 12'],
    `string line(int n) {
	if (n == 1) return "1";
	string s = line(n - 1), t;
	for (int i = 0, j; i < (int)s.size(); i = j) {
		for (j = i; j < (int)s.size() && s[j] == s[i]; j++);
		t += to_string(j - i) + s[i];
	}
	return t;
}`, [['line 5', 5], ['line 1', 1], ['line 2', 2], ['line 7', 7]], (n) => { let s = '1'; while (--n) s = s.replace(/(.)\1*/g, (m, c) => m.length + c); return s }),
  write('tower-moves', 'Tower moves', 'Recursion', 1, 'To move a tower with n disks, move n - 1 disks away, move the big disk 3 times, and move the n - 1 disks back on top. A tower with 0 disks needs 0 moves. Return the moves for `n` disks.', ['n is from 0 to 25'],
    `int moves(int n) {
	if (n == 0) return 0;
	return 2 * moves(n - 1) + 3;
}`, [['two disks', 2], ['no disks', 0], ['one disk', 1], ['many disks', 25]], (n) => 3 * (2 ** n - 1)),
  write('fair-gold-split', 'Fair gold split', 'Recursion', 2, 'Two pirates share the gold bars in `a`. Every bar goes to one of them. Return the smallest possible difference between their totals.', ['a has 1 to 15 numbers, each from 1 to 1000'],
    `int best(vector<int>& a, int i, int d) {
	if (i == (int)a.size()) return abs(d);
	int x = best(a, i + 1, d + a[i]);
	return min(x, best(a, i + 1, d - a[i]));
}
int fair(vector<int> a) {
	return best(a, 0, 0);
}`, [['four bars', [7, 3, 2, 5]], ['one bar', [8]], ['a perfect split', [4, 1, 3]], ['one bar is too heavy', [100, 1, 2]]], (a) => { let s = new Set([0]); for (const x of a) s = new Set([...s].flatMap((y) => [y + x, Math.abs(y - x)])); return Math.min(...s) }),
  write('word-mixer', 'Word mixer', 'Recursion', 2, 'Return all different orders of the letters in `s`, in alphabet order.', ['s has 1 to 5 small letters'],
    `vector<string> mixes(string s) {
	sort(s.begin(), s.end());
	vector<string> out;
	do out.push_back(s);
	while (next_permutation(s.begin(), s.end()));
	return out;
}`, [['three letters', 'cab'], ['one letter', 'x'], ['two equal letters', 'aab'], ['all equal', 'zz']], (s) => { const f = (x) => (x.length < 2 ? [x] : [...x].flatMap((c, i) => f(x.slice(0, i) + x.slice(i + 1)).map((y) => c + y))); return [...new Set(f(s))].sort() }),
  write('paper-folds', 'Paper folds', 'Recursion', 1, 'A paper has `w` x `h` cm. Cut off the largest square, then do the same with the rest, until nothing is left. All cuts are straight. Return the number of squares.', ['w is from 1 to 10000', 'h is from 1 to 10000'],
    `int squares(int w, int h) {
	if (h == 0) return 0;
	return w / h + squares(h, w % h);
}`, [['a 5 x 3 paper', 5, 3], ['a square', 4, 4], ['a long strip', 1, 9], ['two squares', 6, 12]], (w, h) => { let c = 0; while (w && h) { if (w > h) w -= h; else h -= w; c++ } return c }),
]
