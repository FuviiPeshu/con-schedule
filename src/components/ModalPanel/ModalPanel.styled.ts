import { css, keyframes, styled } from "styled-components";

import { media } from "../../styles/media";
import { slashPrefix } from "../../styles/mixins";
import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";
import { StripedDivider } from "../StripedDivider";

const modalPanelEnter = keyframes`
    from {
        opacity: 0;
        transform: translateY(32px);
    }
`;

interface ModalPanelProps {
    $maxWidth?: number;
    $fillOnMobile?: boolean;
}

export const ModalPanel = styled.section<ModalPanelProps>`
    display: flex;
    flex-direction: column;
    width: min(${({ $maxWidth = 880 }) => $maxWidth}px, calc(100% - 128px));
    max-height: calc(100dvh - 32px);
    overflow: hidden;
    background: ${theme.primary};
    animation: ${modalPanelEnter} 200ms ease-out;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }

    ${media.mobile} {
        ${({ $fillOnMobile }) =>
            $fillOnMobile
                ? css`
                      width: 100%;
                      height: 100dvh;
                      max-height: 100dvh;
                  `
                : css`
                      width: calc(100% - 32px);
                  `}
        padding: 0;
        margin: 0;
    }
`;

export const ModalPanelHeader = styled.header`
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
    gap: 8px;
    padding: 20px 24px;

    h2 {
        margin: 0;
        ${textStyle({ size: "display", weight: "extrabold", lineHeight: "tight" })}
    }

    ${media.tablet} {
        gap: 2px;
        padding: 14px 64px 14px 16px;

        h2 {
            font-size: 1.2rem;
        }
    }
`;

export const ModalPanelMeta = styled.p`
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin: 0;
    color: ${theme.primaryAccent};
    ${textStyle({ size: "m", spacing: "s", uppercase: true })}

    span:first-child {
        color: ${theme.primaryAction};
    }

    span + span {
        ${slashPrefix({ gap: "8px" })}

        &::before {
            color: ${theme.primaryAccent};
        }
    }
`;

export const ModalPanelDivider = styled(StripedDivider).attrs({
    $height: 6,
    $stripeColor: theme.primaryAccent,
    $gapColor: theme.primaryDeep,
})`
    flex-shrink: 0;
`;
