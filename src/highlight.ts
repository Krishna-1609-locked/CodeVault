import Prism from 'prismjs'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-c'
import 'prismjs/components/prism-cpp'
import 'prismjs/components/prism-sql'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-bash'
import type { Language } from './data'
const keys: Record<Language, string> = {
  JavaScript: 'javascript', TypeScript: 'typescript', Python: 'python', Java: 'java',
  C: 'c', 'C++': 'cpp', HTML: 'markup', CSS: 'css', SQL: 'sql', JSON: 'json', Bash: 'bash'
}
export function highlight(code: string, language: Language): string {
  const grammar = Prism.languages[keys[language]]
  return grammar ? Prism.highlight(code, grammar, keys[language]) : code.replace(/&/g, '&amp;').replace(/</g, '&lt;')
}
