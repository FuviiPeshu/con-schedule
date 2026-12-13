import { styled } from "styled-components";

import { BORDER_WIDTH } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle, TYPOGRAPHY } from "../../styles/typography";
import { CardWrapper } from "../EventCard/EventCard.styled";
import { floatingActionAvoid } from "../FloatingActionCorner";
import { StripedDivider } from "../StripedDivider";

export const ListViewPanel = styled.section`
    flex: 1 0 auto;
`;

export const DayMarker = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 16px 0 8px;

    &:not(:first-of-type) {
        padding-top: 32px;
    }

    ${floatingActionAvoid}
`;

export const EventList = styled.div`
    ${DayMarker} + ${CardWrapper} {
        border-top-width: ${BORDER_WIDTH.thick};
    }

    ${CardWrapper}:has(+ ${DayMarker}) {
        border-bottom-width: ${BORDER_WIDTH.thick};
    }
`;

export const CompactEventRows = styled.div`
    display: grid;
    gap: 8px;
`;

export const CompactEventRow = styled.div`
    display: grid;
    grid-template-columns: 80px minmax(0, 1fr);
    gap: 4px;
    align-items: stretch;
    min-width: 0;
    padding: 8px 0;

    ${floatingActionAvoid}
`;

export const CompactEventTime = styled.time`
    color: ${THEME.primaryAction};
    ${textStyle({ size: "base", weight: "bold", spacing: "l" })}
`;

export const CompactEventItems = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
`;

export const DayLabel = styled.h3`
    flex: 0 0 auto;
    margin: 0;
    color: ${THEME.textSubtle};
    ${TYPOGRAPHY.boldUppercaseHeading}

    &::before {
        margin-right: 8px;
        color: ${THEME.primaryAction};
        content: "DAY //";
    }
`;

export const DayRule = styled(StripedDivider).attrs({
    $height: 2,
    $stripeColor: THEME.primary,
    $gapColor: THEME.textSubtle,
})``;

export const ListStatus = styled.p`
    margin: 32px 0;
    color: ${THEME.textAccent};
`;
