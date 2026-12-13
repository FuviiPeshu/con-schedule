import { Link } from "react-router-dom";
import { css, styled } from "styled-components";

import { EventState } from "../../schedule.types";
import { MEDIA } from "../../styles/media";
import { scrollbar } from "../../styles/mixins";
import { BORDER_WIDTH, TEXT_BLOCK_MAX_WIDTH, transition } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { FONT_SIZE, textStyle, TYPOGRAPHY } from "../../styles/typography";
import { ButtonLinkComponent } from "../Button";

const TAB_DEPTH = 12; // how much tab sticks out above the bar
const TAB_DEPTH_COMPACT = 8;
const BAR_HEIGHT = 52;
const BAR_HEIGHT_COMPACT = 36;
const TAB_BEVEL = 28; // how far tab side slants over its whole height
const TAB_BEVEL_COMPACT = 20;
const CORNER_SIZE = 16;
const CORNER_INSET = 16; // distance of corners from the image edges
const CORNER_GAP = 4;
const CORNER_CLEARANCE = Number.parseFloat(BORDER_WIDTH.base) + CORNER_GAP;

export const Panel = styled.article`
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    background: ${THEME.surfaceBase};
    ${scrollbar({ thumb: THEME.primaryAccent })}
`;

export const ModalStatus = styled.p`
    margin: 0;
    padding: 32px;
    color: ${THEME.textAccent};
`;

export const DetailsWrapper = styled.div`
    display: flex;
    flex-direction: column;
    flex: 1 0 auto;
    width: 100%;
    background: ${THEME.surfaceBase};
`;

interface EventImageOrientationProps {
    $portrait: boolean;
}

export const EventImageFrame = styled.button<EventImageOrientationProps>`
    position: absolute;
    z-index: 0;
    inset: 0;
    padding: 0;
    overflow: hidden;
    border: 0;
    background: transparent;
    cursor: zoom-in;

    &::after {
        position: absolute;
        z-index: 1;
        inset: ${({ $portrait }) => ($portrait ? "0 0 0 50%" : "0")};
        background: ${({ $portrait }) =>
            $portrait
                ? `linear-gradient(to left, ${THEME.surfaceBase}69, ${THEME.surfaceBase} 80%, ${THEME.surfaceDark} 100%)`
                : `linear-gradient(to bottom, ${THEME.surfaceDark} 0, ${THEME.surfaceBase}DD 37%, ${THEME.surfaceBase}69 100%)`};
        content: "";
        pointer-events: none;
    }

    ${MEDIA.mobile} {
        ${({ $portrait }) =>
            $portrait &&
            css`
                &::after {
                    inset: 0;
                    background: linear-gradient(
                        to bottom,
                        ${THEME.surfaceDark} 0,
                        ${THEME.surfaceBase}DD 37%,
                        ${THEME.surfaceBase}69 100%
                    );
                }
            `}
    }
`;

export const EventImage = styled.img<EventImageOrientationProps>`
    display: block;
    width: ${({ $portrait }) => ($portrait ? "50%" : "100%")};
    height: 100%;
    margin-left: auto;
    object-fit: cover;

    ${MEDIA.mobile} {
        width: 100%;
    }
`;

export const EventFullscreenImage = styled.img`
    display: block;
    width: auto;
    height: auto;
    max-width: 100vw;
    max-height: 100vh;
    max-height: 100dvh;
    object-fit: contain;
`;

export const DetailsHeader = styled.header`
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-bottom: ${BORDER_WIDTH.thin} solid ${THEME.primary};
    background: ${THEME.surfaceDark};
`;

export const DetailsImageArea = styled.div`
    position: relative;
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
`;

export const ImageCorner = styled.span<{ $trackColor: string }>`
    position: absolute;
    z-index: 3;
    width: ${CORNER_SIZE}px;
    height: ${CORNER_SIZE}px;
    border: 0 solid ${({ $trackColor }) => $trackColor};
    pointer-events: none;
    ${transition({ properties: "transform", duration: "base", easing: "out" })}

    &[data-corner="tr"] {
        top: ${CORNER_CLEARANCE}px;
        right: ${CORNER_CLEARANCE}px;
        border-width: ${BORDER_WIDTH.base} ${BORDER_WIDTH.base} 0 0;
        transform: translate(
            calc(-${CORNER_INSET}px + ${CORNER_CLEARANCE}px),
            calc(${CORNER_INSET}px - ${CORNER_CLEARANCE}px)
        );
    }

    &[data-corner="bl"] {
        bottom: ${CORNER_CLEARANCE}px;
        left: ${CORNER_CLEARANCE}px;
        border-width: 0 0 ${BORDER_WIDTH.base} ${BORDER_WIDTH.base};
        transform: translate(
            calc(${CORNER_INSET}px - ${CORNER_CLEARANCE}px),
            calc(-${CORNER_INSET}px + ${CORNER_CLEARANCE}px)
        );
    }

    ${EventImageFrame}:hover ~ &,
    ${EventImageFrame}:focus-visible ~ & {
        transform: none;
    }

    &[data-hidden] {
        transform: none;
        visibility: hidden;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
`;

interface DetailsHeaderContentProps {
    $hasImage: boolean;
}

export const DetailsHeaderContent = styled.div<DetailsHeaderContentProps>`
    position: relative;
    display: grid;
    flex: 1 1 auto;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 8px;
    min-height: ${({ $hasImage }) => ($hasImage ? "360px" : "auto")};
    padding: 24px 64px 48px 64px;
    pointer-events: none;

    ${MEDIA.mobile} {
        min-height: ${({ $hasImage }) => ($hasImage ? "320px" : "auto")};
        padding: 16px 32px 24px 32px;
    }
`;

export const DetailsHeaderTopPanel = styled.div`
    --tab-depth: ${TAB_DEPTH}px;
    --tab-bevel: ${TAB_BEVEL}px;
    --bar-height: ${BAR_HEIGHT}px;
    display: flex;
    flex: 0 0 auto;
    margin: 0;
    color: ${THEME.primaryAccent};
    ${TYPOGRAPHY.captionLabel}

    ${MEDIA.tablet} {
        --tab-depth: ${TAB_DEPTH_COMPACT}px;
        --tab-bevel: ${TAB_BEVEL_COMPACT}px;
        --bar-height: ${BAR_HEIGHT_COMPACT}px;
    }
`;

const TAB_POLYGON = "polygon(0 0, calc(100% - var(--tab-bevel)) 0, 100% 100%, 0 100%)";

export const DetailsHeaderTab = styled(ButtonLinkComponent)`
    position: relative;
    z-index: 1;
    isolation: isolate;
    display: flex;
    gap: 8px;
    min-height: calc(var(--bar-height) + var(--tab-depth));
    padding: 0 calc(var(--tab-bevel) + 16px) 0 16px;
    background: ${THEME.primaryAction};
    clip-path: var(--morph-tab, ${TAB_POLYGON});

    /* clip-path cuts the border so the rim is the outer background and ::before is the fill */
    &::before {
        position: absolute;
        z-index: -1;
        inset: -${BORDER_WIDTH.base};
        background: ${THEME.primaryAction};
        clip-path: var(--morph-tab-fill, ${TAB_POLYGON});
        content: "";
    }

    &:focus-visible,
    &:not(:disabled):hover {
        background: ${THEME.primaryAction};
    }

    &:focus-visible::before,
    &:not(:disabled):hover::before {
        background: ${THEME.surfaceDark};
    }

    ${MEDIA.tablet} {
        padding: 0 calc(var(--tab-bevel) + 12px) 0 12px;
        ${textStyle({ size: "s", weight: "bold", spacing: "l", lineHeight: "none", uppercase: true })}
    }
`;

export const DetailsHeaderTabIcon = styled.span`
    display: inline-flex;
    flex: 0 0 auto;
    width: 16px;
    height: 16px;

    svg {
        display: block;
        width: 100%;
        height: 100%;
    }

    ${MEDIA.tablet} {
        width: 12px;
        height: 12px;
    }
`;

export const DetailsHeaderBar = styled.div`
    display: flex;
    flex: 1 1 0;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
    min-width: 0;
    min-height: var(--bar-height);
    margin: var(--tab-depth) 0 0 calc(-1 * var(--tab-bevel));
    padding: 4px 64px 4px calc(var(--tab-bevel) + 16px);
    border-bottom: ${BORDER_WIDTH.thin} solid ${THEME.primary};
    background: ${THEME.surfaceDark};

    ${MEDIA.tablet} {
        padding-left: calc(var(--tab-bevel) + 12px);
    }

    ${MEDIA.mobile} {
        padding-right: 32px;
    }
`;

export const EventRecordLabel = styled.span`
    min-width: 0;
    pointer-events: auto;
    ${textStyle({ size: "base", weight: "bold", spacing: "m", uppercase: true })}

    &::before {
        content: "Event record / ";

        ${MEDIA.mobile} {
            content: "";
        }
    }

    ${MEDIA.tablet} {
        ${TYPOGRAPHY.captionLabel}
    }
`;

export const StatusPill = styled.span<{ $state: EventState }>`
    display: inline-flex;
    align-items: center;
    padding: 8px 10px;
    border-width: ${BORDER_WIDTH.base};
    pointer-events: auto;
    color: ${({ $state }) => ($state === EventState.Live ? THEME.statusGood : THEME.textSubtle)};
    ${textStyle({ size: "base", weight: "semibold" })}

    ${MEDIA.tablet} {
        min-height: 28px;
        padding: 6px 8px;
        border-width: ${BORDER_WIDTH.base};
        ${textStyle({ size: "s", weight: "semibold", lineHeight: "none" })}
    }

    ${MEDIA.mobile} {
        width: 100%;
        min-height: 0;
        padding: 0;
        justify-content: flex-end;
    }
`;

export const DetailsTitle = styled.h1`
    position: relative;
    z-index: 2;
    justify-self: start;
    max-width: ${TEXT_BLOCK_MAX_WIDTH};
    margin: 0;
    pointer-events: auto;
    color: ${THEME.text};
    ${TYPOGRAPHY.displayHeading}
    text-shadow: 0 2px 8px ${THEME.black};

    ${MEDIA.mobile} {
        font-size: ${FONT_SIZE.big};
    }
`;

export const EventAbstract = styled.div`
    position: relative;
    z-index: 2;
    justify-self: start;
    max-width: ${TEXT_BLOCK_MAX_WIDTH};
    pointer-events: auto;
    color: ${THEME.textAccent};
    ${textStyle({ size: "xl", lineHeight: "relaxed" })}
    text-shadow: 0 1px 4px ${THEME.black};

    p {
        margin: 0;
    }
`;

export const InfoBlockGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-bottom: ${BORDER_WIDTH.thin} solid ${THEME.primary};
    background: ${THEME.surfaceDark};

    ${MEDIA.mobile} {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

export const InfoBlock = styled.div`
    display: grid;
    gap: 4px;
    min-width: 0;
    padding: 16px;
    border-right: ${BORDER_WIDTH.thin} solid ${THEME.primary};

    &:last-child {
        border-right: 0;
    }

    ${MEDIA.mobile} {
        &:nth-child(2n) {
            border-right: 0;
        }

        &:nth-child(-n + 2) {
            border-bottom: ${BORDER_WIDTH.thin} solid ${THEME.primary};
        }
    }
`;

export const InfoLabel = styled.span`
    margin-bottom: 2px;
    color: ${THEME.primaryAccent};
    ${TYPOGRAPHY.boldUppercaseHeading}
`;

export const InfoValue = styled.span`
    display: inline-flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
    overflow: hidden;
    color: ${THEME.text};
    ${textStyle({ size: "base", weight: "medium", spacing: "s" })}
`;

export const DetailsLayout = styled.div`
    display: grid;
    flex: 1 1 auto;
    grid-template-columns: minmax(0, 1fr) 25%;
    gap: 64px;
    background: ${THEME.surfaceRaised};

    ${MEDIA.mobile} {
        grid-template-columns: 1fr;
        gap: 8px;
    }
`;

export const DetailsBodySection = styled.section`
    max-width: ${TEXT_BLOCK_MAX_WIDTH};
    padding: 32px 0 32px 24px;
    color: ${THEME.textAccent};
    ${textStyle({ size: "base", lineHeight: "relaxed" })}

    & > :nth-child(2) {
        margin-top: 8px;
    }

    p {
        margin: 0;
        white-space: pre-wrap;
    }

    a {
        color: ${THEME.primaryAction};
        text-decoration: underline;

        &:hover {
            background: ${THEME.primaryAction};
            color: ${THEME.textAction};
            text-decoration: none;
        }
    }

    ${MEDIA.mobile} {
        padding: 24px 32px;
    }
`;

export const DetailsRail = styled.aside`
    display: grid;
    align-content: start;
    background-color: ${THEME.primary};
`;

export const MetaPanel = styled.section`
    display: grid;
    gap: 4px;
    min-width: 0;
    padding: 16px;
    padding-right: 0;
    border-bottom: ${BORDER_WIDTH.thin} solid ${THEME.surfaceDark};

    &:last-child {
        border-bottom: 0;
    }
`;

export const MetaList = styled.ul`
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin: 0;
    padding: 0;
    color: ${THEME.text};
    list-style: none;
`;

export const SpeakerList = styled.ul`
    display: grid;
    gap: 4px;
    margin: 0;
    padding: 0;
    color: ${THEME.text};
    ${textStyle({ size: "base", weight: "medium", spacing: "s" })}
    list-style: none;
`;

export const Tag = styled.li`
    width: fit-content;
`;

export const FilterLink = styled(Link)`
    display: inline-flex;
    width: fit-content;
    color: ${THEME.text};
    text-decoration: none;
    ${textStyle({ size: "base", weight: "medium", spacing: "s" })}
    ${transition({ properties: ["border-color", "color"], duration: "fast" })}

    &:hover,
    &:focus-visible {
        color: ${THEME.primaryAction};
    }
`;

export const TagLink = styled(FilterLink)`
    padding: 6px 8px;
    border: ${BORDER_WIDTH.base} solid ${THEME.primaryAccent};
    color: ${THEME.primaryAccent};
    ${textStyle({ size: "m", spacing: "l" })}

    &:hover,
    &:focus-visible {
        border-color: ${THEME.primaryAction};
    }
`;

export const TrackMark = styled.span<{ $trackColor: string }>`
    flex: 0 0 auto;
    width: 8px;
    height: 8px;
    padding-bottom: ${FONT_SIZE.s};
    background: ${({ $trackColor }) => $trackColor};
`;
