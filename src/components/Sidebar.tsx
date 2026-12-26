import type React from "react";
import type { Unit } from "../types/Unit";
import "./Sidebar.css";

export default function Sidebar({ unit, setUnit }: {
    unit: Unit;
    setUnit: React.Dispatch<React.SetStateAction<Unit>>;
}) {
    function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file)
            return;
        const reader = new FileReader();

        reader.onload = () => {
            const image = reader.result;

            if (typeof image !== "string")
                return;

            setUnit((unit: Unit) => ({
                ...unit,
                soldierImage: image,
            }))
        }

        reader.readAsDataURL(file);
    }

    return (
        <aside className="sidebar">
            <form
                className="sidebar-form"
                onSubmit={(e) => e.preventDefault()}
            >
                <section className="form-section">
                    <h2>Config</h2>

                    <div className="form-group">
                        <label htmlFor="unitName">
                            Nombre de la unidad
                        </label>

                        <input
                            type="text"
                            id="unitName"
                            name="unitName"
                            placeholder="Nombre de la unidad"
                            value={unit.name}
                            onChange={(e) => setUnit({ ...unit, name: e.target.value })}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="baseSize">
                                Base
                            </label>

                            <select
                                id="baseSize"
                                name="baseSize"
                                value={unit.baseSize}
                                onChange={(e) =>
                                    setUnit({
                                        ...unit,
                                        baseSize: Number(e.target.value)
                                    })}
                            >
                                <option value="20">20 × 20 mm</option>
                                <option value="25">25 × 25 mm</option>
                                <option value="30">30 × 30 mm</option>
                                <option value="40">40 × 40 mm</option>
                                <option value="50">50 × 50 mm</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="quantity">
                                Cantidad
                            </label>

                            <input
                                type="number"
                                id="quantity"
                                name="quantity"
                                min="1"
                                defaultValue="20"
                                value={unit.quantity || ""}
                                onChange={(e) =>
                                    setUnit({
                                        ...unit,
                                        quantity: Math.min(
                                            500,
                                            Math.max(0, Math.floor(
                                                Number(e.target.value),
                                            ))
                                        )
                                    })
                                }
                            />
                        </div>
                    </div>
                </section>

                <section className="form-section">
                    <h2>Images</h2>

                    <label className="image-upload">
                        {unit.soldierImage ? (
                            <img
                                src={unit.soldierImage}
                                alt="soldier"
                                className="image-preview"
                            />
                        ) : (
                            <>
                                <span className="upload-icon">+</span>
                                <span>Soldier</span>
                            </>
                        )}
                    </label>
                    <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageUpload}
                    />
                </section>

                <section className="form-section">
                    <h2>Customization</h2>

                    <label className="checkbox-group">
                        <input
                            type="checkbox"
                            checked={unit.showName}
                            onChange={(e) =>
                                setUnit({
                                    ...unit,
                                    showName: e.target.checked,
                                })
                            }
                        />
                        Show name
                    </label>

                    <label className="checkbox-group">
                        <input
                            type="checkbox"
                            checked={unit.showStats}
                            onChange={(e) =>
                                setUnit({
                                    ...unit,
                                    showStats: e.target.checked,
                                })
                            }
                        />
                        Show stats
                    </label>

                    {unit.showStats && (
                        <div className="form-group">
                            <label htmlFor="stats">
                                Stats
                            </label>

                            <input
                                type="text"
                                id="stats"
                                value={unit.stats}
                                onChange={(e) =>
                                    setUnit({
                                        ...unit,
                                        stats: e.target.value
                                    })
                                }
                            />
                        </div>
                    )}

                    <label className="checkbox-group">
                        <input
                            type="checkbox"
                            checked={unit.showCutLines}
                            onChange={(e) =>
                                setUnit({
                                    ...unit,
                                    showCutLines: e.target.checked,
                                })
                            }
                        />
                        Show cutting lines
                    </label>
                </section>

                <button type="submit" className="primary-button">
                    +Add unit
                </button>
            </form>
        </aside>
    )
}

