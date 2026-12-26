import { fix } from './write-kit.js'

const sum = (a) => a.reduce((x, y) => x + y, 0)
const up = (a) => [...a].sort((x, y) => x - y)
const sorted = (name) => [`${name} is sorted, smallest first`, (...d) => d.some((a) => Array.isArray(a) && a.every((x, i) => !i || x >= a[i - 1])), (d) => d.find(Array.isArray).sort((x, y) => x - y)]

export const lists = [
  // Strings
  fix('mirror-word', 'Mirror word', 'Strings', 0, 'Return true if `s` reads the same from both sides.', ['s has 1 to 1000 small letters'],
    `bool mirror(string s) {
	int n = s.size();
	for (int i = 0; i < n / 2; i++)
		@
	return true;
}`, 'if (s[i] != s[n - i]) return false;', 'if (s[i] != s[n - 1 - i]) return false;', [['a mirror word', 'level'], ['not a mirror word', 'robot'], ['one letter', 'a'], ['even length', 'noon'], ['wrong in the middle', 'abca']], (s) => s === [...s].reverse().join('')),
  fix('secret-shift', 'Secret shift', 'Strings', 1, 'Move every letter of `s` forward by `k` places in the alphabet. After z comes a again. Return the new word.', ['s has 0 to 1000 small letters', 'k is from 0 to 25'],
    `string shift(string s, int k) {
	for (char& c : s)
		@
	return s;
}`, 'c = \'a\' + (c + k) % 26;', 'c = \'a\' + (c - \'a\' + k) % 26;', [['a short word', 'cat', 2], ['past z', 'xyz', 3], ['no move', 'hey', 0], ['an empty word', '', 4], ['the largest move', 'ab', 25]],
    (s, k) => [...s].map((c) => String.fromCharCode(97 + ((c.charCodeAt() - 97 + k) % 26))).join('')),
  fix('word-count', 'Word count', 'Strings', 1, 'Words in `s` are groups of letters with one or more spaces between them. Return the number of words. There can be spaces at the start and at the end.', ['s has 0 to 1000 small letters and spaces'],
    `int words(string s) {
	int c = 0;
	for (int i = 0; i < (int)s.size(); i++)
		@
			c++;
	return c;
}`, 'if (s[i] != \' \' && s[i - 1] == \' \')', 'if (s[i] != \' \' && (i == 0 || s[i - 1] == \' \'))', [['three words', 'go left now'], ['two spaces', 'a  b'], ['spaces at both ends', ' hi there '], ['only spaces', '   '], ['empty text', ''], ['one word', 'jump']], (s) => s.split(' ').filter(Boolean).length),
  fix('squeeze-text', 'Squeeze text', 'Strings', 2, 'Write each group of equal letters in `s` as the letter and its length. So aaab becomes a3b1. Return the new text.', ['s has 1 to 1000 small letters'],
    `string squeeze(string s) {
	string t;
	int c = 1;
	for (int i = 1; i <= (int)s.size(); i++) {
		if (i < (int)s.size() && s[i] == s[i - 1]) c++;
		else {
			t += s[i - 1] + to_string(c);
			@
		}
	}
	return t;
}`, 'c = 0;', 'c = 1;', [['three groups', 'aabccc'], ['one letter', 'z'], ['all equal', 'bbbbb'], ['a long group', 'xxxxxxxxxxxxy'], ['all different', 'abc']], (s) => s.replace(/(.)\1*/g, (m, c) => c + m.length)),
  fix('loud-letters', 'Loud letters', 'Strings', 0, 'Return how many letters in `s` are big letters.', ['s has 0 to 1000 letters'],
    `int loud(string s) {
	int c = 0;
	for (char x : s)
		@
	return c;
}`, 'if (x > \'A\' && x < \'Z\') c++;', 'if (x >= \'A\' && x <= \'Z\') c++;', [['two big letters', 'aBcD'], ['the ends of the alphabet', 'AZaz'], ['empty text', ''], ['no big letters', 'quiet'], ['all big', 'BOOM']], (s) => s.replace(/[a-z]/g, '').length),
  fix('code-sum', 'Code sum', 'Strings', 0, 'A door code `s` has only digits. Return the sum of its digits.', ['s has 1 to 1000 digits'],
    `int total(string s) {
	int t = 0;
	for (char c : s)
		@
	return t;
}`, 't += c;', 't += c - \'0\';', [['four digits', '4071'], ['only zeros', '000'], ['one digit', '9'], ['a long code', '99999999999999999999']], (s) => sum([...s].map(Number))),
  fix('cut-the-tape', 'Cut the tape', 'Strings', 0, 'Return the part of `s` from index `l` to index `r`. Both ends are included.', ['s has 1 to 1000 small letters', 'l is from 0 to 999', 'r is from 0 to 999', ['l is at most r, and r is less than the length of s', (s, l, r) => l <= r && r < s.length]],
    `string cut(string s, int l, int r) {
	@
}`, 'return s.substr(l, r);', 'return s.substr(l, r - l + 1);', [['a middle part', 'spaceship', 2, 5], ['the whole tape', 'abc', 0, 2], ['one letter', 'laser', 3, 3], ['the last letters', 'potion', 3, 5]], (s, l, r) => s.slice(l, r + 1)),
  fix('same-letters', 'Same letters', 'Strings', 0, 'Return true if you can reorder the letters of `a` to get `b`.', ['a has 1 to 1000 small letters', 'b has 1 to 1000 small letters'],
    `bool same(string a, string b) {
	sort(a.begin(), a.end());
	@
	return a == b;
}`, 'sort(a.begin(), a.end());', 'sort(b.begin(), b.end());', [['the same letters', 'tea', 'eat'], ['one letter is different', 'cat', 'car'], ['different lengths', 'ab', 'abb'], ['equal words', 'go', 'go'], ['different counts', 'aab', 'abb']], (a, b) => [...a].sort().join('') === [...b].sort().join('')),
  fix('first-name', 'First name', 'Strings', 1, 'Return the word in `w` that comes first in the alphabet.', ['w has 1 to 100 words, each with 1 to 10 small letters'],
    `string first(vector<string> w) {
	@
	for (string x : w)
		if (x < best) best = x;
	return best;
}`, 'string best = "";', 'string best = w[0];', [['three names', ['mia', 'ben', 'zoe']], ['one name', ['kim']], ['one word starts another', ['anna', 'ann']], ['equal words', ['bo', 'bo']], ['late letters', ['zz', 'zy']]], (w) => [...w].sort()[0]),
  fix('hidden-word', 'Hidden word', 'Strings', 1, 'Return how many times `t` appears inside `s`. The places can overlap, so aa appears 2 times in aaa.', ['s has 1 to 1000 small letters', 't has 1 to 10 small letters'],
    `int hidden(string s, string t) {
	int c = 0, at = s.find(t);
	while (at != -1) {
		c++;
		@
	}
	return c;
}`, 'at = s.find(t, at + t.size());', 'at = s.find(t, at + 1);', [['they overlap', 'banana', 'ana'], ['not there', 'laser', 'x'], ['longer than s', 'ab', 'abc'], ['all equal', 'aaaa', 'aa'], ['the whole text', 'go', 'go']], (s, t) => [...s].filter((_, i) => s.startsWith(t, i)).length),
  fix('fix-the-caps', 'Fix the caps', 'Strings', 0, 'Return `s` with the first letter big and all other letters small.', ['s has 1 to 100 letters'],
    `string caps(string s) {
	for (char& c : s)
		c = tolower(c);
	@
	return s;
}`, 's[1] = toupper(s[1]);', 's[0] = toupper(s[0]);', [['mixed letters', 'hELLo'], ['one letter', 'x'], ['all big', 'ROBOT'], ['already right', 'Moon']], (s) => s[0].toUpperCase() + s.slice(1).toLowerCase()),
  fix('swap-the-halves', 'Swap the halves', 'Strings', 1, 'Swap the left half and the right half of `s`. If the length is odd, the middle letter stays in the middle. Return the new text.', ['s has 1 to 1000 small letters'],
    `string halves(string s) {
	int n = s.size(), h = n / 2;
	@
	return right + s.substr(h, n % 2) + s.substr(0, h);
}`, 'string right = s.substr(h);', 'string right = s.substr(n - h);', [['odd length', 'abxcd'], ['even length', 'moon'], ['one letter', 'q'], ['two letters', 'no'], ['three letters', 'pet']], (s) => { const h = s.length >> 1; return s.slice(s.length - h) + s.slice(h, s.length - h) + s.slice(0, h) }),

  // Sorting
  fix('podium-order', 'Podium order', 'Sorting', 1, 'Player i has `score`[i] points. Return the player indexes, highest score first. If two scores are equal, the smaller index goes first.', ['score has 1 to 1000 numbers, each from 0 to 1000'],
    `vector<int> podium(vector<int> score) {
	vector<int> id(score.size());
	iota(id.begin(), id.end(), 0);
	sort(id.begin(), id.end(), [&](int a, int b) {
		if (score[a] != score[b]) return score[a] > score[b];
		@
	});
	return id;
}`, 'return a > b;', 'return a < b;', [['four players', [30, 50, 30, 40]], ['one player', [5]], ['all equal', [7, 7, 7]], ['already in order', [9, 8, 1]], ['no points', [0, 0]]], (s) => s.map((_, i) => i).sort((a, b) => s[b] - s[a] || a - b)),
  fix('short-words-first', 'Short words first', 'Sorting', 1, 'Sort the words in `w`, shortest first. Words with the same length go in alphabet order.', ['w has 0 to 100 words, each with 1 to 10 small letters'],
    `vector<string> line(vector<string> w) {
	sort(w.begin(), w.end(), [](string a, string b) {
		@
		return a < b;
	});
	return w;
}`, 'if (a.size() < b.size()) return true;', 'if (a.size() != b.size()) return a.size() < b.size();', [['four words', ['lava', 'zap', 'orb', 'bridge']], ['a long word early in the alphabet', ['zz', 'aaa', 'y']], ['no words', []], ['one word', ['pet']], ['equal words', ['go', 'go', 'a']]], (w) => [...w].sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0))),
  fix('middle-height', 'Middle height', 'Sorting', 0, 'The players with the heights in `h` form a new line, shortest first. Return the height in the middle of the line. If there are two in the middle, return the shorter one.', ['h has 1 to 1000 numbers, each from 1 to 300'],
    `int middle(vector<int> h) {
	sort(h.begin(), h.end());
	@
}`, 'return h[h.size() / 2];', 'return h[(h.size() - 1) / 2];', [['three players', [180, 150, 170]], ['four players', [1, 9, 4, 6]], ['one player', [99]], ['two players', [160, 155]], ['equal heights', [5, 5, 8]]], (h) => up(h)[(h.length - 1) >> 1]),
  fix('third-prize', 'Third prize', 'Sorting', 1, 'Return the `k`-th largest number in `a`. Equal numbers count one by one, so in 9 9 5 the 2nd largest is 9.', ['a has 1 to 1000 numbers, each from -1000 to 1000', 'k is from 1 to 1000', ['k is at most the size of a', (a, k) => k <= a.length]],
    `int prize(vector<int> a, int k) {
	sort(a.begin(), a.end());
	@
}`, 'return a[k - 1];', 'return a[a.size() - k];', [['five numbers', [4, 9, 1, 7, 3], 2], ['equal numbers', [9, 5, 9], 2], ['one number', [6], 1], ['the smallest', [3, -2, 8], 3]], (a, k) => up(a).at(-k)),
  fix('fair-judges', 'Fair judges', 'Sorting', 1, 'A jump gets the scores in `s`. Remove one lowest and one highest score. Return the sum of the others.', ['s has 3 to 100 numbers, each from 0 to 100'],
    `int fair(vector<int> s) {
	sort(s.begin(), s.end());
	int t = 0;
	@
		t += s[i];
	return t;
}`, 'for (int i = 1; i < (int)s.size(); i++)', 'for (int i = 1; i + 1 < (int)s.size(); i++)', [['five judges', [7, 9, 4, 8, 8]], ['three judges', [10, 0, 5]], ['two equal highest', [6, 9, 9]], ['all equal', [3, 3, 3, 3]]], (s) => sum(up(s).slice(1, -1))),
  fix('crystal-pair', 'Crystal pair', 'Sorting', 1, 'Pick two crystals from `a` and multiply their powers. Return the largest result. Powers can be negative.', ['a has 2 to 1000 numbers, each from -1000 to 1000'],
    `int blast(vector<int> a) {
	sort(a.begin(), a.end());
	int n = a.size();
	@
}`, 'return a[n - 1] * a[n - 2];', 'return max(a[0] * a[1], a[n - 1] * a[n - 2]);', [['four crystals', [3, 7, 2, 5]], ['two strong negatives', [-9, 4, -8, 6]], ['two crystals', [-3, 5]], ['a zero helps', [-4, 0, 6]], ['all negative', [-1, -2, -3]]], (a) => { const s = up(a); return Math.max(s[0] * s[1], s.at(-1) * s.at(-2)) }),
  fix('bubble-pass', 'Bubble pass', 'Sorting', 1, 'Do one pass over `a`. Look at each pair of neighbors from left to right. If the left number is larger, swap the two. Return the list after the pass.', ['a has 0 to 1000 numbers, each from -100 to 100'],
    `vector<int> pass(vector<int> a) {
	@
		if (a[i] > a[i + 1]) swap(a[i], a[i + 1]);
	return a;
}`, 'for (int i = 0; i + 2 < (int)a.size(); i++)', 'for (int i = 0; i + 1 < (int)a.size(); i++)', [['the largest is first', [5, 2, 4, 1]], ['two numbers', [3, 1]], ['one number', [8]], ['an empty list', []], ['equal numbers', [2, 2, 0]]], (a) => { for (let i = 1; i < a.length; i++) if (a[i - 1] > a[i]) [a[i - 1], a[i]] = [a[i], a[i - 1]]; return a }),
  fix('last-digit-order', 'Last digit order', 'Sorting', 1, 'Sort `a` by the last digit, smallest first. Numbers with the same last digit stay in the order they had.', ['a has 0 to 1000 numbers, each from 0 to 100000'],
    `vector<int> digits(vector<int> a) {
	@
		return x % 10 < y % 10;
	});
	return a;
}`, 'stable_sort(a.rbegin(), a.rend(), [](int x, int y) {', 'stable_sort(a.begin(), a.end(), [](int x, int y) {', [['four numbers', [42, 31, 12, 50]], ['the same last digit', [27, 7, 17]], ['an empty list', []], ['one number', [5]], ['zero at the end', [9, 10, 0]]], (a) => [...a].sort((x, y) => (x % 10) - (y % 10))),
  fix('sorted-check', 'Sorted check', 'Sorting', 0, 'Return true if sorting `a` would change nothing. The sort is smallest first.', ['a has 0 to 1000 numbers, each from -100 to 100'],
    `bool same(vector<int> a) {
	for (int i = 1; i < (int)a.size(); i++)
		@
	return true;
}`, 'if (a[i] <= a[i - 1]) return false;', 'if (a[i] < a[i - 1]) return false;', [['in order', [1, 4, 6]], ['equal neighbors', [2, 2, 5]], ['wrong at the end', [1, 3, 2]], ['an empty list', []], ['one number', [9]]], (a) => up(a).join() === a.join()),

  // Prefix sums
  fix('river-lengths', 'River lengths', 'Prefix sums', 1, '`p`[i] is the total length of the first i rivers, so p[0] is 0. Return the total length of the rivers from index `l` to index `r`. Both ends are included.', ['p has 2 to 1000 numbers, each from 0 to 1000000', 'l is from 0 to 998', 'r is from 0 to 998', ['p starts with 0 and never goes down', (p) => p[0] === 0 && p.every((x, i) => !i || x >= p[i - 1]), ([p]) => { p.sort((x, y) => x - y); p[0] = 0 }], ['l is at most r, and r + 1 is an index of p', (p, l, r) => l <= r && r + 1 < p.length]],
    `int rivers(vector<int> p, int l, int r) {
	@
}`, 'return p[r] - p[l];', 'return p[r + 1] - p[l];', [['rivers 3, 5, 2 and 4', [0, 3, 8, 10, 14], 1, 2], ['one river', [0, 3, 8, 10, 14], 2, 2], ['all rivers', [0, 6, 7], 0, 1], ['the first river', [0, 9, 9], 0, 0]], (p, l, r) => p[r + 1] - p[l]),
  fix('snow-report', 'Snow report', 'Prefix sums', 0, '`snow`[i] is the snow that fell on day i. Return a list where number i is all the snow from day 0 to day i.', ['snow has 1 to 1000 numbers, each from 0 to 1000'],
    `vector<int> report(vector<int> snow) {
	for (int i = 1; i < (int)snow.size(); i++)
		@
	return snow;
}`, 'snow[i] = snow[i] + snow[0];', 'snow[i] += snow[i - 1];', [['four days', [2, 0, 5, 1]], ['one day', [7]], ['no snow', [0, 0, 0]], ['snow every day', [1, 1, 1, 1]]], (a) => { let s = 0; return a.map((x) => (s += x)) }),
  fix('same-height-again', 'Same height again', 'Prefix sums', 2, 'A drone starts at height 0. Step i changes its height by `a`[i]. Look at the start and the moment after every step. Return how many pairs of moments have the same height.', ['a has 0 to 1000 numbers, each from -100 to 100'],
    `int same(vector<int> a) {
	map<int, int> cnt;
	@
	int h = 0, pairs = 0;
	for (int x : a) {
		h += x;
		pairs += cnt[h]++;
	}
	return pairs;
}`, 'cnt[0] = 0;', 'cnt[0] = 1;', [['back to 0 one time', [2, -2, 3]], ['it never moves', [0, 0]], ['no steps', []], ['only up', [1, 2, 3]], ['back and forth', [1, -1, 1, -1]]], (a) => { let h = 0; const all = [0, ...a.map((x) => (h += x))]; let c = 0; all.forEach((x, i) => all.forEach((y, j) => (c += i < j && x === y))); return c }),
  fix('lamp-ranges', 'Lamp ranges', 'Prefix sums', 2, 'Tiles are numbered 0 to `n` - 1. Each row {l, r} in `lamps` lights the tiles from l to r. Both ends are included. Return how many lamps light the brightest tile.', ['n is from 1 to 1000', 'lamps has 0 to 1000 rows of 2 numbers, each from 0 to 999', ['In every row, l is at most r, and r is less than n', (n, a) => a.every(([l, r]) => l <= r && r < n), (d) => d[1].forEach((x) => { x.forEach((y, i) => (x[i] = y % d[0])); x.sort((p, q) => p - q) })]],
    `int bright(int n, vector<vector<int>> lamps) {
	vector<int> d(n + 1);
	for (auto& x : lamps) {
		d[x[0]]++;
		@
	}
	int cur = 0, best = 0;
	for (int x : d) best = max(best, cur += x);
	return best;
}`, 'd[x[1]]--;', 'd[x[1] + 1]--;', [['three lamps', 6, [[0, 2], [2, 4], [5, 5]]], ['no lamps', 4, []], ['one tile', 1, [[0, 0], [0, 0]]], ['side by side', 4, [[0, 1], [2, 3]]], ['the whole row', 3, [[0, 2], [1, 1]]]], (n, a) => Math.max(...Array.from({ length: n }, (_, i) => a.filter(([l, r]) => l <= i && i <= r).length))),
  fix('fair-rope-cut', 'Fair rope cut', 'Prefix sums', 1, 'Cut the list `a` into a left part and a right part. Each part needs at least one number. Return the smallest possible difference between the two sums. A difference is never negative.', ['a has 2 to 1000 numbers, each from 1 to 1000'],
    `int fair(vector<int> a) {
	int all = accumulate(a.begin(), a.end(), 0);
	int left = 0, best = all;
	@
		left += a[i];
		best = min(best, abs(all - 2 * left));
	}
	return best;
}`, 'for (int i = 1; i < (int)a.size(); i++) {', 'for (int i = 0; i < (int)a.size(); i++) {', [['four numbers', [3, 1, 4, 6]], ['two numbers', [2, 9]], ['a perfect cut', [5, 2, 3]], ['a heavy first number', [50, 1, 1]], ['a heavy last number', [1, 1, 50]]], (a) => Math.min(...a.slice(1).map((_, i) => Math.abs(sum(a) - 2 * sum(a.slice(0, i + 1)))))),
  fix('without-me', 'Without me', 'Prefix sums', 1, 'Return a list where number i is the sum of all numbers in `a` except a[i].', ['a has 1 to 1000 numbers, each from -1000 to 1000'],
    `vector<int> others(vector<int> a) {
	int all = accumulate(a.begin(), a.end(), 0);
	for (int& x : a)
		@
	return a;
}`, 'x = x - all;', 'x = all - x;', [['four numbers', [4, 1, 3, 2]], ['one number', [8]], ['negative numbers', [-2, 5, -1]], ['two zeros', [0, 0]]], (a) => a.map((x) => sum(a) - x)),
  fix('window-of-gold', 'Window of gold', 'Prefix sums', 1, 'Tile i has `gold`[i] coins. You take exactly `k` tiles in a row. Return the most coins you can get.', ['gold has 1 to 1000 numbers, each from 0 to 1000', 'k is from 1 to 1000', ['k is at most the size of gold', (g, k) => k <= g.length]],
    `int most(vector<int> gold, int k) {
	int n = gold.size(), cur = 0, best = 0;
	for (int i = 0; i < n; i++) {
		cur += gold[i];
		@
		if (i >= k - 1) best = max(best, cur);
	}
	return best;
}`, 'if (i > k) cur -= gold[i - k];', 'if (i >= k) cur -= gold[i - k];', [['two tiles in a row', [9, 1, 5, 6, 2], 2], ['all tiles', [2, 3], 2], ['one tile', [4, 8, 1], 1], ['a rich first tile', [50, 1, 1, 1], 3], ['no gold', [0, 0, 0], 2]], (g, k) => Math.max(...g.slice(k - 1).map((_, i) => sum(g.slice(i, i + k))))),

  // Two pointers
  fix('light-duos', 'Light duos', 'Two pointers', 2, 'Two people can share a boat if their weights add up to at most `most`. Return how many different pairs could share a boat. `w` has the weights.', ['w has 1 to 1000 numbers, each from 1 to 1000', 'most is from 1 to 2000', sorted('w')],
    `int duos(vector<int> w, int most) {
	int l = 0, r = w.size() - 1, c = 0;
	while (l < r) {
		if (w[l] + w[r] > most) r--;
		else {
			@
			l++;
		}
	}
	return c;
}`, 'c++;', 'c += r - l;', [['four people', [40, 50, 60, 90], 110], ['one person', [30], 100], ['everybody fits', [1, 2, 3, 4], 9], ['nobody fits', [70, 80, 90], 100], ['equal weights', [5, 5, 5], 10]], (w, m) => { let c = 0; w.forEach((x, i) => w.forEach((y, j) => (c += i < j && x + y <= m))); return c }),
  fix('quiet-walk', 'Quiet walk', 'Two pointers', 1, 'Step i makes `noise`[i] noise. Find the most steps in a row with a total noise of at most `most`. Return the number of steps.', ['noise has 1 to 1000 numbers, each from 1 to 1000', 'most is from 1 to 100000'],
    `int walk(vector<int> noise, int most) {
	int l = 0, cur = 0, best = 0;
	for (int r = 0; r < (int)noise.size(); r++) {
		cur += noise[r];
		@
			cur -= noise[l++];
		best = max(best, r - l + 1);
	}
	return best;
}`, 'while (cur >= most)', 'while (cur > most)', [['five steps', [1, 2, 1, 9, 2], 5], ['every step is too loud', [9, 8], 5], ['one step', [4], 4], ['a very loud step', [1, 1, 1, 50, 1], 3], ['the last steps are best', [8, 3, 3, 2], 8]], (a, m) => { let b = 0; a.forEach((_, i) => a.forEach((_, j) => { if (j >= i && sum(a.slice(i, j + 1)) <= m) b = Math.max(b, j - i + 1) })); return b }),
  fix('zip-the-lines', 'Zip the lines', 'Two pointers', 1, 'Two lines `a` and `b` are both sorted, smallest first. Join them into one sorted line and return it.', ['a has 0 to 1000 numbers, each from 0 to 1000', 'b has 0 to 1000 numbers, each from 0 to 1000', ['a and b are sorted', (a, b) => [a, b].every((x) => up(x).join() === x.join()), (d) => d.forEach((x) => x.sort((p, q) => p - q))]],
    `vector<int> zip(vector<int> a, vector<int> b) {
	vector<int> c;
	int i = 0, j = 0, n = a.size(), m = b.size();
	while (i < n || j < m) {
		@
			c.push_back(a[i++]);
		else c.push_back(b[j++]);
	}
	return c;
}`, 'if (i < n && a[i] <= b[j])', 'if (j == m || (i < n && a[i] <= b[j]))', [['two lines', [1, 4, 8], [2, 3, 9]], ['a is empty', [], [5, 6]], ['b is empty', [1, 2], []], ['both are empty', [], []], ['b ends first', [7, 8], [1]], ['equal numbers', [3, 3], [3]]], (a, b) => up([...a, ...b])),
  fix('squash-doubles', 'Squash doubles', 'Two pointers', 1, 'Remove numbers from the sorted list `a` so every number is there once. Return the list.', ['a has 1 to 1000 numbers, each from -100 to 100', sorted('a')],
    `vector<int> squash(vector<int> a) {
	int k = 1;
	for (int i = 1; i < (int)a.size(); i++)
		if (a[i] != a[i - 1]) {
			@
		}
	a.resize(k);
	return a;
}`, 'a[k] = a[i];', 'a[k++] = a[i];', [['two doubles', [1, 1, 3, 4, 4]], ['one number', [5]], ['all equal', [2, 2, 2]], ['no doubles', [-3, 0, 7]]], (a) => [...new Set(a)]),
  fix('closing-walls', 'Closing walls', 'Two pointers', 1, 'Two walls start at the ends of `a`. In each round, both walls eat the number next to them. If one number is left, only one wall eats it. Return a list with the sum eaten in each round.', ['a has 1 to 1000 numbers, each from 0 to 1000'],
    `vector<int> walls(vector<int> a) {
	vector<int> eat;
	int l = 0, r = a.size() - 1;
	while (l <= r) {
		@
		l++;
		r--;
	}
	return eat;
}`, 'eat.push_back(a[l] + a[r]);', 'eat.push_back(l == r ? a[l] : a[l] + a[r]);', [['five numbers', [4, 1, 7, 2, 3]], ['two numbers', [5, 6]], ['one number', [9]], ['four numbers', [1, 2, 3, 4]]], (a) => { const o = []; while (a.length) o.push(a.shift() + (a.pop() ?? 0)); return o }),
  fix('ticket-in-order', 'Ticket in order', 'Two pointers', 1, 'Return true if you can remove some letters of `s`, maybe none, and get `t`. The other letters keep their order.', ['s has 1 to 1000 small letters', 't has 1 to 1000 small letters'],
    `bool inside(string s, string t) {
	int j = 0;
	for (char c : s)
		if (j < (int)t.size() && c == t[j]) j++;
	@
}`, 'return j > 0;', 'return j == (int)t.size();', [['hidden inside', 'planet', 'pet'], ['wrong order', 'planet', 'tap'], ['equal words', 'go', 'go'], ['t is longer', 'a', 'aa'], ['a missing last letter', 'laser', 'lap']], (s, t) => { let j = 0; for (const c of s) if (c === t[j]) j++; return j === t.length }),

  // Binary search
  fix('first-tall-gate', 'First tall gate', 'Binary search', 1, 'The gates in `h` are sorted, lowest first. Return the index of the first gate with a height of at least `x`. If there is none, return the number of gates.', ['h has 0 to 1000 numbers, each from 1 to 1000', 'x is from 1 to 1000', sorted('h')],
    `int gate(vector<int> h, int x) {
	int l = 0, r = h.size();
	while (l < r) {
		int m = (l + r) / 2;
		@
		else l = m + 1;
	}
	return l;
}`, 'if (h[m] > x) r = m;', 'if (h[m] >= x) r = m;', [['a gate of the same height', [2, 5, 5, 9], 5], ['all are too low', [1, 2, 3], 8], ['all are tall enough', [4, 6], 3], ['no gates', [], 7], ['between two gates', [1, 10], 6]], (h, x) => h.filter((y) => y < x).length),
  fix('last-small-box', 'Last small box', 'Binary search', 2, 'The boxes in `a` are sorted, smallest first. Return the index of the last box with a size of at most `x`. Return -1 if there is none.', ['a has 0 to 1000 numbers, each from 1 to 1000', 'x is from 1 to 1000', sorted('a')],
    `int last(vector<int> a, int x) {
	int l = -1, r = (int)a.size() - 1;
	while (l < r) {
		@
		if (a[m] <= x) l = m;
		else r = m - 1;
	}
	return l;
}`, 'int m = l + (r - l) / 2;', 'int m = l + (r - l + 1) / 2;', [['four boxes', [2, 4, 4, 9], 5], ['no box fits', [6, 7], 5], ['every box fits', [1, 2, 3], 3], ['no boxes', [], 4], ['one box', [5], 5]], (a, x) => a.filter((y) => y <= x).length - 1),
  fix('garden-side', 'Garden side', 'Binary search', 2, 'You have `n` square tiles. Return the side of the largest full square you can build with them.', ['n is from 0 to 2000000000'],
    `int side(int n) {
	int l = 0, r = 50000;
	while (l < r) {
		int m = (l + r + 1) / 2;
		@
		else r = m - 1;
	}
	return l;
}`, 'if (1LL * m * m < n) l = m;', 'if (1LL * m * m <= n) l = m;', [['some tiles are left', 20], ['a perfect square', 49], ['no tiles', 0], ['one tile', 1], ['one tile is missing', 99], ['the most tiles', 2000000000]], (n) => Math.floor(Math.sqrt(n))),
  fix('cookie-robots', 'Cookie robots', 'Binary search', 2, 'Robot i bakes one cookie every `t`[i] seconds. All robots work at the same time. Return the first second when they have baked at least `need` cookies in total.', ['t has 1 to 1000 numbers, each from 1 to 1000000', 'need is from 1 to 1000000'],
    `long long bake(vector<int> t, int need) {
	long long l = 0, r = 1000000000000LL;
	while (l < r) {
		long long m = (l + r) / 2, c = 0;
		@
		if (c >= need) r = m;
		else l = m + 1;
	}
	return l;
}`, 'for (int x : t) c += (m + x - 1) / x;', 'for (int x : t) c += m / x;', [['two robots', [2, 3], 5], ['one robot', [7], 3], ['one cookie', [9, 4], 1], ['one slow robot', [1000000], 1000000], ['equal robots', [5, 5], 4]], (t, n) => { let [l, r] = [0, 1e12]; while (l < r) { const m = Math.floor((l + r) / 2); if (sum(t.map((x) => Math.floor(m / x))) >= n) r = m; else l = m + 1 } return l }),
  fix('count-the-clones', 'Count the clones', 'Binary search', 0, 'The list `a` is sorted. Return how many times `x` is in it.', ['a has 0 to 1000 numbers, each from 1 to 100', 'x is from 1 to 100', sorted('a')],
    `int clones(vector<int> a, int x) {
	auto l = lower_bound(a.begin(), a.end(), x);
	@
	return r - l;
}`, 'auto r = lower_bound(a.begin(), a.end(), x);', 'auto r = upper_bound(a.begin(), a.end(), x);', [['two clones', [1, 4, 4, 6], 4], ['not there', [1, 4, 6], 5], ['an empty list', [], 3], ['all clones', [2, 2, 2], 2]], (a, x) => a.filter((y) => y === x).length),
  fix('nearest-shelter', 'Nearest shelter', 'Binary search', 2, 'The shelters are at the places in `s`, sorted. You are at `x`. Return the distance to the nearest shelter.', ['s has 1 to 1000 numbers, each from 0 to 1000000', 'x is from 0 to 1000000', sorted('s')],
    `int nearest(vector<int> s, int x) {
	int i = lower_bound(s.begin(), s.end(), x) - s.begin();
	int best = 1e9;
	if (i < (int)s.size()) best = s[i] - x;
	@
	return best;
}`, 'if (i > 1) best = min(best, x - s[i - 1]);', 'if (i > 0) best = min(best, x - s[i - 1]);', [['between two shelters', [1, 6, 20], 9], ['right at a shelter', [3, 8], 8], ['after the last one', [2, 5], 11], ['before the first one', [7, 9], 0], ['one shelter behind you', [4, 90], 6]], (s, x) => Math.min(...s.map((y) => Math.abs(y - x)))),
  fix('middle-room', 'Middle room', 'Binary search', 0, 'You search the rooms from number `l` to number `r`. Return the number of the middle room. If there are two in the middle, return the smaller number.', ['l is from 0 to 2000000000', 'r is from 0 to 2000000000', ['l is at most r', (l, r) => l <= r]],
    `int middle(int l, int r) {
	@
}`, 'return (l + r) / 2;', 'return l + (r - l) / 2;', [['five rooms', 3, 7], ['two rooms', 4, 5], ['one room', 9, 9], ['very large room numbers', 1999999990, 2000000000], ['all rooms', 0, 2000000000]], (l, r) => Math.floor((l + r) / 2)),
]
