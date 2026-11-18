import { styled } from "styled-components";

import { media } from "../../styles/media";
import { theme } from "../../styles/theme";
import { fontSize, typography } from "../../styles/typography";

export const Page = styled.div`
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    min-height: 100%;
    overflow: auto;
`;

export const Heading = styled.h1`
    margin: 0;
    padding: 64px 16px 32px;
    color: ${theme.text};
    ${typography.displayHeading}
    text-align: center;

    ${media.mobile} {
        font-size: ${fontSize.big};
    }
`;
