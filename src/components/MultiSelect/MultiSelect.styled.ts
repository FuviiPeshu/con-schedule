import { css, styled } from "styled-components";

import { BORDER_WIDTH } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle } from "../../styles/typography";
import { popoverItem, popoverList } from "../Popover/Popover.styled";

export const MultiSelectSearch = styled.form<{ $fill?: boolean }>`
    ${({ $fill }) =>
        $fill &&
        css`
            flex: 0 0 auto;
            padding: 16px 16px 12px;
        `}
`;

export const MultiSelectOptions = styled.div<{ $fill?: boolean }>`
    ${popoverList}

    > label {
        ${popoverItem}
        display: flex;
        align-items: center;
    }

    ${({ $fill }) =>
        $fill &&
        css`
            flex: 1 1 auto;
            align-content: start;
            min-height: 0;
            max-height: none;
            margin: 0 16px;
            border: ${BORDER_WIDTH.base} solid ${THEME.primary};

            > label {
                padding: 10px 12px;
            }
        `}
`;

export const MultiSelectFooterActions = styled.div`
    display: flex;
    gap: 8px;
`;

export const MultiSelectFooter = styled.div<{ $fill?: boolean }>`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px;
    padding-top: 0;
    color: ${THEME.textMuted};
    ${textStyle({ size: "s", spacing: "xs", uppercase: true })}

    ${({ $fill }) =>
        $fill &&
        css`
            flex: 0 0 auto;
            padding: 12px 16px;
        `}
`;
