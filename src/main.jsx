import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Sun,
  ArrowUpRight,
  Moon,
  PanelLeft,
  Library,
  Heart,
  Folder,
  Settings,
  Plus,
  ChevronDown,
  Search,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Download,
  Check,
  Camera,
  ArrowUpDown,
  Link2,
  ClipboardList,
  PenLine,
  X,
  Monitor,
  RefreshCw,
  FolderOpen,
  ArrowRight,
  CheckSquare,
  Copy,
  Trash2,
  Film,
  Info,
  ChevronRight,
  HardDrive,
  Square,
  Bookmark,
} from 'lucide-react'
import '@fontsource-variable/inter'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import { initial, migrateFavorites, setFavorite } from './library'
import { Cover } from './Cover'
import sources from '../desktop/sources.json'
import { fields, missing, parseRecipe, active } from '../desktop/recipe.mjs'
const studio = window.studio
const get = (key, defaultValue) =>
  JSON.parse(localStorage.getItem('mf1.' + key) ?? 'null') ?? defaultValue
const empty = { profiles: [] }
function Modal({ title, close, children, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={wide ? 'wide' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
function Picker({ icon: Icon, label, children, value, onChange }) {
  return (
    <label className="picker">
      <Icon />
      {label}
      <ChevronDown size={14} />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  )
}
function Importer({ close, edit, start = 0 }) {
  const [mode, setMode] = useState(start),
    [url, setUrl] = useState(''),
    [text, setText] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    if (mode === 2) {
      edit({ name: '', values: {} })
      return
    }
    setBusy(true)
    setError('')
    try {
      const data = mode === 0 ? await studio.read(url.trim()) : { text, name: '' }
      if (data.error) throw Error(data.error)
      const parsed = parseRecipe(data.text)
      if (!Object.keys(parsed.values).length)
        throw Error('No settings recognized. Try pasting the settings or entering them manually.')
      edit({ ...data, ...parsed })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal title="Import recipe" close={close}>
      <form onSubmit={submit}>
        <div className="tabs">
          {[Link2, ClipboardList, PenLine].map((Icon, i) => (
            <button
              type="button"
              disabled={busy}
              className={mode === i ? 'on' : ''}
              key={i}
              onClick={() => {
                setMode(i)
                setError('')
              }}
            >
              <Icon />
              {['From URL', 'Paste text', 'Manual'][i]}
            </button>
          ))}
        </div>
        {mode === 0 ? (
          <>
            <label>
              Recipe URL
              <input
                autoFocus
                type="url"
                required
                placeholder="https://fujixweekly.com/…"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </label>
            <p>
              Paste a single public article from Fuji X Weekly or Film Recipes. You can review each
              setting before saving.
            </p>
          </>
        ) : mode === 1 ? (
          <label>
            Recipe settings
            <textarea
              autoFocus
              required
              rows="8"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                'Film Simulation: Classic Chrome\nWhite Balance: Daylight, +2 Red & -3 Blue\nHighlight: -1'
              }
            />
          </label>
        ) : (
          <p>
            Start with a blank recipe and choose your own film simulation, white balance and tone
            settings.
          </p>
        )}
        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}
        <footer>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary" disabled={busy}>
            {busy ? 'Reading article…' : mode === 2 ? 'Create recipe' : 'Extract settings'}
            <ArrowRight />
          </button>
        </footer>
      </form>
    </Modal>
  )
}
function Editor({ recipe, close, save, install, remove, collections, duplicate }) {
  const [r, set] = useState(recipe),
    [error, setError] = useState(''),
    [confirm, setConfirm] = useState(false)
  const bad = missing(r.values)
  const update = (delta) => set({ ...r, ...delta })
  const handle = (next) => {
    if (!r.name.trim()) return setError('Enter a recipe name.')
    const issue = next({ ...r, name: r.name.trim() })
    if (issue) setError(issue)
  }
  return (
    <Modal wide title={r.id ? 'Recipe details' : 'Review recipe'} close={close}>
      <section className="scroll">
        <div className="band">
          <Cover r={r} />
          <button
            className="change"
            onClick={async () => {
              try {
                const custom = await studio.pickCover()
                if (custom) update({ custom })
              } catch {
                setError('Choose a JPG or PNG smaller than 32 MB.')
              }
            }}
          >
            <Camera />
            Change cover
          </button>
        </div>
        <div className="pair">
          <label>
            Recipe name
            <input
              maxLength="90"
              value={r.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="Name this recipe"
            />
          </label>
          <label>
            Collection
            <select value={r.collection || ''} onChange={(e) => update({ collection: e.target.value })}>
              <option value="">Unsorted</option>
              {collections.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        {r.url && (
          <label>
            Source
            <input value={r.url} readOnly />
          </label>
        )}
        {r.sample && (
          <p>Starter recipe · The cover is illustrative. Check the look on your own RAW file.</p>
        )}
        <div className="sectionlabel">
          Settings{' '}
          <span className={bad.length ? 'err' : 'good'}>
            {bad.length ? bad.length + ' to review' : 'All fields filled'}
          </span>
        </div>
        {r.warnings?.length > 0 && <p className="err">Extraction notes · {r.warnings.join(' · ')}</p>}
        <div className="pair">
          {Object.entries(fields)
            .filter(([k]) => active(k, r.values))
            .map(([k, [label, opts, max, step]]) => {
              const attr = {
                value: r.values[k] ?? '',
                className: bad.includes(k) ? 'warn' : '',
                onChange: (e) => update({ values: { ...r.values, [k]: e.target.value } }),
              }
              return (
                <label key={k}>
                  {label}
                  {Array.isArray(opts) ? (
                    <select {...attr}>
                      <option value="">Select…</option>
                      {opts.map((x) => (
                        <option key={x} value={x}>
                          {k === 'DynamicRange' && x !== 'Auto' ? 'DR' + x : x}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="number"
                      placeholder={opts + ' to ' + max}
                      min={opts}
                      max={max}
                      step={step || 1}
                      {...attr}
                    />
                  )}
                </label>
              )
            })}
        </div>
        {r.text && (
          <details>
            <summary>Original text and shooting notes</summary>
            <pre>{r.text}</pre>
          </details>
        )}
        <p>
          Review the settings before installing. ISO and exposure guidance remain in the original text.
          Unlisted conversion options come from your reference profile.
        </p>
      </section>
      {error && <p className="err">{error}</p>}
      <footer>
        {r.id && (
          <>
            <button
              title="Remove from library only"
              className={confirm ? 'danger' : 'icon'}
              onClick={() => (confirm ? remove(r) : setConfirm(true))}
            >
              {confirm ? 'Confirm removal' : <Trash2 />}
            </button>
            <button className="icon" title="Duplicate" onClick={() => duplicate(r)}>
              <Copy />
            </button>
          </>
        )}
        <div className="grow" />
        <button onClick={() => handle(save)}>Save to library</button>
        <button className="primary" disabled={!!bad.length} onClick={() => handle(install)}>
          <Download />
          Save & install
        </button>
      </footer>
    </Modal>
  )
}
function App() {
  const [recipes, setRecipes] = useState(() => migrateFavorites(get('recipes', initial)))
  const [collections, setCollections] = useState(() =>
    get('collections', ['Summer', 'Street', 'Monochrome', 'Travel']),
  )
  const [view, setView] = useState('All recipes'),
    [q, setQ] = useState(''),
    [sort, setSort] = useState('Newest'),
    [list, setList] = useState(false)
  const [sys, setSys] = useState(empty),
    [dialog, setDialog] = useState(''),
    [draft, setDraft] = useState(null),
    [notice, notify] = useState('')
  const [batch, setBatch] = useState(null),
    [pending, setPending] = useState([]),
    [template, setTemplate] = useState(''),
    [report, setReport] = useState('')
  const [film, setFilm] = useState('All simulations'),
    [folder, setFolder] = useState('')
  const [mode, setMode] = useState(0)
  const [theme, setTheme] = useState(() => get('theme', 'dark'))
  useEffect(() => {
    studio?.theme(theme)
  }, [theme])
  const [collapsed, setCollapsed] = useState(false)
  const [size, setSize] = useState(() => get('size', 2))
  const cleared = recipes.filter((r) => r.favoriteOrigin === 'cleared')
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('mf1.theme', JSON.stringify(next))
  }
  function finishCleanup(restore) {
    setRecipes(recipes.map((r) => (r.favoriteOrigin === 'cleared' ? setFavorite(r, restore) : r)))
  }
  const [link, setLink] = useState(''),
    [busy, setBusy] = useState(false),
    [problem, setProblem] = useState('')
  function openImport(n = 0) {
    setMode(n)
    setDialog('import')
  }
  async function quickImport(e) {
    e.preventDefault()
    setBusy(true)
    setProblem('')
    try {
      const data = await studio.read(link.trim())
      if (data.error) throw Error(data.error)
      const parsed = parseRecipe(data.text)
      if (!Object.keys(parsed.values).length) throw Error('No settings recognized. Try Paste text.')
      edit({ ...data, ...parsed })
    } catch (error) {
      setProblem(error.message)
    } finally {
      setBusy(false)
    }
  }
  const search = useRef(null)
  const refresh = async (action = 'detect') => {
    if (!studio) return
    const info = await studio[action]()
    setSys(info)
    setTemplate(
      (t) =>
        info.profiles.find((p) => p.file === t)?.file ||
        info.profiles.find((p) => p.device === 'X-T5')?.file ||
        '',
    )
  }
  useEffect(() => {
    refresh()
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        search.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    localStorage.setItem('mf1.recipes', JSON.stringify(recipes))
  }, [recipes])
  useEffect(() => {
    localStorage.setItem('mf1.collections', JSON.stringify(collections))
  }, [collections])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => notify(''), 3200)
    return () => clearTimeout(t)
  }, [notice])
  const close = () => setDialog('')
  async function visit(id) {
    if (!(await studio?.openLink(id))) notify('Could not open your browser.')
  }
  const go = (name) => {
    setView(name)
    setQ('')
    setFilm('All simulations')
    setBatch(null)
  }
  const edit = (r) => {
    setDraft(r)
    setDialog('edit')
  }
  const startInstall = (items) => {
    setPending(items)
    setReport('')
    refresh()
    setDialog('install')
  }
  const save = (item, shouldInstall = false) => {
    if (recipes.some((x) => x.id !== item.id && x.name.toLowerCase() === item.name.toLowerCase()))
      return 'That name is already in your library.'
    const r = { ...item, id: item.id || crypto.randomUUID(), created: item.created || Date.now() }
    const next = item.id ? recipes.map((x) => (x.id === item.id ? r : x)) : [r, ...recipes]
    try {
      localStorage.setItem('mf1.recipes', JSON.stringify(next))
    } catch {
      return 'Storage full. Free up local storage before saving.'
    }
    setRecipes(next)
    if (!item.id) {
      go('All recipes')
      setLink('')
    }
    if (shouldInstall) startInstall([r])
    else {
      close()
      notify('Saved to library')
    }
  }
  const runInstall = async () => {
    const result = await studio.install(
      template,
      pending.map(({ values, name }) => ({ values, name })),
    )
    if (result.cancelled) return
    if (result.error || result.issues.length)
      setReport(result.error || result.count + ' written.\n' + result.issues.join('\n'))
    else {
      close()
      setBatch(null)
      notify(result.count + ' profile(s) written. Reopen X RAW STUDIO to verify.')
    }
    refresh()
  }
  const installed = view === 'Installed'
  const filtered = recipes.filter(
    (r) => view === 'All recipes' || (view === 'Favorites' ? r.favorite : r.collection === view),
  )
  const shown = filtered.filter(
    (r) =>
      (film === 'All simulations' || r.values.FilmSimulation === film) &&
      [r.name, r.values.FilmSimulation, r.collection, r.url]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  if (sort === 'Name A–Z') shown.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'Oldest') shown.reverse()
  const nav = (name, Icon, count, example) => (
    <button key={name} className={'nav ' + (view === name ? 'active' : '')} onClick={() => go(name)}>
      {example ? (
        <div className="folderPreview">
          <Cover r={example} />
        </div>
      ) : (
        <Icon />
      )}
      <span>{name}</span>
      <small>{count}</small>
    </button>
  )
  const count = installed ? sys.profiles.length : filtered.length
  const toggle = (id) => setBatch(batch.includes(id) ? batch.filter((x) => x !== id) : [...batch, id])
  const setup = (
    <>
      {' '}
      <div className="status">
        <Monitor />
        <div>
          <strong>X RAW STUDIO</strong>
          <p>{sys.exe || 'Installation not detected'}</p>
        </div>
      </div>
      {sys.mac && (
        <div className="inline">
          <button onClick={() => refresh('chooseApp')}>Choose app</button>
          {sys.customApp && <button onClick={() => refresh('resetApp')}>Find automatically</button>}
        </div>
      )}
      {sys.appError && (
        <p className="err" role="alert">
          {sys.appError}
        </p>
      )}
      <div className="status">
        <FolderOpen />
        <div>
          <strong>Profile folder</strong>
          <p>{sys.folder}</p>
        </div>
      </div>
      <div className="inline">
        <button onClick={() => refresh('choose')}>
          <Folder />
          Choose folder
        </button>
        <button onClick={() => refresh('reset')}>Use default</button>
        <button className="icon" title="Scan again" onClick={() => refresh()}>
          <RefreshCw />
        </button>
      </div>
      {!template ? (
        <p className="tip">
          Save one X-T5 User Profile in X RAW STUDIO, then scan again. The importer needs that file to
          preserve the camera metadata.
        </p>
      ) : (
        <label>
          X-T5 reference profile
          <select value={template} onChange={(e) => setTemplate(e.target.value)}>
            {sys.profiles
              .filter((p) => p.device === 'X-T5')
              .map((p) => (
                <option key={p.file} value={p.file}>
                  {p.label} · {p.version}
                </option>
              ))}
          </select>
        </label>
      )}
      <p>Only local profile files are accessed. Fuji Recipe Manager never connects to your camera.</p>
    </>
  )
  return (
    <div className={'shell ' + (collapsed ? 'collapsed' : '')} data-theme={theme}>
      <div className="appbar">
        <div className="identity">
          <div className="brand">
            <img src="./mark.svg" alt="Kayky monogram" />
            <span>
              Fuji Recipe
              <br />
              Manager
            </span>
          </div>
          <button
            className="icon"
            title={collapsed ? 'Show sidebar' : 'Hide sidebar'}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft />
          </button>
        </div>
        <form className="quick" onSubmit={quickImport}>
          <Link2 />
          <input
            aria-label="Recipe link"
            type="url"
            required
            placeholder="Paste a single recipe link…"
            value={link}
            onChange={(e) => {
              setLink(e.target.value)
              setProblem('')
            }}
          />
          <button className="primary" disabled={busy}>
            {busy ? 'Reading…' : 'Import'}
            <ArrowRight />
          </button>
          {problem && (
            <div className="problem" role="alert">
              {problem}
              <button
                className="icon"
                type="button"
                onClick={() => setProblem('')}
                aria-label="Dismiss error"
              >
                <X />
              </button>
            </div>
          )}
        </form>
        <div className="tools">
          <button onClick={() => openImport(1)} title="Paste a recipe as text">
            <ClipboardList />
            Paste text
          </button>
          <button onClick={() => edit({ name: '', values: {} })} title="Create a recipe manually">
            <Plus />
            New recipe
          </button>
          <button
            className="icon theme"
            aria-label="Dark mode"
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
      <aside hidden={collapsed}>
        <div className="eyebrow">Library</div>
        {nav('All recipes', Library, recipes.length)}
        {nav('Favorites', Heart, recipes.filter((x) => x.favorite).length)}
        {nav('Installed', Download, sys.profiles.length)}
        <div className="divider" />
        <div className="eyebrow">
          Collections
          <button
            title="New collection"
            className="icon"
            onClick={() => {
              setFolder('')
              setDialog('new')
            }}
          >
            <Plus />
          </button>
        </div>
        <div className="folders">
          {collections.map((c) => {
            const items = recipes.filter((r) => r.collection === c)
            return nav(
              c,
              Folder,
              items.length,
              items.find((r) => r.photo || r.custom),
            )
          })}
        </div>
        <div className="eyebrow">Supported sites</div>
        {sources.map((site) => (
          <button
            key={site.name}
            className="nav source"
            title={'Browse ' + site.name + ' in your browser and copy a single recipe link'}
            onClick={() => visit(site.name)}
          >
            <span>{site.name}</span>
            <ArrowUpRight size={15} />
          </button>
        ))}
        <div className="grow" />
        <button
          className="nav"
          onClick={() => {
            refresh()
            setDialog('settings')
          }}
        >
          <Settings />
          Settings
        </button>
        <button
          className="device"
          onClick={() => {
            refresh()
            setDialog('settings')
          }}
        >
          <span className="cam">
            <Camera />
          </span>
          <div>
            X RAW STUDIO
            <small>
              <i className={sys.exe ? 'connected' : ''} />
              {sys.exe ? 'Detected' : 'Check setup'}
            </small>
          </div>
          <ChevronRight size={15} />
        </button>
        <div className="credit">
          Made by <strong>Kayky</strong>
          <button title="Open the GitHub project" onClick={() => visit('project')}>
            @notkayky
          </button>
        </div>
      </aside>
      <main>
        <div className="top">
          <h1>
            {view}
            <small>{installed ? count : shown.length}</small>
          </h1>
          {!installed && (
            <div className="search">
              <Search />
              <input
                ref={search}
                aria-label="Search recipes"
                placeholder="Search recipes"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              {q ? (
                <button className="icon" aria-label="Clear search" onClick={() => setQ('')}>
                  <X />
                </button>
              ) : (
                <kbd>{navigator.platform.startsWith('Mac') ? '⌘ K' : 'Ctrl K'}</kbd>
              )}
            </div>
          )}
        </div>
        {view === 'Favorites' && cleared.length > 0 && (
          <div className="cleanup">
            <span>
              Cleared {cleared.length} starter {cleared.length === 1 ? 'favorite' : 'favorites'} from the
              previous version.
            </span>
            <button onClick={() => finishCleanup(true)}>Restore</button>
            <button className="icon" title="Dismiss" onClick={() => finishCleanup(false)}>
              <X />
            </button>
          </div>
        )}
        {installed ? (
          <>
            <p>Local FP1 files found in your X RAW STUDIO profile folder.</p>
            <button onClick={() => refresh()}>
              <RefreshCw />
              Refresh
            </button>
            {sys.profiles.map((p) => (
              <div key={p.file} className="status">
                <Film />
                <div>
                  {p.label}
                  <p>
                    {p.device} · {p.simulation} · {p.file}
                  </p>
                </div>
              </div>
            ))}
            {!count && (
              <div className="empty">
                <HardDrive size={36} />
                <h2>No profiles found</h2>
                <button onClick={() => setDialog('settings')}>Check profile folder</button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="toolbar">
              <Picker icon={SlidersHorizontal} label={film} value={film} onChange={setFilm}>
                <option>All simulations</option>
                {[...new Set(filtered.map((r) => r.values.FilmSimulation).filter(Boolean))]
                  .sort()
                  .map((f) => (
                    <option key={f}>{f}</option>
                  ))}
              </Picker>
              <Picker icon={ArrowUpDown} label={sort} value={sort} onChange={setSort}>
                {['Newest', 'Oldest', 'Name A–Z'].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </Picker>
              <div className="grow" />
              {!list && (
                <input
                  type="range"
                  className="density"
                  aria-label="Photo size"
                  title="Photo size"
                  min="1"
                  max="3"
                  value={size}
                  onChange={(e) => {
                    setSize(+e.target.value)
                    localStorage.setItem('mf1.size', e.target.value)
                  }}
                />
              )}
              <div className="modes">
                <button className={!list ? 'on' : ''} title="Grid view" onClick={() => setList(false)}>
                  <LayoutGrid />
                </button>
                <button title="List view" className={list ? 'on' : ''} onClick={() => setList(true)}>
                  <List />
                </button>
              </div>
              <button
                title="Select recipes for batch installation"
                className={'icon select ' + (batch ? 'on' : '')}
                onClick={() => setBatch(batch ? null : [])}
              >
                <CheckSquare />
              </button>
            </div>
            {batch && (
              <div className="batch">
                <button onClick={() => setBatch(shown.map((x) => x.id))}>Select all shown</button>
                <div className="grow" />
                <button onClick={() => setBatch(null)}>Cancel</button>
                <button
                  disabled={!batch.length}
                  onClick={() => startInstall(recipes.filter((r) => batch.includes(r.id)))}
                  className="primary"
                >
                  Install selected ({batch.length})
                </button>
              </div>
            )}
            <div className={list ? 'rows' : 'grid'} data-size={size}>
              {shown.map((r) => {
                const checked = batch?.includes(r.id)
                const exists = sys.profiles.some((x) => x.label === r.name)
                return (
                  <article key={r.id} className={checked ? 'chosen' : ''}>
                    <button className="card" onClick={() => (batch ? toggle(r.id) : edit(r))}>
                      <div className="image">
                        <Cover r={r} />
                      </div>
                      <div className="caption">
                        <div>
                          <strong>{r.name}</strong>
                          <span>
                            {r.values.FilmSimulation || 'Unspecified'}
                            {r.values.DynamicRange && (
                              <small>
                                {r.values.DynamicRange === 'Auto'
                                  ? 'DR Auto'
                                  : 'DR' + r.values.DynamicRange}
                              </small>
                            )}
                          </span>
                        </div>
                        {exists ? (
                          <Check className="good" />
                        ) : !!missing(r.values).length ? (
                          <Info className="err" />
                        ) : null}
                      </div>
                    </button>
                    {batch ? (
                      <button
                        className="heart"
                        aria-label={'Select ' + r.name}
                        onClick={() => toggle(r.id)}
                      >
                        {checked ? <CheckSquare /> : <Square />}
                      </button>
                    ) : (
                      <button
                        aria-label={(r.favorite ? 'Unfavorite ' : 'Favorite ') + r.name}
                        className={'heart ' + (r.favorite ? 'liked' : '')}
                        onClick={() =>
                          setRecipes(
                            recipes.map((x) => (x.id === r.id ? setFavorite(r, !r.favorite) : x)),
                          )
                        }
                      >
                        <Heart fill={r.favorite ? 'currentColor' : 'none'} />
                      </button>
                    )}
                  </article>
                )
              })}
            </div>
            {!shown.length && (
              <div className="empty">
                <Bookmark size={36} />
                <h2>
                  {q || film !== 'All simulations' ? 'No matching recipes' : 'No recipes here yet'}
                </h2>
                <button onClick={() => go('All recipes')}>Show all recipes</button>
              </div>
            )}
            <p className="fine">
              Starter recipes use illustrative photos. Actual results depend on your RAW file.
            </p>
          </>
        )}
      </main>
      {dialog === 'import' && <Importer close={close} edit={edit} start={mode} />}
      {dialog === 'edit' && (
        <Editor
          key={draft.id || 'new'}
          recipe={draft}
          collections={collections}
          close={close}
          save={save}
          install={(r) => save(r, true)}
          remove={(r) => {
            setRecipes(recipes.filter((x) => x.id !== r.id))
            close()
            notify('Removed from library. Installed files unchanged.')
          }}
          duplicate={(r) =>
            edit({
              ...r,
              id: null,
              name: r.name + ' copy',
              sample: false,
              favorite: false,
              favoriteOrigin: 'manual',
            })
          }
        />
      )}
      {dialog === 'settings' && (
        <Modal title="Studio settings" close={close}>
          {setup}
          <footer>
            <button onClick={() => visit('feedback')}>
              Feedback on GitHub
              <ArrowUpRight />
            </button>
            <div className="grow" />
            <button onClick={close}>Done</button>
          </footer>
        </Modal>
      )}
      {dialog === 'install' && (
        <Modal title={'Install to X RAW STUDIO · ' + pending.length} close={close}>
          {setup}
          <p className="tip">
            Experimental X-T5 support. Use a neutral reference profile. Verify the generated settings in
            X RAW STUDIO.
          </p>
          {report && <pre className="err">{report}</pre>}
          <footer>
            <button onClick={close}>Close</button>
            <button className="primary" disabled={!template || !sys.exe} onClick={runInstall}>
              Install profiles
            </button>
          </footer>
        </Modal>
      )}
      {dialog === 'new' && (
        <Modal title="New collection" close={close}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setCollections([...collections, folder.trim()])
              go(folder.trim())
              close()
            }}
          >
            <label>
              Collection name
              <input
                autoFocus
                value={folder}
                maxLength="36"
                onChange={(e) => setFolder(e.target.value)}
              />
            </label>
            <p>Open any recipe to assign it to a collection.</p>
            <footer>
              <button type="button" onClick={close}>
                Cancel
              </button>
              <button
                className="primary"
                disabled={
                  !folder.trim() ||
                  [...collections, 'All recipes', 'Favorites', 'Installed'].includes(folder.trim())
                }
              >
                Create collection
              </button>
            </footer>
          </form>
        </Modal>
      )}
      {notice && (
        <div role="status" className="toast">
          <Check />
          {notice}
        </div>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
