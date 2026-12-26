import { useRef, useState } from 'react'
import { FolderOpen, Printer, Save } from 'lucide-react'
import { loadProject, saveProject, type Project } from '../project'

export default function Header({ project, restore }: {
  project: Project
  restore: (project: Project) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  async function save() {
    setBusy(true)
    try {
      const blob = await saveProject(project)
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'regiment-forge.zip'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Could not save project.')
    } finally {
      setBusy(false)
    }
  }

  async function open(file?: File) {
    if (!file) return
    setBusy(true)
    try {
      const loaded = await loadProject(file)
      if (window.confirm('Open “' + file.name + '”? This replaces the current project. Unsaved changes will be lost.')) {
        restore(loaded)
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Invalid ZIP file.'
      window.alert('Could not open project. ' + reason)
    } finally {
      setBusy(false)
    }
  }

  return <header>
    <img src={import.meta.env.BASE_URL + 'favicon.svg'} alt="" width="32" />
    <h1>Regiment Forge</h1>
    <input hidden ref={input} type="file" accept=".zip,application/zip"
      onChange={e => { void open(e.target.files?.[0]); e.target.value = '' }}/>
    <nav aria-label="Project actions">
      <button title="Open project" aria-label="Open project" disabled={busy} onClick={() => input.current?.click()}>
        <FolderOpen/><span>Open</span>
      </button>
      <button title="Save project" aria-label="Save project" disabled={busy} onClick={save}>
        <Save/><span>Save</span>
      </button>
      <button title="Print project" aria-label="Print project" disabled={!project.units.some(item => item.quantity > 0)} onClick={() => window.print()}>
        <Printer/><span>Print project</span>
      </button>
    </nav>
  </header>
}
