import type { Unit } from "../types/Unit";

export default function Token({ unit, x, y }: { unit: Unit; x: number; y: number }) {
    const size = unit.baseSize;

    const nameHeight = unit.showName ? 4 : 0;
    const statsHeight = unit.showStats ? 4 : 0;

    const imageHeight = size - nameHeight - statsHeight;

    return (
        <g transform={`translate(${x}, ${y})`}>
            <rect
                width={size}
                height={size}
                fill="#f0ede5"
            />

            {unit.soldierImage && (
                <image
                    href={unit.soldierImage}
                    x={1}
                    y={1}
                    width={size - 2}
                    height={imageHeight - 2}
                    preserveAspectRatio="xMidYMid meet"
                />
            )}

            {unit.showName && (
                <text
                    x={size / 2}
                    y={imageHeight + 3}
                    textAnchor="middle"
                    fontSize={2.5}
                    fontWeight="bold"
                    fill="black"
                >
                    {unit.name}
                </text>
            )}

            {unit.showStats && (
                <text
                    x={size / 2}
                    y={size - 1}
                    textAnchor="middle"
                    fontSize={2}
                    fill="black"
                >
                    {unit.stats}
                </text>
            )}

            {unit.showCutLines && (
                <rect
                    width={size}
                    height={size}
                    fill="none"
                    stroke="black"
                    strokeWidth={0.15}
                />
            )}
        </g>
    )
}