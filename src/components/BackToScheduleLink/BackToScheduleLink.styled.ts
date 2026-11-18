import { Link } from "react-router-dom";
import { styled } from "styled-components";

import { borderWidth, transition } from "../../styles/stylePrimitives";
import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";

export const BackArrow = styled.span<{ $button?: boolean }>`
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    color: ${({ $button }) => ($button ? "inherit" : theme.primaryAction)};

    svg {
        display: block;
        width: 100%;
        height: 100%;
    }
`;

export const BackButtonContent = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 8px;
`;

export const CenteredBackLinkRegion = styled.nav`
    display: flex;
    justify-content: center;
    width: 100%;
    padding: 0 16px 48px;
`;

export const SimpleBackLink = styled(Link)`
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 8px 0;
    color: ${theme.primaryAccent};
    ${textStyle({ size: "base", weight: "bold", spacing: "m", uppercase: true })}
    text-decoration: none;
    ${transition({ properties: ["color"], duration: "fast" })}

    &:hover {
        color: ${theme.primaryAction};
        text-decoration: underline;
        text-decoration-color: ${theme.primaryAction};
        text-underline-offset: 4px;
    }

    &:focus-visible {
        outline: ${borderWidth.base} solid ${theme.primaryAction};
        outline-offset: 4px;
    }
`;
