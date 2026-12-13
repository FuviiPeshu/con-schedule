import { styled } from "styled-components";

import { MEDIA } from "../../styles/media";
import { THEME } from "../../styles/theme";
import { FONT_SIZE, TYPOGRAPHY } from "../../styles/typography";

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
    color: ${THEME.text};
    ${TYPOGRAPHY.displayHeading}
    text-align: center;

    ${MEDIA.mobile} {
        font-size: ${FONT_SIZE.big};
    }
`;
