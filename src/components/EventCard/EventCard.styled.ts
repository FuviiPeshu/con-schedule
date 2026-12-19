import { Link } from "react-router-dom";
import { styled } from "styled-components";

import { MEDIA } from "../../styles/media";
import { ellipsis, lineClamp, slashPrefix } from "../../styles/mixins";
import { BORDER_WIDTH, transition } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { FONT_SIZE, textStyle } from "../../styles/typography";
import { floatingActionAvoid } from "../FloatingActionCorner";
import { ITEM_GAP, OverflowBreak, OverflowItem } from "../OverflowItems/OverflowItems.styled";

export const CardWrapper = styled(Link)<{ $trackColor: string }>`
    position: relative;
    display: grid;
    grid-template-columns: 80px minmax(0, 1fr) max-content;
    column-gap: 16px;
    align-items: start;
    min-width: 0;
    overflow: hidden;
    padding: 16px 24px 16px 16px;
    border: ${BORDER_WIDTH.thick} solid transparent;
    border-top-width: ${BORDER_WIDTH.base};
    border-bottom-width: ${BORDER_WIDTH.base};
    border-color: ${THEME.primary};
    background: ${THEME.surfaceRaised};
    color: ${THEME.text};
    text-decoration: none;
    ${transition({ properties: "background-color", easing: "out" })}

    &:first-of-type {
        border-top-width: ${BORDER_WIDTH.thick};
    }
    &:last-of-type {
        border-bottom-width: ${BORDER_WIDTH.thick};
    }

    &:hover {
        background: ${THEME.surfaceHover}80;
    }

    &::before {
        position: absolute;
        z-index: 0;
        inset: -2px 0;
        background: ${THEME.primary};
        content: "";
        pointer-events: none;
        transform: scaleX(0);
        transform-origin: left center;
        ${transition({ properties: "transform", duration: "slow" })}
    }

    &:hover::before,
    &:focus-visible::before {
        transform: scaleX(1);
    }

    > * {
        position: relative;
        z-index: 1;
    }

    &::after {
        position: absolute;
        z-index: 2;
        top: 8px;
        right: 8px;
        width: 8px;
        height: 8px;
        border-top: ${BORDER_WIDTH.thin} solid ${({ $trackColor }) => $trackColor};
        border-right: ${BORDER_WIDTH.thin} solid ${({ $trackColor }) => $trackColor};
        content: "";
    }

    ${MEDIA.mobile} {
        grid-template-columns: 72px minmax(0, 1fr) max-content;
        column-gap: 14px;
        padding: 16px 16px 16px 12px;
    }
`;

export const EventCardLink = styled(CardWrapper)`
    ${floatingActionAvoid}
`;

export const TimeBlock = styled.div`
    grid-row: 1 / span 2;
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 8px 4px 0 0;
    border-right: ${BORDER_WIDTH.thin} solid ${THEME.primary};

    ${MEDIA.smallMobile} {
        display: flex;
        align-items: baseline;
        gap: 2px;
        padding: 0;
        border-right: 0;
    }
`;

export const TimeStart = styled.time`
    color: ${THEME.primaryAction};
    ${textStyle({ size: "xxl", weight: "bold", spacing: "xs" })}

    ${MEDIA.mobile} {
        font-size: ${FONT_SIZE.l};
    }
`;

export const TimeEnd = styled.span`
    margin-top: 4px;
    color: ${THEME.textAccent};
    ${textStyle({ size: "m" })}
`;

export const Duration = styled.span`
    margin-top: 16px;
    color: ${THEME.textMuted};
    ${textStyle({ size: "s", spacing: "s", uppercase: true })}
`;

export const CardContent = styled.div`
    grid-column: 2;
    grid-row: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
`;

export const TitleRow = styled.div`
    display: flex;
    align-items: center;

    ${MEDIA.mobile} {
        align-items: stretch;
        flex-direction: column;
        gap: 4px;
    }
`;

export const Title = styled.h3`
    flex: 0 1 auto;
    margin: 0;
    color: ${THEME.text};
    ${textStyle({ size: "display", weight: "extrabold", spacing: "none", lineHeight: "tight" })}
    ${ellipsis}

    ${MEDIA.mobile} {
        font-size: ${FONT_SIZE.l};
    }
`;

export const Location = styled.span`
    flex: 0 1 auto;
    margin-left: 16px;
    color: ${THEME.primaryAccent};
    ${textStyle({ size: "m", spacing: "xs" })}
    ${ellipsis}
    max-width: 100%;
    text-align: left;
    text-transform: uppercase;

    ${slashPrefix({ gap: "8px", size: "base", color: THEME.primaryAccent })}

    ${MEDIA.mobile} {
        margin-left: 0;
    }
`;

export const Description = styled.p`
    width: 100%;
    margin: 4px 0 0;
    color: ${THEME.textMuted};
    ${textStyle({ size: "m", lineHeight: "relaxed" })}
    ${lineClamp(2)}
`;

export const CardMeta = styled.div`
    grid-column: 2;
    grid-row: 2;
    align-self: end;
    min-width: 0;
    margin-top: 8px;
    color: ${THEME.textAccent};
    ${textStyle({ size: "s", spacing: "xs" })}

    ${OverflowBreak} + ${OverflowItem} {
        padding-left: calc(16px - ${ITEM_GAP});
    }
`;

export const CardArrow = styled.span`
    grid-column: 3;
    grid-row: 1 / span 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: calc(100% - ${FONT_SIZE.xs});
    gap: 4px;
    color: ${THEME.primaryAccent};
    ${transition({ properties: "color" })}

    ${CardWrapper}:hover & {
        color: ${THEME.primaryAction};
    }

    ${MEDIA.mobile} {
        display: none;
    }
`;

export const CardArrowLabel = styled.span`
    ${textStyle({ size: "xs", spacing: "l", uppercase: true })}
    white-space: nowrap;
`;

export const CardArrowIcon = styled.span`
    ${textStyle({ size: "xxl", lineHeight: "none" })}
`;
