import { fix } from './write-kit.js'

const sum = (a) => a.reduce((x, y) => x + y, 0)

export const loops = [
  // Loops
  fix('last-hours', 'Last hours', 'Loops', 0, 'A robot has `charge` energy. Each hour of work costs `drain` energy. It can work an hour if it has at least `drain` left. Return how many hours it works.', ['charge is from 0 to 1000', 'drain is from 1 to 1000'],
    `int hours(int charge, int drain) {
	int h = 0;
	@
		charge -= drain;
		h++;
	}
	return h;
}`, 'while (charge > drain) {', 'while (charge >= drain) {',
    [['a small battery', 10, 4], ['it uses all the energy', 12, 4], ['no energy', 0, 3], ['too weak to start', 2, 5], ['exactly one hour', 7, 7]], (c, d) => Math.floor(c / d)),
  fix('elevator-ride', 'Elevator ride', 'Loops', 0, 'An elevator starts at floor 0 and visits the floors in `stops` in order. Return how many floors it moves in total.', ['stops has 0 to 1000 numbers, each from -10 to 100'],
    `int ride(vector<int> stops) {
	@
	int moved = 0;
	for (int x : stops) {
		moved += abs(x - at);
		at = x;
	}
	return moved;
}`, 'int at = stops.empty() ? 0 : stops[0];', 'int at = 0;',
    [['three stops', [3, 1, 5]], ['one stop', [8]], ['no stops', []], ['a floor below 0', [-2, 4]], ['the same floor twice', [6, 6]]], (a) => sum(a.map((x, i) => Math.abs(x - (i ? a[i - 1] : 0))))),
  fix('enough-coins', 'Enough coins', 'Loops', 0, 'You put `coins` into a machine one by one. A drink costs `price`. Return how many coins you put in until the total is at least `price`. Return -1 if it never is.', ['coins has 1 to 1000 numbers, each from 1 to 100', 'price is from 1 to 100000'],
    `int pay(vector<int> coins, int price) {
	int total = 0;
	for (int i = 0; i < (int)coins.size(); i++) {
		total += coins[i];
		@
	}
	return -1;
}`, 'if (total >= price) return i;', 'if (total >= price) return i + 1;',
    [['a cola', [5, 10, 2, 20], 16], ['the first coin is enough', [50, 1], 20], ['not enough money', [1, 2, 3], 10], ['the last coin is needed', [4, 4, 4], 12]],
    (a, p) => { let s = 0; const i = a.findIndex((x) => (s += x) >= p); return i < 0 ? -1 : i + 1 }),
  fix('win-streak', 'Win streak', 'Loops', 0, 'Each letter in `games` is W for a win or L for a loss. Return the length of the longest row of wins.', ['games has 0 to 1000 characters, each W or L'],
    `int streak(string games) {
	int cur = 0, best = 0;
	for (char c : games) {
		@
		best = max(best, cur);
	}
	return best;
}`, 'if (c == \'W\') cur++;', 'cur = c == \'W\' ? cur + 1 : 0;',
    [['six games', 'WWLWWW'], ['the first row is longest', 'WWWLW'], ['no games', ''], ['only losses', 'LLL'], ['only wins', 'WWWW']], (s) => Math.max(...s.split('L').map((x) => x.length))),
  fix('latest-record', 'Latest record', 'Loops', 0, 'Each number in `scores` is the score of one game. Return the index of the best score. If the best score happens many times, return the last index.', ['scores has 1 to 1000 numbers, each from -1000 to 1000'],
    `int latest(vector<int> scores) {
	int at = 0;
	for (int i = 1; i < (int)scores.size(); i++)
		@
	return at;
}`, 'if (scores[i] > scores[at]) at = i;', 'if (scores[i] >= scores[at]) at = i;',
    [['the best score twice', [4, 9, 2, 9, 5]], ['one game', [3]], ['all the same', [7, 7, 7]], ['negative scores', [-5, -2, -8]]], (a) => a.lastIndexOf(Math.max(...a))),
  fix('double-power', 'Double power', 'Loops', 0, 'A potion makes every monster twice as strong. Return the list `power` with every number doubled.', ['power has 0 to 1000 numbers, each from 0 to 1000000'],
    `vector<int> potion(vector<int> power) {
	@
		x *= 2;
	return power;
}`, 'for (int x : power)', 'for (int& x : power)', [['three monsters', [5, 1, 8]], ['one monster', [40]], ['no monsters', []], ['no power', [0, 0]]], (a) => a.map((x) => x * 2)),
  fix('clear-the-ghosts', 'Clear the ghosts', 'Loops', 1, 'A ghost is a 0 in the list `a`. Remove all ghosts and keep the order of the rest. Return the list.', ['a has 0 to 1000 numbers, each from 0 to 9'],
    `vector<int> clean(vector<int> a) {
	int i = 0;
	while (i < (int)a.size()) {
		if (a[i] == 0) a.erase(a.begin() + i);
		@
	}
	return a;
}`, 'i++;', 'else i++;', [['two ghosts', [3, 0, 5, 0, 1]], ['ghosts side by side', [0, 0, 7]], ['only ghosts', [0, 0, 0]], ['an empty list', []], ['no ghosts', [4, 2]]], (a) => a.filter((x) => x)),
  fix('twin-socks', 'Twin socks', 'Loops', 0, 'Each number in `socks` is a color. Return how many pairs of socks have the same color. One sock can be in many pairs, and the order in a pair does not matter.', ['socks has 0 to 1000 numbers, each from 1 to 1000'],
    `int twins(vector<int> socks) {
	int n = socks.size(), c = 0;
	for (int i = 0; i < n; i++)
		@
			if (socks[i] == socks[j]) c++;
	return c;
}`, 'for (int j = i; j < n; j++)', 'for (int j = i + 1; j < n; j++)', [['five socks', [2, 5, 2, 2, 5]], ['one sock', [1]], ['no socks', []], ['all the same', [3, 3, 3, 3]], ['all different', [1, 2, 3]]],
    (a) => sum(a.map((x, i) => a.slice(i + 1).filter((y) => y === x).length))),
  fix('combo-meter', 'Combo meter', 'Loops', 1, 'In `hits`, H is a hit and M is a miss. The first hit in a row gives 1 point, the next one 2, then 3, and so on. A miss gives nothing and the next hit gives 1 again. Return the total points.', ['hits has 0 to 1000 characters, each H or M'],
    `int combo(string hits) {
	int total = 0, cur = 0;
	for (char c : hits) {
		@
		else cur = 0;
	}
	return total;
}`, 'if (c == \'H\') total += cur++;', 'if (c == \'H\') total += ++cur;', [['a short fight', 'HHMHHH'], ['one hit', 'H'], ['all misses', 'MMM'], ['no moves', ''], ['a perfect fight', 'HHHH']], (s) => sum(s.split('M').map((x) => (x.length * (x.length + 1)) / 2))),
  fix('zigzag-lights', 'Zigzag lights', 'Loops', 1, 'A row of lamps is a zigzag if every two lamps next to each other have different states. In `lamps`, 1 is on and 0 is off. Return true if the row is a zigzag.', ['lamps has 1 to 1000 characters, each 0 or 1'],
    `bool zigzag(string lamps) {
	bool ok = true;
	for (int i = 1; i < (int)lamps.size(); i++)
		@
	return ok;
}`, 'ok = lamps[i] != lamps[i - 1];', 'if (lamps[i] == lamps[i - 1]) ok = false;', [['a zigzag', '01010'], ['bad at the start', '110'], ['bad at the end', '1011'], ['one lamp', '0'], ['two equal lamps', '11']], (s) => !/00|11/.test(s)),

  // Simulation
  fix('ring-of-doors', 'Ring of doors', 'Simulation', 0, 'There are `n` doors in a ring, numbered 0 to n - 1. You stand at door `at` and walk `back` doors backward. The door before 0 is n - 1. Return the door where you stop.', ['n is from 1 to 1000', 'at is from 0 to 999', ['at is less than n', (n, at) => at < n], 'back is from 0 to 1000000'],
    `int stop(int n, int at, int back) {
	@
	return (at - back + n) % n;
}`, 'at %= n;', 'back %= n;', [['walk past door 0', 8, 2, 5], ['many full rounds', 5, 1, 23], ['stay here', 6, 4, 0], ['one door', 1, 0, 9], ['stop at door 0', 9, 3, 3]], (n, a, b) => (((a - b) % n) + n) % n),
  fix('health-bar', 'Health bar', 'Simulation', 0, 'You have `hp` health. Each number in `events` heals you if it is positive and hurts you if it is negative. Health never goes over `top`. Return the health at the end. It can go below 0.', ['hp is from 1 to 1000', 'top is from 1 to 1000', ['hp is at most top', (hp, top) => hp <= top], 'events has 0 to 1000 numbers, each from -100 to 100'],
    `int health(int hp, int top, vector<int> events) {
	for (int x : events)
		@
	return hp;
}`, 'hp = max(top, hp + x);', 'hp = min(top, hp + x);', [['hurt, then healed', 50, 60, [-20, 25, 30, -5]], ['healed at full health', 10, 10, [5, -3]], ['nothing happens', 7, 9, []], ['below 0', 5, 10, [-8, 1]]], (h, m, e) => e.reduce((x, y) => Math.min(m, x + y), h)),
  fix('thick-armor', 'Thick armor', 'Simulation', 0, 'Armor blocks `armor` damage from every hit in `hits`. A hit can never do less than 0 damage. Return the total damage you take.', ['armor is from 0 to 1000', 'hits has 0 to 1000 numbers, each from 0 to 1000'],
    `int damage(int armor, vector<int> hits) {
	int total = 0;
	for (int x : hits)
		@
	return total;
}`, 'total += x - armor;', 'total += max(0, x - armor);', [['a weak hit in the middle', 5, [9, 2, 6]], ['armor blocks all', 50, [10, 20]], ['no armor', 0, [3, 4]], ['no hits', 7, []], ['equal to the armor', 6, [6, 7]]], (a, h) => sum(h.map((x) => Math.max(0, x - a)))),
  fix('bouncing-ball', 'Bouncing ball', 'Simulation', 1, 'A ball rolls on tiles 0 to `n` - 1. It starts at tile 0 and moves one tile right each second. At the last tile it turns back, and at tile 0 it turns again. Return its tile after `t` seconds.', ['n is from 2 to 100', 't is from 0 to 10000'],
    `int ball(int n, int t) {
	int at = 0, dir = 1;
	while (t--) {
		at += dir;
		@
	}
	return at;
}`, 'if (at == 0 || at == n) dir = -dir;', 'if (at == 0 || at == n - 1) dir = -dir;', [['it turns once', 4, 5], ['time 0', 3, 0], ['at the last tile', 5, 4], ['two tiles', 2, 7], ['a long time', 10, 9999]], (n, t) => { const x = t % (2 * n - 2); return x < n ? x : 2 * n - 2 - x }),
  fix('crowded-lift', 'Crowded lift', 'Simulation', 1, 'People wait in a line with the weights in `people`. They step in one by one. When the next person makes the total larger than `most`, the lift leaves first and comes back empty. Return the number of trips. Nobody can skip the line.', ['people has 1 to 1000 numbers, each from 1 to 200', 'most is from 200 to 2000'],
    `int trips(vector<int> people, int most) {
	int c = 1, load = 0;
	for (int x : people) {
		if (load + x > most) {
			c++;
			@
		}
		load += x;
	}
	return c;
}`, 'load = x;', 'load = 0;', [['four people', [90, 80, 100, 60], 200], ['a full lift', [100, 100, 50, 150], 200], ['one person', [70], 300], ['everybody alone', [200, 200, 200], 200], ['two trips needed twice', [120, 90, 60, 50], 200]],
    (p, m) => { let [c, l] = [1, 0]; for (const x of p) if (l + x > m) (c++, (l = x)); else l += x; return c }),
  fix('robot-walk', 'Robot walk', 'Simulation', 1, 'A robot starts at x = 0, y = 0 and follows `moves`. U adds 1 to y, D takes 1 from y, R adds 1 to x, L takes 1 from x. Return how many moves end at the start point.', ['moves has 0 to 1000 characters, each U, D, L or R'],
    `int home(string moves) {
	int x = 0, y = 0, c = 0;
	for (char m : moves) {
		if (m == 'U') y++;
		if (m == 'D') y--;
		if (m == 'R') x++;
		if (m == 'L') x--;
		@
	}
	return c;
}`, 'if (x == y) c++;', 'if (x == 0 && y == 0) c++;', [['back home once', 'UURDDL'], ['back and forth', 'LRLR'], ['no moves', ''], ['it only leaves', 'UR'], ['a square walk', 'RULD']],
    (s) => { let [x, y, c] = [0, 0, 0]; for (const m of s) { x += (m === 'R') - (m === 'L'); y += (m === 'U') - (m === 'D'); if (!x && !y) c++ } return c }),
  fix('candle-ends', 'Candle ends', 'Simulation', 1, 'You burn `n` candles. Every burned candle leaves 1 end. You can melt `k` ends into 1 new candle and burn it too. Return how many candles you burn in total.', ['n is from 0 to 10000', 'k is from 2 to 100'],
    `int candles(int n, int k) {
	int total = n, ends = n;
	while (ends >= k) {
		int made = ends / k;
		total += made;
		@
	}
	return total;
}`, 'ends = made;', 'ends = ends % k + made;', [['old ends help', 5, 3], ['no candles', 0, 2], ['too few ends', 3, 4], ['many rounds', 100, 2], ['it divides exactly', 9, 3]], (n, k) => { let [t, e] = [n, n]; while (e >= k) { const m = Math.floor(e / k); t += m; e = (e % k) + m } return t }),

  // Math
  fix('laser-blinks', 'Laser blinks', 'Math', 0, 'A laser fires at second 0 and then every `gap` seconds. Return how many times it fires from second 0 to second `t`. A shot at second `t` counts.', ['gap is from 1 to 1000', 't is from 0 to 1000000'],
    `int shots(int gap, int t) {
	@
}`, 'return t / gap;', 'return t / gap + 1;', [['a slow laser', 3, 10], ['time 0', 5, 0], ['a shot at the end', 4, 12], ['the end comes first', 9, 8], ['every second', 1, 6]], (g, t) => Math.floor(t / g) + 1),
  fix('digit-soup', 'Digit soup', 'Math', 0, 'Return the sum of the digits of `n`.', ['n is from 0 to 2000000000'],
    `int soup(int n) {
	int s = 0;
	@
		s += n % 10;
		n /= 10;
	}
	return s;
}`, 'while (n > 9) {', 'while (n > 0) {', [['three digits', 472], ['zero', 0], ['one digit', 8], ['zeros inside', 10020], ['a big number', 1999999999]], (n) => sum([...String(n)].map(Number))),
  fix('mirror-number', 'Mirror number', 'Math', 0, 'Return `n` with its digits in reverse order. Zeros at the front of the result are dropped, so 120 gives 21.', ['n is from 0 to 1000000'],
    `int mirror(int n) {
	int m = 0;
	while (n > 0) {
		@
		n /= 10;
	}
	return m;
}`, 'm += n % 10 * 10;', 'm = m * 10 + n % 10;', [['three digits', 354], ['zeros at the end', 1200], ['zero', 0], ['one digit', 6], ['the same both ways', 1221]], (n) => Number([...String(n)].reverse().join(''))),
  fix('square-room', 'Square room', 'Math', 0, 'A room is `side` tiles wide and `side` tiles long. Return the number of tiles.', ['side is from 1 to 1000000'],
    `long long tiles(int side) {
	@
}`, 'return side * side;', 'return 1LL * side * side;', [['a small room', 12], ['one tile', 1], ['the result does not fit in an int', 100000], ['the largest room', 1000000]], (n) => n * n),
  fix('percent-done', 'Percent done', 'Math', 0, 'You finished `done` of `all` levels. Return the percent, rounded down.', ['done is from 0 to 1000000', 'all is from 1 to 1000000', ['done is at most all', (d, a) => d <= a]],
    `int percent(int done, int all) {
	@
}`, 'return done / all * 100;', 'return done * 100 / all;', [['some levels', 3, 8], ['nothing done', 0, 5], ['everything done', 7, 7], ['less than 1 percent', 1, 400], ['the largest game', 999999, 1000000]], (d, a) => Math.floor((d * 100) / a)),
  fix('stubborn-prime', 'Stubborn prime', 'Math', 1, 'Return true if `n` is prime. A prime is at least 2 and only 1 and itself divide it.', ['n is from 1 to 1000000'],
    `bool prime(int n) {
	if (n < 2) return false;
	@
		if (n % i == 0) return false;
	return true;
}`, 'for (int i = 2; i * i < n; i++)', 'for (int i = 2; i * i <= n; i++)', [['a prime', 13], ['the square of a prime', 49], ['one', 1], ['two', 2], ['four', 4], ['a big prime', 999983]], (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1 }),
  fix('tidy-rows', 'Tidy rows', 'Math', 1, 'You put `n` plants into equal rows with none left over. Return how many different row lengths are possible. This is the number of divisors of n.', ['n is from 1 to 1000000'],
    `int rows(int n) {
	int c = 0;
	for (int i = 1; i * i <= n; i++)
		if (n % i == 0)
			@
	return c;
}`, 'c += 2;', 'c += i * i == n ? 1 : 2;', [['twelve plants', 12], ['one plant', 1], ['a square number', 36], ['a prime number', 17], ['a million plants', 1000000]], (n) => { let c = 0; for (let i = 1; i <= n; i++) if (n % i === 0) c++; return c }),
  fix('two-comets', 'Two comets', 'Math', 1, 'One comet comes every `a` years and one every `b` years. Both are here today. Return after how many years they are here together again.', ['a is from 1 to 50000000', 'b is from 1 to 50000000'],
    `long long again(int a, int b) {
	@
}`, 'return a * b / gcd(a, b);', 'return 1LL * a / gcd(a, b) * b;', [['4 and 6 years', 4, 6], ['the same comet', 9, 9], ['one divides the other', 5, 20], ['the result does not fit in an int', 99999, 100000], ['the largest numbers', 49999999, 50000000]],
    (a, b) => { const g = (x, y) => (y ? g(y, x % y) : x); return (a / g(a, b)) * b }),
  fix('can-pyramid', 'Can pyramid', 'Math', 1, 'A pyramid has 1 can in the top row, 2 in the next, then 3, and so on. Return the number of cans in a pyramid with `n` rows.', ['n is from 0 to 100000000'],
    `long long cans(long long n) {
	@
}`, 'return n / 2 * (n + 1);', 'return n * (n + 1) / 2;', [['four rows', 4], ['an odd number of rows', 5], ['no rows', 0], ['one row', 1], ['many rows', 99999999]], (n) => (n % 2 ? n * ((n + 1) / 2) : (n / 2) * (n + 1))),
  fix('chocolate-lines', 'Chocolate lines', 'Math', 0, 'A chocolate bar has `h` rows and `w` columns. You break one piece into two along a line each time. Return how many breaks give you only single squares.', ['h is from 1 to 1000', 'w is from 1 to 1000'],
    `int breaks(int h, int w) {
	@
}`, 'return (h - 1) * (w - 1);', 'return h * w - 1;', [['a small bar', 2, 3], ['one square', 1, 1], ['one row', 1, 6], ['a big bar', 1000, 1000]], (h, w) => h * w - 1),
  fix('freezing-average', 'Freezing average', 'Math', 1, 'Return the average of the temperatures `a` and `b`, rounded down. Down means to the colder side, so -3.5 becomes -4.', ['a is from -1000 to 1000', 'b is from -1000 to 1000'],
    `int cold(int a, int b) {
	int s = a + b;
	@
	return s / 2;
}`, 'if (s % 2 == 1) s--;', 'if (s % 2 != 0) s--;', [['warm days', 4, 9], ['a cold half', -3, -4], ['zero', -5, 5], ['one half below 0', 0, -1], ['no rounding', -6, -2]], (a, b) => Math.floor((a + b) / 2)),
]
