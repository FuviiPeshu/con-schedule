import { css, styled } from "styled-components";

import { MEDIA } from "../../styles/media";
import { FRAME_CORNERS, getGrownCornerClip } from "../../utils/frameShape.utils";

interface FrameProps {
    $maxWidth?: number;
}

export const Frame = styled.div<FrameProps>`
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    max-height: calc(100dvh - 32px);

    &[data-morph="pending"] {
        visibility: hidden; // until animation that moves its parts is running
    }

    ${({ $maxWidth }) =>
        $maxWidth === undefined
            ? css`
                  width: auto;
                  max-width: 100vw;
                  max-height: 100dvh;
              `
            : css`
                  width: min(${$maxWidth}px, calc(100% - 128px));

                  ${MEDIA.mobile} {
                      width: 100%;
                      height: 100dvh;
                      max-height: 100dvh;
                  }
              `}
`;

export const FrameBackground = styled.div<{ $color: string }>`
    position: absolute;
    z-index: 0;
    inset: 0;
    background: ${({ $color }) => $color};
    clip-path: var(--morph-background-clip-path, none);
    transform-origin: 0 0;
    pointer-events: none;
`;

export const Content = styled.div`
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-height: 0;
`;

export const Piece = styled.span`
    position: absolute;
    z-index: 3;
    inset: 0;
    pointer-events: none;

    ${FRAME_CORNERS.map(
        (corner) => css`
            &[data-corner="${corner}"] {
                clip-path: ${getGrownCornerClip(corner)};
            }
        `
    )}
`;

export const Ring = styled.span<{ $color: string }>`
    position: absolute;
    inset: 0;
    background: ${({ $color }) => $color};
    clip-path: var(--morph-border-clip-path, inset(100%));
`;
