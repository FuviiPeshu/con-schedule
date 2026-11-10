import { styled } from "styled-components";

import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";
import { popoverItem, popoverList } from "../Popover/Popover.styled";

export const MultiSelectInputForm = styled.form`
    display: inline-flex;
    align-items: center;

    input {
        border-top: none;
        border-left: none;
        border-right: none;
    }
`;

export const MultiSelectOptions = styled.div`
    ${popoverList}

    > label {
        ${popoverItem}
        display: flex;
        align-items: center;
    }
`;

export const MultiSelectFooter = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px;
    padding-top: 0;
    color: ${theme.textMuted};
    ${textStyle({ size: "s", spacing: "xs", uppercase: true })}
`;
