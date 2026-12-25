import { css, keyframes, styled } from "styled-components";
import type { Keyframes } from "styled-components";

import { FLOATING_CONTROL_OPACITY, SCROLL_ACTION_THRESHOLD_PX } from "../../configuration";
import { MEDIA } from "../../styles/media";
import { BORDER_WIDTH, Z_INDEX } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { ButtonComponent } from "../Button";

const BUTTON_SIZE = 40;
const INSET = 16;
const GAP = 8;
const BRACKET_SIZE = 8;
const BORDER_THICKNESS_PX = Number.parseInt(BORDER_WIDTH.base, 10);

/** Corner buttons container dimensions for avoiding overlap with content */
export const FLOATING_ACTION_REACH = {
    width: BUTTON_SIZE + INSET,
    clearance: BUTTON_SIZE + INSET + GAP,
    stackedClearance: 2 * (BUTTON_SIZE + GAP) + INSET,
} as const;

export const SCROLL_TIMELINE = {
    content: "--schedule-content-scroll",
    grid: "--grid-horizontal-scroll",
    page: "scroll(root block)", // narrow screens scroll the whole page instead of content panel
} as const;

const revealFrom = keyframes`from { --floating-action-reveal: 0; }`;
const avoidFrom = keyframes`from { margin-right: var(--floating-action-width, 0px); }`;
const avoidStackedFrom = keyframes`from { margin-right: calc(var(--floating-action-width, 0px) * var(--floating-action-reveal)); }`;
const AVOID_REVEAL_RANGE_PX = SCROLL_ACTION_THRESHOLD_PX / 4;

/** Gives elements below (see `floatingActionAvoid`) progress of the scroll button appearing */
export const floatingActionRevealProgress = css`
    @supports (animation-timeline: scroll()) {
        animation: ${revealFrom} 1s linear backwards;
        animation-timeline: ${SCROLL_TIMELINE.content};
        animation-range: 0px ${AVOID_REVEAL_RANGE_PX}px;

        ${MEDIA.mobile} {
            animation-timeline: ${SCROLL_TIMELINE.page};
        }
    }
`;

/**
 * For elements that corner buttons could cover: while an element is in that floating button area
 * it keeps clear of it on the right, then eases back to its width once it has moved up past it.
 * The area of the upper (scroll) button only counts as far as that button has appeared.
 */
export const floatingActionAvoid = css`
    @supports (animation-timeline: view()) {
        animation:
            ${avoidStackedFrom} linear backwards,
            ${avoidFrom} linear backwards;
        animation-timeline:
            view(block 0px var(--floating-action-stack-clearance, 0px)),
            view(block 0px var(--floating-action-clearance, 0px));
        animation-range: contain 0px contain 48px;
    }

    @supports not (animation-timeline: view()) {
        margin-right: var(--floating-action-width, 0px);
    }
`;

// Stage one: button scales up out of its bottom center
const appear = keyframes`
    from {
        opacity: 0;
        transform: scale(0.5);
    }

    50% {
        opacity: 1;
        transform: none;
    }
`;

// Stage two: small corner pieces that grow along its edges into full border
const borderGrow = keyframes`
    from,
    50% {
        --floating-action-edge: ${BRACKET_SIZE}px;
    }

    to {
        --floating-action-edge: 50%;
    }
`;

// Final step: complete border replaces pieces once button is fully shown
const borderComplete = keyframes`
    from,
    95% {
        opacity: 0;
    }
`;

const expandWidth = keyframes`
    from {
        width: 0;
        margin-right: -${GAP}px;
        visibility: hidden;
    }

    50%,
    to {
        width: ${BUTTON_SIZE}px;
        margin-right: 0;
        visibility: visible;
    }
`;

const expandHeight = keyframes`
    from {
        height: 0;
        margin-bottom: -${GAP}px;
        visibility: hidden;
    }

    50%,
    to {
        height: ${BUTTON_SIZE}px;
        margin-bottom: 0;
        visibility: visible;
    }
`;

interface ScrollDrivenProps {
    /** Scroll timeline that reveals element over scroll threshold */
    $timeline?: string;
    /** Timeline to use on narrow screens (if it differs) */
    $mobileTimeline?: string;
}

const scrollDriven = (animation: Keyframes) => css<ScrollDrivenProps>`
    ${({ $timeline, $mobileTimeline }) =>
        $timeline &&
        css`
            @supports (animation-timeline: scroll()) {
                animation: ${animation} 1s linear backwards;
                animation-timeline: ${$timeline};
                animation-range: 0px ${SCROLL_ACTION_THRESHOLD_PX}px;

                ${
                    $mobileTimeline &&
                    css`
                        ${MEDIA.mobile} {
                            animation-timeline: ${$mobileTimeline};
                        }
                    `
                }
            }
        `}
`;

const LINE = "linear-gradient(currentColor, currentColor)";
const EDGE_PIECES = {
    image: Array(8).fill(LINE).join(", "),
    // two pieces in each corner: along top or bottom edge and along left or right one
    position: "0 0, 0 0, 100% 0, 100% 0, 0 100%, 0 100%, 100% 100%, 100% 100%",
    // reaching half way along every edge closes the border
    size: Array(4)
        .fill(
            `var(--floating-action-edge) ${BORDER_THICKNESS_PX}px, ${BORDER_THICKNESS_PX}px var(--floating-action-edge)`
        )
        .join(", "),
};

/**
 * Docked against bottom-right corner of the page. It rests faint, fades in near the pointer
 * (via `--floating-action-opacity`) and is fully opaque while hovered/focused.
 */
export const FloatingActionCorner = styled.div`
    position: fixed;
    right: var(--content-scrollbar-width, 0px);
    bottom: var(--grid-scrollbar-height, 0px);
    z-index: ${Z_INDEX.floatingAction};
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: ${GAP}px;
    padding: ${INSET}px;
    opacity: var(--floating-action-opacity, ${FLOATING_CONTROL_OPACITY.resting});
    pointer-events: none; /* padding must not catch clicks meant for the page */

    > * {
        pointer-events: auto;
    }

    &:has(:focus-visible),
    &:has([aria-haspopup][aria-expanded="true"]) {
        opacity: 1;
    }

    @media (hover: hover) {
        &:has(:hover) {
            opacity: 1;
        }
    }

    ${MEDIA.touch} {
        --floating-action-opacity: ${FLOATING_CONTROL_OPACITY.nearby};
    }
`;

export const FloatingActionRow = styled.div`
    display: flex;
    align-items: center;
    gap: ${GAP}px;
`;

interface FloatingActionSlotProps extends ScrollDrivenProps {
    /** Direction in which slot makes room for its button */
    $axis?: "width" | "height";
}

/** Button position that makes room for itself while its scroll timeline is past the start */
export const FloatingActionSlot = styled.div<FloatingActionSlotProps>`
    display: flex;
    flex: none;
    overflow: clip;
    overflow-clip-margin: 4px;
    ${({ $axis = "width" }) => scrollDriven($axis === "width" ? expandWidth : expandHeight)}
`;

export const FloatingActionButton = styled(ButtonComponent)<
    ScrollDrivenProps & { $axis?: "width" | "height" }
>`
    position: relative;
    width: ${BUTTON_SIZE}px;
    height: ${BUTTON_SIZE}px;
    padding: 0;
    border-color: transparent;
    background: rgba(0, 0, 0, 0.58);
    transform-origin: ${({ $axis }) => ($axis === "width" ? "right center" : "bottom center")};
    ${scrollDriven(appear)}

    &::before {
        content: "";
        position: absolute;
        inset: -${BORDER_WIDTH.base};
        background-image: ${EDGE_PIECES.image};
        background-position: ${EDGE_PIECES.position};
        background-repeat: no-repeat;
        background-size: ${EDGE_PIECES.size};
        color: ${THEME.primaryAccent};
        pointer-events: none;
        ${scrollDriven(borderGrow)}
    }

    &::after {
        content: "";
        position: absolute;
        inset: -${BORDER_WIDTH.base};
        border: ${BORDER_WIDTH.base} solid currentColor;
        border-radius: inherit;
        color: ${THEME.primaryAccent};
        pointer-events: none;
        ${scrollDriven(borderComplete)}
    }

    svg {
        width: 18px;
        height: 18px;
    }

    /* pieces are the border so border of button itself stays out of it */
    &:not(:disabled):hover,
    &:focus-visible {
        border-color: transparent;
    }

    &:not(:disabled):hover::before,
    &:focus-visible::before,
    &[aria-expanded="true"]::before,
    &:not(:disabled):hover::after,
    &:focus-visible::after,
    &[aria-expanded="true"]::after {
        color: ${THEME.primaryAction};
    }

    &[aria-expanded="true"] {
        background: ${THEME.surfaceHover};
        color: ${THEME.primaryAction};
    }
`;
