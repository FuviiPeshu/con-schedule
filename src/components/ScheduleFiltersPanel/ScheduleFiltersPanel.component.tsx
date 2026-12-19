import { TfiShiftLeftAlt, TfiShiftRightAlt } from "react-icons/tfi";

import { FILTER_INPUT_CONFIG, FILTER_SELECT_CONFIGS } from "../../configuration";
import { ScheduleView } from "../../schedule.types";
import type { FilterOptions, ListDisplayMode, ScheduleFilters } from "../../schedule.types";
import { AppliedFiltersComponent } from "../AppliedFilters";
import type { GridSettingsActions } from "../GridSettingsMenu";
import { InputComponent } from "../Input";
import { MultiSelectComponent } from "../MultiSelect";
import { ScheduleViewControlsComponent } from "../ScheduleViewControls";
import { SelectComponent } from "../Select";
import { CollapsedFilterControls } from "./CollapsedFilterControls.component";
import {
    CollapseButton,
    CollapseIcon,
    FilterAside,
    FilterBody,
    FilterControls,
    FilterHeader,
    FilterLabel,
    FilterPanelTitle,
    ResetButton,
} from "./ScheduleFiltersPanel.styled";

interface ScheduleFiltersPanelProps {
    filters: ScheduleFilters;
    filterOptions: FilterOptions;
    filtersOpen: boolean;
    hasActiveFilters: boolean;
    view: ScheduleView;
    onViewChange: (view: ScheduleView) => void;
    listDisplayMode: ListDisplayMode;
    onListDisplayModeChange: (mode: ListDisplayMode) => void;
    gridSettings: GridSettingsActions;
    onToggle: () => void;
    onFilterChange: (
        filter: keyof ScheduleFilters,
        value: ScheduleFilters[keyof ScheduleFilters]
    ) => void;
    onClear: () => void;
}

export const ScheduleFiltersPanel = ({
    filters,
    filterOptions,
    filtersOpen,
    hasActiveFilters,
    view,
    onViewChange,
    listDisplayMode,
    onListDisplayModeChange,
    gridSettings,
    onToggle,
    onFilterChange,
    onClear,
}: ScheduleFiltersPanelProps) => {
    // Grid always shows one day so its date is not listed as filter and cannot be changed here
    const isGrid = view === ScheduleView.Grid;
    const appliedFilters = isGrid ? { ...filters, date: "" } : filters;

    return (
        <FilterAside aria-label="Schedule filters" $collapsed={!filtersOpen}>
            <FilterHeader $collapsed={!filtersOpen}>
                <FilterPanelTitle $collapsed={!filtersOpen}>Control panel</FilterPanelTitle>
                <CollapseButton
                    variant="icon"
                    aria-label={filtersOpen ? "Collapse filters" : "Expand filters"}
                    aria-expanded={filtersOpen}
                    aria-controls="schedule-filters"
                    title={filtersOpen ? "Collapse filters" : "Expand filters"}
                    onClick={onToggle}
                >
                    <CollapseIcon aria-hidden="true" $collapsed={!filtersOpen}>
                        {filtersOpen ? (
                            <TfiShiftLeftAlt aria-hidden="true" focusable="false" />
                        ) : (
                            <TfiShiftRightAlt aria-hidden="true" focusable="false" />
                        )}
                    </CollapseIcon>
                </CollapseButton>
            </FilterHeader>
            {filtersOpen ? (
                <FilterBody id="schedule-filters">
                    <ScheduleViewControlsComponent
                        view={view}
                        onViewChange={onViewChange}
                        listDisplayMode={listDisplayMode}
                        onListDisplayModeChange={onListDisplayModeChange}
                        gridSettings={gridSettings}
                    />
                    <FilterControls role="group" aria-label="Schedule filters">
                        <FilterLabel>
                            {FILTER_INPUT_CONFIG.label}
                            <InputComponent
                                type="search"
                                aria-label={FILTER_INPUT_CONFIG.emptyLabel}
                                placeholder={FILTER_INPUT_CONFIG.emptyLabel}
                                value={filters.search}
                                onChange={(value) => onFilterChange("search", value)}
                            />
                        </FilterLabel>
                        {FILTER_SELECT_CONFIGS.map(({ label, filterKey, emptyLabel }) => (
                            <FilterLabel key={filterKey}>
                                {label}
                                {filterKey !== "date" ? (
                                    <MultiSelectComponent
                                        aria-label={`Filter by ${label.toLocaleLowerCase()}`}
                                        value={filters[filterKey]}
                                        options={filterOptions[filterKey]}
                                        emptyLabel={emptyLabel}
                                        onChange={(value) => onFilterChange(filterKey, value)}
                                        searchable
                                    />
                                ) : (
                                    <SelectComponent
                                        size="m"
                                        aria-label={`Filter by ${label.toLocaleLowerCase()}`}
                                        value={filters[filterKey]}
                                        options={filterOptions[filterKey]}
                                        emptyLabel={emptyLabel}
                                        onChange={(value) => onFilterChange(filterKey, value)}
                                        emptyDisabled={isGrid}
                                        searchable
                                    />
                                )}
                            </FilterLabel>
                        ))}
                    </FilterControls>
                    <AppliedFiltersComponent
                        filters={appliedFilters}
                        filterOptions={filterOptions}
                        onRemove={(filter) => onFilterChange(filter, "")}
                    />
                    <ResetButton variant="primary" disabled={!hasActiveFilters} onClick={onClear}>
                        Clear all filters
                    </ResetButton>
                </FilterBody>
            ) : (
                <>
                    <ScheduleViewControlsComponent
                        view={view}
                        onViewChange={onViewChange}
                        listDisplayMode={listDisplayMode}
                        onListDisplayModeChange={onListDisplayModeChange}
                        gridSettings={gridSettings}
                        collapsed
                    />
                    <CollapsedFilterControls
                        filters={filters}
                        activeFilters={appliedFilters}
                        disableAllDates={isGrid}
                        filterOptions={filterOptions}
                        onFilterChange={onFilterChange}
                    />
                    <AppliedFiltersComponent
                        filters={appliedFilters}
                        filterOptions={filterOptions}
                        onRemove={(filter) => onFilterChange(filter, "")}
                        onClear={onClear}
                        compact
                    />
                </>
            )}
        </FilterAside>
    );
};
