import { Grid2X2, Layers } from 'lucide-react'
import type { Unit } from '../types/Unit'

export default function StatusBar({ units, pages }: { units: Unit[], pages: number }) {
  const quantity = units.reduce((sum, unit) => sum + unit.quantity, 0)
  return <footer>
    <Grid2X2 size={15}/>{quantity} {quantity === 1 ? 'token' : 'tokens'}
    <span>{units.length} {units.length === 1 ? 'unit' : 'units'}</span>
    <Layers size={15}/>{pages} {pages === 1 ? 'page' : 'pages'}
  </footer>
}

