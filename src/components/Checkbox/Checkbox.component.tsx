import type { InputHTMLAttributes } from "react";
import { TfiClose } from "react-icons/tfi";

import { CheckboxControl, CheckboxInput, CheckboxLabel, CheckboxMark } from "./Checkbox.styled";

export interface CheckboxProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "onChange"
> {
    label: string;
    onChange: (checked: boolean) => void;
    bold?: boolean;
}

export const CheckboxComponent = ({ label, onChange, bold, ...props }: CheckboxProps) => (
    <CheckboxLabel $bold={bold}>
        <CheckboxControl>
            <CheckboxInput
                {...props}
                type="checkbox"
                onChange={(event) => onChange(event.target.checked)}
            />
            <CheckboxMark aria-hidden="true">
                <TfiClose aria-hidden="true" focusable="false" />
            </CheckboxMark>
        </CheckboxControl>
        {label}
    </CheckboxLabel>
);
