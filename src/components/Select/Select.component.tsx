import { useState } from "react";
import type { KeyboardEvent } from "react";

import { normalizeText } from "../../utils/text.utils";
import { InputComponent } from "../Input";
import { PopoverComponent } from "../Popover";
import { PopoverEmpty } from "../Popover/Popover.styled";
import type { PopoverPlacement } from "../Popover/Popover.styled";
import {
    SelectInputForm,
    SelectItem,
    SelectList,
    SelectSummary,
    SelectTrigger,
} from "./Select.styled";

export type SelectSize = "s" | "m";

export interface SelectOption {
    value: string;
    label: string;
}

export interface SelectProps {
    options: readonly SelectOption[];
    value: string;
    onChange: (value: string) => void;
    emptyLabel?: string;
    "aria-label": string;
    size?: SelectSize;
    placement?: PopoverPlacement;
    disabled?: boolean;
    searchable?: boolean;
}

export const SelectComponent = ({
    options,
    value,
    onChange,
    emptyLabel,
    "aria-label": ariaLabel,
    size = "m",
    placement,
    disabled,
    searchable = false,
}: SelectProps) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");

    const choices =
        emptyLabel === undefined ? options : [{ value: "", label: emptyLabel }, ...options];
    const normalizedQuery = normalizeText(query);
    const visibleChoices = normalizedQuery
        ? choices.filter((choice) => normalizeText(choice.label).includes(normalizedQuery))
        : choices;
    const selectedLabel = choices.find((choice) => choice.value === value)?.label ?? value;

    const close = () => {
        setOpen(false);
        setQuery("");
    };

    const selectValue = (nextValue: string) => {
        close();
        onChange(nextValue);
    };

    const openWithArrows = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            setOpen(true);
        }
    };

    return (
        <PopoverComponent
            open={open}
            onClose={close}
            label={ariaLabel}
            placement={placement}
            align={size === "s" ? "end" : "stretch"}
            trigger={
                <SelectTrigger
                    type="button"
                    aria-label={ariaLabel}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    disabled={disabled}
                    $size={size}
                    onClick={() => (open ? close() : setOpen(true))}
                    onKeyDown={openWithArrows}
                >
                    <SelectSummary>{selectedLabel}</SelectSummary>
                </SelectTrigger>
            }
        >
            {searchable && (
                <SelectInputForm onSubmit={(e) => e.preventDefault()}>
                    <InputComponent
                        type="search"
                        size="s"
                        aria-label={`Search ${ariaLabel.toLocaleLowerCase()}`}
                        placeholder="Search"
                        autoComplete="off"
                        value={query}
                        onChange={setQuery}
                    />
                </SelectInputForm>
            )}
            <SelectList role="listbox" aria-label={ariaLabel}>
                {visibleChoices.map((choice) => (
                    <SelectItem
                        key={choice.value}
                        type="button"
                        role="option"
                        aria-selected={choice.value === value}
                        data-popover-item
                        onClick={() => selectValue(choice.value)}
                    >
                        {choice.label}
                    </SelectItem>
                ))}
                {visibleChoices.length === 0 && <PopoverEmpty>No matching options.</PopoverEmpty>}
            </SelectList>
        </PopoverComponent>
    );
};
