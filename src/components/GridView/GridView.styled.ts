import { css, styled } from "styled-components";

import { MEDIA } from "../../styles/media";
import { scrollbar } from "../../styles/mixins";
import { BORDER_WIDTH, DURATION, EASING } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { FONT_SIZE, textStyle } from "../../styles/typography";
import { ButtonComponent } from "../Button";
import { FloatingActionSlot, scrollTimeline } from "../FloatingActionCorner";

const stickyFirstColumn = css`
    position: sticky;
    left: 0;
    z-index: 3;
    background: ${THEME.surfaceDark};
    box-shadow: 8px -8px 8px -8px ${THEME.black};
`;

const highlightableLabel = css`
    &[data-highlighted] {
        color: ${THEME.primaryAction};
    }
`;

const collapseTransition = ["left", "top", "width", "height", "padding", "border-width", "opacity"]
    .map((property) => `${property} ${DURATION.slow}ms ${EASING.morph}`)
    .join(", ");

const collapseMotion = css`
    [data-collapsing] & {
        transition: ${collapseTransition};
    }
`;

const childCollapseMotion = css`
    [data-collapsing] & > * {
        transition: ${collapseTransition};
    }
`;

export const GridViewWrapper = styled.section`
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    background: ${THEME.surfaceDark};
`;

export const GridViewport = styled.div`
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    position: relative;
`;

export const GridRoomHeaderViewport = styled.div`
    position: sticky;
    top: 0;
    z-index: 4;
    width: 100%;
    overflow: hidden;
    background: ${THEME.surfaceDark};
    box-shadow: 8px 8px 8px -8px ${THEME.black};
`;

export const GridScrollViewport = styled.div<{ $panning: boolean; $empty: boolean }>`
    flex: 1 0 auto;
    min-height: ${({ $empty }) => ($empty ? "240px" : 0)};
    width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-timeline: ${scrollTimeline.grid} x;
    cursor: ${({ $panning }) => ($panning ? "grabbing" : "grab")};
    overscroll-behavior-x: contain;
    scrollbar-width: none;
    touch-action: pan-x pan-y;
    user-select: none;

    ${({ $empty }) =>
        $empty &&
        css`
            display: flex;
        `}

    ${({ $panning }) =>
        $panning &&
        css`
            & * {
                pointer-events: none;
            }
        `}

    &::-webkit-scrollbar {
        height: 0;
    }
`;

export const GridHorizontalScroll = styled.div`
    position: fixed;
    right: var(--schedule-scrollbar-width, 12px);
    bottom: 0;
    left: var(--schedule-sidebar-width, 0px);
    z-index: 20;
    min-width: 0;
    overflow-x: auto;
    overflow-y: hidden;
    border-top: ${BORDER_WIDTH.thin} solid ${THEME.primaryAccent};
    background: ${THEME.surfaceDark};
    ${scrollbar({ thumb: THEME.primaryAccent })}

    ${MEDIA.touch} {
        display: none;
    }
`;

export const GridHorizontalScrollContent = styled.div`
    height: 1px;
`;

export const GridCanvas = styled.div`
    position: relative;
    display: block;
    min-width: max-content;
    ${collapseMotion}
    ${childCollapseMotion}

    &[data-empty] > * {
        height: 100%;
    }
`;

export const GridItems = styled.div`
    display: contents;
    ${childCollapseMotion}

    &[data-has-active] > :not([data-active]) {
        // fade out inactive grid items
        opacity: 0.32;
    }

    [data-collapsing] & > * {
        overflow: clip;
    }

    & > [data-collapsing] {
        pointer-events: none;
    }

    // beats fade of inactive items
    & > [data-collapsing][data-collapsing] {
        opacity: 0;
    }
`;

export const GridHours = styled.div<{ $width: number; $height: number }>`
    ${stickyFirstColumn}
    width: ${({ $width }) => `${$width}px`};
    height: ${({ $height }) => `${$height}px`};
    border-right: ${BORDER_WIDTH.thin} solid ${THEME.primary};
    ${childCollapseMotion}
`;

export const GridLane = styled.div<{
    $left: number;
    $width: number;
    $height: number;
}>`
    position: absolute;
    top: 0;
    left: ${({ $left }) => `${$left}px`};
    width: ${({ $width }) => `${$width}px`};
    height: ${({ $height }) => `${$height}px`};
    background: ${THEME.surfaceBase};
    ${childCollapseMotion}
`;

export const GridTimelineRoomLabels = styled.div<{ $height: number }>`
    ${stickyFirstColumn}
    width: 176px;
    height: ${({ $height }) => `${$height}px`};
    ${childCollapseMotion}
`;

export const GridTimelineRoomLabel = styled.div<{ $height: number }>`
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 176px;
    height: ${({ $height }) => `${$height}px`};
    min-width: 176px;
    padding: 8px 12px;
    border-right: ${BORDER_WIDTH.thin} solid ${THEME.primary};
    border-top: ${BORDER_WIDTH.thin} solid ${THEME.primary};
    border-bottom: ${BORDER_WIDTH.thin} solid ${THEME.surfaceDark};
    background: ${THEME.surfaceDark};
    color: ${THEME.textSubtle};
    ${textStyle({ size: "m", weight: "bold", lineHeight: "tight" })}
    word-wrap: break-word;
    ${highlightableLabel}

    ${GridTimelineRoomLabels} &:first-child {
        border-top: 0;
    }

    [data-collapsing] & {
        overflow: hidden;
    }

    &[data-collapsing] {
        padding-block: 0;
        border-block-width: 0;
    }
`;

export const GridRoomHeader = styled.div`
    display: grid;
    grid-auto-columns: max-content;
    grid-auto-flow: column;
    width: max-content;
    min-height: 64px;
    ${childCollapseMotion}
`;

export const GridHeaderCorner = styled.div`
    ${stickyFirstColumn}
    z-index: 4;
    display: grid;
    min-height: 64px;
`;

export const GridResetViewButton = styled(ButtonComponent)`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 32px;
    padding: 0 4px;
    border-left: 0;
    color: ${THEME.textSubtle};

    svg {
        display: block;
        width: 16px;
        height: 16px;
    }

    &:not(:disabled):hover,
    &:focus-visible {
        background: ${THEME.surfaceHover};
        color: ${THEME.primaryAction};
    }
`;

export const GridScrollToLeftSlot = styled(FloatingActionSlot)`
    order: -1; // leftmost in the corner
`;

export const GridRoomLabelContent = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 8px 16px;
`;

export const GridRoomLabel = styled.div`
    position: relative;
    display: flex;
    align-items: center;
    min-width: 0;
    border-top: ${BORDER_WIDTH.base} solid ${THEME.primary};
    border-bottom: ${BORDER_WIDTH.base} solid ${THEME.primary};
    border-right: ${BORDER_WIDTH.thin} solid ${THEME.primary};
    background: ${THEME.surfaceDark};
    color: ${THEME.textSubtle};
    ${textStyle({ size: "m", weight: "bold", lineHeight: "tight" })}
    word-wrap: break-word;
    ${highlightableLabel}

    &[data-changing] {
        overflow: hidden;

        > ${GridRoomLabelContent} {
            flex: none;
            width: calc(var(--open-width) - ${BORDER_WIDTH.thin});
        }
    }

    &[data-collapsing] {
        border-right-width: 0;
    }
`;

export const GridRoomHide = styled(ButtonComponent)`
    margin-left: 8px;
`;

export const GridRoomResizeHandle = styled.button`
    position: absolute;
    top: 0;
    right: -5px;
    bottom: 0;
    z-index: 3;
    width: 8px;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: col-resize;

    &:hover,
    &:focus-visible {
        background: ${THEME.primaryAction};
    }
`;

export const GridRoomDivider = styled.span`
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1px;
    background: ${THEME.surfaceRaised};
    opacity: 1;
`;

export const GridHourLabel = styled.span`
    position: absolute;
    right: 8px;
    color: ${THEME.textSubtle};
    font-size: ${FONT_SIZE.m};
    transform: translateY(-50%);
    ${highlightableLabel}
`;

export const GridHourLine = styled.span`
    position: absolute;
    right: 0;
    left: 0;
    height: 1px;
    background: ${THEME.surfaceRaised};
`;

export const GridEmpty = styled.p`
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    color: ${THEME.textMuted};
    text-align: center;
    pointer-events: none;
`;

export const GridTimeHeaderTimeline = styled.div`
    grid-column: 2;
    position: relative;
    height: 64px;
    border-top: ${BORDER_WIDTH.base} solid ${THEME.primary};
    border-bottom: ${BORDER_WIDTH.base} solid ${THEME.primary};
    ${childCollapseMotion}
`;

export const GridTimeHeaderLabel = styled.span<{ $left: number }>`
    position: absolute;
    top: 50%;
    left: ${({ $left }) => `${$left}px`};
    color: ${THEME.textSubtle};
    font-size: ${FONT_SIZE.m};
    transform: translate(-50%, -50%);
    ${highlightableLabel}
`;

export const GridTimeLine = styled.span<{ $left: number }>`
    position: absolute;
    top: 0;
    bottom: 0;
    left: ${({ $left }) => `${$left}px`};
    width: 1px;
    background: ${THEME.primary};
    opacity: 0.64;
`;
