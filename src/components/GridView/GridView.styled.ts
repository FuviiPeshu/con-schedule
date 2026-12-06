import { css, styled } from "styled-components";

import { media } from "../../styles/media";
import { scrollbar } from "../../styles/mixins";
import { borderWidth } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { fontSize, textStyle } from "../../styles/typography";
import { ButtonComponent } from "../Button";
import { FloatingActionSlot, scrollTimeline } from "../FloatingActionCorner";

const stickyFirstColumn = css`
    position: sticky;
    left: 0;
    z-index: 3;
    background: ${theme.surfaceDark};
    box-shadow: 8px -8px 8px -8px ${theme.black};
`;

const highlightableLabel = css`
    &[data-highlighted] {
        color: ${theme.primaryAction};
    }
`;

export const GridViewWrapper = styled.section`
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    background: ${theme.surfaceDark};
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
    background: ${theme.surfaceDark};
    box-shadow: 8px 8px 8px -8px ${theme.black};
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
    border-top: ${borderWidth.thin} solid ${theme.primaryAccent};
    background: ${theme.surfaceDark};
    ${scrollbar({ thumb: theme.primaryAccent })}

    ${media.touch} {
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

    &[data-empty] > * {
        height: 100%;
    }
`;

export const GridItems = styled.div`
    display: contents;

    &[data-has-active] > :not([data-active]) {
        // fade out inactive grid items
        opacity: 0.32;
    }
`;

export const GridHours = styled.div<{ $width: number; $height: number }>`
    ${stickyFirstColumn}
    width: ${({ $width }) => `${$width}px`};
    height: ${({ $height }) => `${$height}px`};
    border-right: ${borderWidth.thin} solid ${theme.primary};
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
    background: ${theme.surfaceBase};
`;

export const GridTimelineRoomLabels = styled.div<{ $height: number }>`
    ${stickyFirstColumn}
    width: 176px;
    height: ${({ $height }) => `${$height}px`};
`;

export const GridTimelineRoomLabel = styled.div<{ $height: number }>`
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 176px;
    height: ${({ $height }) => `${$height}px`};
    min-width: 176px;
    padding: 8px 12px;
    border-right: ${borderWidth.thin} solid ${theme.primary};
    border-top: ${borderWidth.thin} solid ${theme.primary};
    border-bottom: ${borderWidth.thin} solid ${theme.surfaceDark};
    background: ${theme.surfaceDark};
    color: ${theme.textSubtle};
    ${textStyle({ size: "m", weight: "bold", lineHeight: "tight" })}
    word-wrap: break-word;
    ${highlightableLabel}

    ${GridTimelineRoomLabels} &:first-child {
        border-top: 0;
    }
`;

export const GridRoomHeader = styled.div`
    display: grid;
    width: max-content;
    min-height: 64px;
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
    color: ${theme.textSubtle};

    svg {
        display: block;
        width: 16px;
        height: 16px;
    }

    &:not(:disabled):hover,
    &:focus-visible {
        background: ${theme.surfaceHover};
        color: ${theme.primaryAction};
    }
`;

export const GridScrollToLeftSlot = styled(FloatingActionSlot)`
    order: -1; // leftmost in the corner
`;

export const GridRoomLabel = styled.div`
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    padding: 8px 16px;
    border-top: ${borderWidth.base} solid ${theme.primary};
    border-bottom: ${borderWidth.base} solid ${theme.primary};
    border-right: ${borderWidth.thin} solid ${theme.primary};
    background: ${theme.surfaceDark};
    color: ${theme.textSubtle};
    ${textStyle({ size: "m", weight: "bold", lineHeight: "tight" })}
    word-wrap: break-word;
    ${highlightableLabel}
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
        background: ${theme.primaryAction};
    }
`;

export const GridRoomDivider = styled.span`
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1px;
    background: ${theme.surfaceRaised};
    opacity: 1;
`;

export const GridHourLabel = styled.span`
    position: absolute;
    right: 8px;
    color: ${theme.textSubtle};
    font-size: ${fontSize.m};
    transform: translateY(-50%);
    ${highlightableLabel}
`;

export const GridHourLine = styled.span`
    position: absolute;
    right: 0;
    left: 0;
    height: 1px;
    background: ${theme.surfaceRaised};
`;

export const GridEmpty = styled.p`
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    color: ${theme.textMuted};
    text-align: center;
    pointer-events: none;
`;

export const GridTimeHeaderTimeline = styled.div`
    grid-column: 2;
    position: relative;
    height: 64px;
    border-top: ${borderWidth.base} solid ${theme.primary};
    border-bottom: ${borderWidth.base} solid ${theme.primary};
`;

export const GridTimeHeaderLabel = styled.span<{ $left: number }>`
    position: absolute;
    top: 50%;
    left: ${({ $left }) => `${$left}px`};
    color: ${theme.textSubtle};
    font-size: ${fontSize.m};
    transform: translate(-50%, -50%);
    ${highlightableLabel}
`;

export const GridTimeLine = styled.span<{ $left: number }>`
    position: absolute;
    top: 0;
    bottom: 0;
    left: ${({ $left }) => `${$left}px`};
    width: 1px;
    background: ${theme.primary};
    opacity: 0.64;
`;
