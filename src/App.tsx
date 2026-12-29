import { useRef, useState } from 'react'
import type { Unit } from './types/Unit'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Workspace from './components/Workspace'
import knight from './knight.svg?inline'
import type { Project } from './project'

const initialUnit: Unit = {
  id: 1,
  name: 'Royal Guard',
  baseSize: [25, 25],
  quantity: 20,
  soldierImage: knight,
  championImage: null,
  musicianImage: null,
  bannerImage: null,
  showName: true,
  showStats: true,
  showCutLines: true,
  stats: 'M 4   WS 5   S 4   T 4',
}

export default function App() {
  const [units, setUnits] = useState([initialUnit])
  const [optimize, setOptimize] = useState(false)
  const [selected, select] = useState(initialUnit.id)
  const [revision, setRevision] = useState(0)
  const nextId = useRef(2)
  const unit = units.find(item => item.id === selected) ?? units[0]

  function restore(project: Project) {
    nextId.current = Math.max(...project.units.map(item => item.id)) + 1
    setUnits(project.units)
    select(project.selected)
    setOptimize(project.optimize ?? false)
    setRevision(++currentRevision.current)
  }

  function add(copy: boolean) {
    const id = nextId.current++
    const entry: Unit = copy
      ? {...unit, id, name: (unit.name || 'Unit') + ' copy'}
      : {...initialUnit, id, name: 'Unit ' + id, soldierImage: null, stats: ''}
    setUnits(previous => [...previous, entry])
    select(id)
  }

  function remove() {
    if (units.length === 1 || !window.confirm('Delete “' + (unit.name || 'Untitled unit') + '” from this project?')) return
    const index = units.indexOf(unit)
    select((units[index + 1] ?? units[index - 1]).id)
    setUnits(previous => previous.filter(item => item.id !== unit.id))
  }

  const currentRevision = useRef(0)
  return <div className="app">
    <Header project={{ units, selected, optimize }} restore={restore} />
    <div className="editor" key={revision}>
      <Sidebar units={units} unit={unit} select={select} add={add} remove={remove}
        update={values => revision === currentRevision.current && setUnits(previous => previous.map(item =>
          item.id === unit.id ? {...item, ...values} : item
        ))}
      />
      <Workspace optimize={optimize} setOptimize={setOptimize} units={units} selected={selected}/>
    </div>
  </div>
}


