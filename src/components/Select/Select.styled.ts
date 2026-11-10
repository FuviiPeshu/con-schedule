import { css, styled } from "styled-components";

import { chevron, ellipsis, field } from "../../styles/mixins";
import { borderWidth } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";
import { popoverItem, popoverList, popoverSelectedItem } from "../Popover/Popover.styled";
import type { SelectSize } from "./Select.component";

const selectFieldStyles: Record<SelectSize, ReturnType<typeof css>> = {
    m: css`
        ${field};
        min-height: 42px;
        cursor: pointer;

        &:not(:disabled):hover {
            border-color: ${theme.primaryAccent};
        }

        ${chevron({ inset: 10 })}
    `,
    s: css`
        ${field};
        min-height: 32px;
        padding: 4px 6px;
        border: ${borderWidth.base} solid ${theme.primary};
        background-color: ${theme.surfaceDark};
        cursor: pointer;
        ${textStyle({ size: "m", spacing: "s" })}

        &:not(:disabled):hover {
            border-color: ${theme.primaryAction};
            color: ${theme.primaryAction};
        }

        ${chevron({ inset: 4 })}
    `,
};

export const SelectTrigger = styled.button<{ $size: SelectSize }>`
    ${({ $size }) => selectFieldStyles[$size]}
    display: flex;
    align-items: center;
    text-align: left;

    &[aria-expanded="true"] {
        border-color: ${theme.primaryAccent};
    }
`;

export const SelectInputForm = styled.form`
    display: inline-flex;
    align-items: center;

    input {
        border-top: none;
        border-left: none;
        border-right: none;
    }
`;

export const SelectSummary = styled.span`
    min-width: 0;
    ${ellipsis}
`;

export const SelectList = styled.div`
    ${popoverList}
`;

export const SelectItem = styled.button`
    ${popoverItem}

    &[aria-selected="true"] {
        ${popoverSelectedItem}
    }
`;
