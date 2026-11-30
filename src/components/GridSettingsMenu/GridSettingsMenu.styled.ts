import { css, styled } from "styled-components";

import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";
import { ButtonComponent } from "../Button";
import { popoverItem, popoverList } from "../Popover/Popover.styled";

export const GridSettingsTrigger = styled.button<{ $compact: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 0;
    border: 0;
    background: transparent;
    color: ${theme.textSubtle};
    cursor: pointer;
    ${textStyle({ size: "m", weight: "bold", spacing: "s", uppercase: true })}

    &:hover,
    &:focus-visible,
    &[aria-expanded="true"] {
        color: ${theme.primaryAction};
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

export const GridSettingsCaret = styled.span`
    display: grid;
    place-items: center;
    flex: none;
    width: 20px;
    height: 20px;

    svg {
        display: block;
        width: 12px;
        height: 12px;
    }
`;

export const GridSettingsCornerTrigger = styled(ButtonComponent)`
    border-left: 0;

    &:not(:disabled):hover,
    &:focus-visible,
    &[aria-expanded="true"] {
        background: ${theme.surfaceHover};
        color: ${theme.primaryAction};
    }
`;

export const GridSettingsCornerIcon = styled.div`
    width: 32px;
    height: 32px;
`;

export const GridSettingsList = styled.div`
    ${popoverList}
`;

export const GridSettingsItem = styled.button`
    ${popoverItem}
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
`;

export const GridSettingsItemIcon = styled.span`
    display: inline-flex;
    flex: none;
    width: 16px;
    height: 16px;
    color: ${theme.primaryAccent};

    svg {
        display: block;
        width: 100%;
        height: 100%;
    }
`;
