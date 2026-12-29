import { useMemo, useLayoutEffect, useRef, useState } from 'react'
import type { Unit } from '../types/Unit'
import PrintSheet from './PrintSheet'
import { projectPages } from '../capacity'
import Toolbar from './Toolbar'
import StatusBar from './StatusBar'

export default function Workspace({ units, selected, optimize, setOptimize }: {
  units: Unit[], selected: number, optimize: boolean, setOptimize: (value:boolean) => void
}) {
  const [zoom, setZoom] = useState(100)
  const preview = useRef<HTMLDivElement>(null)
  const pages = useMemo(() => projectPages(units, optimize), [units, optimize])
  const firstPage = pages.findIndex(page => page.some(token => token.unit.id === selected))
  useLayoutEffect(() => {
    const panel = preview.current
    const sheet = panel?.querySelectorAll('.print-sheet')[firstPage]
    if (panel && sheet) {
      panel.scrollTop += sheet.getBoundingClientRect().top - panel.getBoundingClientRect().top - 24
    }
  }, [selected, firstPage])

  return <main>
    <Toolbar optimize={optimize} setOptimize={setOptimize} zoom={zoom} change={setZoom}/>
    <div className="workspace" ref={preview}>
      <div className="pages" style={{width: 'calc(var(--fit) * ' + zoom / 100 + ')'}}>
        {pages.map((tokens, i) => <PrintSheet key={i} tokens={tokens}/>)}
      </div>
    </div>
    <StatusBar units={units} pages={pages.length}/>
  </main>
}

