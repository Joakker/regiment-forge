import { useState } from 'react'
import type { Unit } from '../types/Unit'
import PrintSheet from './PrintSheet'
import { sheetLayout } from '../capacity'
import Toolbar from './Toolbar'
import StatusBar from './StatusBar'

export default function Workspace({ unit }: { unit: Unit }) {
  const [zoom, setZoom] = useState(100)
  const limit = sheetLayout(unit.baseSize).capacity
  const pages = Math.max(1, Math.ceil(unit.quantity / limit))
  return <main>
    <Toolbar zoom={zoom} change={setZoom}/>
    <div className="workspace">
      <div className="pages" style={{width: 'calc(var(--fit) * ' + zoom / 100 + ')'}}>
        {Array.from({length: pages}, (_, i) =>
          <PrintSheet key={i} unit={{...unit, quantity: unit.quantity - i * limit}}/>
        )}
      </div>
    </div>
    <StatusBar unit={unit} pages={pages}/>
  </main>
}

