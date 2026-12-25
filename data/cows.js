const head = '#include <bits/stdc++.h>\nusing namespace std;\n'
const validator = `#include "testlib.h"
int main(int argc, char **argv) {
    registerValidation(argc, argv);
    inf.readToken("[LR]{1,1000000}", "s");
    inf.readEoln();
    inf.readEof();
}
`
const generators = [
  {
    name: 'rand',
    source: `#include "testlib.h"
using namespace std;
int main(int argc, char **argv) {
    registerGen(argc, argv, 1);
    int n = atoi(argv[1]);
    string s(n, 'L');
    for (char &c : s) if (rnd.next(2)) c = 'R';
    cout << s << endl;
}
`,
  },
  {
    name: 'blocks',
    source: `#include "testlib.h"
using namespace std;
int main(int argc, char **argv) {
    registerGen(argc, argv, 1);
    string s;
    for (int i = 1; i + 2 < argc; i += 3) {
        int count = atoi(argv[i + 1]);
        for (int j = 0; j < count; j++) s += argv[i];
        if (string(argv[i + 2]) == "end") break;
    }
    cout << s << endl;
}
`,
  },
]
const script = `rand 63 1
rand 807 2
blocks R 50000 then L 50000 end
blocks LR 500000 end
rand 999983 3
blocks L 999998 then RL 1 end`
const small = ['L', 'RR', 'LR', 'RRL', 'RLLLR', 'LRRLLRL', 'RLRLRLL', 'LLLRRLLRRR', 'RRRRLLLLR', 'LRRRRLLLRLL']
const input = 'The only line contains a string of $n$ characters ($1 \\le n \\le 10^6$). Each character is `L` or `R`.'

const ratings = { '000': 800, '001': 1200, '002': 2100 }
const cow = (code, name, cows, legend, output, samples, solution) => ({
  code,
  name,
  rating: ratings[code],
  cows,
  legend,
  input,
  output,
  samples: samples.map(([input, explain]) => ({ input, explain })),
  small,
  generators,
  script,
  validator,
  solution: head + solution,
})

export const cows = [
  cow(
    '000',
    'Count Right',
    'RRLLR',
    'A line of cows is represented by a string of `L` and `R` characters.\n\nHow many cows face right?',
    'Print one integer, the number of cows facing right.',
    [
      ['RRLLR', 'Cows $1$, $2$ and $5$ face right.'],
      ['L', 'The only cow faces left.'],
      ['RRR', 'All three cows face right.'],
    ],
    `int main(){
    string s; cin >> s;
    cout << count(s.begin(), s.end(), 'R') << '\\n';
}`,
  ),
  cow(
    '001',
    'Cow Lineup',
    'RRLLRR',
    'Farmer John has $n$ cows standing in a line. Each cow faces either left (`L`) or right (`R`).\n\nThe *happiness* of the line is the number of adjacent pairs of cows facing different directions.\n\nFarmer John may choose one contiguous segment of the line and reverse the order of the cows in it. Each cow keeps facing the same direction. He may also leave the line unchanged.\n\nWhat is the maximum happiness he can achieve?',
    'Print one integer, the maximum possible happiness of the line.',
    [
      ['RRLLRR', 'Reverse cows $2$ to $3$. The line becomes `RLRLRR`, which has $4$ pairs facing different directions.'],
      ['LLLLL', 'All cows face left, so no pair can ever differ.'],
      ['LRLRLR', 'Every adjacent pair already differs. Leave the line unchanged.'],
      ['RRRLLL', 'Reverse cows $2$ to $5$. The line becomes `RLLRRL`, which has happiness $3$.'],
      ['RLLR', 'Reverse cows $1$ to $2$. The line becomes `LRLR`, which has happiness $3$.'],
    ],
    `int main(){
    string s; cin >> s;
    int n = s.size(), h = 0, best = 0;
    set<pair<char,char>> seen;
    for (int i = 1; i < n; i++) {
        char a = s[i-1], b = s[i];
        int old = a != b;
        h += old;
        best = max({best, (s[0] != b) - old, (a != s[n-1]) - old});
        for (auto [c, d] : seen) best = max(best, (c != a) + (d != b) - old - (c != d));
        seen.insert({a, b});
    }
    cout << h + best << '\\n';
}`,
  ),
  cow(
    '002',
    'Cow Traffic',
    'RRRLL',
    'A line of $n$ cows stands on a narrow path. Each cow faces either left (`L`) or right (`R`).\n\nEvery second, each adjacent pair of cows facing one another swaps places. In other words, every occurrence of `RL` becomes `LR`. All swaps happen simultaneously.\n\nA pair formed during a swap must wait until the next second to move.\n\nHow many seconds pass before no more swaps are possible?',
    'Print one integer, the number of seconds until the line stops changing. If no cow can move at the start, print $0$.',
    [
      ['RRRLL', 'The line changes as `RRRLL` → `RRLRL` → `RLRLR` → `LRLRR` → `LLRRR`.'],
      ['LLRR', 'No two cows face one another.'],
      ['RL', 'The two cows swap once.'],
      ['RLLL', 'The cow facing right passes one cow each second.'],
      ['RRLL', 'The line changes as `RRLL` → `RLRL` → `LRLR` → `LLRR`.'],
      ['RLRL', 'The line changes as `RLRL` → `LRLR` → `LLRR`.'],
    ],
    `int main(){
    string s; cin >> s;
    int t = 0, r = 0;
    for (char c : s) {
        if (c == 'R') r++;
        else if (r) t = max(t + 1, r);
    }
    cout << t << '\\n';
}`,
  ),
]
