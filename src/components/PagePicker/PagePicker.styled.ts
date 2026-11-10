import { styled } from "styled-components";

import { ellipsis } from "../../styles/mixins";
import { borderWidth, transition } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";
import { popoverItem, popoverList, popoverSelectedItem } from "../Popover/Popover.styled";

export const PagePickerForm = styled.form`
    display: inline-flex;
    align-items: center;

    input {
        border-top: none;
        border-left: none;
        border-right: none;
    }
`;

export const PagePickerStatus = styled.span<{ $minWidth?: number }>`
    width: ${({ $minWidth }) => ($minWidth ? `${$minWidth + 2}ch` : "auto")};
    padding: 0 8px;
    ${ellipsis}
    color: ${theme.textSubtle};
    ${textStyle({ size: "m", spacing: "s" })}
    text-align: center;
`;

export const PagePickerTrigger = styled.button<{ $minWidth?: number }>`
    width: ${({ $minWidth }) => ($minWidth ? `${$minWidth + 2}ch` : "auto")};
    min-height: 32px;
    padding: 0 8px;
    border: ${borderWidth.base} solid transparent;
    border-bottom-color: ${theme.primaryDeep};
    background: transparent;
    color: ${theme.textSubtle};
    cursor: pointer;
    text-align: center;
    text-transform: inherit;
    ${ellipsis}
    ${textStyle({ size: "m", spacing: "s" })}
    ${transition({ properties: ["color", "border-color"], duration: "fast" })}

    &:hover,
    &[aria-expanded="true"] {
        border-color: ${theme.primaryAction};
        color: ${theme.primaryAction};
    }
`;

export const PagePickerList = styled.ul`
    ${popoverList}
`;

export const PagePickerItem = styled.button`
    ${popoverItem}
    ${ellipsis}

    &[aria-current="page"] {
        ${popoverSelectedItem}
    }
`;
