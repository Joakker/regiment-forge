import { useState, type CSSProperties } from 'react'
import { Crown, Copy, Trash2, Layers } from 'lucide-react'
import { Flag, ImagePlus, SlidersHorizontal, Upload, X, Minus, Plus } from 'lucide-react'
import { commandRoles, type CommandRole, type Unit } from '../types/Unit'
import './Sidebar.css'

import { sheetLayout, baseLimits, validDimension } from '../capacity'

import { baseGroups, presets } from '../bases'

export default function Sidebar({unit, units, select, add, remove, update}: {
  unit: Unit
  units: Unit[]
  select: (id: number) => void
  add: (copy: boolean) => void
  remove: () => void
  update: (values: Partial<Omit<Unit, 'id'>>) => void
}) {
  const count = commandRoles.filter(role => unit.command?.[role.key]).length
  const minimum = Math.max(1, count)
  const layout = sheetLayout(unit)
  const {maxWidth, maxDepth, maxHeight} = baseLimits(unit)
  const custom = unit.customBase || !presets.some(size => size.join('x') === unit.baseSize.join('x'))
  type ImageKey = 'backImage' | 'soldierImage' | CommandRole['image']
  function artwork(key: ImageKey, label: string) {
    const src = unit[key]
    return (
      <div className="upload">
        <label>
          {src ? <img src={src} alt={label}/> : <Upload/>}
          <span>{src ? 'Change image' : 'Upload image'}<small>{!src && key === 'backImage' ? 'Mirrors the front by default' : !src && key !== 'soldierImage' ? 'Defaults to soldier artwork' : 'PNG, JPG or WebP'}</small></span>
          <input aria-label={label + ' image'} type="file" accept="image/png,image/jpeg,image/webp"
            onChange={e => { upload(key, e.target.files?.[0]); e.target.value = '' }}/>
        </label>
        {src && <button aria-label={'Remove ' + label + ' image'} onClick={() => update({[key]:null})}><X/></button>}
      </div>
    )
  }
  function upload(key: ImageKey, file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') update({[key]: reader.result})
    }
    reader.readAsDataURL(file)
  }
  function toggle(key: 'showName' | 'showStats' | 'showCutLines', label: string) {
    return <label className="toggle">{label}
      <input type="checkbox" checked={!!unit[key]} onChange={e => update({[key]: e.target.checked})}/>
    </label>
  }
  return <aside>
    <section className="roster">
      <h2><Layers/>Project units <button onClick={() => add(false)}><Plus/>Add unit</button></h2>
      <div className="unit-picker">
        <select aria-label="Active unit" value={unit.id} onChange={e => select(Number(e.target.value))}>
          {units.map((item, index) =>
            <option key={item.id} value={item.id}>
              {index + 1}. {item.name || 'Untitled unit'} ({item.quantity})
            </option>
          )}
        </select>
        <button aria-label="Duplicate unit" title="Duplicate unit" onClick={() => add(true)}><Copy/></button>
        <button aria-label="Delete unit" title={units.length === 1 ? 'Keep at least one unit' : 'Delete unit'}
          disabled={units.length === 1} onClick={remove}><Trash2/></button>
      </div>
    </section>
    <section>
      <h2><Flag/>Unit details</h2>
      <label>Unit name
        <input value={unit.name} placeholder="Enter unit name" onChange={e => update({name:e.target.value})}/>
      </label>
      <div className="row">
        <label>Base size
          <select value={custom ? 'custom' : unit.baseSize.join('x')} onChange={e => {
            const baseSize = presets.find(size => size.join('x') === e.target.value)
            if (baseSize) update({baseSize, customBase:false})
            else update({customBase:true})
          }}>
            {Object.entries(baseGroups).map(([group, sizes]) =>
              <optgroup key={group} label={group}>
                {sizes.map(([width, depth]) =>
                  <option key={width + 'x' + depth} value={width + 'x' + depth}>{width} × {depth} mm</option>
                )}
              </optgroup>
            )}
            <option value="custom">Custom size</option>
          </select>
        </label>
        <div>
          <label htmlFor="quantity">Quantity</label>
          <div className="step">
            <button aria-label="Decrease quantity" disabled={unit.quantity <= minimum} onClick={() => update({quantity:unit.quantity-1})}><Minus/></button>
            <Quantity key={unit.id} value={unit.quantity} minimum={minimum} change={quantity => update({quantity})}/>
            <button aria-label="Increase quantity" disabled={unit.quantity >= 500} onClick={() => update({quantity:unit.quantity+1})}><Plus/></button>
          </div>
        </div>
      </div>
      {custom && <div className="row" key={unit.id}>
        <Dimension label="Width" value={unit.baseSize[0]} max={maxWidth}
          change={width => update({baseSize:[width, unit.baseSize[1]]})}/>
        <Dimension label="Depth" value={unit.baseSize[1]} max={maxDepth}
          change={depth => update({baseSize:[unit.baseSize[0], depth]})}/>
      </div>}
      <label className="toggle">Papercraft standees
        <input type="checkbox" checked={!!unit.papercraft} disabled={maxHeight < 10}
          onChange={e => update({papercraft:e.target.checked, figureHeight:Math.min(unit.figureHeight ?? 32, maxHeight)})}/>
      </label>
      {maxHeight < 10 && <small>Reduce depth to 257 mm or less to enable standees.</small>}
      {unit.papercraft && <>
        <label>Figure height · {layout.height} mm
          <input className="height-slider" type="range" min="10" max={maxHeight} value={layout.height}
            aria-valuetext={layout.height + ' mm'}
            style={{'--progress': ((layout.height - 10) / Math.max(1, maxHeight - 10)) * 100 + '%'} as CSSProperties}
            onChange={e => update({figureHeight: Number(e.target.value)})}/>
        </label>
        <div className="fold-guide">
          <strong>Assembly · print at 100%</strong>
          Cut around the solid outline. Fold the dashed center line so the blank sides touch.
          Glue the two upright panels together. Fold both feet outward along the other dashed lines.
        </div>
      </>}
      <small>{layout.width} × {layout.depth} mm flat · {layout.capacity} per A4 sheet if printed alone</small>
    </section>
    <section>
      <h2><ImagePlus/>Unit artwork</h2>
      {unit.papercraft && <small>Front · regular soldiers</small>}
      {artwork('soldierImage', 'Soldier')}
      {unit.papercraft && <>
        <small>Back · all figures in this unit</small>
        {artwork('backImage', 'Back')}
      </>}
    </section>
    <section className="command">
      <h2><Crown/>Command group</h2>
      <small>Included in quantity · {unit.quantity - count} regular soldiers · {count} command</small>
      {commandRoles.map(({key, label, image}) =>
        <div key={key}>
          <label className="toggle">
            {label}
            <input type="checkbox" checked={!!unit.command?.[key]}
              onChange={e => {
                const enabled = e.target.checked
                update({
                  command: {...unit.command, [key]: enabled},
                  quantity: enabled ? Math.max(unit.quantity, count + 1) : unit.quantity
                })
              }}/>
          </label>
          {unit.command?.[key] && <>
            {artwork(image, label)}
            {unit.showStats && <label className="command-stats">
              {label} stats
              <input value={unit.commandStats?.[key] ?? ''}
                placeholder={unit.stats || 'Use unit stats'}
                onChange={e => update({commandStats: {...unit.commandStats, [key]: e.target.value}})}/>
              <small>Leave blank to use unit stats.</small>
            </label>}
          </>}
        </div>
      )}
    </section>
    <section>
      <h2><SlidersHorizontal/>Display options</h2>
      {toggle('showName','Show unit name')}
      {toggle('showStats','Show stats')}
      {unit.showStats && <input aria-label="Unit stats" value={unit.stats} placeholder="Enter stats" onChange={e => update({stats:e.target.value})}/>}
      {toggle('showCutLines',unit.papercraft ? 'Show cut and fold lines' : 'Show cut lines')}
    </section>
  </aside>
}




function Quantity({value, minimum, change}: {
  value: number
  minimum: number
  change: (value: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  return <input id="quantity" type="number" min={minimum} max={500} value={draft ?? value}
    onChange={e => {
      setDraft(e.target.value)
      change(Math.min(500, Math.max(minimum, Math.floor(Number(e.target.value)))))
    }}
    onBlur={() => setDraft(null)}/>
}



function Dimension({label, value, max, change}: {
  label: string
  value: number
  max: number
  change: (value: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const invalid = draft !== null && !validDimension(Number(draft), max)
  return <label>{label} (mm)
    <input type="number" min={10} max={max} step="0.1" value={draft ?? value}
      aria-invalid={invalid}
      onChange={event => {
        setDraft(event.target.value)
        const next = event.target.valueAsNumber
        if (validDimension(next, max)) change(next)
      }}
      onBlur={() => setDraft(null)}/>
    <small>{10}–{max} mm · 0.1 mm steps</small>
  </label>
}
