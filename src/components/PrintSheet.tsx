import type { Unit } from "../types/Unit";
import Token from "./Token";

import { sheetLayout } from "../capacity"

export default function PrintSheet({ unit }: { unit: Unit }) {
    const [width, depth] = unit.baseSize;
    const { pageWidth, pageHeight, margin, columns, capacity } = sheetLayout(unit.baseSize);
    const tokenCount = Math.min(unit.quantity, capacity);

    return (
        <svg
            className="print-sheet"
            viewBox={`0 0 ${pageWidth} ${pageHeight}`}
        >
            <rect
                width={pageWidth}
                height={pageHeight}
                fill="white"
            />
            {Array.from({ length: tokenCount }, (_, index) => {
                const column = index % columns;
                const row = Math.floor(index / columns);

                const x = (pageWidth - columns * width) / 2 + column * width;
                const y = margin + row * depth;

                return (
                    <Token
                        key={index}
                        unit={unit}
                        x={x}
                        y={y}
                    />
                )
            })}
        </svg>
    )
}


