import { styled } from "styled-components";

import { ellipsis } from "../../styles/mixins";
import { BORDER_WIDTH, transition } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle } from "../../styles/typography";
import { popoverItem, popoverList, popoverSelectedItem } from "../Popover/Popover.styled";

export const PagePickerStatus = styled.span<{ $minWidth?: number }>`
    width: ${({ $minWidth }) => ($minWidth ? `${$minWidth + 2}ch` : "auto")};
    padding: 0 8px;
    ${ellipsis}
    color: ${THEME.textSubtle};
    ${textStyle({ size: "m", spacing: "s" })}
    text-align: center;
`;

export const PagePickerTrigger = styled.button<{ $minWidth?: number }>`
    width: ${({ $minWidth }) => ($minWidth ? `${$minWidth + 2}ch` : "auto")};
    min-height: 32px;
    padding: 0 8px;
    border: ${BORDER_WIDTH.base} solid transparent;
    border-bottom-color: ${THEME.primary};
    background: transparent;
    color: ${THEME.textSubtle};
    cursor: pointer;
    text-align: center;
    text-transform: inherit;
    ${ellipsis}
    ${textStyle({ size: "m", spacing: "s" })}
    ${transition({ properties: ["color", "border-color"], duration: "fast" })}

    &:hover,
    &[aria-expanded="true"] {
        border-color: ${THEME.primaryAction};
        color: ${THEME.primaryAction};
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
