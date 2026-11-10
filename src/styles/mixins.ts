import { css } from "styled-components";

import { media } from "./media";
import { borderWidth } from "./stylePrimitives";
import { theme } from "./theme";
import { fontSize } from "./typography";
import type { FontSize } from "./typography";

export const ellipsis = css`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

export const lineClamp = (lines: number) => css`
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: ${lines};
`;

interface ScrollbarParams {
    thumb?: string;
    track?: string;
    size?: string;
}

export const scrollbar = ({
    thumb = theme.primary,
    track = theme.surfaceBase,
    size = "12px",
}: ScrollbarParams = {}) => css`
    scrollbar-color: ${thumb} ${track};

    &::-webkit-scrollbar {
        width: ${size};
        height: ${size};
    }

    &::-webkit-scrollbar-track {
        background: ${track};
    }

    &::-webkit-scrollbar-thumb {
        border: ${borderWidth.medium} solid ${track};
        background: ${thumb};
    }
`;

export const chevron = ({ inset }: { inset: number }) => css`
    appearance: none;

    /* doubled selector outranks the field mixin's low-height media padding */
    && {
        padding-right: ${inset + 14}px;
    }

    background-image:
        linear-gradient(45deg, transparent 50%, ${theme.primaryAccent} 50%),
        linear-gradient(135deg, ${theme.primaryAccent} 50%, transparent 50%);
    background-position:
        calc(100% - ${inset + 5}px) 50%,
        calc(100% - ${inset}px) 50%;
    background-size: 5px 5px;
    background-repeat: no-repeat;
`;

interface SlashPrefixParams {
    gap: string;
    size?: FontSize;
}

export const slashPrefix = ({ gap, size }: SlashPrefixParams) => css`
    &::before {
        ${size ? `font-size: ${fontSize[size]};` : ""}
        margin-right: ${gap};
        color: ${theme.primary};
        content: "/";
    }
`;

export const field = css`
    width: 100%;
    padding: 8px 10px;
    border: ${borderWidth.base} solid ${theme.primaryDeep};
    border-radius: 0;
    outline: 0;
    background: ${theme.surfaceRaised};
    color: ${theme.text};

    &:focus {
        border-color: ${theme.primaryAccent};
    }

    &:disabled {
        cursor: default;
        opacity: 0.32;
    }

    ${media.desktopLowHeight} {
        height: 36px;
        padding: 4px;
    }
`;
