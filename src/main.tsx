import React, { useEffect, useId, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard, Files, Star, FolderOpen, Settings, Terminal, Plus, Search, Code2,
  Layers3, ChevronDown, ArrowUpRight, Copy, Check, Pencil, Trash2, X, Sun, Moon,
  Database, Menu, Download, Upload, PanelTop, SlidersHorizontal, Clock3, Tag
} from 'lucide-react'
import { languages, samples, STORAGE_KEY, THEME_KEY, validateBackup, filterSnippets, type Snippet, type Language, type Filters } from './data'
import { highlight } from './highlight'
import './style.css'

type Page = 'Dashboard' | 'All Snippets' | 'Favorites' | 'Categories' | 'Settings'
const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard }, { label: 'All Snippets', icon: Files },
  { label: 'Favorites', icon: Star }, { label: 'Categories', icon: FolderOpen }, { label: 'Settings', icon: Settings }
] as const
const initialFilters: Filters = { query: '', language: '', category: '', favorites: false, sort: 'newest' }
const RECOVERY_KEY = 'codevault.recovery.v1'
function readRecovery(): Snippet[] {
  try { return validateBackup(JSON.parse(localStorage.getItem(RECOVERY_KEY) ?? '[]')) } catch { return [] }
}
function readInitial(): { items: Snippet[]; warning: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return { items: samples, warning: '' }
    return { items: validateBackup(JSON.parse(raw)), warning: '' }
  } catch { return { items: [], warning: 'Stored snippets could not be read. Existing storage has been left untouched.' } }
}
function readTheme(): 'light' | 'dark' {
  try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light' } catch { return 'light' }
}
function names(value: string): string[] {
  return [...new Set(value.split(',').map(s => s.trim()).filter(Boolean))]
}
function CodeBlock({ code, language, preview = false }: { code: string; language: Language; preview?: boolean }) {
  const display = preview ? code.split('\n').slice(0, 4).join('\n') : code
  return <pre className={'code-block ' + (preview ? 'preview' : '')}><code dangerouslySetInnerHTML={{ __html: highlight(display, language) }} /></pre>
}
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  useEffect(() => { const d = ref.current; d?.showModal(); d?.querySelector<HTMLInputElement>('input:not([type="checkbox"])')?.focus(); return () => d?.close() }, [])
  return <dialog ref={ref} aria-labelledby={headingId} className="modal" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="modal-inner"><div className="modal-heading"><h2 id={headingId}>{title}</h2><button className="icon-btn" aria-label="Close dialog" onClick={onClose}><X size={19}/></button></div>{children}</div>
  </dialog>
}
function Editor({ item, onClose, onSave }: { item: Snippet | null; onClose: () => void; onSave: (s: Snippet) => void }) {
  const [title, setTitle] = useState(item?.title ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [language, setLanguage] = useState<Language>(item?.language ?? 'JavaScript')
  const [categories, setCategories] = useState(item?.categories.join(', ') ?? '')
  const [tags, setTags] = useState(item?.tags.join(', ') ?? '')
  const [code, setCode] = useState(item?.code ?? '')
  const [favorite, setFavorite] = useState(item?.favorite ?? false)
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !code.trim()) return
    const now = new Date().toISOString()
    onSave({ id: item?.id ?? crypto.randomUUID(), title: title.trim(), description: description.trim(), language,
      categories: names(categories), tags: names(tags), code, favorite, createdAt: item?.createdAt ?? now, updatedAt: now })
  }
  return <Modal title={item ? 'Edit snippet' : 'Create a snippet'} onClose={onClose}>
    <form onSubmit={submit} className="editor">
      <label>Title<input autoFocus required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Array deduplication" /></label>
      <label>Description<textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="What does this snippet do?" rows={2}/></label>
      <div className="form-grid"><label>Language<select value={language} onChange={e => setLanguage(e.target.value as Language)}>{languages.map(l => <option key={l}>{l}</option>)}</select></label>
      <label>Categories<input value={categories} onChange={e => setCategories(e.target.value)} placeholder="Utilities, UI"/></label></div>
      <label>Tags<input value={tags} onChange={e => setTags(e.target.value)} placeholder="functions, reusable"/></label>
      <label>Code<textarea className="code-input" required value={code} onChange={e => setCode(e.target.value)} placeholder="Paste your code here…" rows={7} spellCheck={false}/></label>
      <label className="checkbox"><input type="checkbox" checked={favorite} onChange={e => setFavorite(e.target.checked)}/> Mark as favorite</label>
      <div className="modal-actions"><button type="button" className="btn" onClick={onClose}>Cancel</button><button className="btn primary" type="submit">{item ? 'Save changes' : 'Create snippet'}</button></div>
    </form>
  </Modal>
}
function langClass(l: Language) {
  return ({ JavaScript: 'yellow', TypeScript: 'blue', Python: 'purple', CSS: 'pink', SQL: 'teal' } as Partial<Record<Language, string>>)[l] ?? 'blue'
}
function SnippetCard({ item, onOpen, onFavorite, onCopy }: { item: Snippet; onOpen: () => void; onFavorite: () => void; onCopy: () => void }) {
  return <article className="snippet-card">
    <div className="card-top"><span className={'language-pill ' + langClass(item.language)}><span className="lang-dot"/>{item.language}</span>
      <button className={'icon-btn favorite ' + (item.favorite ? 'selected' : '')} onClick={onFavorite} aria-label={item.favorite ? 'Remove from favorites' : 'Add to favorites'}><Star size={18} fill={item.favorite ? 'currentColor' : 'none'}/></button></div>
    <button className="card-title" onClick={onOpen}>{item.title}<ArrowUpRight size={17}/></button>
    <p className="card-description">{item.description || 'No description added.'}</p>
    <button className="preview-button" onClick={onOpen} aria-label={'View ' + item.title}><CodeBlock code={item.code} language={item.language} preview /></button>
    <div className="card-footer"><span className="category-label"><FolderOpen size={14}/>{item.categories[0] ?? 'Uncategorized'}</span>
      <button className="icon-btn" onClick={onCopy} aria-label={'Copy ' + item.title}><Copy size={16}/></button></div>
  </article>
}
function App() {
  const [initial] = useState(readInitial)
  const [items, setItems] = useState<Snippet[]>(initial.items)
  const [storageWarning, setStorageWarning] = useState(initial.warning)
  const [storageBlocked, setStorageBlocked] = useState(Boolean(initial.warning))
  const [recovery, setRecovery] = useState<Snippet[]>(readRecovery)
  const [theme, setTheme] = useState(readTheme)
  const [page, setPage] = useState<Page>('Dashboard')
  const [filters, setFilters] = useState<Filters>(initialFilters)
  const [editor, setEditor] = useState<Snippet | 'new' | null>(null)
  const [view, setView] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<{ kind: 'delete'; id: string } | { kind: 'clear' } | { kind: 'purge' } | null>(null)
  const [toast, setToast] = useState('')
  const [menu, setMenu] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  function notify(message: string) {
    setToast(message)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 3500)
  }
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(THEME_KEY, theme) } catch { setStorageWarning('Theme preference could not be saved to local storage.') }
  }, [theme])
  useEffect(() => {
    if (storageBlocked) return
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) }
    catch { setStorageWarning('Local storage is unavailable or full. Changes may be lost on refresh.') }
  }, [items, storageBlocked])
  useEffect(() => {
    try { localStorage.setItem(RECOVERY_KEY, JSON.stringify(recovery)) }
    catch { setStorageWarning('Recovery data could not be saved to local storage.') }
  }, [recovery])
  function restore() {
    setItems(old => [...recovery.filter(s => !old.some(x => x.id === s.id)), ...old])
    setRecovery([]); notify('Deleted snippets restored')
  }
  function navigate(next: Page) {
    setPage(next); setFilters(initialFilters); setMenu(false)
  }
  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) { setFilters(f => ({ ...f, [key]: value })) }
  function save(item: Snippet) {
    const exists = items.some(s => s.id === item.id)
    setItems(old => exists ? old.map(s => s.id === item.id ? item : s) : [item, ...old])
    setEditor(null); notify(exists ? 'Snippet updated' : 'Snippet created')
  }
  function favorite(id: string) {
    const item = items.find(s => s.id === id)
    setItems(old => old.map(s => s.id === id ? { ...s, favorite: !s.favorite } : s))
    notify(item?.favorite ? 'Removed from favorites' : 'Added to favorites')
  }
  async function copy(code: string) {
    try { await navigator.clipboard.writeText(code); notify('Code copied to clipboard') }
    catch { notify('Could not access clipboard. Open the snippet to select its code.') }
  }
  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = 'codevault-backup.json'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000); notify('Backup exported')
  }
  async function importData(file?: File) {
    if (!file) return
    try {
      const incoming = validateBackup(JSON.parse(await file.text()))
      const existing = new Set(items.map(s => s.id))
      const added = incoming.filter(s => !existing.has(s.id))
      setItems(old => [...added, ...old])
      notify(`Imported ${added.length} snippets; ${incoming.length - added.length} duplicates skipped`)
    } catch (error) { notify(error instanceof Error ? 'Import failed: ' + error.message : 'Import failed') }
    if (fileRef.current) fileRef.current.value = ''
  }
  const categories = [...new Set(items.flatMap(s => s.categories))].sort()
  const visible = filterSnippets(items, { ...filters, favorites: page === 'Favorites' })
  const shown = page === 'Dashboard' ? visible.slice(0, 4) : visible
  const current = items.find(s => s.id === view)
  const counts = [items.length, items.filter(s => s.favorite).length, new Set(items.map(s => s.language)).size]
  const descriptions: Record<Page, string> = {
    Dashboard: 'Your personal home for reusable code snippets.',
    'All Snippets': 'Browse and manage your complete snippet library.',
    Favorites: 'Your most useful snippets, all in one place.',
    Categories: 'Explore snippets organized by category.',
    Settings: 'Manage your preferences and local data.'
  }
  return <div className="app-shell min-h-screen">
    {menu && <button className="scrim" aria-label="Close navigation" onClick={() => setMenu(false)}/>}
    <aside className={'sidebar ' + (menu ? 'open' : '')}>
      <div className="brand"><span className="brand-mark"><Terminal size={23} strokeWidth={2.3}/></span><span>CodeVault</span></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{navigation.map(({ label, icon: Icon }) => <button key={label} className={'nav-item ' + (page === label ? 'active' : '')} onClick={() => navigate(label)}><Icon size={19} strokeWidth={1.8}/>{label}</button>)}</nav>
      <div className="sidebar-bottom"><div className="storage-box"><span className="storage-icon"><Database size={17}/></span><div><strong>Local storage</strong><small>Saved in your browser</small></div></div></div>
    </aside>
    <div className="workspace min-w-0">
      <header className="topbar"><div className="breadcrumb"><button className="icon-btn mobile-menu" aria-label="Open navigation" onClick={() => setMenu(true)}><Menu size={20}/></button><PanelTop size={16}/><span>Workspace</span><span className="crumb-sep">/</span><strong>{page}</strong></div>
        <button className="icon-btn theme-toggle" aria-label="Toggle theme" onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={19}/> : <Sun size={19}/>}</button></header>
      <main>
        <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> PERSONAL WORKSPACE</div><h1>{page === 'Dashboard' ? 'Dashboard' : page}</h1><p>{descriptions[page]}</p></div>
          {page !== 'Settings' && <button className="btn primary add-btn" onClick={() => setEditor('new')}><Plus size={19}/> Add Snippet</button>}</div>
        {storageWarning && <div className="warning" role="alert">{storageWarning}</div>}
        {page === 'Dashboard' && <section className="stats" aria-label="Workspace statistics">
          {[{ label: 'Total snippets', icon: Files, hint: 'In your library' }, { label: 'Favorites', icon: Star, hint: 'Marked as favorite' }, { label: 'Languages', icon: Code2, hint: 'Across your snippets' }].map(({ label, icon: Icon, hint }, i) =>
            <div className="stat-card" key={label}><span className={'stat-icon stat-' + i}><Icon size={21}/></span><div><span className="stat-label">{label}</span><strong>{counts[i]}</strong><small>{hint}</small></div></div>)}
        </section>}
        {page === 'Categories' && <section className="category-grid">{categories.length ? categories.map(c => <button className="category-card" key={c} onClick={() => { navigate('All Snippets'); setFilters({ ...initialFilters, category: c }) }}><FolderOpen size={21}/><strong>{c}</strong><span>{items.filter(s => s.categories.includes(c)).length} snippets</span><ArrowUpRight size={16}/></button>) : <div className="empty">No categories yet. Add a category when creating a snippet.</div>}</section>}
        {page !== 'Settings' && page !== 'Categories' && <>
          <section className="library">
            <div className="section-heading"><div><h2>{page === 'Dashboard' ? 'Recently added' : page === 'Favorites' ? 'Favorite snippets' : 'Snippet library'}</h2><p>{page === 'Dashboard' ? 'Your latest additions, ready to reuse.' : `${visible.length} matching snippets`}</p></div>
              {page === 'Dashboard' && <button className="text-btn" onClick={() => navigate('All Snippets')}>View all <ArrowUpRight size={16}/></button>}</div>
            <div className="filters"><div className="search-box"><Search size={18}/><input aria-label="Search snippets" placeholder="Search snippets…" value={filters.query} onChange={e => updateFilter('query', e.target.value)}/>{filters.query && <button className="icon-btn" aria-label="Clear search" onClick={() => updateFilter('query', '')}><X size={15}/></button>}</div>
              <div className="select-wrap"><Code2 size={16}/><select aria-label="Filter by language" value={filters.language} onChange={e => updateFilter('language', e.target.value)}><option value="">All languages</option>{languages.map(l => <option key={l}>{l}</option>)}</select><ChevronDown size={14}/></div>
              <div className="select-wrap"><FolderOpen size={16}/><select aria-label="Filter by category" value={filters.category} onChange={e => updateFilter('category', e.target.value)}><option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select><ChevronDown size={14}/></div>
              <div className="select-wrap sort"><SlidersHorizontal size={16}/><select aria-label="Sort snippets" value={filters.sort} onChange={e => updateFilter('sort', e.target.value as Filters['sort'])}><option value="newest">Newest</option><option value="oldest">Oldest</option></select><ChevronDown size={14}/></div>
            </div>
            {shown.length ? <div className="snippet-grid">{shown.map(item => <SnippetCard key={item.id} item={item} onOpen={() => setView(item.id)} onFavorite={() => favorite(item.id)} onCopy={() => void copy(item.code)}/>)}</div> :
              <div className="empty"><span className="empty-icon"><Layers3 size={24}/></span><h3>No snippets found</h3><p>{items.length ? 'Try adjusting your search or filters.' : 'Create your first snippet to start your library.'}</p><button className="btn" onClick={() => items.length ? setFilters(initialFilters) : setEditor('new')}>{items.length ? 'Reset filters' : 'Add Snippet'}</button></div>}
          </section>
        </>}
        {page === 'Settings' && <section className="settings-panel"><h2>Appearance</h2><div className="setting-row"><div><strong>Theme</strong><p>Choose your preferred color theme.</p></div><button className="btn" onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={16}/> : <Sun size={16}/>} {theme === 'light' ? 'Switch to dark' : 'Switch to light'}</button></div>
          <h2>Data management</h2><div className="setting-row"><div><strong>Export snippets</strong><p>Download your library as a JSON backup.</p></div><button className="btn" onClick={exportData}><Download size={16}/> Export</button></div>
          <div className="setting-row"><div><strong>Import snippets</strong><p>Merge a JSON backup. Existing IDs are skipped.</p></div><button className="btn" onClick={() => fileRef.current?.click()}><Upload size={16}/> Import</button></div>
          {recovery.length > 0 && <div className="setting-row"><div><strong>Recently deleted</strong><p>{recovery.length} {recovery.length === 1 ? 'snippet' : 'snippets'} available to restore.</p></div><div className="flex flex-wrap gap-2"><button className="btn" onClick={restore}>Restore</button><button className="btn danger" onClick={() => setConfirm({ kind: 'purge' })}>Empty deleted</button></div></div>}
          <div className="setting-row"><div><strong>Clear all snippets</strong><p>Permanently remove the library and recently deleted snippets.</p></div><button className="btn danger" onClick={() => setConfirm({ kind: 'clear' })}><Trash2 size={16}/> Clear all</button></div>
        </section>}
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={e => void importData(e.target.files?.[0])}/>
      </main>
    </div>
    {editor && <Editor item={editor === 'new' ? null : editor} onClose={() => setEditor(null)} onSave={save}/>}
    {current && <Modal title={current.title} onClose={() => setView(null)}><div className="detail"><div className="detail-meta"><span className={'language-pill ' + langClass(current.language)}><span className="lang-dot"/>{current.language}</span><span><Clock3 size={14}/> {new Date(current.createdAt).toLocaleDateString()}</span></div>
      <p>{current.description}</p><div className="detail-tags">{current.categories.map(c => <span key={'c'+c}><FolderOpen size={14}/> {c}</span>)}{current.tags.map(t => <span key={'t'+t}><Tag size={14}/> {t}</span>)}</div>
      <CodeBlock code={current.code} language={current.language}/><div className="modal-actions">
        <button className="btn danger" onClick={() => { setConfirm({ kind: 'delete', id: current.id }); setView(null) }}><Trash2 size={16}/> Delete</button>
        <button className="btn" onClick={() => { setEditor(current); setView(null) }}><Pencil size={16}/> Edit</button>
        <button className="btn primary" onClick={() => void copy(current.code)}><Copy size={16}/> Copy code</button>
      </div></div></Modal>}
    {confirm && <Modal title={confirm.kind === 'purge' ? 'Empty recently deleted?' : confirm.kind === 'clear' ? 'Clear all snippets?' : 'Delete snippet?'} onClose={() => setConfirm(null)}>
      <p className="confirm-text">{confirm.kind === 'purge' ? 'This permanently removes all recently deleted snippets.' : confirm.kind === 'clear' ? 'This permanently removes every snippet, including recently deleted snippets.' : 'This moves the snippet to recently deleted. You can restore it in Settings.'}</p>
      <div className="modal-actions"><button className="btn" onClick={() => setConfirm(null)}>Cancel</button><button className="btn danger" onClick={() => {
        if (confirm.kind === 'purge') { setRecovery([]); setConfirm(null); notify('Recently deleted emptied'); return }
        if (confirm.kind === 'clear') {
          setRecovery([]); setItems([]); setStorageBlocked(false); setStorageWarning('')
          setConfirm(null); notify('All snippets cleared'); return
        }
        setRecovery(old => [...items.filter(s => s.id === confirm.id), ...old.filter(s => s.id !== confirm.id)])
        setItems(old => old.filter(s => s.id !== confirm.id))
        setConfirm(null); notify('Snippet deleted')
      }}>{confirm.kind === 'purge' ? 'Empty deleted' : confirm.kind === 'clear' ? 'Clear all' : 'Delete snippet'}</button></div></Modal>}
    {toast && <div className="toast" role="status"><Check size={17}/>{toast}</div>}
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
