import type { Unit } from "../types/Unit";
import Token from "./Token";

export default function PrintSheet({ unit }: { unit: Unit }) {
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 10;

    const size = unit.baseSize;

    const columns = Math.floor((pageWidth - margin * 2) / size);
    const rows = Math.floor((pageHeight - margin * 2) / size);

    const capacity = columns * rows;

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

                const x = margin + column * size;
                const y = margin + row * size;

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