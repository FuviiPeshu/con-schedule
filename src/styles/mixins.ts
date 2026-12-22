import { css, keyframes } from "styled-components";

import { MEDIA } from "./media";
import { BORDER_WIDTH } from "./stylePrimitives";
import { THEME } from "./theme";
import { FONT_SIZE } from "./typography";
import type { FontSize } from "./typography";

const crossfadeIn = keyframes`
    0%,
    25% {
        opacity: 0;
    }

    75%,
    100% {
        opacity: 1;
    }
`;

const crossfadeOut = keyframes`
    0% {
        opacity: 1;
    }

    40%,
    100% {
        opacity: 0;
    }
`;

export type Crossfade = "in" | "out";

export const crossfade = (role: Crossfade, durationMs: number) => css`
    animation: ${role === "in" ? crossfadeIn : crossfadeOut} ${durationMs}ms ease-in-out both;
    ${role === "out" && "pointer-events: none;"}
`;

export const ellipsis = css`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

export const textSoftShadow = (color: string = THEME.surfaceDark) => css`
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
    thumb = THEME.primary,
    track = THEME.surfaceBase,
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
        border: ${BORDER_WIDTH.medium} solid ${track};
        background: ${thumb};
    }
`;

interface SlashPrefixParams {
    gap: string;
    size?: FontSize;
    color?: string;
}

export const slashPrefix = ({ gap, size, color = THEME.primary }: SlashPrefixParams) => css`
    &::before {
        ${size ? `font-size: ${FONT_SIZE[size]};` : ""}
        margin-right: ${gap};
        color: ${color};
        content: "/";
    }
`;

export const field = css`
    width: 100%;
    padding: 8px 10px;
    border: ${BORDER_WIDTH.base} solid ${THEME.primary};
    border-radius: 0;
    outline: 0;
    background: ${THEME.surfaceRaised};
    color: ${THEME.text};

    &:focus {
        border-color: ${THEME.primaryAccent};
    }

    &:disabled {
        cursor: default;
        opacity: 0.32;
    }

    ${MEDIA.desktopLowHeight} {
        height: 36px;
        padding: 4px;
    }
`;
