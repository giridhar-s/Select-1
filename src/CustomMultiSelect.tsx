import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { SelectOption, CustomMultiSelectProps } from './selectTypes'
import './CustomSelect.css'

const ITEM_HEIGHT = 36

function ChevronIcon() {
    return (
        <svg className="custom-select-chevron" viewBox="0 0 20 20" fill="currentColor">
            <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                clipRule="evenodd"
            />
        </svg>
    )
}

export default function CustomMultiSelect({
    options,
    value,
    onChange,
    placeholder = 'Select...',
    disabled = false,
    maxDropdownHeight = 300,
}: CustomMultiSelectProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [highlightIndex, setHighlightIndex] = useState(0)

    const wrapperRef = useRef<HTMLDivElement>(null)
    const scrollRef = useRef<HTMLDivElement>(null)
    const searchRef = useRef<HTMLInputElement>(null)

    // --- O(1) lookup set for selected values ---
    const selectedSet = useMemo(() => {
        return new Set(value.map(v => v.value))
    }, [value])

    // --- Filtered options ---
    const filtered = useMemo(() => {
        if (!search) return options
        const q = search.toLowerCase()
        return options.filter(o => o.label.toLowerCase().includes(q))
    }, [options, search])

    // --- Virtualizer ---
    const virtualizer = useVirtualizer({
        count: filtered.length,
        getScrollElement: () => scrollRef.current,
        estimateSize: () => ITEM_HEIGHT,
        overscan: 8,
    })

    // --- Click outside ---
    useEffect(() => {
        if (!isOpen) return
        function handleClick(e: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [isOpen])

    // --- Focus search on open ---
    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => searchRef.current?.focus())
        } else {
            setSearch('')
            setHighlightIndex(0)
        }
    }, [isOpen])

    // --- Reset highlight when search changes ---
    useEffect(() => {
        setHighlightIndex(0)
    }, [search])

    // --- Toggle option ---
    const toggleOption = useCallback(
        (option: SelectOption) => {
            if (selectedSet.has(option.value)) {
                onChange(value.filter(v => v.value !== option.value))
            } else {
                onChange([...value, option])
            }
        },
        [selectedSet, value, onChange],
    )

    // --- Remove chip ---
    const removeChip = useCallback(
        (e: React.MouseEvent, optionValue: string | number) => {
            e.stopPropagation()
            onChange(value.filter(v => v.value !== optionValue))
        },
        [value, onChange],
    )

    // --- Clear all ---
    const handleClearAll = useCallback(
        (e: React.MouseEvent) => {
            e.stopPropagation()
            onChange([])
        },
        [onChange],
    )

    // --- Keyboard navigation ---
    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (!isOpen) {
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                    e.preventDefault()
                    setIsOpen(true)
                }
                return
            }

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault()
                    setHighlightIndex(prev => {
                        const next = Math.min(prev + 1, filtered.length - 1)
                        virtualizer.scrollToIndex(next, { align: 'auto' })
                        return next
                    })
                    break
                case 'ArrowUp':
                    e.preventDefault()
                    setHighlightIndex(prev => {
                        const next = Math.max(prev - 1, 0)
                        virtualizer.scrollToIndex(next, { align: 'auto' })
                        return next
                    })
                    break
                case 'Enter':
                    e.preventDefault()
                    if (filtered[highlightIndex]) {
                        toggleOption(filtered[highlightIndex])
                    }
                    break
                case 'Escape':
                    e.preventDefault()
                    setIsOpen(false)
                    break
                case 'Backspace':
                    if (!search && value.length > 0) {
                        onChange(value.slice(0, -1))
                    }
                    break
            }
        },
        [isOpen, filtered, highlightIndex, toggleOption, search, value, onChange, virtualizer],
    )

    const wrapperClass = [
        'custom-select-wrapper',
        isOpen && 'is-open',
        disabled && 'is-disabled',
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div className={wrapperClass} ref={wrapperRef} onKeyDown={handleKeyDown}>
            {/* Trigger */}
            <div
                className="custom-select-trigger"
                tabIndex={disabled ? -1 : 0}
                role="combobox"
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                onClick={() => !disabled && setIsOpen(prev => !prev)}
            >
                {value.length === 0 ? (
                    <span className="custom-select-trigger-text custom-select-placeholder">
                        {placeholder}
                    </span>
                ) : (
                    <div className="custom-select-chips">
                        {value.map(v => (
                            <span key={v.value} className="custom-select-chip">
                                <span className="custom-select-chip-label">{v.label}</span>
                                <button
                                    className="custom-select-chip-remove"
                                    onClick={e => removeChip(e, v.value)}
                                    aria-label={`Remove ${v.label}`}
                                    type="button"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                )}

                {value.length > 0 && (
                    <button
                        className="custom-select-clear"
                        onClick={handleClearAll}
                        aria-label="Clear all"
                        type="button"
                    >
                        ×
                    </button>
                )}

                <ChevronIcon />
            </div>

            {/* Dropdown */}
            {isOpen && (
                <div className="custom-select-dropdown" role="listbox" aria-multiselectable="true">
                    {/* Search */}
                    <div className="custom-select-search-wrap">
                        <input
                            ref={searchRef}
                            className="custom-select-search"
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Virtualized list */}
                    {filtered.length === 0 ? (
                        <div className="custom-select-no-results">No options found</div>
                    ) : (
                        <div
                            ref={scrollRef}
                            className="custom-select-list-container"
                            style={{ maxHeight: maxDropdownHeight }}
                        >
                            <div
                                className="custom-select-list-inner"
                                style={{ height: virtualizer.getTotalSize() }}
                            >
                                {virtualizer.getVirtualItems().map(virtualRow => {
                                    const option = filtered[virtualRow.index]
                                    const isSelected = selectedSet.has(option.value)
                                    const isHighlighted = highlightIndex === virtualRow.index

                                    const itemClass = [
                                        'custom-select-item',
                                        isSelected && 'is-selected',
                                        isHighlighted && 'is-highlighted',
                                    ]
                                        .filter(Boolean)
                                        .join(' ')

                                    return (
                                        <div
                                            key={virtualRow.key}
                                            className={itemClass}
                                            style={{
                                                height: virtualRow.size,
                                                transform: `translateY(${virtualRow.start}px)`,
                                            }}
                                            onClick={() => toggleOption(option)}
                                            onMouseEnter={() =>
                                                setHighlightIndex(virtualRow.index)
                                            }
                                        >
                                            <span className="custom-select-checkbox">
                                                <span className="custom-select-checkbox-tick">
                                                    ✓
                                                </span>
                                            </span>
                                            <span className="custom-select-item-label">
                                                {option.label}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
