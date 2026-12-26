import "./Sidebar.css";

export default function Sidebar() {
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
                                defaultValue="25"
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
                            />
                        </div>
                    </div>
                </section>

                <section className="form-section">
                    <h2>Images</h2>

                    <div className="image-grid">
                        <ImageUpload label="Soldier" />
                        <ImageUpload label="Champion" />
                        <ImageUpload label="Musician" />
                        <ImageUpload label="Standard" />
                    </div>
                </section>

                <section className="form-section">
                    <h2>Customization</h2>

                    <label className="checkbox-group">
                        <input type="checkbox" defaultChecked />
                        Show name
                    </label>

                    <label className="checkbox-group">
                        <input type="checkbox" />
                        Show stats
                    </label>

                    <label className="checkbox-group">
                        <input type="checkbox" defaultChecked />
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

function ImageUpload({ label }: { label: string }) {
    return (
        <label className="image-upload">
            <span className="upload-icon">+</span>
            <span>{label}</span>

            <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
            />
        </label>
    )
}