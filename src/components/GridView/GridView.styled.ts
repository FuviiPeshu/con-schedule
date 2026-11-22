import { Link } from "react-router-dom";
import { css, styled } from "styled-components";

import { ellipsis, scrollbar } from "../../styles/mixins";
import { borderWidth, transition } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { fontSize, textStyle, typography } from "../../styles/typography";
import { gridHalfCellHeight } from "../../utils/gridLayout.utils";
import { ButtonComponent } from "../Button";

const stickyFirstColumn = css`
    position: sticky;
    left: 0;
    z-index: 3;
    background: ${theme.surfaceDark};
    box-shadow: 8px -8px 8px -8px ${theme.black};
`;

export const GridViewWrapper = styled.section`
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    background: ${theme.surfaceDark};
`;

export const GridRoomControls = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    max-height: none;
    overflow: visible;
    margin: 0 16px 16px;
`;

export const GridRoomControlsLabel = styled.span`
    flex: 0 0 auto;
    margin-right: 4px;
    color: ${theme.primaryAccent};
    ${typography.captionLabel}
`;

export const GridHiddenRoom = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 4px 4px 8px;
    background: ${theme.surfaceRaised};
    color: ${theme.textSubtle};
    ${textStyle({ size: "s", weight: "bold", spacing: "s" })}
    ${ellipsis}

    > span {
        overflow: hidden;
        text-overflow: ellipsis;
    }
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

export const GridScrollViewport = styled.div<{ $panning: boolean }>`
    flex: 1 0 auto;
    min-height: 0;
    width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    cursor: ${({ $panning }) => ($panning ? "grabbing" : "grab")};
    overscroll-behavior-x: contain;
    scrollbar-width: none;
    touch-action: pan-x pan-y;
    user-select: none;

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
`;

export const GridHorizontalScrollContent = styled.div`
    height: 1px;
`;

export const GridCanvas = styled.div`
    position: relative;
    display: block;
    min-width: max-content;
`;

export const GridHours = styled.div<{ $width: number; $height: number }>`
    ${stickyFirstColumn}
    width: ${({ $width }) => `${$width}px`};
    height: ${({ $height }) => `${$height}px`};
    border-right: ${borderWidth.thin} solid ${theme.primaryDeep};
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
    border-top: ${borderWidth.thin} solid ${theme.primaryDeep};
    background: ${theme.surfaceDark};
    color: ${theme.textSubtle};
    ${textStyle({ size: "m", weight: "bold", lineHeight: "tight" })}
    word-wrap: break-word;

    ${GridTimelineRoomLabels} &:first-child {
        border-top: 0;
    }
`;

export const GridRoomHeader = styled.div`
    display: grid;
    width: max-content;
    min-height: 64px;
`;

export const GridRoomCorner = styled.div`
    display: grid;
    place-items: center end;
    padding: 8px 12px;
    border-right: ${borderWidth.thin} solid ${theme.primary};
    color: ${theme.textSubtle};
    ${textStyle({ size: "s", spacing: "l" })}
    text-align: right;
`;

export const GridOrientationButton = styled(ButtonComponent)`
    ${stickyFirstColumn}
    z-index: 4;
    border-left: 0;

    &:not(:disabled):hover,
    &:focus-visible {
        background: ${theme.surfaceHover};
        color: ${theme.primaryAction};
    }
`;

export const GridOrientationArrowIcon = styled.div`
    width: 32px;
    height: 32px;
`;

export const GridRoomLabel = styled.div<{ $hidden: boolean; $placeholder: boolean }>`
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    padding: 8px 16px;
    border-top: ${borderWidth.base} solid ${theme.primary};
    border-bottom: ${borderWidth.base} solid ${theme.primary};
    border-right: ${borderWidth.thin} solid ${theme.primary};
    color: ${({ $hidden }) => ($hidden ? theme.textMuted : theme.textSubtle)};
    opacity: ${({ $hidden, $placeholder }) => ($hidden && !$placeholder ? 0.5 : 1)};
    ${textStyle({ size: "m", weight: "bold", lineHeight: "tight" })}
    word-wrap: break-word;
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
    background: ${theme.primaryDeep};
    opacity: 0.64;
`;

export const GridHourLabel = styled.span`
    position: absolute;
    right: 8px;
    color: ${theme.textSubtle};
    font-size: ${fontSize.m};
    transform: translateY(-50%);
`;

export const GridHourLine = styled.span`
    position: absolute;
    right: 0;
    left: 0;
    height: 1px;
    background: ${theme.primaryDeep};
    opacity: 0.64;
`;

export const GridEvent = styled(Link).attrs<{
    $trackColor: string;
    $top: number;
    $height: number;
    $left: number;
    $width: number;
}>(({ $top, $height, $left, $width }) => ({
    style: {
        top: $top,
        height: $height,
        left: $left,
        width: $width,
    },
}))`
    position: absolute;
    overflow: auto;
    padding: 4px 8px;
    background: ${theme.surfaceRaised}EE;
    color: ${theme.text};
    text-decoration: none;
    ${transition({ properties: ["background-color", "border-color"], duration: "fast" })}

    &:hover,
    &:focus-visible {
        border-color: ${theme.primaryAccent};
        background: ${theme.primary};
    }

    &::after {
        position: absolute;
        top: 8px;
        right: 8px;
        width: 8px;
        height: 8px;
        border-top: ${borderWidth.thin} solid ${({ $trackColor }) => $trackColor};
        border-right: ${borderWidth.thin} solid ${({ $trackColor }) => $trackColor};
        content: "";
    }

    ${({ $height }) =>
        $height < gridHalfCellHeight &&
        css`
            ${GridEventTime} {
                display: none;
            }

            ${GridEventTitle} {
                font-size: ${fontSize.m};
            }

            ${GridEventMeta} {
                margin-top: 4px;
            }
        `}
`;

export const GridEventTime = styled.span`
    display: block;
    margin-bottom: 4px;
    color: ${theme.primaryAction};
    ${textStyle({ size: "s", spacing: "s" })}
`;

export const GridEventTitle = styled.strong`
    display: block;
    ${textStyle({ size: "base", lineHeight: "tight" })}
    word-wrap: break-word;
`;

export const GridEventMeta = styled.span`
    display: block;
    margin-top: 8px;
    color: ${theme.textAccent};
    ${textStyle({ size: "s", lineHeight: "tight" })}
    word-wrap: break-word;
`;

export const GridEmpty = styled.p`
    height: 100%;
    margin: 0;
    padding: 32px 24px;
    color: ${theme.textMuted};
`;

export const GridTimeHeaderTimeline = styled.div`
    grid-column: 2;
    position: relative;
    height: 64px;
    border-top: ${borderWidth.base} solid ${theme.primaryDeep};
    border-bottom: ${borderWidth.base} solid ${theme.primaryDeep};
`;

export const GridTimeHeaderLabel = styled.span<{ $left: number }>`
    position: absolute;
    top: 50%;
    left: ${({ $left }) => `${$left}px`};
    color: ${theme.textSubtle};
    font-size: ${fontSize.m};
    transform: translate(-50%, -50%);
`;

export const GridTimeLine = styled.span<{ $left: number }>`
    position: absolute;
    top: 0;
    bottom: 0;
    left: ${({ $left }) => `${$left}px`};
    width: 1px;
    background: ${theme.primaryDeep};
    opacity: 0.64;
`;
