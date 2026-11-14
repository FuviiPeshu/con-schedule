import { useState } from "react";
import { TfiAngleDown } from "react-icons/tfi";

import { normalizeText } from "../../utils/text.utils";
import { ButtonComponent } from "../Button";
import { CheckboxComponent } from "../Checkbox";
import { InputComponent } from "../Input";
import { PopoverComponent } from "../Popover";
import { PopoverEmpty } from "../Popover/Popover.styled";
import type { SelectOption, SelectSize } from "../Select/Select.component";
import { SelectCaret, SelectSummary, SelectTrigger } from "../Select/Select.styled";
import { MultiSelectFooter, MultiSelectInputForm, MultiSelectOptions } from "./MultiSelect.styled";

export interface MultiSelectProps {
    options: readonly SelectOption[];
    value: readonly string[];
    onChange: (value: string[]) => void;
    emptyLabel: string;
    "aria-label": string;
    size?: SelectSize;
    disabled?: boolean;
    searchable?: boolean;
}

export const MultiSelectComponent = ({
    options,
    value,
    onChange,
    emptyLabel,
    "aria-label": ariaLabel,
    size = "m",
    disabled,
    searchable = false,
}: MultiSelectProps) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");

    const normalizedQuery = normalizeText(query);
    const visibleOptions = normalizedQuery
        ? options.filter((option) => normalizeText(option.label).includes(normalizedQuery))
        : options;
    const selectedLabels = options
        .filter((option) => value.includes(option.value))
        .map((option) => option.label);

    const close = () => {
        setOpen(false);
        setQuery("");
    };

    const toggleOption = (optionValue: string, checked: boolean) =>
        onChange(
            checked ? [...value, optionValue] : value.filter((selected) => selected !== optionValue)
        );

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
    };

    return (
        <PopoverComponent
            open={open}
            onClose={close}
            label={ariaLabel}
            align="stretch"
            trigger={
                <SelectTrigger
                    type="button"
                    aria-label={ariaLabel}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    disabled={disabled}
                    $size={size}
                    onClick={() => (open ? close() : setOpen(true))}
                >
                    <SelectSummary>
                        {selectedLabels.length > 0 ? selectedLabels.join(", ") : emptyLabel}
                    </SelectSummary>
                    <SelectCaret aria-hidden="true">
                        <TfiAngleDown aria-hidden="true" focusable="false" />
                    </SelectCaret>
                </SelectTrigger>
            }
        >
            {searchable && (
                <MultiSelectInputForm onSubmit={handleSubmit}>
                    <InputComponent
                        type="search"
                        size="s"
                        aria-label={`Search ${ariaLabel.toLocaleLowerCase()}`}
                        placeholder="Search"
                        autoComplete="off"
                        value={query}
                        onChange={setQuery}
                    />
                </MultiSelectInputForm>
            )}
            <MultiSelectOptions role="group" aria-label={ariaLabel}>
                {visibleOptions.map((option) => (
                    <CheckboxComponent
                        key={option.value}
                        label={option.label}
                        checked={value.includes(option.value)}
                        data-popover-item
                        onChange={(checked) => toggleOption(option.value, checked)}
                    />
                ))}
                {visibleOptions.length === 0 && <PopoverEmpty>No matching options.</PopoverEmpty>}
            </MultiSelectOptions>
            <MultiSelectFooter>
                <span>{value.length} selected</span>
                <ButtonComponent
                    variant="secondary"
                    size="s"
                    disabled={value.length === 0}
                    onClick={() => onChange([])}
                >
                    Clear
                </ButtonComponent>
            </MultiSelectFooter>
        </PopoverComponent>
    );
};
