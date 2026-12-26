import type { Dispatch, SetStateAction } from 'react'
import { Flag, ImagePlus, SlidersHorizontal, Upload, X, Minus, Plus } from 'lucide-react'
import type { Unit } from '../types/Unit'
import './Sidebar.css'

import { sheetLayout } from '../capacity'

const baseGroups = {
  Square: [[20,20], [25,25], [30,30], [40,40], [50,50]],
  Cavalry: [[25,50], [30,60], [40,60]],
  'Epic scale': [[20,40], [40,20]],
} as const
const presets = Object.values(baseGroups).flat()

export default function Sidebar({unit, setUnit}: {
  unit: Unit
  setUnit: Dispatch<SetStateAction<Unit>>
}) {
  function update(values: Partial<Unit>) {
    setUnit(previous => ({...previous, ...values}))
  }
  function upload(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') update({soldierImage: reader.result})
    }
    reader.readAsDataURL(file)
  }
  function toggle(key: 'showName' | 'showStats' | 'showCutLines', label: string) {
    return <label className="toggle">{label}
      <input type="checkbox" checked={unit[key]} onChange={e => update({[key]: e.target.checked})}/>
    </label>
  }
  return <aside>
    <section>
      <h2><Flag/>Unit details</h2>
      <label>Unit name
        <input value={unit.name} placeholder="Enter unit name" onChange={e => update({name:e.target.value})}/>
      </label>
      <div className="row">
        <label>Base size
          <select value={unit.baseSize.join('x')} onChange={e => {
            const baseSize = presets.find(size => size.join('x') === e.target.value)
            if (baseSize) update({baseSize})
          }}>
            {Object.entries(baseGroups).map(([group, sizes]) =>
              <optgroup key={group} label={group}>
                {sizes.map(([width, depth]) =>
                  <option key={width + 'x' + depth} value={width + 'x' + depth}>{width} × {depth} mm</option>
                )}
              </optgroup>
            )}
          </select>
        </label>
        <div>
          <label htmlFor="quantity">Quantity</label>
          <div className="step">
            <button aria-label="Decrease quantity" disabled={unit.quantity <= 1} onClick={() => update({quantity:unit.quantity-1})}><Minus/></button>
            <input id="quantity" type="number" min="1" max="500" value={unit.quantity || ''}
              onBlur={() => update({quantity:unit.quantity || 1})}
              onChange={e => update({quantity:Math.min(500,Math.max(0,Math.floor(Number(e.target.value))))})}/>
            <button aria-label="Increase quantity" disabled={unit.quantity >= 500} onClick={() => update({quantity:unit.quantity+1})}><Plus/></button>
          </div>
        </div>
      </div>
      <small>Width × depth · {sheetLayout(unit.baseSize).capacity} tokens per A4 sheet</small>
    </section>
    <section>
      <h2><ImagePlus/>Unit artwork</h2>
      <div className="upload">
        <label>
          {unit.soldierImage ? <img src={unit.soldierImage} alt="Soldier"/> : <Upload/>}
          <span>{unit.soldierImage ? 'Change image' : 'Upload image'}<small>PNG, JPG or WebP</small></span>
          <input type="file" accept="image/png,image/jpeg,image/webp"
            onChange={e => { upload(e.target.files?.[0]); e.target.value = '' }}/>
        </label>
        {unit.soldierImage && <button aria-label="Remove image" onClick={() => update({soldierImage:null})}><X/></button>}
      </div>
    </section>
    <section>
      <h2><SlidersHorizontal/>Display options</h2>
      {toggle('showName','Show unit name')}
      {toggle('showStats','Show stats')}
      {unit.showStats && <input aria-label="Unit stats" value={unit.stats} placeholder="Enter stats" onChange={e => update({stats:e.target.value})}/>}
      {toggle('showCutLines','Show cut lines')}
    </section>
  </aside>
}

