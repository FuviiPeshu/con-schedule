import { css, styled } from "styled-components";

import { MEDIA } from "../../styles/media";
import { BORDER_WIDTH, DURATION, EASING } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle, TYPOGRAPHY } from "../../styles/typography";
import { ButtonComponent } from "../Button";

export const FilterAside = styled.aside<{ $collapsed: boolean }>`
    grid-area: aside;
    display: flex;
    flex-direction: column;
    border-right: ${BORDER_WIDTH.thin} solid ${THEME.primary};
    color: ${THEME.text};
    background: ${THEME.surfaceDark};
    padding: 20px;
    transition: padding ${DURATION.base}ms ${EASING.inOut};

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }

    ${({ $collapsed }) =>
        $collapsed &&
        css`
            padding-right: 8px;
            padding-left: 8px;
        `}

    ${MEDIA.mobile} {
        display: block;
        width: 100%;
        min-height: auto;
        border-right: 0;
        border-bottom: ${BORDER_WIDTH.base} solid ${THEME.primaryAction};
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
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 42px;
    align-items: center;
    gap: 8px;
    transition: grid-template-columns ${DURATION.base}ms ${EASING.inOut};

    ${({ $collapsed }) =>
        $collapsed &&
        css`
            grid-template-columns: 0 42px;
            gap: 0;
            justify-content: center;
        `}

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
`;

export const FilterPanelTitle = styled.h2<{ $collapsed: boolean }>`
    position: absolute;
    left: 0;
    max-width: calc(100% - 50px);
    margin: 0;
    overflow: hidden;
    color: ${THEME.primaryAction};
    opacity: ${({ $collapsed }) => ($collapsed ? 0 : 1)};
    text-overflow: ellipsis;
    transform: translateX(${({ $collapsed }) => ($collapsed ? -8 : 0)}px);
    visibility: ${({ $collapsed }) => ($collapsed ? "hidden" : "visible")};
    white-space: nowrap;
    transition:
        opacity ${DURATION.base}ms ${EASING.inOut},
        transform ${DURATION.base}ms ${EASING.inOut},
        visibility 0s linear ${({ $collapsed }) => ($collapsed ? `${DURATION.base}ms` : "0ms")};
    ${textStyle({ size: "display", weight: "bold", spacing: "l", uppercase: true })}

    ${MEDIA.tablet} {
        ${textStyle({ size: "xl", spacing: "s" })}
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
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
    background: ${THEME.primaryAction};
    color: ${THEME.textAction};
    ${textStyle({ size: "xxs", weight: "bold", lineHeight: "none" })}
`;

export const CollapsedFilterPanel = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

export const CollapsedFilterCategories = styled.div`
    display: flex;
    margin: 8px 0;
`;

export const CollapseButton = styled(ButtonComponent)`
    grid-column: 2;
    justify-self: center;
    width: 42px;
    height: 42px;

    ${MEDIA.mobile} {
        display: none;
        user-select: none;
        pointer-events: none;
    }
`;

export const CollapseIcon = styled.div<{ $collapsed: boolean }>`
    width: 38px;
    height: 38px;
    transform: translateX(${({ $collapsed }) => ($collapsed ? -4 : 4)}px);
    transition: transform ${DURATION.base}ms ${EASING.inOut};

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
`;

export const FilterControls = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;

    ${MEDIA.desktopLowHeight} {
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
    color: ${THEME.primaryAccent};
    ${TYPOGRAPHY.boldUppercaseLabel}

    ${MEDIA.desktopLowHeight} {
        gap: 2px;
    }
`;

export const ResetButton = styled(ButtonComponent)`
    margin-top: 8px;
`;
