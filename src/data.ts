export const languages = ['JavaScript', 'TypeScript', 'Python', 'Java', 'C', 'C++', 'HTML', 'CSS', 'SQL', 'JSON', 'Bash'] as const
export type Language = typeof languages[number]
export interface Snippet {
  id: string
  title: string
  description: string
  language: Language
  categories: string[]
  tags: string[]
  code: string
  favorite: boolean
  createdAt: string
  updatedAt: string
}
export const STORAGE_KEY = 'codevault.snippets.v1'
export const THEME_KEY = 'codevault.theme.v1'
const sample = (id: string, title: string, description: string, language: Language, categories: string[], tags: string[], code: string, favorite: boolean, createdAt: string): Snippet =>
  ({ id, title, description, language, categories, tags, code, favorite, createdAt, updatedAt: createdAt })
export const samples: Snippet[] = [
  sample('sample-1', 'Debounce function', 'Delay execution until a series of events has stopped.', 'JavaScript', ['Utilities'], ['functions', 'performance'], `function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`, true, '2025-05-18T12:00:00Z'),
  sample('sample-2', 'Fetch with async/await', 'A reusable helper for fetching JSON from an API.', 'TypeScript', ['API'], ['fetch', 'async'], `async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Request failed');
  return response.json() as Promise<T>;
}`, false, '2025-05-16T12:00:00Z'),
  sample('sample-3', 'Read a CSV file', 'Load rows from a CSV file using the standard library.', 'Python', ['Data'], ['csv', 'files'], `import csv

with open("data.csv", newline="") as file:
    rows = list(csv.DictReader(file))

print(rows[:3])`, true, '2025-05-14T12:00:00Z'),
  sample('sample-4', 'Flexbox centering', 'Center content on both axes with a simple flex layout.', 'CSS', ['UI'], ['layout', 'css'], `.center {
  display: flex;
  align-items: center;
  justify-content: center;
}`, false, '2025-05-12T12:00:00Z'),
  sample('sample-5', 'Group records by status', 'Count records in each status using a grouped query.', 'SQL', ['Data'], ['query'], `SELECT status, COUNT(*) AS total
FROM tasks
GROUP BY status
ORDER BY total DESC;`, false, '2025-05-10T12:00:00Z')
]
export function validateBackup(value: unknown): Snippet[] {
  if (!Array.isArray(value)) throw new Error('Backup must contain an array of snippets.')
  const ids = new Set<string>()
  return value.map((item: unknown) => {
    if (!item || typeof item !== 'object') throw new Error('Invalid snippet in backup.')
    const s = item as Record<string, unknown>
    if (typeof s.id !== 'string' || !s.id || ids.has(s.id) ||
      typeof s.title !== 'string' || !s.title.trim() || typeof s.description !== 'string' ||
      !languages.includes(s.language as Language) || typeof s.code !== 'string' ||
      !Array.isArray(s.categories) || !s.categories.every(x => typeof x === 'string') ||
      !Array.isArray(s.tags) || !s.tags.every(x => typeof x === 'string') ||
      typeof s.favorite !== 'boolean' || typeof s.createdAt !== 'string' ||
      typeof s.updatedAt !== 'string' || !Number.isFinite(Date.parse(s.createdAt)) ||
      !Number.isFinite(Date.parse(s.updatedAt))) throw new Error('Backup contains an invalid or duplicate snippet.')
    ids.add(s.id)
    return s as unknown as Snippet
  })
}
export interface Filters { query: string; language: string; category: string; favorites: boolean; sort: 'newest' | 'oldest' }
export function filterSnippets(items: Snippet[], f: Filters): Snippet[] {
  const q = f.query.trim().toLowerCase()
  return items.filter(s => (!q || (s.title + ' ' + s.description).toLowerCase().includes(q)) &&
    (!f.language || s.language === f.language) && (!f.category || s.categories.includes(f.category)) &&
    (!f.favorites || s.favorite)).sort((a, b) => (Date.parse(a.createdAt) - Date.parse(b.createdAt)) * (f.sort === 'newest' ? -1 : 1))
}
