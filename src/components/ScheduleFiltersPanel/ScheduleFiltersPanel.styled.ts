import { css, styled } from "styled-components";

import { media } from "../../styles/media";
import { borderWidth } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { textStyle, typography } from "../../styles/typography";
import { ButtonComponent } from "../Button";

export const FilterAside = styled.aside<{ $collapsed: boolean }>`
    grid-area: aside;
    display: flex;
    flex-direction: column;
    border-right: ${borderWidth.thin} solid ${theme.primaryDeep};
    color: ${theme.text};
    background: ${theme.surfaceDark};
    padding: 20px;

    ${({ $collapsed }) =>
        $collapsed &&
        css`
            width: 80px;
            padding-right: 8px;
            padding-left: 8px;
        `}

    ${media.mobile} {
        display: block;
        width: 100%;
        min-height: auto;
        border-right: 0;
        border-bottom: ${borderWidth.base} solid ${theme.primaryAction};
    }
`;

export const FilterBody = styled.div`
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: 0;
    padding-top: 16px;
`;

export const FilterHeader = styled.div<{ $collapsed: boolean }>`
    display: flex;
    align-items: center;
    justify-content: space-between;

    ${({ $collapsed }) =>
        $collapsed &&
        css`
            justify-content: center;
        `}
`;

export const FilterPanelTitle = styled.h2`
    display: block;
    margin: 0;
    color: ${theme.primaryAction};
    ${textStyle({ size: "display", weight: "bold", spacing: "l", uppercase: true })}

    ${media.tablet} {
        ${textStyle({ size: "xl", spacing: "s" })}
    }
`;

export const CollapsedFilterTools = styled.div`
    display: grid;
    justify-items: center;
    gap: 8px;
    width: 100%;
    margin-bottom: 16px;
`;

export const CollapsedFilterButton = styled(ButtonComponent)`
    position: relative;
    width: 42px;
    height: 42px;
`;

export const CollapsedFilterIcon = styled.span`
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;

    svg {
        display: block;
        width: 100%;
        height: 100%;
    }
`;

export const CollapsedFilterCount = styled.span`
    position: absolute;
    bottom: -2px;
    right: -2px;
    min-width: 14px;
    height: 14px;
    padding: 0 2px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${theme.primaryAction};
    color: ${theme.textAction};
    ${textStyle({ size: "xxs", weight: "bold", lineHeight: "none" })}
`;

export const CollapsedFilterPanel = styled.div`
    display: flex;
    flex-direction: column;
    padding-top: 8px;
    gap: 8px;

    input[type="search"] {
        border-left: none;
        border-right: none;
    }
`;

export const CollapseButton = styled(ButtonComponent)`
    width: 42px;
    height: 42px;

    ${media.mobile} {
        display: none;
        user-select: none;
        pointer-events: none;
    }
`;

export const CollapseIcon = styled.div<{ $collapsed: boolean }>`
    width: 38px;
    height: 38px;
    transform: translateX(${({ $collapsed }) => ($collapsed ? -4 : 4)}px);
`;

export const FilterControls = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;

    ${media.desktopLowHeight} {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;

        > label:first-child,
        > button {
            grid-column: 1 / -1;
        }
    }
`;

export const FilterLabel = styled.label`
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    color: ${theme.primaryAccent};
    ${typography.boldUppercaseLabel}

    ${media.desktopLowHeight} {
        gap: 2px;
    }
`;

export const ResetButton = styled(ButtonComponent)`
    margin-top: 8px;
`;
