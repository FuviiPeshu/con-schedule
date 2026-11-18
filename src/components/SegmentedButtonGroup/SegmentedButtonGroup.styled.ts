import { css, styled } from "styled-components";

import { borderWidth } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { typography } from "../../styles/typography";

export const SegmentedGroup = styled.div<{ $orientation: "horizontal" | "vertical" }>`
    display: inline-flex;
    flex: 0 0 auto;
    margin: 0 auto;
    border: ${borderWidth.base} solid ${theme.primaryAction};

    ${({ $orientation }) =>
        $orientation === "vertical" &&
        css`
            width: 100%;
            flex-direction: column;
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

export const SegmentedButton = styled.button<{
    $active: boolean;
    $orientation: "horizontal" | "vertical";
}>`
    display: inline-flex;
    flex-direction: row;
    align-items: center;
    text-align: start;
    padding: 8px 10px;
    border: 0;
    border-right: ${borderWidth.thin} solid ${theme.primaryDeep};
    background: ${({ $active }) => ($active ? theme.primaryDeep : theme.surfaceRaised)};
    color: ${({ $active }) => ($active ? theme.text : theme.textSubtle)};
    cursor: pointer;
    ${typography.boldUppercaseLabel}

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
        color: ${theme.primaryAction};
    }

    &:disabled {
        cursor: default;
        opacity: 0.5;
    }

    ${({ $orientation }) =>
        $orientation === "vertical" &&
        css`
            display: grid;
            width: 100%;
            min-height: 36px;
            border-right: 0;
            padding: 8px 10px;
            border-bottom: ${borderWidth.thin} solid ${theme.primaryDeep};

            &:last-child {
                border-bottom: 0;
            }
        `}
`;
