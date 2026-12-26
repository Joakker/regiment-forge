import { tokenStats } from '../types/Unit';
import type { Placement } from "../capacity";

export default function Token({ unit, role, x, y }: Placement) {
    const stats = tokenStats(unit, role);
    const [width, depth] = unit.baseSize;

    const nameHeight = unit.showName ? 4 : 0;
    const statsHeight = unit.showStats ? 4 : 0;

    const artwork = (role && unit[role.image]) || unit.soldierImage;
    const roleHeight = role ? 3.5 : 0;
    const imageHeight = depth - nameHeight - statsHeight - roleHeight;

    return (
        <g transform={`translate(${x}, ${y})`}>
            <rect
                width={width}
                height={depth}
                fill="#f1eff9"
            />

            {artwork && (
                <image
                    href={artwork}
                    x={1}
                    y={1}
                    width={width - 2}
                    height={imageHeight - 2}
                    preserveAspectRatio="xMidYMid meet"
                />
            )}

            {role && (
                <g>
                    <rect y={imageHeight} width={width} height={roleHeight} fill="#423466"/>
                    <text x={width / 2} y={imageHeight + 2.5} textAnchor="middle"
                        fontSize={2} fontWeight="bold" fill="white">
                        {role.label}
                    </text>
                </g>
            )}

            {unit.showName && (
                <text
                    x={width / 2}
                    y={imageHeight + roleHeight + 3}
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
                    fontSize={Math.min(2, (width-2)/stats.length)}
                    fill="#29253e" style={{whiteSpace:"pre"}}
                >
                    {stats}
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


