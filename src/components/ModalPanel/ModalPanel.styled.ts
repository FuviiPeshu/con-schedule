import { css, keyframes, styled } from "styled-components";

import { MEDIA } from "../../styles/media";
import { slashPrefix } from "../../styles/mixins";
import { THEME } from "../../styles/theme";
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
    background: ${THEME.primary};
    animation: ${modalPanelEnter} 200ms ease-out;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }

    ${MEDIA.mobile} {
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

    ${MEDIA.tablet} {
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
    color: ${THEME.primaryAccent};
    ${textStyle({ size: "m", spacing: "s", uppercase: true })}

    span:first-child {
        color: ${THEME.primaryAction};
    }

    span + span {
        ${slashPrefix({ gap: "8px" })}

        &::before {
            color: ${THEME.primaryAccent};
        }
    }
`;

export const ModalPanelDivider = styled(StripedDivider).attrs({
    $height: 6,
    $stripeColor: THEME.primaryAccent,
    $gapColor: THEME.primaryDeep,
})`
    flex-shrink: 0;
`;
