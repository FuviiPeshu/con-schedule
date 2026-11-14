import { styled } from "styled-components";

import { borderWidth } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";

export const CheckboxLabel = styled.label<{ $bold?: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: ${theme.textSubtle};
    cursor: pointer;
    ${({ $bold }) => textStyle({ size: "m", weight: $bold ? "bold" : "regular", spacing: "s", uppercase: true })}

    &:hover {
        color: ${theme.primaryAction};
    }

    &:has(input:checked) {
        ${textStyle({ weight: "bold" })}
    }
`;

export const CheckboxControl = styled.span`
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: 20px;
    height: 20px;
`;

export const CheckboxInput = styled.input`
    appearance: none;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    border: ${borderWidth.base} solid ${theme.primaryDeep};
    background: transparent;
    cursor: pointer;

    &:checked {
        border-color: ${theme.primaryAction};
        background: ${theme.primaryDeep};
    }

    ${CheckboxLabel}:hover & {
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

    ${CheckboxLabel}:hover & {
        color: ${theme.primaryAction};
    }
`;
