import { Link } from "react-router-dom";
import { css, styled } from "styled-components";

import { crossfade, lineClamp } from "../../styles/mixins";
import type { Crossfade } from "../../styles/mixins";
import {
    BORDER_WIDTH,
    DURATION,
    TEXT_BLOCK_MAX_WIDTH,
    transition,
} from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { FONT_SIZE, textStyle } from "../../styles/typography";
import type { FontSize } from "../../styles/typography";
import { GRID_STICKY_MARGIN } from "../../utils/gridLayout.utils";

export type GridEventCardDensity = "full" | "compact" | "micro";

const STICKY_MARGIN = `${GRID_STICKY_MARGIN}px`;
const UNMEASURED_LINES = 2; // just a fallback until actual measurement is available
// How far text block moves down to stay in view below room header
const CONTENT_SHIFT = `clamp(
    0px,
    calc(var(--grid-visible-top, 0px) + ${STICKY_MARGIN} - var(--card-top, 0px)),
    var(--content-slack, 0px)
)`;
// How far footer moves up to stay in view above bottom of the screen
const FOOTER_LIFT = `clamp(
    0px,
    calc(
        var(--card-bottom, 0px) -
            (var(--grid-visible-bottom, 1000000px) - var(--grid-scrollbar-height, 0px)) +
            ${STICKY_MARGIN}
    ),
    calc(var(--content-slack, 0px) - ${CONTENT_SHIFT})
)`;
const FOLLOW_SCROLL_X = `translateX(
    clamp(
        0px,
        calc(
            var(--grid-visible-left, 0px) + ${STICKY_MARGIN} - var(--card-left, 0px) -
                max(
                    0px,
                    var(--content-width, 0px) -
                        (var(--grid-visible-width, 100vw) - 2 * ${STICKY_MARGIN})
                )
        ),
        var(--content-slack-x, 0px)
    )
)`;
const followRows = css`
    > * {
        align-self: flex-start;
        max-width: min(100%, ${TEXT_BLOCK_MAX_WIDTH});
        transform: ${FOLLOW_SCROLL_X};
    }
`;

export const GridEventCardLink = styled(Link)<{ $trackColor: string }>`
    --track-color: ${({ $trackColor }) => $trackColor};
    --frame-color: ${THEME.primary};
    --corner-travel: 8px;
    position: absolute;
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: clip;
    overflow-clip-margin: border-box var(--corner-travel);
    border: ${BORDER_WIDTH.base} solid var(--frame-color);
    outline: 0;
    background: ${THEME.surfaceRaised};
    color: ${THEME.text};
    text-decoration: none;
    ${transition({
        properties: ["background-color", "opacity"],
        duration: "fast",
    })}

    &:hover,
    &:focus-visible {
        --frame-color: ${THEME.primaryAccent};
        background: ${THEME.surfaceHover};
    }

    &::before,
    &::after {
        content: "";
        position: absolute;
        z-index: 1;
        width: 8px;
        height: 8px;
        border: solid var(--track-color);
        pointer-events: none;
        ${transition({ properties: ["transform", "opacity"], easing: "out" })}
    }

    &::before {
        top: -${BORDER_WIDTH.base};
        right: -${BORDER_WIDTH.base};
        border-width: ${BORDER_WIDTH.base} ${BORDER_WIDTH.base} 0 0;
    }

    &::after {
        bottom: -${BORDER_WIDTH.base};
        left: -${BORDER_WIDTH.base};
        z-index: 3;
        border-width: 0 0 ${BORDER_WIDTH.base} ${BORDER_WIDTH.base};
        opacity: 0;
    }

    &:is(:hover, :focus-visible)::before {
        transform: translate(var(--corner-travel), calc(-1 * var(--corner-travel)));
    }

    &:is(:hover, :focus-visible)::after {
        transform: translate(calc(-1 * var(--corner-travel)), var(--corner-travel));
        opacity: 1;
    }

    @media (prefers-reduced-motion: reduce) {
        &,
        &::before,
        &::after {
            transition: none;
        }
    }
`;

export const GridEventCardLayer = styled.div<{ $crossfade?: Crossfade }>`
    position: absolute;
    inset: 0;
    overflow: clip;
    content-visibility: auto; // ignore off-screen cards layout calculations
    ${({ $crossfade }) => $crossfade && crossfade($crossfade, DURATION.slow)}
`;

export const GridEventCardSheet = styled.div`
    display: flex;
    flex-direction: column;
`;

/** Text block that follows the vertical scroll (or horizontal in timeline mode) */
export const GridEventCardContent = styled.div<{
    $density: GridEventCardDensity;
    $followHorizontal: boolean;
}>`
    display: flex;
    flex: 0 1 auto;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
    padding: 4px 8px;
    transform: translateY(${CONTENT_SHIFT});

    ${({ $followHorizontal }) =>
        $followHorizontal &&
        css`
            overflow: visible;
            ${followRows}
        `}

    ${({ $density }) =>
        $density === "compact" &&
        css`
            padding: 5px 6px;
        `}

    ${({ $density }) =>
        $density === "micro" &&
        css`
            padding: 2px 4px;
        `}

    &[data-fit="cut"] {
        flex-grow: 1;
        justify-content: space-evenly;
    }

    &[data-fit="overflow"] {
        overflow-x: hidden;
        overflow-y: auto;
        scrollbar-width: thin;
        scrollbar-color: ${THEME.primaryAccent} transparent;
    }
`;

export const GridEventCardTime = styled.span<{ $overlapping: boolean; $withAbstract: boolean }>`
    flex: 0 0 auto;
    color: ${THEME.primaryAction};

    ${({ $overlapping, $withAbstract }) => {
        const size: FontSize = !$overlapping ? "s" : $withAbstract ? "xs" : "xxs";
        return textStyle({
            size,
            weight: "semibold",
            spacing: "s",
            lineHeight: size === "xxs" ? "none" : "tight",
        });
    }}
`;

export const GridEventCardTitle = styled.strong<{ $density: GridEventCardDensity }>`
    flex: 0 0 auto;
    min-width: 0;
    margin-top: 2px;
    ${textStyle({ size: "base", weight: "bold", lineHeight: "tight" })}
    overflow-wrap: break-word;

    ${({ $density }) =>
        $density === "micro" &&
        css`
            margin-top: 1px;
            font-size: ${FONT_SIZE.m};
        `}
`;

export const GridEventCardAbstract = styled.span`
    flex: 0 1 auto;
    min-height: 0;
    margin-top: 4px;
    color: ${THEME.textMuted};
    ${textStyle({ size: "s", lineHeight: "relaxed" })}
    ${lineClamp(`var(--abstract-lines, ${UNMEASURED_LINES})`)}
    overflow-wrap: anywhere;

    &[hidden] {
        display: none;
    }
`;

export const GridEventCardMeta = styled.div`
    min-width: 0;
    color: ${THEME.textMuted};
    ${textStyle({ size: "xs", spacing: "xs", lineHeight: "relaxed" })}
`;

/** Footer that follows the vertical scroll (or horizontal in timeline mode) */
export const GridEventCardFooter = styled.div<{
    $density: GridEventCardDensity;
    $followHorizontal: boolean;
}>`
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
    min-width: 0;
    margin-top: auto;
    padding: 4px 8px;
    transform: translateY(calc(-1 * ${FOOTER_LIFT}));

    ${({ $density }) =>
        $density === "compact" &&
        css`
            padding: 4px 6px;
        `}

    ${({ $followHorizontal }) => $followHorizontal && followRows}

    &[hidden] {
        display: none;
    }

    &[data-measuring] {
        position: absolute;
        right: 0;
        left: 0;
        visibility: hidden;
    }
`;
