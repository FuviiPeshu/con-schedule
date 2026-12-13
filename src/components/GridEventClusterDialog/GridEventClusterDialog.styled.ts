import { styled } from "styled-components";

import { scrollbar } from "../../styles/mixins";
import { BORDER_WIDTH } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { CardWrapper } from "../EventCard/EventCard.styled";

export const GridEventClusterDialogListWrapper = styled.div`
    display: flex;
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
    border: ${BORDER_WIDTH.thick} solid ${THEME.primary};
`;

export const GridEventClusterDialogList = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-auto-rows: max-content;
    align-content: start;
    flex: 1 1 auto;
    min-height: 0;
    ${scrollbar({ thumb: THEME.primaryAccent })}
    overflow-y: auto;

    ${CardWrapper} {
        border-left: none;
        border-right: none;

        &:first-child {
            border-top: none;
        }
        &:last-child {
            border-bottom: none;
        }
    }
`;
