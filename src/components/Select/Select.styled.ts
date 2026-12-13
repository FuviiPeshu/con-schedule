import { css, styled } from "styled-components";

import { ellipsis, field } from "../../styles/mixins";
import { BORDER_WIDTH } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle } from "../../styles/typography";
import { popoverItem, popoverList, popoverSelectedItem } from "../Popover/Popover.styled";
import type { SelectSize } from "./Select.component";

const SELECT_FIELD_STYLES: Record<SelectSize, ReturnType<typeof css>> = {
    m: css`
        ${field};
        min-height: 42px;
        cursor: pointer;

        &:not(:disabled):hover {
            border-color: ${THEME.primaryAccent};
        }
    `,
    s: css`
        ${field};
        min-height: 32px;
        padding: 4px 6px;
        border: ${BORDER_WIDTH.base} solid ${THEME.primary};
        background-color: ${THEME.surfaceDark};
        cursor: pointer;
        ${textStyle({ size: "m", spacing: "s" })}

        &:not(:disabled):hover {
            border-color: ${THEME.primaryAction};
            color: ${THEME.primaryAction};
        }
    `,
};

export const SelectTrigger = styled.button<{ $size: SelectSize }>`
    ${({ $size }) => SELECT_FIELD_STYLES[$size]}
    display: flex;
    align-items: center;
    text-align: left;

    &[aria-expanded="true"] {
        border-color: ${THEME.primaryAccent};
    }
`;

export const SelectCaret = styled.span`
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 12px;
    height: 12px;
    margin-left: 8px;
    color: ${THEME.primaryAccent};

    svg {
        display: block;
        width: 100%;
        height: 100%;
    }
`;

export const SelectSummary = styled.span`
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    align-self: stretch;
    min-width: 0;
    line-height: 1;
    ${ellipsis}
`;

export const SelectList = styled.div`
    ${popoverList}
`;

export const SelectItem = styled.button`
    ${popoverItem}
    display: flex;
    align-items: center;

    &[aria-selected="true"] {
        ${popoverSelectedItem}
    }

    &:disabled {
        opacity: 0.5;
        cursor: default;
    }

    &:disabled:hover,
    &:disabled:focus-visible {
        background: transparent;
        color: ${THEME.text};
    }

    &[aria-selected="true"]:disabled:hover,
    &[aria-selected="true"]:disabled:focus-visible {
        color: ${THEME.primaryAction};
    }
`;
