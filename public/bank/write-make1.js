import { write } from './write-kit.js'

const sum = (a) => a.reduce((x, y) => x + y, 0)
const up = (a) => [...a].sort((x, y) => x - y)

export const basics = [
  // Loops
  write('new-records', 'New records', 'Loops', 0, 'Each number in `laps` is a lap time. The first lap is always a record. A later lap is a record if it is faster (smaller) than every lap before it. Return how many records there are.', ['laps has 1 to 1000 numbers, each from 1 to 1000'],
    `int records(vector<int> laps) {
	int best = 1001, c = 0;
	for (int x : laps)
		if (x < best) best = x, c++;
	return c;
}`, [['five laps', [60, 65, 58, 58, 51]], ['one lap', [40]], ['always slower', [10, 20, 30]], ['equal laps', [7, 7, 7]]], (a) => a.filter((x, i) => a.slice(0, i).every((y) => x < y)).length),
  write('parking-meter', 'Parking meter', 'Loops', 0, 'Parking costs 3 coins for each of the first 2 hours and 5 coins for each hour after that. Return the price for `h` hours.', ['h is from 0 to 1000'],
    `int parking(int h) {
	return min(h, 2) * 3 + max(0, h - 2) * 5;
}`, [['four hours', 4], ['no time', 0], ['one hour', 1], ['exactly 2 hours', 2], ['the longest time', 1000]], (h) => { let c = 0; for (let i = 1; i <= h; i++) c += i <= 2 ? 3 : 5; return c }),
  write('biggest-jump', 'Biggest jump', 'Loops', 0, 'A frog lands on the stones with the heights in `h`, one after another. Return the largest height difference between two stones next to each other. Return 0 if there is only one stone.', ['h has 1 to 1000 numbers, each from 0 to 1000'],
    `int jump(vector<int> h) {
	int best = 0;
	for (int i = 1; i < (int)h.size(); i++)
		best = max(best, abs(h[i] - h[i - 1]));
	return best;
}`, [['five stones', [3, 5, 1, 2, 2]], ['one stone', [9]], ['a jump down is largest', [1, 8, 0]], ['a flat road', [4, 4]]], (h) => Math.max(0, ...h.slice(1).map((x, i) => Math.abs(x - h[i])))),
  write('turn-by-turn', 'Turn by turn', 'Loops', 0, 'Red and Blue take turns. Red scores `p`[0], Blue scores p[1], Red scores p[2], and so on. Return the points of Red minus the points of Blue.', ['p has 0 to 1000 numbers, each from 0 to 1000'],
    `int turns(vector<int> p) {
	int t = 0;
	for (int i = 0; i < (int)p.size(); i++)
		t += i % 2 ? -p[i] : p[i];
	return t;
}`, [['four turns', [5, 2, 1, 7]], ['Red plays one more time', [3, 3, 4]], ['no turns', []], ['one turn', [6]]], (p) => sum(p.filter((_, i) => i % 2 === 0)) - sum(p.filter((_, i) => i % 2))),
  write('three-tries', 'Three tries', 'Loops', 1, 'A safe opens with the code `code`. It locks forever after 3 wrong tries. The tries in `t` come in order. Return true if the safe opens.', ['code is from 0 to 9999', 't has 0 to 100 numbers, each from 0 to 9999'],
    `bool opens(int code, vector<int> t) {
	int wrong = 0;
	for (int x : t) {
		if (wrong == 3) return false;
		if (x == code) return true;
		wrong++;
	}
	return false;
}`, [['the third try is right', 42, [7, 9, 42]], ['the fourth try is too late', 5, [1, 2, 3, 5]], ['no tries', 8, []], ['never right', 6, [1, 2]], ['right at once', 0, [0, 1]]], (c, t) => t.slice(0, 3).includes(c)),
  write('star-stairs', 'Star stairs', 'Loops', 1, 'Return `n` rows of stars. Row 1 has one star, row 2 has two, and so on.', ['n is from 1 to 20'],
    `vector<string> stairs(int n) {
	vector<string> out;
	for (int i = 1; i <= n; i++) out.push_back(string(i, '*'));
	return out;
}`, [['three rows', 3], ['one row', 1], ['two rows', 2], ['five rows', 5]], (n) => Array.from({ length: n }, (_, i) => '*'.repeat(i + 1))),
  write('one-mountain', 'One mountain', 'Loops', 2, 'A mountain goes up at least one step, then goes down at least one step, and has no equal neighbors. Return true if `h` is one mountain.', ['h has 1 to 1000 numbers, each from 0 to 1000'],
    `bool mountain(vector<int> h) {
	int n = h.size(), i = 0;
	while (i + 1 < n && h[i] < h[i + 1]) i++;
	if (i == 0 || i == n - 1) return false;
	while (i + 1 < n && h[i] > h[i + 1]) i++;
	return i == n - 1;
}`, [['up and down', [1, 4, 6, 2]], ['only up', [1, 2, 3]], ['only down', [5, 3]], ['a flat top', [1, 5, 5, 2]], ['two mountains', [1, 3, 2, 4, 1]], ['one number', [7]]], (h) => { const t = h.indexOf(Math.max(...h)); return t > 0 && t < h.length - 1 && h.every((x, i) => !i || (i <= t ? x > h[i - 1] : x < h[i - 1])) }),
  write('hot-days', 'Hot days', 'Loops', 1, 'Return how many temperatures in `t` are larger than the average of t. Be careful, the average may not be a whole number.', ['t has 1 to 1000 numbers, each from -50 to 50'],
    `int hot(vector<int> t) {
	int s = accumulate(t.begin(), t.end(), 0);
	int n = t.size(), c = 0;
	for (int x : t) c += x * n > s;
	return c;
}`, [['three days', [10, 20, 27]], ['the average is not a whole number', [1, 2]], ['all equal', [5, 5, 5]], ['one day', [30]], ['below zero', [-3, -4, -4]]], (t) => t.filter((x) => x * t.length > sum(t)).length),
  write('rocket-countdown', 'Rocket countdown', 'Loops', 0, 'Return a countdown from `n` to 1 as text, then GO. Put one space between the parts. For n = 3 return 3 2 1 GO.', ['n is from 1 to 100'],
    `string countdown(int n) {
	string s;
	while (n) s += to_string(n--) + " ";
	return s + "GO";
}`, [['from 3', 3], ['from 1', 1], ['two digits', 11], ['from 5', 5]], (n) => { let s = ''; for (let i = n; i; i--) s += i + ' '; return s + 'GO' }),
  write('every-third', 'Every third', 'Loops', 0, 'A scanner takes every `k`-th item of `a`: items number k, 2k, 3k and so on. The first item is number 1. Return the items it takes.', ['a has 0 to 1000 numbers, each from 0 to 100', 'k is from 1 to 1000'],
    `vector<int> scan(vector<int> a, int k) {
	vector<int> out;
	for (int i = k - 1; i < (int)a.size(); i += k)
		out.push_back(a[i]);
	return out;
}`, [['every third', [4, 8, 1, 6, 3, 9, 5], 3], ['every item', [2, 7], 1], ['k is too large', [1, 2], 5], ['no items', [], 2], ['the last item', [6, 3], 2]], (a, k) => a.filter((_, i) => (i + 1) % k === 0)),
  write('goal-difference', 'Goal difference', 'Loops', 1, 'Your team scores `us`[i] goals and the other team scores `them`[i] in game i. A win gives 3 points, a draw 1, a loss 0. Return your points.', ['us has 0 to 100 numbers, each from 0 to 10', 'them has 0 to 100 numbers, each from 0 to 10', ['us and them have the same size', (a, b) => a.length === b.length, (d) => (d[0].length = d[1].length = Math.min(d[0].length, d[1].length))]],
    `int points(vector<int> us, vector<int> them) {
	int p = 0;
	for (int i = 0; i < (int)us.size(); i++)
		if (us[i] > them[i]) p += 3;
		else if (us[i] == them[i]) p++;
	return p;
}`, [['three games', [2, 1, 0], [1, 1, 3]], ['no games', [], []], ['a draw with no goals', [0], [0]], ['only wins', [5, 4], [0, 3]]], (a, b) => sum(a.map((x, i) => (x > b[i] ? 3 : +(x === b[i]))))),
  write('longest-calm', 'Longest calm', 'Loops', 1, 'Return the length of the longest group of equal numbers next to each other in `a`.', ['a has 0 to 1000 numbers, each from 0 to 9'],
    `int calm(vector<int> a) {
	int cur = 0, best = 0;
	for (int i = 0; i < (int)a.size(); i++) {
		cur = i && a[i] == a[i - 1] ? cur + 1 : 1;
		best = max(best, cur);
	}
	return best;
}`, [['a group of three', [2, 5, 5, 5, 1, 1]], ['an empty list', []], ['one number', [4]], ['the group is at the end', [1, 3, 3]], ['equal numbers apart', [6, 2, 6]]], (a) => { let b = 0; a.forEach((x, i) => { let j = i; while (a[j] === x) j++; b = Math.max(b, j - i) }); return b }),
  write('table-of-doors', 'Table of doors', 'Loops', 1, 'Door {i, j} has the code i * j. i goes from 1 to `n` and j goes from 1 to `n`. Return how many doors have the code `x`.', ['n is from 1 to 1000', 'x is from 1 to 1000000'],
    `int doors(int n, int x) {
	int c = 0;
	for (int i = 1; i <= n; i++)
		if (x % i == 0 && x / i <= n) c++;
	return c;
}`, [['code 6', 6, 6], ['n is too small', 3, 7], ['one door', 1, 1], ['a square code', 4, 4], ['some doors are outside', 5, 12]], (n, x) => { let c = 0; for (let i = 1; i <= n; i++) if (x % i === 0 && x / i <= n) c++; return c }),

  // Simulation
  write('wet-snail', 'Wet snail', 'Simulation', 1, 'A snail is at the bottom of a wall with height `h`. Each day it climbs `up` cm. Each night it slides down `down` cm. Return the day when it reaches the top. The first day is day 1.', ['h is from 1 to 10000', 'up is from 1 to 100', 'down is from 0 to 99', ['down is less than up', (h, u, d) => d < u]],
    `int snail(int h, int up, int down) {
	int at = 0, day = 1;
	while (at + up < h) {
		at += up - down;
		day++;
	}
	return day;
}`, [['a small wall', 10, 4, 1], ['done in one day', 5, 5, 3], ['no slide', 9, 3, 0], ['a slow snail', 100, 10, 9], ['the last night does not matter', 7, 5, 3]], (h, u, d) => (h <= u ? 1 : Math.ceil((h - u) / (u - d)) + 1)),
  write('duel-of-two', 'Duel of two', 'Simulation', 1, 'Hero has health `a` and hits for `x`. Dragon has health `b` and hits for `y`. Hero hits first, then they take turns. The first with health 0 or less loses. Return true if Hero wins.', ['a is from 1 to 1000', 'x is from 1 to 100', 'b is from 1 to 1000', 'y is from 1 to 100'],
    `bool duel(int a, int x, int b, int y) {
	while (true) {
		b -= x;
		if (b <= 0) return true;
		a -= y;
		if (a <= 0) return false;
	}
}`, [['Hero wins', 10, 4, 12, 4], ['Dragon wins', 5, 1, 9, 3], ['the first hit counts', 1, 5, 5, 9], ['the same strength', 6, 2, 6, 2], ['a weak hit', 3, 1, 4, 1]], (a, x, b, y) => Math.ceil(b / x) <= Math.ceil(a / y)),
  write('traffic-color', 'Traffic color', 'Simulation', 0, 'A light is green for 30 seconds, then yellow for 5, then red for 25, and starts again. It turns green at second 0. Return the first letter of the color at second `t`: G, Y or R.', ['t is from 0 to 1000000'],
    `char color(int t) {
	t %= 60;
	return t < 30 ? 'G' : t < 35 ? 'Y' : 'R';
}`, [['second 70', 70], ['second 0', 0], ['yellow starts', 30], ['red starts', 35], ['the last red second', 59], ['green again', 120]], (t) => ('G'.repeat(30) + 'Y'.repeat(5) + 'R'.repeat(25))[t % 60]),
  write('leaky-tank', 'Leaky tank', 'Simulation', 1, 'A tank is empty and holds at most `most` liters. In hour i, `rain`[i] liters come in and extra water is lost. After that, 1 liter leaks out if the tank is not empty. Return the liters at the end.', ['most is from 1 to 1000', 'rain has 0 to 1000 numbers, each from 0 to 100'],
    `int tank(int most, vector<int> rain) {
	int w = 0;
	for (int x : rain)
		w = max(0, min(most, w + x) - 1);
	return w;
}`, [['some rain', 10, [4, 0, 9, 2]], ['no hours', 5, []], ['no rain', 8, [0, 0]], ['a tiny tank', 1, [50, 50]], ['it dries out', 9, [2, 0, 0, 0]]], (m, r) => { let w = 0; for (const x of r) { w = Math.min(m, w + x); if (w) w-- } return w }),
  write('rock-paper-robots', 'Rock paper robots', 'Simulation', 1, 'Robots A and B play many rounds. `a`[i] and `b`[i] are R (rock), P (paper) or S (scissors). Rock beats scissors, scissors beat paper, paper beats rock. Return the wins of A minus the wins of B.', ['a has 0 to 1000 characters, each R, P or S', 'b has 0 to 1000 characters, each R, P or S', ['a and b have the same length', (a, b) => a.length === b.length, (d) => { const n = Math.min(d[0].length, d[1].length); d[0] = d[0].slice(0, n); d[1] = d[1].slice(0, n) }]],
    `int play(string a, string b) {
	string s = "RPS";
	int t = 0;
	for (int i = 0; i < (int)a.size(); i++) {
		int d = (s.find(a[i]) - s.find(b[i]) + 3) % 3;
		t += d == 1 ? 1 : d == 2 ? -1 : 0;
	}
	return t;
}`, [['three rounds', 'RPS', 'SRS'], ['no rounds', '', ''], ['all draws', 'PP', 'PP'], ['B wins all', 'RPS', 'PSR'], ['A wins all', 'PSR', 'RPS']], (a, b) => sum([...a].map((x, i) => (x === b[i] ? 0 : ['RS', 'SP', 'PR'].includes(x + b[i]) ? 1 : -1)))),
  write('perfect-shuffle', 'Perfect shuffle', 'Simulation', 1, 'Cut the cards `a` into two equal halves. Take one card from the first half, one from the second half, and so on. Return the new order.', ['a has 2 to 1000 numbers, each from 1 to 100', ['The size of a is even', (a) => a.length % 2 === 0, ([a]) => { if (a.length % 2) a.pop() }]],
    `vector<int> shuffled(vector<int> a) {
	int h = a.size() / 2;
	vector<int> out;
	for (int i = 0; i < h; i++) {
		out.push_back(a[i]);
		out.push_back(a[i + h]);
	}
	return out;
}`, [['six cards', [1, 2, 3, 4, 5, 6]], ['two cards', [9, 4]], ['equal cards', [5, 5, 5, 5]], ['four cards', [8, 6, 7, 1]]], (a) => a.map((_, i) => a[i % 2 ? a.length / 2 + (i - 1) / 2 : i / 2])),
  write('last-robot', 'Last robot', 'Simulation', 2, '`n` robots stand in a ring, numbered 1 to n. Start at robot 1 and count 1, 2, 3 over and over. Every robot that gets a 3 leaves, and the next robot gets 1. Return the number of the last robot.', ['n is from 1 to 1000'],
    `int survivor(int n) {
	queue<int> q;
	for (int i = 1; i <= n; i++) q.push(i);
	for (int c = 1; q.size() > 1; c++) {
		if (c % 3) q.push(q.front());
		q.pop();
	}
	return q.front();
}`, [['five robots', 5], ['one robot', 1], ['two robots', 2], ['ten robots', 10]], (n) => { let x = 0; for (let i = 2; i <= n; i++) x = (x + 3) % i; return x + 1 }),
  write('bus-with-seats', 'Bus with seats', 'Simulation', 1, 'A bus has `seats` seats and starts empty. At each stop, `off`[i] people leave, then `on`[i] people want to get in. Those without a seat stay behind. Return how many people stay behind in total. If off[i] is larger than the number of people inside, all leave.', ['seats is from 1 to 100', 'off has 1 to 100 numbers, each from 0 to 100', 'on has 1 to 100 numbers, each from 0 to 100', ['off and on have the same size', (s, a, b) => a.length === b.length, (d) => (d[1].length = d[2].length = Math.min(d[1].length, d[2].length))]],
    `int behind(int seats, vector<int> off, vector<int> on) {
	int in = 0, left = 0;
	for (int i = 0; i < (int)on.size(); i++) {
		in = max(0, in - off[i]) + on[i];
		left += max(0, in - seats);
		in = min(in, seats);
	}
	return left;
}`, [['three stops', 10, [0, 3, 0], [8, 7, 1]], ['one small stop', 5, [0], [5]], ['more leave than are inside', 4, [9, 9], [2, 6]], ['nobody comes', 3, [0, 0], [0, 0]]], (s, a, b) => { let [n, l] = [0, 0]; a.forEach((x, i) => { n = Math.max(0, n - x); const take = Math.min(s - n, b[i]); l += b[i] - take; n += take }); return l }),
  write('falling-sand', 'Falling sand', 'Simulation', 1, 'In the column `s`, the first character is the top. o is sand and . is air. All sand falls to the bottom. Return the new column.', ['s has 1 to 1000 characters, each o or .'],
    `string fall(string s) {
	int c = count(s.begin(), s.end(), 'o');
	return string(s.size() - c, '.') + string(c, 'o');
}`, [['two grains', 'o.o..'], ['no sand', '...'], ['full of sand', 'ooo'], ['already down', '..o'], ['one cell', 'o']], (s) => [...s].sort().join('')),
  write('board-game', 'Board game', 'Simulation', 1, 'You start on field 0. For each number in `dice` you move that many fields. If the field is a multiple of 5, you go back 2 fields. Return the field at the end.', ['dice has 0 to 1000 numbers, each from 1 to 6'],
    `int field(vector<int> dice) {
	int at = 0;
	for (int x : dice) {
		at += x;
		if (at % 5 == 0) at -= 2;
	}
	return at;
}`, [['back once', [3, 2, 4]], ['no moves', []], ['back two times', [5, 2]], ['never back', [1, 1, 1]]], (d) => d.reduce((p, x) => ((p + x) % 5 ? p + x : p + x - 2), 0)),
  write('hungry-pet', 'Hungry pet', 'Simulation', 2, 'A pet has 10 food points. It loses 1 point every hour. At the end of hour `feed`[i] you give it 3 points, but never more than 10 in total. Hour 1 is the first hour, and in each hour the loss comes before the food. The pet leaves when it has 0 points, before you can feed it. Return that hour.', ['feed has 0 to 100 numbers, each from 1 to 1000', ['Every number in feed is different', (a) => new Set(a).size === a.length, (d) => (d[0] = [...new Set(d[0])])]],
    `int hungry(vector<int> feed) {
	set<int> s(feed.begin(), feed.end());
	int food = 10;
	for (int h = 1;; h++) {
		if (--food == 0) return h;
		if (s.count(h)) food = min(10, food + 3);
	}
}`, [['one meal', [5]], ['no meals', []], ['a meal when it is full', [1]], ['the meal is too late', [10]], ['three meals', [3, 6, 9]]], (f) => { let x = 10; for (let h = 1; ; h++) { x--; if (!x) return h; if (f.includes(h)) x = Math.min(10, x + 3) } }),

  // Math
  write('until-the-bell', 'Until the bell', 'Math', 1, 'It is minute `now` of the day. The bell rings every day at minute `bell`. Return the minutes until the next ring. If it rings right now, return 0. A day has 1440 minutes.', ['now is from 0 to 1439', 'bell is from 0 to 1439'],
    `int wait_for(int now, int bell) {
	return (bell - now + 1440) % 1440;
}`, [['later today', 480, 510], ['tomorrow', 1400, 20], ['right now', 77, 77], ['one minute too late', 1, 0]], (n, b) => (b >= n ? b - n : 1440 - n + b)),
  write('round-the-score', 'Round the score', 'Math', 1, 'Round `n` to the nearest multiple of 10. If n ends with 5, round up.', ['n is from 0 to 1000000'],
    `int rounded(int n) {
	return (n + 5) / 10 * 10;
}`, [['round down', 73], ['a 5 at the end', 45], ['zero', 0], ['already round', 120], ['round up to a longer number', 97]], (n) => Math.round(n / 10) * 10),
  write('find-your-seat', 'Find your seat', 'Math', 1, 'Seats are numbered from 1, row by row, with `w` seats in each row. Return {row, place} of seat `n`. Rows and places are numbered from 1.', ['w is from 1 to 100', 'n is from 1 to 1000000'],
    `vector<int> seat(int w, int n) {
	return {(n - 1) / w + 1, (n - 1) % w + 1};
}`, [['seat 14', 6, 14], ['the last seat in a row', 6, 12], ['seat 1', 9, 1], ['one seat per row', 1, 5]], (w, n) => [Math.ceil(n / w), ((n - 1) % w) + 1]),
  write('page-stickers', 'Page stickers', 'Math', 1, 'You put number stickers on the pages 1 to `n` of a book. Page 12 needs two stickers, 1 and 2. Return how many stickers you need.', ['n is from 0 to 1000000'],
    `int stickers(int n) {
	int c = 0;
	for (long long p = 1; p <= n; p *= 10) c += n - p + 1;
	return c;
}`, [['twelve pages', 12], ['no pages', 0], ['nine pages', 9], ['a hundred pages', 100], ['a very big book', 1000000]], (n) => { let c = 0; for (let i = 1; i <= n; i++) c += String(i).length; return c }),
  write('three-sticks', 'Three sticks', 'Math', 1, 'Return true if the sticks `a`, `b` and `c` can make a triangle. The two shorter sticks together must be longer than the longest one.', ['a is from 1 to 1000', 'b is from 1 to 1000', 'c is from 1 to 1000'],
    `bool triangle(int a, int b, int c) {
	return a + b > c && a + c > b && b + c > a;
}`, [['a triangle', 3, 4, 5], ['too flat', 1, 2, 3], ['the first is too long', 9, 2, 3], ['equal sticks', 6, 6, 6]], (...a) => { const [x, y, z] = up(a); return x + y > z }),
  write('bishop-attack', 'Bishop attack', 'Math', 1, 'A bishop stands at row `r`, column `c`. A pawn stands at row `x`, column `y`. The bishop moves on diagonal lines. The board is empty, and the pawn is on another cell. Return true if the bishop can hit it.', ['r is from 1 to 8', 'c is from 1 to 8', 'x is from 1 to 8', 'y is from 1 to 8', ['The two cells are different', (r, c, x, y) => r !== x || c !== y]],
    `bool hits(int r, int c, int x, int y) {
	return abs(r - x) == abs(c - y);
}`, [['on a diagonal', 2, 3, 5, 6], ['on the other diagonal', 4, 4, 6, 2], ['the same row', 3, 1, 3, 7], ['not in line', 1, 1, 2, 3]], (r, c, x, y) => r + c === x + y || r - c === x - y),
  write('which-day', 'Which day', 'Math', 0, 'Days are numbered 1 (Monday) to 7 (Sunday). Today is day `d`. Return the day number after `n` days.', ['d is from 1 to 7', 'n is from 0 to 1000000'],
    `int day(int d, int n) {
	return (d - 1 + n) % 7 + 1;
}`, [['three days later', 6, 3], ['the result is Sunday', 5, 2], ['today', 7, 0], ['one week', 4, 7], ['many days', 1, 1000000]], (d, n) => { const x = (d + n) % 7; return x || 7 }),
  write('split-the-loot', 'Split the loot', 'Math', 1, 'Split `gold` coins between `n` pirates. Two pirates never differ by more than 1 coin. The pirates who get more come first. Return the coins of every pirate.', ['gold is from 0 to 1000000', 'n is from 1 to 100'],
    `vector<int> split(int gold, int n) {
	vector<int> out(n, gold / n);
	for (int i = 0; i < gold % n; i++) out[i]++;
	return out;
}`, [['11 coins', 11, 4], ['no coins', 0, 3], ['one pirate', 9, 1], ['fewer coins than pirates', 2, 5], ['equal parts', 12, 3]], (g, n) => Array.from({ length: n }, (_, i) => Math.ceil((g - i) / n) + 0)),
  write('hidden-cubes', 'Hidden cubes', 'Math', 1, 'A big cube is made of `n` x n x n small cubes. You paint the outside of the big cube. Return how many small cubes have no paint.', ['n is from 1 to 10000'],
    `long long hidden(int n) {
	long long k = max(0, n - 2);
	return k * k * k;
}`, [['a cube of 5', 5], ['one small cube', 1], ['a cube of 2', 2], ['a cube of 3', 3], ['the largest cube', 10000]], (n) => (n < 3 ? 0 : (n - 2) ** 3)),
  write('wild-potion', 'Wild potion', 'Math', 1, 'A potion has the strength `n`. If n is even, it becomes half. If n is odd, it becomes 3 * n + 1. Return how many changes it takes until the strength is 1.', ['n is from 1 to 1000'],
    `int changes(int n) {
	int c = 0;
	while (n != 1) {
		n = n % 2 ? 3 * n + 1 : n / 2;
		c++;
	}
	return c;
}`, [['strength 6', 6], ['strength 1', 1], ['strength 8', 8], ['a long way', 27]], (n) => { let c = 0; for (; n > 1; c++) n = n % 2 ? 3 * n + 1 : n / 2; return c }),
  write('crush-the-number', 'Crush the number', 'Math', 1, 'Add the digits of `n` to get a new number. Do it again until one digit is left. Return that digit.', ['n is from 0 to 2000000000'],
    `int crush(int n) {
	while (n > 9) {
		int s = 0;
		for (; n; n /= 10) s += n % 10;
		n = s;
	}
	return n;
}`, [['987 gives 24, then 6', 987], ['zero', 0], ['one digit', 7], ['a big number', 1999999999]], (n) => n && ((n - 1) % 9) + 1),
  write('pack-the-boxes', 'Pack the boxes', 'Math', 1, 'A floor is `w` by `h`. A box is `a` by `b`. All boxes must point in the same direction, along the walls. You can turn all of them by a quarter turn. Return the most boxes that fit on the floor.', ['w is from 1 to 10000', 'h is from 1 to 10000', 'a is from 1 to 10000', 'b is from 1 to 10000'],
    `int boxes(int w, int h, int a, int b) {
	return max((w / a) * (h / b), (w / b) * (h / a));
}`, [['turning helps', 10, 6, 4, 5], ['the box is too large', 3, 3, 4, 1], ['a perfect fit', 6, 4, 3, 2], ['turning is needed', 2, 9, 9, 2], ['tiny boxes', 10000, 10000, 1, 1]], (w, h, a, b) => Math.max(...[[a, b], [b, a]].map(([x, y]) => Math.floor(w / x) * Math.floor(h / y)))),
  write('honest-number', 'Honest number', 'Math', 1, 'A number is honest if the sum of its digits divides it. 24 is honest, because 2 + 4 = 6 divides 24. Return true if `n` is honest.', ['n is from 1 to 1000000'],
    `bool honest(int n) {
	int s = 0;
	for (int x = n; x; x /= 10) s += x % 10;
	return n % s == 0;
}`, [['24 is honest', 24], ['25 is not', 25], ['one digit', 7], ['zeros', 1000], ['a prime number', 13]], (n) => n % sum([...String(n)].map(Number)) === 0),
  write('same-rope-length', 'Same rope length', 'Math', 1, 'Cut every rope in `a` into pieces. All pieces have the same whole length and nothing is left over. Return the largest possible piece length.', ['a has 1 to 1000 numbers, each from 1 to 1000000'],
    `int piece(vector<int> a) {
	int g = 0;
	for (int x : a) g = gcd(g, x);
	return g;
}`, [['three ropes', [12, 30, 18]], ['one rope', [14]], ['only length 1 works', [9, 4]], ['equal ropes', [25, 25]]], (a) => a.reduce((x, y) => { while (y) [x, y] = [y, x % y]; return x })),
  write('bank-of-dragons', 'Bank of dragons', 'Math', 1, 'A dragon has `gold` coins. At the end of each year it gets 10 percent more, rounded down to whole coins. Return how many years it takes until it has at least `goal` coins.', ['gold is from 10 to 1000000', 'goal is from 10 to 1000000000'],
    `int years(int gold, int goal) {
	int y = 0;
	while (gold < goal) {
		gold += gold / 10;
		y++;
	}
	return y;
}`, [['from 50 to 70', 50, 70], ['rich enough now', 100, 60], ['one year', 10, 11], ['a long time', 10, 1000000000]], (g, t) => { let y = 0; for (; g < t; y++) g = Math.floor(g / 10) + g; return y }),
  write('missing-weight', 'Missing weight', 'Math', 1, 'A set has the weights 1, 2, 3 and so on up to `n`, each one time. One is lost. `a` has the others in any order. Return the lost weight.', ['n is from 1 to 100000', 'a has 0 to 99999 numbers, each from 1 to 100000', ['a has the n - 1 weights that are left', (n, a) => a.length === n - 1 && new Set(a).size === a.length && a.every((x) => x <= n), (d) => { const n = d[1].length + 1; const lost = (d[0] % n) + 1; d[0] = n; d[1] = Array.from({ length: n }, (_, i) => i + 1).filter((x) => x !== lost) }]],
    `int lost(int n, vector<int> a) {
	long long s = 1LL * n * (n + 1) / 2;
	for (int x : a) s -= x;
	return s;
}`, [['weight 3 is lost', 5, [4, 1, 5, 2]], ['one weight', 1, []], ['the largest is lost', 3, [2, 1]], ['the smallest is lost', 4, [3, 2, 4]]], (n, a) => { const s = new Set(a); for (let i = 1; ; i++) if (!s.has(i)) return i }),

  // Strings
  write('no-vowels', 'No vowels', 'Strings', 0, 'A bad radio loses the letters a, e, i, o and u. Return what you hear when somebody says `s`.', ['s has 0 to 1000 small letters and spaces'],
    `string radio(string s) {
	string t;
	for (char c : s)
		if (string("aeiou").find(c) == string::npos) t += c;
	return t;
}`, [['two words', 'hello moon'], ['nothing is left', 'aeiou'], ['empty text', ''], ['nothing is lost', 'my gym']], (s) => s.replace(/[aeiou]/g, '')),
  write('longest-word', 'Longest word', 'Strings', 1, 'Return the longest word in `w`. If there is a tie, return the one that comes first in the list.', ['w has 1 to 100 words, each with 1 to 10 small letters'],
    `string longest(vector<string> w) {
	string best;
	for (string x : w)
		if (x.size() > best.size()) best = x;
	return best;
}`, [['a tie', ['go', 'left', 'jump', 'up']], ['one word', ['a']], ['the last is longest', ['x', 'yy', 'zzz']], ['equal lengths', ['sun', 'ice']]], (w) => w.find((x) => x.length === Math.max(...w.map((y) => y.length)))),
  write('robot-stutter', 'Robot stutter', 'Strings', 0, 'A broken robot says every letter `k` times. Return what it says for `s`. For s = hi and k = 2 it says hhii.', ['s has 0 to 100 small letters', 'k is from 1 to 10'],
    `string stutter(string s, int k) {
	string t;
	for (char c : s) t += string(k, c);
	return t;
}`, [['three times', 'hey', 3], ['one time', 'ok', 1], ['empty text', '', 4], ['one letter', 'z', 5]], (s, k) => [...s].map((c) => c.repeat(k)).join('')),
  write('unpack-text', 'Unpack text', 'Strings', 2, '`s` is packed text. Each letter has one digit after it. The digit says how many times to write the letter. So a3b1 becomes aaab. Return the unpacked text.', ['s has 2 to 100 characters, each a, b, c, 1, 2, 3 or 4', ['s is letter, digit, letter, digit and so on', (s) => /^([a-c][1-4])+$/.test(s), (d) => (d[0] = [...d[0]].map((c, i) => (i % 2 ? '1234' : 'abca')[c.charCodeAt() % 4]).join('').slice(0, d[0].length - (d[0].length % 2)))]],
    `string unpack(string s) {
	string t;
	for (int i = 0; i < (int)s.size(); i += 2)
		t += string(s[i + 1] - '0', s[i]);
	return t;
}`, [['two groups', 'a3b1'], ['one letter', 'c1'], ['the same letter again', 'b2b2'], ['three groups', 'c4a1b3']], (s) => s.replace(/(.)(\d)/g, (m, c, n) => c.repeat(n))),
  write('all-keys', 'All keys', 'Strings', 1, 'You test a keyboard with the text `s`. Return true if every letter from a to z is in s at least once.', ['s has 0 to 1000 small letters and spaces'],
    `bool keys(string s) {
	set<char> k(s.begin(), s.end());
	k.erase(' ');
	return k.size() == 26;
}`, [['all letters', 'big fjords vex quick waltz nymph'], ['z is missing', 'abcdefghijklmnopqrstuvwxy'], ['z is missing but there is a space', 'abcdefghijklm nopqrstuvwxy'], ['empty text', ''], ['every letter once', 'abcdefghijklmnopqrstuvwxyz']], (s) => [...'abcdefghijklmnopqrstuvwxyz'].every((c) => s.includes(c))),
  write('first-typo', 'First typo', 'Strings', 1, 'You should type `s` but you typed `t`. Return the first index where they differ. If one text ends early, that index is its length. Return -1 if they are equal.', ['s has 0 to 1000 small letters', 't has 0 to 1000 small letters'],
    `int typo(string s, string t) {
	int i = 0, n = min(s.size(), t.size());
	while (i < n && s[i] == t[i]) i++;
	return s == t ? -1 : i;
}`, [['a wrong letter', 'planet', 'plamet'], ['equal', 'ok', 'ok'], ['t ends early', 'laser', 'las'], ['t is too long', 'up', 'ups'], ['you typed nothing', 'go', ''], ['both are empty', '', '']], (s, t) => { for (let i = 0; i < 1001; i++) if (s[i] !== t[i]) return i; return -1 }),
  write('progress-bar', 'Progress bar', 'Strings', 0, 'Draw a progress bar with `n` places. The first `k` places are # and the others are -. Put [ before it and ] after it. For k = 2 and n = 5 return [##---].', ['k is from 0 to 50', 'n is from 1 to 50', ['k is at most n', (k, n) => k <= n]],
    `string bar(int k, int n) {
	return "[" + string(k, '#') + string(n - k, '-') + "]";
}`, [['a short bar', 2, 5], ['nothing done', 0, 3], ['all done', 4, 4], ['one place', 1, 1]], (k, n) => '[' + '#'.repeat(k).padEnd(n, '-') + ']'),
  write('clock-face', 'Clock face', 'Strings', 1, 'Return minute `m` of the day as a clock time like 07:05. Hours and minutes always have two digits.', ['m is from 0 to 1439'],
    `string clock_face(int m) {
	string h = to_string(m / 60), t = to_string(m % 60);
	if (h.size() < 2) h = "0" + h;
	if (t.size() < 2) t = "0" + t;
	return h + ":" + t;
}`, [['an early time', 425], ['midnight', 0], ['the last minute', 1439], ['ten past ten', 610], ['a full hour', 720]], (m) => [Math.floor(m / 60), m % 60].map((x) => String(x).padStart(2, '0')).join(':')),
  write('spy-initials', 'Spy initials', 'Strings', 1, 'Return the first letter of every word in `s`, without spaces. Words have one or more spaces between them. There can be spaces at the start and at the end.', ['s has 0 to 1000 small letters and spaces'],
    `string initials(string s) {
	stringstream in(s);
	string w, t;
	while (in >> w) t += w[0];
	return t;
}`, [['three words', 'red hot lava'], ['two spaces', 'go  home'], ['spaces at both ends', ' big cat '], ['empty text', ''], ['only spaces', '  ']], (s) => s.split(' ').map((w) => w[0] || '').join('')),
  write('number-hunt', 'Number hunt', 'Strings', 2, 'Digits next to each other in `s` make one number. Return the sum of all numbers. For a12b9 return 21.', ['s has 0 to 8 characters, each a, b, 0, 1, 2 or 9'],
    `int hunt(string s) {
	int sum = 0, cur = 0;
	for (char c : s) {
		if (isdigit(c)) cur = cur * 10 + c - '0';
		else sum += cur, cur = 0;
	}
	return sum + cur;
}`, [['two numbers', 'a12b9'], ['no numbers', 'abba'], ['empty text', ''], ['only one number', '2019'], ['a zero at the front', 'b02a1']], (s) => sum((s.match(/\d+/g) || []).map(Number))),
  write('mask-the-code', 'Mask the code', 'Strings', 0, 'Return `s` with every character changed to * except the last 4. If s has 4 characters or fewer, nothing changes.', ['s has 1 to 100 digits'],
    `string mask(string s) {
	for (int i = 0; i + 4 < (int)s.size(); i++) s[i] = '*';
	return s;
}`, [['eight digits', '12345678'], ['four digits', '9081'], ['one digit', '7'], ['five digits', '55555']], (s) => s.slice(-4).padStart(s.length, '*')),
  write('dash-groups', 'Dash groups', 'Strings', 1, 'Put a - after every 3 characters of `s`, but never at the end. For abcdefgh return abc-def-gh.', ['s has 1 to 1000 small letters'],
    `string dashes(string s) {
	string t;
	for (int i = 0; i < (int)s.size(); i++) {
		if (i && i % 3 == 0) t += '-';
		t += s[i];
	}
	return t;
}`, [['seven letters', 'rockets'], ['three letters', 'cat'], ['one letter', 'x'], ['six letters', 'planet'], ['four letters', 'lava']], (s) => s.match(/.{1,3}/g).join('-')),
  write('favorite-letter', 'Favorite letter', 'Strings', 1, 'Return the letter that is in `s` most often. If there is a tie, return the one that is first in the alphabet.', ['s has 1 to 1000 small letters'],
    `char favorite(string s) {
	vector<int> c(26);
	for (char x : s) c[x - 'a']++;
	return 'a' + (max_element(c.begin(), c.end()) - c.begin());
}`, [['a clear winner', 'banana'], ['a tie', 'noon'], ['one letter', 'z'], ['a tie of three', 'cab']], (s) => { let [b, w] = [0, '']; for (const c of [...new Set(s)].sort()) { const n = s.split(c).length; if (n > b) [b, w] = [n, c] } return w }),
  write('backwards-speech', 'Backwards speech', 'Strings', 1, 'Return the words of `w` in reverse order, joined with one space. The letters in a word do not change.', ['w has 1 to 100 words, each with 1 to 10 small letters'],
    `string speech(vector<string> w) {
	string t = w.back();
	for (int i = (int)w.size() - 2; i >= 0; i--)
		t += " " + w[i];
	return t;
}`, [['three words', ['go', 'to', 'mars']], ['one word', ['hello']], ['two words', ['a', 'b']], ['equal words', ['ha', 'ha']]], (w) => w.reverse().join(' ')),
  write('zip-two-words', 'Zip two words', 'Strings', 1, 'Take one letter from `a`, then one from `b`, then one from a, and so on. When one word is empty, add the rest of the other one. Return the new word.', ['a has 0 to 1000 small letters', 'b has 0 to 1000 small letters'],
    `string zip(string a, string b) {
	string t;
	for (int i = 0; i < (int)max(a.size(), b.size()); i++) {
		if (i < (int)a.size()) t += a[i];
		if (i < (int)b.size()) t += b[i];
	}
	return t;
}`, [['equal lengths', 'ace', 'bdf'], ['a is longer', 'hello', 'x'], ['b is longer', 'z', 'abc'], ['a is empty', '', 'up'], ['both are empty', '', '']], (a, b) => { let t = ''; for (let i = 0; i < 1000; i++) t += (a[i] || '') + (b[i] || ''); return t }),
  write('binary-door', 'Binary door', 'Strings', 1, 'A door shows a number in binary. `s` has its bits, the highest bit first. Return the number.', ['s has 1 to 30 characters, each 0 or 1'],
    `int number(string s) {
	int x = 0;
	for (char c : s) x = x * 2 + c - '0';
	return x;
}`, [['1101 is 13', '1101'], ['zero', '0'], ['zeros at the front', '0010'], ['the largest number', '111111111111111111111111111111']], (s) => parseInt(s, 2)),
  write('spin-the-word', 'Spin the word', 'Strings', 1, 'Move the first letter of `s` to the end. Do this `k` times. Return the new word.', ['s has 1 to 1000 small letters', 'k is from 0 to 1000000000'],
    `string spin(string s, int k) {
	k %= s.size();
	return s.substr(k) + s.substr(0, k);
}`, [['two moves', 'rocket', 2], ['no moves', 'abc', 0], ['a full round', 'sun', 3], ['one letter', 'x', 7], ['very many moves', 'moon', 1000000000]], (s, k) => { const r = k % s.length; return [...s].map((_, i) => s[(i + r) % s.length]).join('') }),
  write('secret-ending', 'Secret ending', 'Strings', 0, 'Return true if `s` ends with `t`.', ['s has 1 to 1000 small letters', 't has 1 to 1000 small letters'],
    `bool ends(string s, string t) {
	if (t.size() > s.size()) return false;
	return s.substr(s.size() - t.size()) == t;
}`, [['it does', 'starship', 'ship'], ['only at the start', 'shipyard', 'ship'], ['t is longer', 'up', 'setup'], ['equal words', 'fin', 'fin']], (s, t) => s.endsWith(t)),
  write('strong-password', 'Strong password', 'Strings', 1, 'A password is strong if it has at least 6 characters, at least one big letter and at least one digit. Return true if `s` is strong.', ['s has 1 to 100 characters, each a, b, c, A, B, C, 1, 2 or 3'],
    `bool strong(string s) {
	bool big = false, digit = false;
	for (char c : s) {
		if (isupper(c)) big = true;
		if (isdigit(c)) digit = true;
	}
	return s.size() >= 6 && big && digit;
}`, [['strong', 'abcA12'], ['too short', 'aB123'], ['no big letter', 'abc123'], ['no digit', 'ABCabc'], ['one character', 'a']], (s) => s.length > 5 && /[A-Z]/.test(s) && /\d/.test(s)),
]
