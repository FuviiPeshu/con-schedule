import { Link } from "react-router-dom";
import { css, styled } from "styled-components";

import { lineClamp } from "../../styles/mixins";
import { borderWidth, textBlockMaxWidth, transition } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { fontSize, textStyle } from "../../styles/typography";
import type { FontSize } from "../../styles/typography";
import { gridStickyMargin } from "../../utils/gridLayout.utils";

export type GridEventCardDensity = "full" | "compact" | "micro";

const stickyMargin = `${gridStickyMargin}px`; //
const unmeasuredLines = 2; // just a fallback until actual measurement is available

export const GridEventCardLink = styled(Link)<{ $trackColor: string }>`
    --track-color: ${({ $trackColor }) => $trackColor};
    --frame-color: ${theme.primary};
    --corner-travel: 8px;
    position: absolute;
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: clip;
    overflow-clip-margin: border-box var(--corner-travel);
    border: ${borderWidth.base} solid var(--frame-color);
    outline: 0;
    background: ${theme.surfaceRaised};
    color: ${theme.text};
    text-decoration: none;
    ${transition({
        properties: ["background-color", "opacity"],
        duration: "fast",
    })}

    &:hover,
    &:focus-visible {
        --frame-color: ${theme.primaryAccent};
        background: ${theme.surfaceHover};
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
        top: -${borderWidth.base};
        right: -${borderWidth.base};
        border-width: ${borderWidth.base} ${borderWidth.base} 0 0;
    }

    &::after {
        bottom: -${borderWidth.base};
        left: -${borderWidth.base};
        z-index: 3;
        border-width: 0 0 ${borderWidth.base} ${borderWidth.base};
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

const followScrollX = `translateX(
    clamp(
        0px,
        calc(
            var(--grid-visible-left, 0px) + ${stickyMargin} - var(--card-left, 0px) -
                max(
                    0px,
                    var(--content-width, 0px) -
                        (var(--grid-visible-width, 100vw) - 2 * ${stickyMargin})
                )
        ),
        var(--content-slack-x, 0px)
    )
)`;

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
    transform: translateY(
        clamp(
            0px,
            calc(var(--grid-visible-top, 0px) + ${stickyMargin} - var(--card-top, 0px)),
            var(--content-slack, 0px)
        )
    );

    ${({ $followHorizontal }) =>
        $followHorizontal &&
        css`
            overflow: visible;

            > * {
                align-self: flex-start;
                max-width: min(100%, ${textBlockMaxWidth});
                transform: ${followScrollX};
            }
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
        scrollbar-color: ${theme.primaryAccent} transparent;
    }
`;

export const GridEventCardTime = styled.span<{ $overlapping: boolean; $withAbstract: boolean }>`
    flex: 0 0 auto;
    color: ${theme.primaryAction};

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
            font-size: ${fontSize.m};
        `}
`;

export const GridEventCardAbstract = styled.span`
    flex: 0 1 auto;
    min-height: 0;
    margin-top: 4px;
    color: ${theme.textMuted};
    ${textStyle({ size: "s", lineHeight: "relaxed" })}
    ${lineClamp(`var(--abstract-lines, ${unmeasuredLines})`)}
    overflow-wrap: anywhere;

    &[hidden] {
        display: none;
    }
`;
