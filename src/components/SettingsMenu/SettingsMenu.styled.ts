import { styled } from "styled-components";

import { THEME } from "../../styles/theme";
import { textStyle, TYPOGRAPHY } from "../../styles/typography";
import { ButtonComponent } from "../Button";
import { popoverItem, popoverList } from "../Popover/Popover.styled";

export const SettingsTrigger = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 0;
    border: 0;
    background: transparent;
    color: ${THEME.textSubtle};
    cursor: pointer;
    ${textStyle({ size: "m", weight: "bold", spacing: "s", uppercase: true })}

    &:hover,
    &:focus-visible,
    &[aria-expanded="true"] {
        color: ${THEME.primaryAction};
    }

    svg {
        flex: none;
        width: 18px;
        height: 18px;
    }
`;

export const CollapsedSettingsTrigger = styled(ButtonComponent)`
    width: 42px;
    height: 42px;

    svg {
        width: 18px;
        height: 18px;
    }
`;

export const SettingsList = styled.div`
    ${popoverList}
    max-height: none;
`;

export const SettingsSection = styled.div`
    display: grid;
`;

export const SettingsSectionTitle = styled.span`
    padding: 6px 8px;
    background: ${THEME.primary};
    color: ${THEME.text};
    text-align: center;
    ${TYPOGRAPHY.boldUppercaseLabel}
`;

export const SettingsResetWrapper = styled.div`
    display: grid;
    background: ${THEME.primary};
    padding: 8px;
`;

export const SettingsItem = styled.button`
    ${popoverItem}
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
`;

export const SettingsItemIcon = styled.span`
    display: inline-flex;
    flex: none;
    width: 16px;
    height: 16px;
    color: ${THEME.primaryAccent};

    svg {
        display: block;
        width: 100%;
        height: 100%;
    }
`;
