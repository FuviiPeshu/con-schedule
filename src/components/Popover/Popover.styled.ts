import { css, styled } from "styled-components";

import { scrollbar } from "../../styles/mixins";
import { borderWidth, zIndex } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { textStyle, typography } from "../../styles/typography";

export type PopoverPlacement = "top" | "bottom";
export type PopoverAlign = "center" | "stretch" | "end";

export const PopoverAnchor = styled.div<{ $align: PopoverAlign }>`
    display: ${({ $align }) => ($align === "stretch" ? "block" : "inline-flex")};
    min-width: 0;
`;

export const PopoverPanel = styled.div`
    z-index: ${zIndex.popover};
    min-height: 100px;
    display: grid;
    align-content: start;
    gap: 4px;
    width: max-content;
    max-width: min(360px, calc(100vw - 16px));
    padding: 0;
    overflow-y: auto;
    ${scrollbar({ track: theme.surfaceRaised })}
    border: ${borderWidth.base} solid ${theme.primary};
    background: ${theme.surfaceRaised};
    box-shadow: 0 8px 24px ${theme.black}99;
    color: ${theme.text};
    text-transform: none;

    &:focus {
        outline: 0;
    }

    &:has(.fill-space) {
        overflow: visible;
    }
`;

export const popoverList = css`
    display: grid;
    max-height: 240px;
    margin: 0;
    padding: 0;
    overflow-x: hidden;
    overflow-y: auto;
    list-style: none;
    ${scrollbar({ track: theme.surfaceRaised })}
`;

export const popoverItem = css`
    width: 100%;
    padding: 6px 8px;
    border: 0;
    background: transparent;
    color: ${theme.text};
    cursor: pointer;
    text-align: left;
    ${textStyle({ size: "m", spacing: "s" })}

    &:hover,
    &:focus-visible,
    &:focus-within {
        background: ${theme.surfaceHover};
        color: ${theme.primaryAction};
        outline: 0;
    }
`;

export const popoverSelectedItem = css`
    color: ${theme.primaryAction};

    &:hover,
    &:focus-visible {
        color: ${theme.primaryAction};
    }
`;

export const PopoverSelectedIcon = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 12px;
    height: 12px;
    margin-right: 4px;

    svg {
        display: block;
        width: 100%;
        height: 100%;
    }
`;

export const PopoverEmpty = styled.p`
    margin: 0;
    margin-bottom: 8px;
    padding: 4px 8px;
    color: ${theme.textMuted};
    ${typography.captionLabel}
`;
