import { useState, useMemo } from 'react'
import CustomSelect from './CustomSelect'
import CustomMultiSelect from './CustomMultiSelect'
import type { SelectOption } from './selectTypes'
import './App.css'

const OPTION_COUNT = 50_000

function App() {
    // Generate 50k options once
    const options: SelectOption[] = useMemo(
        () =>
            Array.from({ length: OPTION_COUNT }, (_, i) => ({
                value: i,
                label: `Option ${i + 1}`,
            })),
        [],
    )

    const [singleValue, setSingleValue] = useState<SelectOption | null>(null)
    const [multiValue, setMultiValue] = useState<SelectOption[]>([])

    return (
        <main className="app-container">
            <header className="app-header">
                <h1 className="app-title">Custom Select Demo</h1>
                <p className="app-subtitle">
                    High-performance virtualized dropdowns with{' '}
                    <strong>{OPTION_COUNT.toLocaleString()}</strong> options
                </p>
            </header>

            <div className="demo-grid">
                {/* Single Select */}
                <section className="demo-card">
                    <h2 className="demo-card-title">Single Select</h2>
                    <p className="demo-card-desc">
                        Pick one option. Supports search, keyboard navigation, and clear.
                    </p>
                    <CustomSelect
                        options={options}
                        value={singleValue}
                        onChange={setSingleValue}
                        placeholder="Choose an option..."
                    />
                    <div className="demo-output">
                        <span className="demo-output-label">Selected:</span>
                        <span className="demo-output-value">
                            {singleValue ? singleValue.label : '—'}
                        </span>
                    </div>
                </section>

                {/* Multi Select */}
                <section className="demo-card">
                    <h2 className="demo-card-title">Multi Select</h2>
                    <p className="demo-card-desc">
                        Pick multiple options. Chips, checkboxes, and bulk clear included.
                    </p>
                    <CustomMultiSelect
                        options={options}
                        value={multiValue}
                        onChange={setMultiValue}
                        placeholder="Choose options..."
                    />
                    <div className="demo-output">
                        <span className="demo-output-label">Selected:</span>
                        <span className="demo-output-value">
                            {multiValue.length > 0
                                ? `${multiValue.length} item${multiValue.length > 1 ? 's' : ''}`
                                : '—'}
                        </span>
                    </div>
                </section>
            </div>
        </main>
    )
}

export default App
