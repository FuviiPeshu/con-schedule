import type { ReactNode } from "react";

import {
    SegmentedButton,
    SegmentedButtonIcon,
    SegmentedGroup,
} from "./SegmentedButtonGroup.styled";

export type SegmentedButtonOrientation = "horizontal" | "vertical";

export interface SegmentedButtonOption<T extends string> {
    value: T;
    label: string;
    icon?: ReactNode;
}

export interface SegmentedButtonGroupProps<T extends string> {
    options: readonly SegmentedButtonOption<T>[];
    value: T;
    onChange: (value: T) => void;
    "aria-label": string;
    orientation?: SegmentedButtonOrientation;
}

export const SegmentedButtonGroupComponent = <T extends string>({
    options,
    value,
    onChange,
    "aria-label": ariaLabel,
    orientation = "horizontal",
}: SegmentedButtonGroupProps<T>) => (
    <SegmentedGroup role="group" aria-label={ariaLabel} $orientation={orientation}>
        {options.map((option) => (
            <SegmentedButton
                key={option.value}
                type="button"
                $active={value === option.value}
                $orientation={orientation}
                aria-label={option.label}
                title={orientation === "vertical" ? option.label : undefined}
                aria-pressed={value === option.value}
                onClick={() => onChange(option.value)}
            >
                {orientation === "vertical" && option.icon ? (
                    <SegmentedButtonIcon aria-hidden="true">{option.icon}</SegmentedButtonIcon>
                ) : (
                    <>
                        {option.label}
                        {option.icon && (
                            <SegmentedButtonIcon aria-hidden="true">
                                {option.icon}
                            </SegmentedButtonIcon>
                        )}
                    </>
                )}
            </SegmentedButton>
        ))}
    </SegmentedGroup>
);
