import { styled } from "styled-components";

import { scrollbar } from "../../styles/mixins";
import { borderWidth } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { CardWrapper } from "../EventCard/EventCard.styled";

export const GridEventClusterDialogListWrapper = styled.div`
    display: flex;
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
    border: ${borderWidth.thick} solid ${theme.primary};
`;

export const GridEventClusterDialogList = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-auto-rows: max-content;
    align-content: start;
    flex: 1 1 auto;
    min-height: 0;
    ${scrollbar({ thumb: theme.primaryAccent })}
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
