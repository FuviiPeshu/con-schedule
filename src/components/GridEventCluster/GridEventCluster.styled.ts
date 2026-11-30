import { styled } from "styled-components";

import { ellipsis, textSoftShadow } from "../../styles/mixins";
import { borderWidth, transition } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";

/** Tilt of layers behind main overlap element */
const maxTilt = "2.5deg";
/** Farthest a tilted layer may reach past its card */
const maxReach = "8px";
/** Corner moves about half the element's length times the angle so the angle is capped at atan(overhang / half length) */
const tilt = `min(${maxTilt}, atan2(${maxReach}, max(100cqw, 100cqh) / 2))`;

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
        border: ${borderWidth.base} solid ${theme.primary};
        background: ${theme.surfaceRaised};
        content: "";
        pointer-events: none;
    }

    &::before {
        transform: rotate(calc(${tilt} * -1));
    }

    &::after {
        transform: rotate(calc(${tilt} * 0.8));
    }
`;

export const GridEventClusterButton = styled.button`
    position: absolute;
    z-index: 1;
    inset: 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 0;
    padding: 4px;
    border: ${borderWidth.medium} solid ${theme.statusWarning};
    outline: 0;
    background: ${theme.surfaceRaised};
    color: ${theme.text};
    cursor: pointer;
    ${transition({ properties: ["background-color", "border-color"], duration: "fast" })}

    &:hover,
    &:focus-visible {
        border-color: ${theme.primaryAction};
        background: ${theme.surfaceHover};
    }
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
        stroke: ${theme.surfaceRaised};
        stroke-width: 1px;
        vector-effect: non-scaling-stroke;
    }
`;

export const GridEventClusterCount = styled.strong`
    color: ${theme.statusWarning};
    ${textSoftShadow()}
    ${textStyle({ size: "display", weight: "extrabold", lineHeight: "none" })}
    ${transition({ properties: ["color"], duration: "fast" })}

    ${GridEventClusterButton}:hover &,
    ${GridEventClusterButton}:focus-visible & {
        color: ${theme.primaryAction};
    }
`;

export const GridEventClusterLabel = styled.span`
    max-width: 100%;
    margin-top: 4px;
    color: ${theme.text};
    ${textSoftShadow()}
    ${textStyle({ size: "xs", weight: "bold", spacing: "m", uppercase: true })}
    text-align: center;
    ${ellipsis}
`;

export const GridEventClusterTime = styled.span`
    max-width: 100%;
    margin-top: 8px;
    color: ${theme.primaryAction};
    ${textSoftShadow()}
    white-space: normal;
    overflow-wrap: anywhere;
    ${textStyle({ size: "xs", spacing: "s" })}
`;

export const GridEventClusterPeak = styled.span`
    max-width: 100%;
    margin-top: 4px;
    color: ${theme.textSubtle};
    ${textSoftShadow()}
    ${textStyle({ size: "xs", spacing: "s" })}
    text-align: center;
    ${ellipsis}
`;
