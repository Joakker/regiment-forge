import { Grid2X2, Layers } from 'lucide-react'
import type { Unit } from '../types/Unit'

export default function StatusBar({ unit, pages }: { unit: Unit, pages: number }) {
  return <footer>
    <Grid2X2 size={15}/>{unit.quantity} {unit.quantity === 1 ? 'token' : 'tokens'}
    <span>{unit.baseSize[0]} × {unit.baseSize[1]} mm</span>
    <Layers size={15}/>{pages} {pages === 1 ? 'page' : 'pages'}
  </footer>
}
