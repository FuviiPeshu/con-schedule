import type { ButtonHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import type { LinkProps } from "react-router-dom";

import { StyledButton } from "./Button.styled";

export type ButtonVariant = "primary" | "secondary" | "icon";
export type ButtonSize = "s" | "m" | "l";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant: ButtonVariant;
    size?: ButtonSize;
}

export interface ButtonLinkProps extends LinkProps {
    variant: ButtonVariant;
    size?: ButtonSize;
}

export const ButtonComponent = ({
    variant,
    size = "m",
    type = "button",
    ...props
}: ButtonProps) => <StyledButton {...props} type={type} $variant={variant} $size={size} />;

export const ButtonLinkComponent = ({ variant, size = "m", ...props }: ButtonLinkProps) => (
    <StyledButton as={Link} {...props} $variant={variant} $size={size} />
);
