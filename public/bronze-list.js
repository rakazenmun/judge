// Module order and lesson links: https://usaco.guide/bronze
// Each problem is [Codeforces ID, title, rating, optional practice focus].
export const modules = [
  {
    group: 'Getting Started', slug: 'time-comp',
    title: 'Time Complexity',
    goal: 'Estimate the work before you code.',
    problems: [
      ['318A', 'Even Odds', 900, 'Skip a huge sequence'],
      ['1272C', 'Yet Another Broken Keyboard', 1200, 'Count substrings without listing them'],
    ],
  },
  {
    slug: 'intro-ds',
    title: 'Introduction to Data Structures',
    goal: 'Choose what each index represents.',
    problems: [
      ['136A', 'Presents', 800, 'Reverse a mapping'],
      ['490A', 'Team Olympiad', 800, 'Group original indices'],
    ],
  },
  {
    slug: 'simulation',
    title: 'Simulation',
    goal: 'Keep the state consistent from one step to the next.',
    problems: [
      ['266B', 'Queue at the School', 800, 'Simultaneous swaps'],
      ['339B', 'Xenia and Ringroad', 1000, 'Wraparound movement'],
      ['1676D', 'X-Sum', 1000, 'Diagonal walks'],
    ],
  },
  {
    group: 'Complete Search', slug: 'intro-complete',
    title: 'Basic Complete Search',
    goal: 'Shrink the candidate set until you can check every option.',
    problems: [
      ['1520B', 'Ordinary Numbers', 800, 'Generate repeated digits'],
      ['1598B', 'Groups', 1000, 'Enumerate pairs of days'],
      ['1692F', '3SUM', 1300, 'Bounded triples with duplicates'],
    ],
  },
  {
    slug: 'complete-rec',
    title: 'Complete Search with Recursion',
    goal: 'Use recursive calls for each choice. Try these without bitmasks or next_permutation first.',
    problems: [
      ['1829D', 'Gold Rush', 1000, 'Branch on pile sizes'],
      ['1097B', 'Petr and a Combination Lock', 1200, 'Choose a direction at every turn'],
      ['96B', 'Lucky Numbers (easy)', 1300, 'Build numbers one digit at a time'],
      ['476B', 'Dreamoon and WiFi', 1300, 'Count successful paths'],
      ['550B', 'Preparing Olympiad', 1400, 'Include or skip each problem'],
      ['124B', 'Permutations', 1400, 'Backtrack over column orders'],
    ],
  },
  {
    group: 'Sorting & Sets', slug: 'intro-sorting',
    title: 'Introduction to Sorting',
    goal: 'Use order to expose a relationship.',
    problems: [
      ['405A', 'Gravity Flip', 900, 'Rearrange column heights'],
      ['1622B', 'Berland Music', 1000, 'Rank by two keys'],
      ['492B', 'Vanya and Lanterns', 1200, 'Inspect adjacent gaps and endpoints'],
    ],
  },
  {
    slug: 'intro-sets',
    title: 'Introduction to Sets & Maps',
    goal: 'Decide what information each key should remember.',
    problems: [
      ['1722C', 'Word Game', 800, 'Word frequencies'],
      ['1702C', 'Train and Queries', 1100, 'First and last positions'],
      ['4C', 'Registration system', 1300, 'Allocate unique suffixes'],
    ],
  },
  {
    group: 'Additional', slug: 'casework',
    title: 'Casework',
    goal: 'Find a short list of cases and check that it covers every input.',
    problems: [
      ['1538A', 'Stone Game', 800, 'Compare ways to remove both ends'],
      ['1352B', 'Same Parity Summands', 1200, 'Separate parity cases'],
      ['1512C', 'A-B Palindrome', 1200, 'Resolve mirrored pairs and the center'],
    ],
  },
  {
    slug: 'intro-greedy',
    title: 'Introduction to Greedy Algorithms',
    goal: 'Explain why your next choice leaves a valid path forward.',
    problems: [
      ['160A', 'Twins', 900, 'Minimize the number of coins'],
      ['230A', 'Dragons', 1000, 'Order feasible fights'],
      ['545D', 'Queue', 1300, 'Choose who can wait'],
    ],
  },
  {
    slug: 'intro-graphs',
    title: 'Introduction to Graphs',
    goal: 'Identify the vertices and the rule that connects them.',
    problems: [
      ['115A', 'Party', 900, 'Follow parent chains'],
      ['1829E', 'The Lakes', 1100, 'Sum connected cells'],
      ['217A', 'Ice Skating', 1200, 'Connect points by shared coordinates'],
    ],
  },
  {
    slug: 'rect-geo',
    title: 'Rectangle Geometry',
    goal: 'Draw the boundary and label the coordinates that determine it.',
    problems: [
      ['14A', 'Letter', 800, 'Find a bounding box'],
      ['1740B', 'Jumbo Extra Cheese 2', 800, 'Compare rectangle orientations'],
      ['1620B', 'Triangles on a Rectangle', 1000, 'Use side lengths as heights'],
    ],
  },
  {
    slug: 'ad-hoc',
    title: 'Ad Hoc Problems',
    goal: 'Try a few small inputs and look for a pattern you can prove.',
    problems: [
      ['1607B', 'Odd Grasshopper', 900, 'Find a repeating jump pattern'],
      ['1811C', 'Restore the Array', 1100, 'Reconstruct from neighboring constraints'],
      ['1800D', 'Remove Two Letters', 1200, 'Compare overlapping deletions'],
    ],
  },
  {
    group: 'Conclusion', slug: 'bronze-conclusion',
    title: 'Additional Practice for USACO Bronze',
    goal: 'Try all three without opening the focus notes. Pick the approach yourself.',
    problems: [
      ['1490B', 'Balanced Remainders', 1000, 'Balance three remainder counts'],
      ['1343C', 'Alternating Subsequence', 1200, 'Optimize within sign runs'],
      ['1553B', 'Reverse String', 1300, 'Search paths with one direction change'],
    ],
  },
]
