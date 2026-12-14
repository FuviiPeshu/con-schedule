import { useState } from "react";

import { normalizeText } from "../../utils/text.utils";
import { ButtonComponent } from "../Button";
import { CheckboxComponent } from "../Checkbox";
import { FilterOptionLabelComponent } from "../FilterOptionLabel";
import { InputComponent } from "../Input";
import { PopoverEmpty } from "../Popover/Popover.styled";
import type { SelectOption } from "../Select/Select.component";
import {
    MultiSelectFooter,
    MultiSelectFooterActions,
    MultiSelectOptions,
    MultiSelectSearch,
} from "./MultiSelect.styled";

export interface MultiSelectPanelProps {
    options: readonly SelectOption[];
    value: readonly string[];
    onChange: (value: string[]) => void;
    "aria-label": string;
    searchable?: boolean;
    fill?: boolean;
    highlightedValues?: readonly string[];
    showSelectAll?: boolean;
}

export const MultiSelectPanelComponent = ({
    options,
    value,
    onChange,
    "aria-label": ariaLabel,
    searchable = false,
    fill = false,
    highlightedValues,
    showSelectAll = false,
}: MultiSelectPanelProps) => {
    const [query, setQuery] = useState("");

    const normalizedQuery = normalizeText(query);
    const visibleOptions = normalizedQuery
        ? options.filter((option) => normalizeText(option.label).includes(normalizedQuery))
        : options;

    const toggleOption = (optionValue: string, checked: boolean) =>
        onChange(
            checked ? [...value, optionValue] : value.filter((selected) => selected !== optionValue)
        );

    return (
        <>
            {searchable && (
                <MultiSelectSearch onSubmit={(event) => event.preventDefault()} $fill={fill}>
                    <InputComponent
                        className={fill ? undefined : "fill-space"}
                        type="search"
                        size={fill ? "m" : "s"}
                        aria-label={`Search ${ariaLabel.toLocaleLowerCase()}`}
                        placeholder="Search"
                        autoComplete="off"
                        value={query}
                        onChange={setQuery}
                    />
                </MultiSelectSearch>
            )}
            <MultiSelectOptions role="group" aria-label={ariaLabel} $fill={fill}>
                {visibleOptions.map((option) => (
                    <CheckboxComponent
                        key={option.value}
                        label={option.label}
                        labelContent={
                            option.color ? (
                                <FilterOptionLabelComponent
                                    label={option.label}
                                    color={option.color}
                                />
                            ) : undefined
                        }
                        aria-label={option.label}
                        checked={value.includes(option.value)}
                        highlighted={highlightedValues?.includes(option.value)}
                        onChange={(checked) => toggleOption(option.value, checked)}
                        data-popover-item
                    />
                ))}
                {visibleOptions.length === 0 && <PopoverEmpty>No matching options.</PopoverEmpty>}
            </MultiSelectOptions>
            <MultiSelectFooter $fill={fill}>
                <span>{value.length} selected</span>
                <MultiSelectFooterActions>
                    {showSelectAll && (
                        <ButtonComponent
                            variant="secondary"
                            size="s"
                            disabled={value.length === options.length}
                            onClick={() => onChange(options.map((option) => option.value))}
                        >
                            Select all
                        </ButtonComponent>
                    )}
                    <ButtonComponent
                        variant="secondary"
                        size="s"
                        disabled={value.length === 0}
                        onClick={() => onChange([])}
                    >
                        Clear
                    </ButtonComponent>
                </MultiSelectFooterActions>
            </MultiSelectFooter>
        </>
    );
};
