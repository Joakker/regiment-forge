import { paper, sheetLayout, type Placement } from '../capacity'
import Standee from './Standee'
import Token from './Token'

export default function PrintSheet({ tokens }: { tokens: Placement[] }) {
  return <svg className="print-sheet" viewBox={`0 0 ${paper.width} ${paper.height}`}>
    <rect width={paper.width} height={paper.height} fill="white"/>
    {tokens.map((token, index) => {
      const Piece = token.unit.papercraft ? Standee : Token
      if (!token.rotated) return <Piece key={index} {...token}/>
      const {depth} = sheetLayout(token.unit)
      return <g key={index} transform={`translate(${token.x + depth} ${token.y}) rotate(90)`}>
        <Piece {...token} x={0} y={0}/>
      </g>
    })}
  </svg>
}


