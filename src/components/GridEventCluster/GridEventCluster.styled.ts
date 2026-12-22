import { styled } from "styled-components";

import { crossfade, ellipsis, textSoftShadow } from "../../styles/mixins";
import type { Crossfade } from "../../styles/mixins";
import { BORDER_WIDTH, DURATION, transition } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle } from "../../styles/typography";

/** Tilt of layers behind main overlap element */
const MAX_TILT = "2.5deg";
/** Farthest a tilted layer may reach past its card */
const MAX_REACH = "8px";
/** Corner moves about half the element's length times the angle so the angle is capped at atan(overhang / half length) */
const TILT = `min(${MAX_TILT}, atan2(${MAX_REACH}, max(100cqw, 100cqh) / 2))`;

export const GridEventClusterFrame = styled.div`
    position: absolute;
    z-index: 2;
    isolation: isolate;
    container-type: size;
    ${transition({ properties: "opacity", duration: "fast" })}

    &::before,
    &::after {
        position: absolute;
        z-index: 0;
        inset: 4px;
        border: ${BORDER_WIDTH.base} solid ${THEME.primary};
        background: ${THEME.surfaceRaised};
        content: "";
        pointer-events: none;
    }

    &::before {
        transform: rotate(calc(${TILT} * -1));
    }

    &::after {
        transform: rotate(calc(${TILT} * 0.8));
    }
`;

export const GridEventClusterButton = styled.button`
    position: absolute;
    z-index: 1;
    inset: 4px;
    border: ${BORDER_WIDTH.medium} solid ${THEME.statusWarning};
    outline: 0;
    background: ${THEME.surfaceRaised};
    color: ${THEME.text};
    cursor: pointer;
    ${transition({ properties: ["background-color", "border-color"], duration: "fast" })}

    &:hover,
    &:focus-visible {
        border-color: ${THEME.primaryAction};
        background: ${THEME.surfaceHover};
    }
`;

export const GridEventClusterContent = styled.div<{ $crossfade?: Crossfade }>`
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 0;
    padding: 4px;
    ${({ $crossfade }) => $crossfade && crossfade($crossfade, DURATION.slow)}
`;

export const GridEventClusterMap = styled.svg`
    position: absolute;
    z-index: -1;
    top: 4px;
    left: 4px;
    width: calc(100% - 8px);
    height: calc(100% - 8px);
    pointer-events: none;

    rect {
        fill-opacity: 0.16;
        stroke: ${THEME.surfaceRaised};
        stroke-width: 1px;
        vector-effect: non-scaling-stroke;
    }
`;

export const GridEventClusterCount = styled.strong`
    color: ${THEME.statusWarning};
    ${textSoftShadow()}
    ${textStyle({ size: "display", weight: "extrabold", lineHeight: "none" })}
    ${transition({ properties: ["color"], duration: "fast" })}

    ${GridEventClusterButton}:hover &,
    ${GridEventClusterButton}:focus-visible & {
        color: ${THEME.primaryAction};
    }
`;

export const GridEventClusterLabel = styled.span`
    max-width: 100%;
    margin-top: 4px;
    color: ${THEME.text};
    ${textSoftShadow()}
    ${textStyle({ size: "xs", weight: "bold", spacing: "m", uppercase: true })}
    text-align: center;
    ${ellipsis}
`;

export const GridEventClusterTime = styled.span`
    max-width: 100%;
    margin-top: 8px;
    color: ${THEME.primaryAction};
    ${textSoftShadow()}
    white-space: normal;
    overflow-wrap: anywhere;
    ${textStyle({ size: "xs", spacing: "s" })}
`;

export const GridEventClusterPeak = styled.span`
    max-width: 100%;
    margin-top: 4px;
    color: ${THEME.textSubtle};
    ${textSoftShadow()}
    ${textStyle({ size: "xs", spacing: "s" })}
    text-align: center;
    ${ellipsis}
`;
