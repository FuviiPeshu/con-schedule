import { useMemo } from "react";
import { TfiClose } from "react-icons/tfi";

import { APPLIED_FILTER_CONFIGS } from "../../configuration";
import { useExpandedFilter } from "../../hooks/useExpandedFilter";
import type { FilterOption, FilterOptions, ScheduleFilters } from "../../schedule.types";
import {
    AppliedFilterCompact,
    AppliedFiltersClear,
    AppliedFiltersEmpty,
    AppliedFiltersLabel,
    AppliedFiltersList,
    AppliedFiltersRemove,
    AppliedFiltersValue,
    AppliedFiltersWrapper,
    AppliedFilterWrapper,
    AppliedFilterWrapperHeader,
    ExpandedAppliedFilter,
    ExpandedAppliedFilterAction,
    ExpandedAppliedFilterActions,
    ExpandedAppliedFilterLabel,
    ExpandedAppliedFilterValue,
    ExpandedAppliedFilterWrapper,
} from "./AppliedFilters.styled";

interface AppliedFiltersProps {
    filters: ScheduleFilters;
    filterOptions: FilterOptions;
    onRemove: (filter: keyof ScheduleFilters) => void;
    onClear?: () => void;
    compact?: boolean;
}

export const AppliedFiltersComponent = ({
    filters,
    filterOptions,
    onRemove,
    onClear,
    compact = false,
}: AppliedFiltersProps) => {
    const appliedFilters = useMemo(
        () =>
            APPLIED_FILTER_CONFIGS.flatMap(({ filterKey, label }) => {
                const value = filters[filterKey];
                const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

                if (selectedValues.length === 0) {
                    return [];
                }

                const selectedOptions: FilterOption[] = selectedValues.map(
                    (selectedValue) =>
                        (filterKey !== "search" &&
                            filterOptions[filterKey].find(
                                (option) => option.value === selectedValue
                            )) || { value: selectedValue, label: selectedValue }
                );
                const displayValue = selectedOptions.map((option) => option.label).join(", ");
                const titleValue = selectedOptions
                    .map((option) => option.title ?? option.label)
                    .join(", ");

                return [{ filterKey, label, displayValue, titleValue }];
            }),
        [filterOptions, filters]
    );

    const {
        expandedFilter,
        fadingFilter,
        expandFilter,
        keepExpanded,
        handleMouseLeave,
        handleBlur,
        collapse,
    } = useExpandedFilter({ enabled: compact, activeFilters: appliedFilters });

    const handleRemove = (filterKey: keyof ScheduleFilters) => {
        collapse();
        onRemove(filterKey);
    };

    const handleClear = () => {
        collapse();
        onClear?.();
    };

    return compact && appliedFilters.length === 0 ? null : (
        <AppliedFiltersWrapper
            role="group"
            aria-label="Applied filters"
            aria-live="polite"
            $compact={compact}
        >
            <AppliedFiltersLabel $compact={compact}>
                {compact ? `Filters (${appliedFilters.length})` : "Applied filters"}
            </AppliedFiltersLabel>
            {appliedFilters.length > 0 ? (
                <AppliedFiltersList $compact={compact}>
                    {appliedFilters.map(({ filterKey, label, displayValue, titleValue }) => (
                        <AppliedFilterWrapper
                            key={filterKey}
                            onMouseEnter={compact ? () => keepExpanded(filterKey) : undefined}
                            onMouseLeave={
                                compact ? (event) => handleMouseLeave(filterKey, event) : undefined
                            }
                            title={!compact ? `${label}: ${titleValue}` : undefined}
                            $compact={compact}
                        >
                            {compact ? (
                                <>
                                    <AppliedFilterCompact
                                        type="button"
                                        aria-label={`Expand ${label.toLowerCase()} filter`}
                                        aria-expanded={expandedFilter === filterKey}
                                        title={`${label}: ${titleValue}`}
                                        onMouseEnter={() => {
                                            if (expandedFilter === filterKey) {
                                                keepExpanded(filterKey);
                                            } else {
                                                expandFilter(filterKey);
                                            }
                                        }}
                                        onClick={(event) => {
                                            event.currentTarget.blur();
                                            expandFilter(filterKey);
                                        }}
                                    >
                                        <span>{label}</span>
                                    </AppliedFilterCompact>
                                    {expandedFilter === filterKey && (
                                        <ExpandedAppliedFilterWrapper
                                            role="group"
                                            aria-label={`${label} filter details`}
                                            onMouseEnter={() => keepExpanded(filterKey)}
                                            onMouseLeave={(event) =>
                                                handleMouseLeave(filterKey, event)
                                            }
                                            onFocus={() => keepExpanded(filterKey)}
                                            onBlur={(event) => handleBlur(filterKey, event)}
                                            $visible={fadingFilter !== filterKey}
                                        >
                                            <ExpandedAppliedFilter>
                                                <ExpandedAppliedFilterLabel>
                                                    {label}
                                                </ExpandedAppliedFilterLabel>
                                                <ExpandedAppliedFilterValue title={titleValue}>
                                                    {displayValue}
                                                </ExpandedAppliedFilterValue>
                                            </ExpandedAppliedFilter>
                                            <ExpandedAppliedFilterActions>
                                                <ExpandedAppliedFilterAction
                                                    variant="secondary"
                                                    size="s"
                                                    aria-label={`Remove ${label.toLowerCase()} filter`}
                                                    title={`Remove ${label.toLowerCase()} filter`}
                                                    onClick={() => handleRemove(filterKey)}
                                                >
                                                    <TfiClose
                                                        aria-hidden="true"
                                                        focusable="false"
                                                    />
                                                </ExpandedAppliedFilterAction>
                                            </ExpandedAppliedFilterActions>
                                        </ExpandedAppliedFilterWrapper>
                                    )}
                                </>
                            ) : (
                                <>
                                    <AppliedFilterWrapperHeader>
                                        <span>{label}</span>
                                        <AppliedFiltersRemove
                                            variant="secondary"
                                            size="s"
                                            aria-label={`Remove ${label.toLowerCase()} filter`}
                                            title={`Remove ${label.toLowerCase()} filter`}
                                            onClick={() => onRemove(filterKey)}
                                        >
                                            <TfiClose aria-hidden="true" focusable="false" />
                                        </AppliedFiltersRemove>
                                    </AppliedFilterWrapperHeader>
                                    <AppliedFiltersValue title={titleValue}>
                                        {displayValue}
                                    </AppliedFiltersValue>
                                </>
                            )}
                        </AppliedFilterWrapper>
                    ))}
                </AppliedFiltersList>
            ) : (
                <AppliedFiltersEmpty>// NO FILTERS APPLIED</AppliedFiltersEmpty>
            )}
            {compact && onClear && (
                <AppliedFiltersClear
                    variant="primary"
                    size="s"
                    aria-label="Clear all filters"
                    title="Clear all filters"
                    onClick={handleClear}
                >
                    CLEAR
                </AppliedFiltersClear>
            )}
        </AppliedFiltersWrapper>
    );
};
