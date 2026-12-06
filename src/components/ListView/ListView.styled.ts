import { styled } from "styled-components";

import { borderWidth } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { textStyle, typography } from "../../styles/typography";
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
        border-top-width: ${borderWidth.thick};
    }

    ${CardWrapper}:has(+ ${DayMarker}) {
        border-bottom-width: ${borderWidth.thick};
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
    color: ${theme.primaryAction};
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
    color: ${theme.textSubtle};
    ${typography.boldUppercaseHeading}

    &::before {
        margin-right: 8px;
        color: ${theme.primaryAction};
        content: "DAY //";
    }
`;

export const DayRule = styled(StripedDivider).attrs({
    $height: 2,
    $stripeColor: theme.primary,
    $gapColor: theme.textSubtle,
})``;

export const ListStatus = styled.p`
    margin: 32px 0;
    color: ${theme.textAccent};
`;
