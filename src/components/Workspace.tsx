import type { Unit } from "../types/Unit";
import PrintSheet from "./PrintSheet";

export default function Workspace({ unit }: {
    unit: Unit;
}) {
    return (
        <div className="workspace">
            <PrintSheet unit={unit} />
        </div>
    )
}