import { css, styled } from "styled-components";

import {
    floatingActionRevealProgress,
    scrollTimeline,
} from "../../components/FloatingActionCorner";
import { MEDIA } from "../../styles/media";
import { scrollbar } from "../../styles/mixins";
import { DURATION, EASING } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle } from "../../styles/typography";

const LIST_GUTTER = 16;

export const SchedulePageShell = styled.div<{ $filtersOpen: boolean }>`
    --schedule-sidebar-width: ${({ $filtersOpen }) => ($filtersOpen ? "360px" : "80px")};
    --schedule-scrollbar-width: 0px;

    display: grid;
    grid-template-columns: var(--schedule-sidebar-width) minmax(0, 1fr);
    grid-template-areas: "aside content";
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
    height: 100%;
    background: ${THEME.surfaceBase};
    transition: --schedule-sidebar-width ${DURATION.base}ms ${EASING.inOut};

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }

    ${MEDIA.tablet} {
        --schedule-sidebar-width: ${({ $filtersOpen }) => ($filtersOpen ? "256px" : "80px")};

        grid-template-columns: var(--schedule-sidebar-width) minmax(0, 1fr);
    }

    ${MEDIA.mobile} {
        --schedule-scrollbar-width: 0px;
        --schedule-sidebar-width: 0px;

        grid-template-areas:
            "aside"
            "content";
        grid-template-columns: minmax(0, 1fr);
        height: auto;
    }
`;

export const ScheduleContent = styled.div<{
    $gridMode: boolean;
    $verticalScrollbarWidth: number;
}>`
    --schedule-scrollbar-width: ${({ $verticalScrollbarWidth }) => `${$verticalScrollbarWidth}px`};

    grid-area: content;
    overflow-x: hidden;
    overflow-y: auto;
    scroll-timeline: ${scrollTimeline.content} block;
    padding: ${({ $gridMode }) => ($gridMode ? "0" : `8px ${LIST_GUTTER}px`)};
    scrollbar-gutter: ${({ $verticalScrollbarWidth }) =>
        $verticalScrollbarWidth > 0 ? "stable" : "auto"};
    ${scrollbar()}

    ${({ $gridMode }) =>
        $gridMode &&
        css`
            display: block;
            overflow-x: hidden;
            overflow-y: auto;
        `}

    ${MEDIA.mobile} {
        display: block;
        flex-direction: initial;
        min-height: auto;
        overflow: visible;
        padding: 0;
    }
`;

export const ScheduleBody = styled.div<{ $gridMode: boolean }>`
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 100%;

    ${MEDIA.mobile} {
        padding: ${({ $gridMode }) => ($gridMode ? "0" : "16px 20px")};
    }

    ${({ $gridMode }) => !$gridMode && floatingActionRevealProgress}
`;

export const StatusText = styled.p`
    margin: 32px 0;
    color: ${THEME.textAccent};
`;

export const ErrorBanner = styled.p`
    margin: 0 0 16px;
    color: ${THEME.statusError};
`;

export const ResetViewDialogActions = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 16px 24px;
    background: ${THEME.surfaceBase};

    ${MEDIA.mobile} {
        padding: 16px;
    }
`;

export const ResetViewDialogDescription = styled.p`
    margin: 0;
    color: ${THEME.textAccent};
    ${textStyle({ size: "m", lineHeight: "relaxed" })}
`;
