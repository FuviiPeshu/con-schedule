import { css, styled } from "styled-components";

import { slashPrefix } from "../../styles/mixins";
import { THEME } from "../../styles/theme";

export const ITEM_GAP = "4px";

export const OverflowRow = styled.div`
    position: relative;
    display: flex;
    flex: 1 1 auto;
    flex-wrap: nowrap;
    align-items: baseline;
    gap: 0 ${ITEM_GAP};
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;

    &[data-wrap] {
        flex-wrap: wrap;
    }
`;

export const OverflowItem = styled.span<{ $slashColor?: string }>`
    flex: 0 0 auto;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;

    &[data-start] {
        ${slashPrefix({ gap: "4px", color: THEME.primaryAccent })}
    }

    &:not([data-end])::after {
        content: ",";
    }

    &[data-last]::after {
        content: none;
    }

    ${({ $slashColor }) =>
        $slashColor &&
        css`
            &[data-start]::before {
                color: ${$slashColor};
            }
        `}

    &[hidden] {
        display: none;
    }
`;

export const OverflowBreak = styled.span`
    display: none;

    [data-split] > & {
        display: block;
        flex: 0 0 100%;
        align-self: flex-start;
        height: 0;
    }
`;

export const OverflowMarker = styled.span`
    flex: 0 0 auto;

    &[hidden] {
        display: none;
    }
`;
