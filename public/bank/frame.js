// C++
const get = {
  string: 'void take(string& s) {\n\tint n;\n\tcin >> n;\n\tcin.get();\n\ts.resize(n);\n\tcin.read(s.data(), n);\n}\n',
  char: 'void take(char& c) {\n\tcin.get();\n\tcin.get(c);\n}\n',
  bool: 'void take(bool& b) {\n\tcin >> b;\n}\n',
  int: 'void take(int& x) {\n\tcin >> x;\n}\n',
  'long long': 'void take(long long& x) {\n\tcin >> x;\n}\n',
  vector: 'template <class T> void take(vector<T>& a) {\n\tint n;\n\tcin >> n;\n\ta.resize(n);\n\tfor (auto& x : a) take(x);\n}\n',
}
const put = {
  string: 'void give(const string& s) {\n\tcout << \'"\' << s << \'"\';\n}\n',
  char: "void give(char c) {\n\tcout << '\\'' << c << '\\'';\n}\n",
  bool: 'void give(bool b) {\n\tcout << (b ? "true" : "false");\n}\n',
  int: 'void give(int x) {\n\tcout << x;\n}\n',
  'long long': 'void give(long long x) {\n\tcout << x;\n}\n',
  vector: 'template <class T> void give(const vector<T>& a) {\n\tcout << \'{\';\n\tfor (int i = 0; i < (int)a.size(); i++) {\n\t\tif (i) cout << ", ";\n\t\tgive(a[i]);\n\t}\n\tcout << \'}\';\n}\n',
}
const inner = (t) => t.replaceAll('vector<', '').replaceAll('>', '')
const tools = (table, types) => {
  const need = [...new Set(types.map(inner)), ...(types.some((t) => t.startsWith('vector')) ? ['vector'] : [])]
  return need.map((t) => table[t]).join('')
}
const main = ({ fn, args, ret }) => `namespace game {
${tools(get, args.map((a) => a[0]))}${tools(put, [ret])}}
int main() {
${args.map(([t], i) => `\t${t} a${i};\n\tgame::take(a${i});\n`).join('')}\tauto got = ${fn}(${args.map((_, i) => 'a' + i).join(', ')});
\tcout << "\\n@@\\n";
\tgame::give(got);
}`

// Text
const send = (t, x) => {
  if (t.startsWith('vector')) return [x.length, ...x.map((y) => send(t.slice(7, -1), y))].join(' ')
  if (t === 'string') return x.length + ' ' + x
  return t === 'bool' ? String(+x) : String(x)
}
const text = (t, x) => {
  if (t.startsWith('vector')) return '{' + x.map((y) => text(t.slice(7, -1), y)).join(', ') + '}'
  if (t === 'string') return `"${x}"`
  return t === 'char' ? `'${x}'` : String(x)
}
const split = (t, s) => {
  if (t === 'vector<vector<int>>') return s.replaceAll('}, {', '},\n {')
  const rows = s.slice(1, -1).split(', ')
  const grid = t === 'vector<string>' && rows.length > 1 && rows[0].length > 4 && rows.every((x) => x.length === rows[0].length)
  return grid ? s.replaceAll('", "', '",\n "') : s
}

// Task
export function frame(task, code) {
  const head = `${task.ret} ${task.fn}(${task.args.map((a) => a.join(' ')).join(', ')}) {`
  const solve = (d) => split(task.ret, text(task.ret, task.solve(...structuredClone(d))))
  return {
    start: code || head + '\n\t\n}',
    main: main(task),
    given: '',
    plain: true,
    cases: () => task.cases.map(([note, data]) => ({ note, data })),
    input: (d) => d.map((x, i) => send(task.args[i][0], x)).join('\n') + '\n',
    show(d) {
      const all = d.map((x, i) => `${task.args[i][1]} = ${split(task.args[i][0], text(task.args[i][0], x))}`)
      return all.join(all.some((x) => x.includes('\n')) ? ',\n' : ', ')
    },
    read: (out) => split(task.ret, out.trim()),
    solve,
    good: (d, got) => got === solve(d),
  }
}
