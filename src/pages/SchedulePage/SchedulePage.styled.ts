import { css, styled } from "styled-components";

import {
    floatingActionRevealProgress,
    scrollTimeline,
} from "../../components/FloatingActionCorner";
import { media } from "../../styles/media";
import { scrollbar } from "../../styles/mixins";
import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";

const listGutter = 16;

export const SchedulePageShell = styled.div<{ $filtersOpen: boolean }>`
    --schedule-sidebar-width: ${({ $filtersOpen }) => ($filtersOpen ? "360px" : "80px")};
    --schedule-scrollbar-width: 0px;

    display: grid;
    grid-template-columns: ${({ $filtersOpen }) =>
        $filtersOpen ? "360px minmax(0, 1fr)" : "80px minmax(0, 1fr)"};
    grid-template-areas: "aside content";
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
    height: 100%;
    background: ${theme.surfaceBase};

    ${media.tablet} {
        --schedule-sidebar-width: ${({ $filtersOpen }) => ($filtersOpen ? "256px" : "80px")};

        grid-template-columns: ${({ $filtersOpen }) =>
            $filtersOpen ? "256px minmax(0, 1fr)" : "80px minmax(0, 1fr)"};
    }

    ${media.mobile} {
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
    padding: ${({ $gridMode }) => ($gridMode ? "0" : `8px ${listGutter}px`)};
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

    ${media.mobile} {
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

    ${media.mobile} {
        padding: ${({ $gridMode }) => ($gridMode ? "0" : "16px 20px")};
    }

    ${({ $gridMode }) => !$gridMode && floatingActionRevealProgress}
`;

export const StatusText = styled.p`
    margin: 32px 0;
    color: ${theme.textAccent};
`;

export const ErrorBanner = styled.p`
    margin: 0 0 16px;
    color: ${theme.statusError};
`;

export const GridResetDialogActions = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 16px 24px 24px;
    background: ${theme.surfaceBase};

    ${media.mobile} {
        padding: 16px;
    }
`;

export const GridResetDialogDescription = styled.p`
    margin: 0;
    color: ${theme.textAccent};
    ${textStyle({ size: "m", lineHeight: "relaxed" })}
`;
