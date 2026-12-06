import { Link } from "react-router-dom";
import { css, styled } from "styled-components";

import { ButtonLinkComponent } from "../../components/Button";
import { scrollTimeline } from "../../components/FloatingActionCorner";
import { EventState } from "../../schedule.types";
import { media } from "../../styles/media";
import { borderWidth, textBlockMaxWidth, transition } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { fontSize, textStyle, typography } from "../../styles/typography";

const HEADER_TOP_OFFSET = 64;
const TAB_HEIGHT = 64;
const BAR_HEIGHT = 52;
const TAB_HEIGHT_COMPACT = 44;
const BAR_HEIGHT_COMPACT = 36;
const HEADER_TOP_STRIP = TAB_HEIGHT - BAR_HEIGHT;
const HEADER_TOP_STRIP_COMPACT = TAB_HEIGHT_COMPACT - BAR_HEIGHT_COMPACT;
const TAB_BEVEL = 28;
const TAB_BEVEL_COMPACT = 20;
const TAB_CONTENT_INSET = TAB_BEVEL + 16;
const TAB_CONTENT_INSET_COMPACT = TAB_BEVEL_COMPACT + 12;

export const Panel = styled.article<{ $loading?: boolean }>`
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    min-height: 100%;
    overflow: auto;
    scroll-timeline: ${scrollTimeline.content} block;
    padding: ${HEADER_TOP_OFFSET}px 0 0;
`;

export const DetailsWrapper = styled.div`
    display: flex;
    flex-direction: column;
    flex: 1 0 auto;
    width: 100%;
    background: ${theme.surfaceBase};
`;

interface EventImageOrientationProps {
    $portrait: boolean;
}

export const EventImageFrame = styled.button<EventImageOrientationProps>`
    position: absolute;
    z-index: 0;
    top: ${HEADER_TOP_STRIP}px;
    right: 0;
    bottom: 0;
    left: 0;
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
                ? `linear-gradient(to left, ${theme.surfaceBase}69, ${theme.surfaceBase} 80%, ${theme.surfaceDark} 100%)`
                : `linear-gradient(to bottom, ${theme.surfaceDark} 0, ${theme.surfaceDark} ${BAR_HEIGHT}px, ${theme.surfaceBase}DD 45%, ${theme.surfaceBase}69 100%)`};
        content: "";
        pointer-events: none;
    }

    ${media.tablet} {
        top: ${HEADER_TOP_STRIP_COMPACT}px;
    }

    ${media.mobile} {
        ${({ $portrait }) =>
            $portrait &&
            css`
                &::after {
                    inset: 0;
                    background: linear-gradient(
                        to bottom,
                        ${theme.surfaceDark} 0,
                        ${theme.surfaceDark} ${BAR_HEIGHT}px,
                        ${theme.surfaceBase}DD 45%,
                        ${theme.surfaceBase}69 100%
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

    ${media.mobile} {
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
    border-bottom: ${borderWidth.thin} solid ${theme.primary};
    background: linear-gradient(
        to bottom,
        ${theme.surfaceBase} ${HEADER_TOP_STRIP}px,
        ${theme.surfaceDark} ${HEADER_TOP_STRIP}px
    );

    ${media.tablet} {
        background: linear-gradient(
            to bottom,
            ${theme.surfaceBase} ${HEADER_TOP_STRIP_COMPACT}px,
            ${theme.surfaceDark} ${HEADER_TOP_STRIP_COMPACT}px
        );
    }
`;

interface DetailsHeaderContentProps {
    $trackColor: string;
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

    &::before {
        position: absolute;
        z-index: 2;
        bottom: 16px;
        left: 16px;
        width: 16px;
        height: 16px;
        border-bottom: ${borderWidth.thin} solid ${({ $trackColor }) => $trackColor};
        border-left: ${borderWidth.thin} solid ${({ $trackColor }) => $trackColor};
        content: "";
    }

    &::after {
        position: absolute;
        z-index: 2;
        top: 16px;
        right: 16px;
        width: 16px;
        height: 16px;
        border-top: ${borderWidth.thin} solid ${({ $trackColor }) => $trackColor};
        border-right: ${borderWidth.thin} solid ${({ $trackColor }) => $trackColor};
        content: "";
    }

    ${media.mobile} {
        min-height: ${({ $hasImage }) => ($hasImage ? "320px" : "auto")};
        padding: 16px 32px 24px 32px;
    }
`;

export const DetailsHeaderTopPanel = styled.div`
    position: relative;
    z-index: 2;
    display: flex;
    flex: 0 0 auto;
    align-items: flex-end;
    margin: 0;
    color: ${theme.primaryAccent};
    pointer-events: none;
    ${typography.captionLabel}
`;

export const DetailsHeaderTab = styled(ButtonLinkComponent)`
    position: relative;
    z-index: 1;
    isolation: isolate;
    display: flex;
    gap: 8px;
    min-height: ${TAB_HEIGHT}px;
    padding: 0 ${TAB_CONTENT_INSET}px 0 16px;
    background: ${theme.primaryAction};
    clip-path: polygon(0 0, calc(100% - ${TAB_BEVEL}px) 0, 100% 100%, 0 100%);
    pointer-events: auto;

    /* clip-path cuts the border, so the rim is the outer background and ::before is the fill */
    &::before {
        position: absolute;
        z-index: -1;
        inset: 0;
        background: ${theme.primaryAction};
        clip-path: polygon(0 0, calc(100% - ${TAB_BEVEL}px) 0, 100% 100%, 0 100%);
        content: "";
    }

    &:focus-visible,
    &:not(:disabled):hover {
        background: ${theme.primaryAction};
    }

    &:focus-visible::before,
    &:not(:disabled):hover::before {
        background: ${theme.surfaceDark};
    }

    ${media.tablet} {
        min-height: ${TAB_HEIGHT_COMPACT}px;
        padding: 0 ${TAB_CONTENT_INSET_COMPACT}px 0 12px;
        clip-path: polygon(0 0, calc(100% - ${TAB_BEVEL_COMPACT}px) 0, 100% 100%, 0 100%);
        ${textStyle({ size: "s", weight: "bold", spacing: "l", lineHeight: "none", uppercase: true })}

        &::before {
            clip-path: polygon(0 0, calc(100% - ${TAB_BEVEL_COMPACT}px) 0, 100% 100%, 0 100%);
        }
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

    ${media.tablet} {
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
    min-height: ${BAR_HEIGHT}px;
    margin-left: -${TAB_BEVEL}px;
    padding: 4px 16px 4px ${TAB_CONTENT_INSET}px;
    border-top: ${borderWidth.thin} solid ${theme.primary};
    border-bottom: ${borderWidth.thin} solid ${theme.primary};
    background: ${theme.surfaceDark}AA;

    ${media.tablet} {
        min-height: ${BAR_HEIGHT_COMPACT}px;
        margin-left: -${TAB_BEVEL_COMPACT}px;
        padding: 4px 12px 4px ${TAB_CONTENT_INSET_COMPACT}px;
    }
`;

export const EventRecordLabel = styled.span`
    min-width: 0;
    pointer-events: auto;
    ${textStyle({ size: "base", weight: "bold", spacing: "m", uppercase: true })}

    &::before {
        content: "Event record / ";

        ${media.mobile} {
            content: "";
        }
    }

    ${media.tablet} {
        ${typography.captionLabel}
    }
`;

export const StatusPill = styled.span<{ $state: EventState }>`
    display: inline-flex;
    align-items: center;
    padding: 8px 10px;
    border-width: ${borderWidth.base};
    pointer-events: auto;
    color: ${({ $state }) => ($state === EventState.Live ? theme.statusGood : theme.textSubtle)};
    ${textStyle({ size: "base", weight: "semibold" })}

    ${media.tablet} {
        min-height: 28px;
        padding: 6px 8px;
        border-width: ${borderWidth.base};
        ${textStyle({ size: "s", weight: "semibold", lineHeight: "none" })}
    }

    ${media.mobile} {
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
    max-width: ${textBlockMaxWidth};
    margin: 0;
    pointer-events: auto;
    color: ${theme.text};
    ${typography.displayHeading}
    text-shadow: 0 2px 8px ${theme.black};

    ${media.mobile} {
        font-size: ${fontSize.big};
    }
`;

export const EventAbstract = styled.div`
    position: relative;
    z-index: 2;
    justify-self: start;
    max-width: ${textBlockMaxWidth};
    pointer-events: auto;
    color: ${theme.textAccent};
    ${textStyle({ size: "xl", lineHeight: "relaxed" })}
    text-shadow: 0 1px 4px ${theme.black};

    p {
        margin: 0;
    }
`;

export const InfoBlockGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-bottom: ${borderWidth.thin} solid ${theme.primary};
    background: ${theme.surfaceDark};

    ${media.mobile} {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

export const InfoBlock = styled.div`
    display: grid;
    gap: 4px;
    min-width: 0;
    padding: 16px;
    border-right: ${borderWidth.thin} solid ${theme.primary};

    &:last-child {
        border-right: 0;
    }

    ${media.mobile} {
        &:nth-child(2n) {
            border-right: 0;
        }

        &:nth-child(-n + 2) {
            border-bottom: ${borderWidth.thin} solid ${theme.primary};
        }
    }
`;

export const InfoLabel = styled.span`
    margin-bottom: 2px;
    color: ${theme.primaryAccent};
    ${typography.boldUppercaseHeading}
`;

export const InfoValue = styled.span`
    display: inline-flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
    overflow: hidden;
    color: ${theme.text};
    ${textStyle({ size: "base", weight: "medium", spacing: "s" })}
`;

export const DetailsLayout = styled.div`
    display: grid;
    flex: 1 1 auto;
    grid-template-columns: minmax(0, 1fr) 25%;
    gap: 64px;
    background: ${theme.surfaceRaised};

    ${media.mobile} {
        grid-template-columns: 1fr;
        gap: 8px;
    }
`;

export const DetailsBodySection = styled.section`
    max-width: ${textBlockMaxWidth};
    padding: 32px 0 32px 24px;
    color: ${theme.textAccent};
    ${textStyle({ size: "base", lineHeight: "relaxed" })}

    & > :nth-child(2) {
        margin-top: 8px;
    }

    p {
        margin: 0;
        white-space: pre-wrap;
    }

    a {
        color: ${theme.primaryAction};
        text-decoration: underline;

        &:hover {
            background: ${theme.primaryAction};
            color: ${theme.textAction};
            text-decoration: none;
        }
    }

    ${media.mobile} {
        padding: 24px 32px;
    }
`;

export const DetailsRail = styled.aside`
    display: grid;
    align-content: start;
    background-color: ${theme.primary};
`;

export const MetaPanel = styled.section`
    display: grid;
    gap: 4px;
    min-width: 0;
    padding: 16px;
    padding-right: 0;
    border-bottom: ${borderWidth.thin} solid ${theme.surfaceDark};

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
    color: ${theme.text};
    list-style: none;
`;

export const SpeakerList = styled.ul`
    display: grid;
    gap: 4px;
    margin: 0;
    padding: 0;
    color: ${theme.text};
    ${textStyle({ size: "base", weight: "medium", spacing: "s" })}
    list-style: none;
`;

export const Tag = styled.li`
    width: fit-content;
`;

export const FilterLink = styled(Link)`
    display: inline-flex;
    width: fit-content;
    color: ${theme.text};
    text-decoration: none;
    ${textStyle({ size: "base", weight: "medium", spacing: "s" })}
    ${transition({ properties: ["border-color", "color"], duration: "fast" })}

    &:hover,
    &:focus-visible {
        color: ${theme.primaryAction};
    }
`;

export const TagLink = styled(FilterLink)`
    padding: 6px 8px;
    border: ${borderWidth.base} solid ${theme.primaryAccent};
    color: ${theme.primaryAccent};
    ${textStyle({ size: "m", spacing: "l" })}

    &:hover,
    &:focus-visible {
        border-color: ${theme.primaryAction};
    }
`;

export const TrackMark = styled.span<{ $trackColor: string }>`
    flex: 0 0 auto;
    width: 8px;
    height: 8px;
    padding-bottom: ${fontSize.s};
    background: ${({ $trackColor }) => $trackColor};
`;
