import type { InputHTMLAttributes, ReactNode } from "react";
import type { IconType } from "react-icons/lib";
import { TfiClose } from "react-icons/tfi";

import {
    CheckboxControl,
    CheckboxIcon,
    CheckboxInput,
    CheckboxLabel,
    CheckboxMark,
} from "./Checkbox.styled";

export interface CheckboxProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "onChange"
> {
    label: string;
    labelContent?: ReactNode;
    onChange: (checked: boolean) => void;
    icon?: React.ReactElement<IconType>;
    bold?: boolean;
    compact?: boolean;
    highlighted?: boolean;
}

export const CheckboxComponent = ({
    label,
    labelContent,
    onChange,
    icon,
    bold,
    compact = false,
    highlighted = false,
    ...props
}: CheckboxProps) => (
    <CheckboxLabel
        title={compact ? label : undefined}
        data-highlighted={highlighted || undefined}
        $bold={bold}
        $compact={compact}
    >
        <CheckboxControl>
            <CheckboxInput
                {...props}
                type="checkbox"
                aria-label={compact ? label : props["aria-label"]}
                onChange={(event) => onChange(event.target.checked)}
            />
            <CheckboxMark aria-hidden="true">
                <TfiClose aria-hidden="true" focusable="false" />
            </CheckboxMark>
        </CheckboxControl>
        {!compact && (labelContent ?? label)}
        {icon && <CheckboxIcon aria-hidden="true">{icon}</CheckboxIcon>}
    </CheckboxLabel>
);
