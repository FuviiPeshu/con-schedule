import { styled } from "styled-components";

import { lineClamp } from "../../styles/mixins";
import { textStyle } from "../../styles/typography";
import { Location } from "../EventCard/EventCard.styled";
import {
    GridEventCardContent,
    GridEventCardLink,
    GridEventCardMeta,
    GridEventCardTitle,
} from "../GridEventCard/GridEventCard.styled";

export const CompactEventLink = styled(GridEventCardLink)`
    position: relative;
    flex: 1 1 200px;
    min-width: 200px;
    max-width: 360px;
    min-height: 80px;
`;

export const CompactEventContent = styled(GridEventCardContent)`
    flex: 1 1 auto;
    padding: 6px 8px;
`;

export const CompactEventTitle = styled(GridEventCardTitle)`
    ${lineClamp(2)}
    word-break: break-word;
`;

export const CompactEventRoom = styled(Location)`
    flex: 0 0 auto;
    min-width: 0;
    margin: 4px 0 0;
    ${textStyle({ size: "s", spacing: "xs" })}

    &::before {
        content: "";
        display: none;
    }
`;

export const CompactEventMeta = styled(GridEventCardMeta)`
    flex: 0 0 auto;
    margin-top: auto;
    padding-top: 6px;
`;
