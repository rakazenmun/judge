import {flight} from './flight.js'
export const problems = [
  {
    id: '001',
    name: 'Cow Lineup',
    lines: [
      'Farmer John has <i>n</i> cows standing in a line. Each cow faces either left (<code>L</code>) or right (<code>R</code>).',
      'The <em>happiness</em> of the line is the number of adjacent pairs of cows facing different directions.',
      'Farmer John may choose one contiguous segment of the line and reverse the order of the cows in it. Each cow keeps facing the same direction. He may also leave the line unchanged.',
      'What is the maximum happiness he can achieve?',
    ],
    output: 'Print one integer, the maximum possible happiness of the line.',
    samples: [
      ['RRLLRR', 4],
      ['LLLLL', 0],
      ['LRLRLR', 5],
      ['RRRLLL', 3],
      ['RLLR', 3],
    ],
  },
  {
    id: '002',
    name: 'Cow Traffic',
    lines: [
      'A line of <i>n</i> cows stands on a narrow path. Each cow faces either left (<code>L</code>) or right (<code>R</code>).',
      'Every second, each adjacent pair of cows facing one another swaps places. In other words, every occurrence of <code>RL</code> becomes <code>LR</code>. All swaps happen simultaneously.',
      'A pair formed during a swap must wait until the next second to move.',
      'How many seconds pass before no more swaps are possible?',
    ],
    output:
      'Print one integer, the number of seconds until the line stops changing. If no cow can move at the start, print 0.',
    samples: [
      ['RRRLL', 4],
      ['LLRR', 0],
      ['RL', 1],
      ['RLLL', 3],
      ['RRLL', 3],
      ['RLRL', 2],
    ],
  },
  {
    id: '000',
    name: 'Count Right',
    lines: [
      'A line of cows is represented by a string of <code>L</code> and <code>R</code> characters.',
      'How many cows face right? For example, <code>RRLLR</code> has three right-facing cows.',
    ],
    output: 'Print a single integer, the number of occurrences of R.',
    samples: [
      ['RRLLR', 3],
      ['L', 0],
      ['RRR', 3],
    ],
  },
  ...flight.tasks,
]
export const sampleSource = `#include <iostream>
#include <string>
int main() {
    std::string s;
    std::cin >> s;
    int right = 0;
    for (char c : s) if (c == 'R') ++right;
    std::cout << right << std::endl;
}
`
export function companion(p, origin) {
  return {
    name: p.id + ' - ' + p.name,
    group: 'WNBase Judge',
    url: origin + '/problem/' + p.id,
    interactive: false,
    memoryLimit: 256,
    timeLimit: 2000,
    tests: p.samples.map(([s, a]) => ({ input: s + '\n', output: a + '\n' })),
    testType: 'single',
    input: { type: 'stdin' },
    output: { type: 'stdout' },
    languages: { java: { mainClass: 'Main', taskClass: 'Cow' + p.id } },
    batch: { id: crypto.randomUUID(), size: 1 },
  }
}
