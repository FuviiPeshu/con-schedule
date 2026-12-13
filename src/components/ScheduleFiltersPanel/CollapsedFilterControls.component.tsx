import { useState } from "react";
import { TfiAngleRight, TfiFilter } from "react-icons/tfi";

import { FILTER_SELECT_CONFIGS } from "../../configuration";
import type { FilterOptions, ScheduleFilters, SelectFilterKey } from "../../schedule.types";
import { normalizeText } from "../../utils/text.utils";
import { ButtonComponent } from "../Button";
import { CheckboxComponent } from "../Checkbox";
import { InputComponent } from "../Input";
import { MultiSelectFooter, MultiSelectOptions } from "../MultiSelect/MultiSelect.styled";
import { PopoverComponent } from "../Popover";
import { PopoverEmpty, PopoverSelectedIcon } from "../Popover/Popover.styled";
import { SegmentedButtonGroupComponent } from "../SegmentedButtonGroup";
import { SelectItem, SelectList } from "../Select/Select.styled";
import {
    CollapsedFilterButton,
    CollapsedFilterCount,
    CollapsedFilterIcon,
    CollapsedFilterPanel,
    CollapsedFilterTools,
} from "./ScheduleFiltersPanel.styled";

type MultiFilterKey = Exclude<SelectFilterKey, "date">;
type CollapsedFilterKey = "search" | SelectFilterKey;

interface CollapsedFilterControlsProps {
    filters: ScheduleFilters;
    activeFilters?: ScheduleFilters;
    filterOptions: FilterOptions;
    disableAllDates?: boolean;
    onFilterChange: (
        filter: keyof ScheduleFilters,
        value: ScheduleFilters[keyof ScheduleFilters]
    ) => void;
}

const getSelectedValues = (value: string | string[]) =>
    Array.isArray(value) ? value : value ? [value] : [];

export const CollapsedFilterControls = ({
    filters,
    activeFilters = filters,
    filterOptions,
    disableAllDates = false,
    onFilterChange,
}: CollapsedFilterControlsProps) => {
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [activeFilter, setActiveFilter] = useState<CollapsedFilterKey>("search");
    const [optionQuery, setOptionQuery] = useState("");

    const activeFilterConfig =
        activeFilter === "search"
            ? undefined
            : FILTER_SELECT_CONFIGS.find(({ filterKey }) => filterKey === activeFilter);
    const activeFilterLabel =
        activeFilter === "search" ? "Search" : (activeFilterConfig?.label ?? activeFilter);
    const selectedValues =
        activeFilter === "search" ? [] : getSelectedValues(filters[activeFilter]);
    const activeFilterOptions =
        activeFilter === "search"
            ? []
            : activeFilter === "date"
              ? [
                    {
                        value: "",
                        label: activeFilterConfig?.emptyLabel ?? "All dates",
                        disabled: disableAllDates,
                    },
                    ...filterOptions.date,
                ]
              : filterOptions[activeFilter];
    const normalizedQuery = normalizeText(optionQuery);
    const visibleOptions = normalizedQuery
        ? activeFilterOptions.filter((option) =>
              normalizeText(option.label).includes(normalizedQuery)
          )
        : activeFilterOptions;
    const { search: searchQuery, ...filterValues } = activeFilters;
    const activeFilterCount =
        Object.values(filterValues).reduce(
            (count, value) => count + (Array.isArray(value) ? value.length : value ? 1 : 0),
            0
        ) + Number(Boolean(searchQuery.trim()));
    const multiFilter = activeFilter !== "search" && activeFilter !== "date";

    const selectMultiValue = (value: string, checked: boolean) => {
        const key = activeFilter as MultiFilterKey;
        const currentValues = filters[key];

        onFilterChange(
            key,
            checked
                ? [...currentValues, value]
                : currentValues.filter((selectedValue) => selectedValue !== value)
        );
    };

    const clearActiveFilter = () => onFilterChange(activeFilter, activeFilter === "date" ? "" : []);

    const closeFilters = () => {
        setFiltersOpen(false);
        setOptionQuery("");
    };

    return (
        <CollapsedFilterTools>
            <PopoverComponent
                open={filtersOpen}
                onClose={closeFilters}
                label="Quick filters"
                align="stretch"
                panelWidth={400}
                trigger={
                    <CollapsedFilterButton
                        variant="icon"
                        type="button"
                        aria-label="Open filters"
                        aria-haspopup="dialog"
                        aria-expanded={filtersOpen}
                        title={
                            activeFilterCount > 0
                                ? `Filters (${activeFilterCount} active)`
                                : "Filters"
                        }
                        onClick={() => setFiltersOpen((isOpen) => !isOpen)}
                    >
                        <CollapsedFilterIcon aria-hidden="true">
                            <TfiFilter aria-hidden="true" focusable="false" />
                        </CollapsedFilterIcon>
                        {activeFilterCount > 0 && (
                            <CollapsedFilterCount aria-hidden="true">
                                {activeFilterCount > 9 ? "9+" : activeFilterCount}
                            </CollapsedFilterCount>
                        )}
                    </CollapsedFilterButton>
                }
            >
                <CollapsedFilterPanel>
                    <SegmentedButtonGroupComponent
                        aria-label="Filter category"
                        options={[
                            { value: "search" as const, content: "Search" },
                            ...FILTER_SELECT_CONFIGS.map(({ label, filterKey }) => ({
                                value: filterKey,
                                content: label,
                            })),
                        ]}
                        value={activeFilter}
                        onChange={(filterKey) => {
                            setActiveFilter(filterKey);
                            setOptionQuery("");
                        }}
                    />
                    {activeFilter === "search" ? (
                        <InputComponent
                            className="fill-space"
                            type="search"
                            size="l"
                            aria-label="Search events"
                            placeholder="Search events"
                            value={filters.search}
                            onChange={(value) => onFilterChange("search", value)}
                        />
                    ) : (
                        <>
                            <InputComponent
                                className="fill-space"
                                type="search"
                                size="s"
                                aria-label={`Search ${activeFilterLabel.toLocaleLowerCase()} options`}
                                placeholder={`Search ${activeFilterLabel.toLocaleLowerCase()}`}
                                value={optionQuery}
                                onChange={setOptionQuery}
                            />
                            {multiFilter ? (
                                <>
                                    <MultiSelectOptions
                                        role="group"
                                        aria-label={`${activeFilterLabel} options`}
                                    >
                                        {visibleOptions.map((option) => (
                                            <CheckboxComponent
                                                key={option.value}
                                                label={option.label}
                                                checked={selectedValues.includes(option.value)}
                                                data-popover-item
                                                onChange={(checked) =>
                                                    selectMultiValue(option.value, checked)
                                                }
                                            />
                                        ))}
                                        {visibleOptions.length === 0 && (
                                            <PopoverEmpty>No matching options.</PopoverEmpty>
                                        )}
                                    </MultiSelectOptions>
                                    <MultiSelectFooter>
                                        <span>{selectedValues.length} selected</span>
                                        <ButtonComponent
                                            variant="secondary"
                                            size="s"
                                            disabled={selectedValues.length === 0}
                                            onClick={clearActiveFilter}
                                        >
                                            Clear
                                        </ButtonComponent>
                                    </MultiSelectFooter>
                                </>
                            ) : (
                                <SelectList
                                    role="listbox"
                                    aria-label={`${activeFilterLabel} options`}
                                >
                                    {visibleOptions.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            type="button"
                                            role="option"
                                            aria-selected={filters.date === option.value}
                                            title={option.title}
                                            disabled={option.disabled}
                                            data-popover-item
                                            onClick={() => onFilterChange("date", option.value)}
                                        >
                                            {filters.date === option.value && (
                                                <PopoverSelectedIcon aria-hidden="true">
                                                    <TfiAngleRight
                                                        aria-hidden="true"
                                                        focusable="false"
                                                    />
                                                </PopoverSelectedIcon>
                                            )}
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                    {visibleOptions.length === 0 && (
                                        <PopoverEmpty>No matching options.</PopoverEmpty>
                                    )}
                                </SelectList>
                            )}
                        </>
                    )}
                </CollapsedFilterPanel>
            </PopoverComponent>
        </CollapsedFilterTools>
    );
};
