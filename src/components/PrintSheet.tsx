import { paper, type Placement } from '../capacity'
import Standee from './Standee'
import Token from './Token'

export default function PrintSheet({ tokens }: { tokens: Placement[] }) {
  return <svg className="print-sheet" viewBox={`0 0 ${paper.width} ${paper.height}`}>
    <rect width={paper.width} height={paper.height} fill="white"/>
    {tokens.map((token, index) => token.unit.papercraft
      ? <Standee key={index} {...token}/>
      : <Token key={index} {...token}/>)}
  </svg>
}

