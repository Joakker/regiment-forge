import { FileText, Minus, Plus, Maximize } from 'lucide-react'

export default function Toolbar({ zoom, change }: { zoom: number, change: (value: number) => void }) {
  return <div className="toolbar">
    <FileText size={17}/> Sheet preview
    <span className="paper">A4</span>
    <div className="zoom">
      <button aria-label="Zoom out" disabled={zoom <= 50} onClick={() => change(zoom - 25)}><Minus/></button>
      <output>{zoom}%</output>
      <button aria-label="Zoom in" disabled={zoom >= 250} onClick={() => change(zoom + 25)}><Plus/></button>
      <button title="Fit page" aria-label="Fit page" onClick={() => change(100)}><Maximize/></button>
    </div>
  </div>
}
