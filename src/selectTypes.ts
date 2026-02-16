export interface SelectOption {
    value: string | number
    label: string
}

export interface CustomSelectProps {
    options: SelectOption[]
    value: SelectOption | null
    onChange: (option: SelectOption | null) => void
    placeholder?: string
    disabled?: boolean
    maxDropdownHeight?: number
}

export interface CustomMultiSelectProps {
    options: SelectOption[]
    value: SelectOption[]
    onChange: (options: SelectOption[]) => void
    placeholder?: string
    disabled?: boolean
    maxDropdownHeight?: number
}
