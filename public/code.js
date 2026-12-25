const types = 'vector string map set pair queue stack deque priority_queue unordered_map unordered_set multiset array'
const calls =
  'sort reverse max min abs swap count find lower_bound upper_bound max_element min_element accumulate iota unique next_permutation to_string stoi stoll make_pair gcd lcm isdigit isalpha islower isupper tolower toupper getline cin cout endl fill binary_search is_sorted sqrt pow'
const words = 'long const auto bool char double int void struct return break continue true false using namespace INT_MAX LLONG_MAX'
const members =
  'push_back pop_back size empty begin end rbegin rend clear insert erase find count push pop top front back first second substr resize length contains lower_bound upper_bound'
const snippets = {
  fori: ['for i from 0 to n', 'for (int i = 0; i < ${1:n}; i++) {\n\t$0\n}'],
  forj: ['for j from 0 to m', 'for (int j = 0; j < ${1:m}; j++) {\n\t$0\n}'],
  forx: ['for each x', 'for (${1:auto} ${2:x} : ${3:a}) {\n\t$0\n}'],
  readn: ['read n', 'int ${1:n};\ncin >> $1;\n$0'],
  readv: ['read n numbers', 'vector<int> ${1:a}(${2:n});\nfor (int &x : $1) cin >> x;\n$0'],
  yesno: ['print YES or NO', 'cout << (${1:ok} ? "YES" : "NO") << \'\\n\';$0'],
  while: ['while loop', 'while (${1:true}) {\n\t$0\n}'],
  if: ['if', 'if (${1:x}) {\n\t$0\n}'],
}
let loading, m

// Suggestions
function suggest(model, at) {
  const word = model.getWordUntilPosition(at)
  const range = {
    startLineNumber: at.lineNumber,
    endLineNumber: at.lineNumber,
    startColumn: word.startColumn,
    endColumn: word.endColumn,
  }
  const kind = m.languages.CompletionItemKind
  const list = (text, kind) => text.split(' ').map((label) => ({ label, kind, insertText: label, range }))
  const before = model.getLineContent(at.lineNumber).slice(0, word.startColumn - 1)
  if (/(\.|->)$/.test(before)) return { suggestions: /\d\.$/.test(before) ? [] : list(members, kind.Method) }
  const own = [...new Set(model.getValue().match(/[a-z_]\w*/gi))].filter((x) => x !== word.word)
  const known = new Set([types, calls, words].join(' ').split(' '))
  return {
    suggestions: [
      ...Object.entries(snippets).map(([label, [detail, insertText]]) => ({
        label,
        detail,
        insertText,
        range,
        kind: kind.Snippet,
        insertTextRules: m.languages.CompletionItemInsertTextRule.InsertAsSnippet,
      })),
      ...list(types, kind.Class),
      ...list(calls, kind.Function),
      ...list(words, kind.Keyword),
      ...own
        .filter((x) => !known.has(x) && !snippets[x])
        .map((label) => ({ label, kind: kind.Variable, insertText: label, range })),
    ],
  }
}

// Load
export function load() {
  loading ??= (async () => {
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = '/monaco/editor.css'
    document.head.append(css)
    self.MonacoEnvironment = { getWorker: () => new Worker('/monaco/worker.js') }
    m = await import('/monaco/editor.js')
    m.languages.registerCompletionItemProvider('cpp', { triggerCharacters: ['.', '>'], provideCompletionItems: suggest })
  })()
  return loading
}

// Editor
export function edit(box, value, { run, change }) {
  const ed = m.editor.create(box, {
    value,
    language: 'cpp',
    theme: 'vs-dark',
    automaticLayout: true,
    fontSize: 15,
    tabSize: 4,
    insertSpaces: false,
    detectIndentation: false,
    minimap: { enabled: false },
    stickyScroll: { enabled: false },
    scrollBeyondLastLine: false,
    fixedOverflowWidgets: true,
    wordBasedSuggestions: 'off',
    padding: { top: 10 },
    lineNumbersMinChars: 3,
    ariaLabel: 'Your code',
  })
  ed.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Enter, run)
  ed.onDidChangeModelContent(() => change(ed.getValue()))
  return ed
}
export function mark(ed, log) {
  const model = ed.getModel()
  const marks = [...log.matchAll(/^(?:main\.cpp|code):(\d+):(\d+): (?:fatal )?(error|warning): (.*)$/gm)].map(
    ([, line, column, kind, message]) => {
      const row = Math.min(+line, model.getLineCount())
      const word = model.getWordAtPosition({ lineNumber: row, column: +column })
      return {
        startLineNumber: row,
        endLineNumber: row,
        startColumn: +column,
        endColumn: word ? word.endColumn : +column + 1,
        message,
        severity: m.MarkerSeverity[kind === 'error' ? 'Error' : 'Warning'],
      }
    },
  )
  m.editor.setModelMarkers(model, 'clang', marks)
}
