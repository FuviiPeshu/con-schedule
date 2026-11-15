import type { InputHTMLAttributes } from "react";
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
    onChange: (checked: boolean) => void;
    icon?: React.ReactElement<IconType>;
    bold?: boolean;
    compact?: boolean;
}

export const CheckboxComponent = ({
    label,
    onChange,
    icon,
    bold,
    compact = false,
    ...props
}: CheckboxProps) => (
    <CheckboxLabel $bold={bold} $compact={compact} title={compact ? label : undefined}>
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
        {!compact && label}
        {icon && <CheckboxIcon aria-hidden="true">{icon}</CheckboxIcon>}
    </CheckboxLabel>
);
