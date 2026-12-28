import { sheetLayout, type Placement } from '../capacity'
import { tokenStats } from '../types/Unit'

export default function Standee({unit, role, x, y}: Placement) {
  const {width, depth, height, tab, folds} = sheetLayout(unit)
  const front = (role && unit[role.image]) || unit.soldierImage
  const back = unit.backImage || front
  const stats = tokenStats(unit, role)

  const scale = Math.min(1, tab / 10)
  function label(text: string, baseline: number) {
    return <text x={width / 2} y={baseline} textAnchor="middle" fill="#29253e"
      fontSize={Math.min(2.4 * scale, (width - 2) / Math.max(1, text.length))}
      fontWeight="600" style={{whiteSpace:'pre'}}>{text}</text>
  }

  return <g transform={`translate(${x} ${y})`}>
    {/* The heads meet at the center fold. Both feet face out after assembly. */}
    <g transform={`translate(${width} ${folds[1]}) rotate(180)`}>
      {front && <image href={front} x={1} y={1} width={width-2} height={height-2}
        preserveAspectRatio="xMidYMax meet"/>}
      <rect y={height} width={width} height={tab} fill="#f1eff9"/>
      {unit.showName && label(unit.name, height + tab/2 + scale * (role ? -0.8 : 0.8))}
      {role && label(role.label, height + tab/2 + scale * (unit.showName ? 2.6 : 0.8))}
    </g>
    <g transform={`translate(0 ${folds[1]})`}>
      {back && <image href={back} x={1} y={1} width={width-2} height={height-2}
        transform={unit.backImage ? undefined : `translate(${width} 0) scale(-1 1)`}
        preserveAspectRatio="xMidYMax meet"/>}
      <rect y={height} width={width} height={tab} fill="#f1eff9"/>
      {unit.showStats && label(stats, height + tab/2 + scale * 0.8)}
    </g>
    {unit.showCutLines && <>
      <rect width={width} height={depth} fill="none" stroke="#383343" strokeWidth={0.18}/>
      {folds.map(offset => <line key={offset} x1={0} x2={width} y1={offset} y2={offset}
        stroke="#78699b" strokeWidth={0.18} strokeDasharray="1.5 1"/>)}
    </>}
  </g>
}

