import { css, keyframes, styled } from "styled-components";

import { Z_INDEX } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { ButtonComponent } from "../Button";

const fadeIn = keyframes`
    from {
        opacity: 0;
    }
`;

const fadeOut = keyframes`
    to {
        opacity: 0;
    }
`;

interface ModalFadeProps {
    $fadeMs: number;
    $closing: boolean;
}

/** Backdrop and close button fade in with the modal and out when it is closing */
const fade = css<ModalFadeProps>`
    animation: ${fadeIn} ${({ $fadeMs }) => $fadeMs}ms linear backwards;

    ${({ $closing, $fadeMs }) =>
        $closing &&
        css`
            animation: ${fadeOut} ${$fadeMs}ms linear forwards;
        `}

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

export const ModalDialog = styled.dialog<ModalFadeProps>`
    position: fixed;
    z-index: ${Z_INDEX.modal};
    inset: 0;
    isolation: isolate;
    display: grid;
    place-items: center;
    width: auto;
    max-width: none;
    height: 100dvh;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: hidden;
    background: transparent;
    color: ${THEME.text};

    &::before {
        position: absolute;
        z-index: -1;
        inset: 0;
        background: ${THEME.surfaceDark}DD;
        content: "";
        ${fade}
    }

    &:not([open]) {
        display: none;
    }
`;

export const ModalCloseButton = styled(ButtonComponent)<ModalFadeProps>`
    position: absolute;
    z-index: 1;
    top: 16px;
    right: 16px;
    background: ${THEME.surfaceDark};
    ${fade}
`;
