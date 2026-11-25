import { css, styled } from "styled-components";

import { borderWidth } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";

export const CheckboxLabel = styled.label<{ $bold?: boolean; $compact?: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: ${theme.textSubtle};
    cursor: pointer;
    ${({ $bold }) => textStyle({ size: "m", weight: $bold ? "bold" : "regular", spacing: "s", uppercase: true })}

    &[data-highlighted] {
        color: ${theme.primaryAction};
    }

    &:has(input:disabled) {
        cursor: default;
        color: ${theme.textMuted};
        opacity: 0.5;
    }

    &:not(:has(input:disabled)):hover {
        color: ${theme.primaryAction};
    }

    &:has(input:checked) {
        ${textStyle({ weight: "bold" })}
    }

    ${({ $compact }) =>
        $compact &&
        css`
            justify-content: center;
            width: 100%;
            min-height: 32px;
            gap: 4px;
        `}
`;

export const CheckboxControl = styled.span`
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 20px;
    height: 20px;
`;

export const CheckboxIcon = styled.span`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 16px;
    height: 16px;

    svg {
        display: block;
        width: 14px;
        height: 14px;
    }
`;

export const CheckboxInput = styled.input`
    appearance: none;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    border: ${borderWidth.base} solid ${theme.primary};
    background: transparent;
    cursor: pointer;

    &:checked {
        border-color: ${theme.primaryAction};
        background: ${theme.primary};
    }

    &:disabled {
        cursor: default;
        border-color: ${theme.textMuted};
        opacity: 0.5;
    }

    ${CheckboxLabel}:not(:has(input:disabled)):hover & {
        border-color: ${theme.primaryAction};
    }
`;

export const CheckboxMark = styled.span`
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: ${theme.textSubtle};
    opacity: 0;
    pointer-events: none;

    svg {
        display: block;
        width: 12px;
        height: 12px;
    }

    ${CheckboxInput}:checked + & {
        opacity: 1;
    }

    ${CheckboxLabel}:has(input:disabled) & {
        color: ${theme.textMuted};
    }

    ${CheckboxLabel}:not(:has(input:disabled)):hover & {
        color: ${theme.primaryAction};
    }
`;
