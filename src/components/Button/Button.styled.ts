import { css, styled } from "styled-components";

import { BORDER_WIDTH } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle, type FontSize } from "../../styles/typography";
import type { ButtonSize, ButtonVariant } from "./Button.component";

interface StyledButtonProps {
    $variant: ButtonVariant;
    $size: ButtonSize;
}

const TEXT_SIZES: Record<ButtonSize, { padding: string; fontSize: FontSize }> = {
    s: { padding: "4px 6px", fontSize: "s" },
    m: { padding: "6px 8px", fontSize: "base" },
    l: { padding: "8px 10px", fontSize: "base" },
};

const MIN_SIZES: Record<ButtonSize, { side: string; padding: string; fontSize: FontSize }> = {
    s: { side: "24px", padding: "0 4px", fontSize: "m" },
    m: { side: "32px", padding: "0 8px", fontSize: "base" },
    l: { side: "40px", padding: "0 8px", fontSize: "l" },
};

const primaryStyles = css<StyledButtonProps>`
    padding: ${({ $size }) => TEXT_SIZES[$size].padding};
    border-color: ${THEME.primaryAction};
    background: ${THEME.primaryAction};
    color: ${THEME.textAction};
    ${({ $size }) =>
        textStyle({
            size: TEXT_SIZES[$size].fontSize,
            lineHeight: "tight",
            spacing: "l",
            uppercase: true,
        })}

    &:focus-visible,
    &:not(:disabled):hover {
        background: ${THEME.black}AA;
        color: ${THEME.primaryAction};
    }
`;

const secondaryStyles = css<StyledButtonProps>`
    min-width: ${({ $size }) => MIN_SIZES[$size].side};
    min-height: ${({ $size }) => MIN_SIZES[$size].side};
    padding: ${({ $size }) => MIN_SIZES[$size].padding};
    border-color: ${THEME.primary};
    background: transparent;
    color: ${THEME.text};
    ${({ $size }) => textStyle({ size: MIN_SIZES[$size].fontSize, lineHeight: "none" })}

    &:focus-visible,
    &:not(:disabled):hover {
        background: ${THEME.surfaceHover}AA;
        border-color: ${THEME.primaryAction};
        color: ${THEME.primaryAction};
    }
`;

const iconStyles = css<StyledButtonProps>`
    ${secondaryStyles}
    width: 100%;
    height: 100%;
    padding: 0;
    color: ${THEME.textSubtle};

    svg {
        display: block;
        width: 100%;
        height: 100%;
    }
`;

export const StyledButton = styled.button<StyledButtonProps>`
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    border: ${BORDER_WIDTH.base} solid transparent;
    cursor: pointer;
    text-align: center;
    text-decoration: none;
    ${textStyle({ weight: "bold" })}

    &:disabled {
        cursor: default;
        opacity: 0.5;
    }

    ${({ $variant }) =>
        $variant === "primary" ? primaryStyles : $variant === "icon" ? iconStyles : secondaryStyles}
`;
