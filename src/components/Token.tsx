import type { Unit } from "../types/Unit";

export default function Token({ unit, x, y }: { unit: Unit; x: number; y: number }) {
    const [width, depth] = unit.baseSize;

    const nameHeight = unit.showName ? 4 : 0;
    const statsHeight = unit.showStats ? 4 : 0;

    const imageHeight = depth - nameHeight - statsHeight;

    return (
        <g transform={`translate(${x}, ${y})`}>
            <rect
                width={width}
                height={depth}
                fill="#f1eff9"
            />

            {unit.soldierImage && (
                <image
                    href={unit.soldierImage}
                    x={1}
                    y={1}
                    width={width - 2}
                    height={imageHeight - 2}
                    preserveAspectRatio="xMidYMid meet"
                />
            )}

            {unit.showName && (
                <text
                    x={width / 2}
                    y={imageHeight + 3}
                    textAnchor="middle"
                    fontSize={Math.min(2.5, (width-2)/unit.name.length)}
                    fontWeight="bold"
                    fill="#29253e" style={{whiteSpace:"pre"}}
                >
                    {unit.name}
                </text>
            )}

            {unit.showStats && (
                <text
                    x={width / 2}
                    y={depth - 1}
                    textAnchor="middle"
                    fontSize={Math.min(2, (width-2)/unit.stats.length)}
                    fill="#29253e" style={{whiteSpace:"pre"}}
                >
                    {unit.stats}
                </text>
            )}

            {unit.showCutLines && (
                <rect
                    width={width}
                    height={depth}
                    fill="none"
                    stroke="#736c88" strokeDasharray="1 0.6"
                    strokeWidth={0.15}
                />
            )}
        </g>
    )
}
