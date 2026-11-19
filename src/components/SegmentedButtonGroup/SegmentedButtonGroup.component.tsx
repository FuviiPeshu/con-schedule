import type { ReactNode } from "react";

import {
    SegmentedButton,
    SegmentedButtonIcon,
    SegmentedGroup,
} from "./SegmentedButtonGroup.styled";

export type SegmentedButtonOrientation = "horizontal" | "vertical";

export interface SegmentedButtonOption<T extends string> {
    value: T;
    content: string | ReactNode;
    "aria-label"?: string;
    icon?: ReactNode;
    disabled?: boolean;
}

export interface SegmentedButtonGroupProps<T extends string> {
    options: readonly SegmentedButtonOption<T>[];
    value: T;
    onChange: (value: T) => void;
    "aria-label": string;
    orientation?: SegmentedButtonOrientation;
    fill?: boolean;
    className?: string;
}

export const SegmentedButtonGroupComponent = <T extends string>({
    options,
    value,
    onChange,
    "aria-label": ariaLabel,
    orientation = "horizontal",
    fill = false,
    className,
}: SegmentedButtonGroupProps<T>) => (
    <SegmentedGroup
        className={className}
        role="group"
        aria-label={ariaLabel}
        $orientation={orientation}
        $fill={fill}
    >
        {options.map((option) => {
            const label =
                option["aria-label"] ??
                (typeof option.content === "string" ? option.content : undefined);

            return (
                <SegmentedButton
                    key={option.value}
                    type="button"
                    $active={value === option.value}
                    $orientation={orientation}
                    $fill={fill}
                    $custom={typeof option.content !== "string"}
                    aria-label={label}
                    title={label}
                    aria-pressed={value === option.value}
                    disabled={option.disabled}
                    onClick={() => onChange(option.value)}
                >
                    {orientation !== "vertical" && option.content}
                    {option.icon && (
                        <SegmentedButtonIcon aria-hidden="true">{option.icon}</SegmentedButtonIcon>
                    )}
                </SegmentedButton>
            );
        })}
    </SegmentedGroup>
);
