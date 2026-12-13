import { css, styled } from "styled-components";

import { BORDER_WIDTH } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { TYPOGRAPHY } from "../../styles/typography";

interface SegmentedGroupProps {
    $orientation: "horizontal" | "vertical";
    $fill: boolean;
}

interface SegmentedButtonProps {
    $active: boolean;
    $orientation: "horizontal" | "vertical";
    $fill: boolean;
    $custom: boolean;
}

export const SegmentedGroup = styled.div<SegmentedGroupProps>`
    display: inline-flex;
    flex: 0 0 auto;
    margin: 0 auto;
    border: ${BORDER_WIDTH.base} solid ${THEME.primaryAction};

    ${({ $orientation }) =>
        $orientation === "vertical" &&
        css`
            width: 100%;
            flex-direction: column;
        `}

    ${({ $fill }) =>
        $fill &&
        css`
            flex: 1;
            width: 100%;
        `}
`;

export const SegmentedButtonIcon = styled.span`
    display: flex;
    justify-content: center;
    align-items: center;

    svg {
        display: block;
        width: 100%;
        height: 100%;
    }
`;

export const SegmentedButton = styled.button<SegmentedButtonProps>`
    display: inline-flex;
    align-items: center;
    text-align: start;
    padding: 8px 10px;
    border: 0;
    border-right: ${BORDER_WIDTH.thin} solid ${THEME.primary};
    background: ${({ $active }) => ($active ? THEME.primary : THEME.surfaceRaised)};
    color: ${({ $active }) => ($active ? THEME.text : THEME.textSubtle)};
    cursor: pointer;
    ${({ $custom }) => !$custom && TYPOGRAPHY.boldUppercaseLabel}

    &:has(${SegmentedButtonIcon}) {
        gap: 8px;

        ${SegmentedButtonIcon} {
            width: 32px;
        }
    }

    &:last-child {
        border-right: 0;
    }

    &:not(:disabled):hover {
        color: ${THEME.primaryAction};
    }

    &:disabled {
        cursor: default;
        opacity: 0.5;
    }

    ${({ $custom }) =>
        $custom &&
        css`
            display: grid;
            gap: 4px;
        `}

    ${({ $fill }) =>
        $fill &&
        css`
            flex: 1;
            justify-content: space-between;
        `}

    ${({ $orientation }) =>
        $orientation === "vertical" &&
        css`
            display: grid;
            width: 100%;
            min-height: 36px;
            border-right: 0;
            border-bottom: ${BORDER_WIDTH.thin} solid ${THEME.primary};

            &:last-child {
                border-bottom: 0;
            }
        `}
`;
