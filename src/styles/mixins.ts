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

export const textSoftShadow = (color: string = theme.surfaceDark) => css`
    text-shadow:
        0 0 8px ${color},
        1px 1px 2px ${color};
`;

export const lineClamp = (lines: number | string) => css`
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
    border: ${borderWidth.base} solid ${theme.primary};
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
