import { useRef, useState } from "react";
import type { ReactNode } from "react";

import { useFrameShape } from "../../hooks/useFrameShape";
import { useMorphFrame } from "../../hooks/useMorphFrame";
import type { MorphGrow } from "../../hooks/useMorphFrame";
import { readMorphOrigin } from "../../hooks/useMorphOrigin";
import { THEME } from "../../styles/theme";
import { FRAME_CORNERS } from "../../utils/frameShape.utils";
import { Content, Frame, FrameBackground, Piece, Ring } from "./MorphFrame.styled";

interface MorphFrameProps {
    /** Width that frame can take (and fills on mobile) - without it just scales with content */
    maxWidth?: number;
    /** Background behind frame content */
    frameBackgroundColor?: string;
    /** Color of border that grows around the frame */
    pieceColor?: string;
    /** Whether content (and so the frame size) is final */
    ready?: boolean;
    /** Plays opening animation backwards */
    closing?: boolean;
    /** `border` (default): border grows around the frame while content fades in, `container`: whole frame scales out of the origin */
    grow?: MorphGrow;
    children: ReactNode;
}

/**
 * Modal frame that expands from element that opened it (marked `data-morph-origin`).
 * Leaves notch in the frame if its content has tab marked `data-morph-tab`.
 */
export const MorphFrameComponent = ({
    maxWidth,
    frameBackgroundColor = THEME.surfaceBase,
    pieceColor = THEME.primary,
    ready = true,
    closing = false,
    grow,
    children,
}: MorphFrameProps) => {
    const [origin] = useState(readMorphOrigin);
    const frameRef = useRef<HTMLDivElement>(null);

    useFrameShape(frameRef);
    useMorphFrame({ frameRef, origin, ready, closing, grow });

    return (
        <Frame ref={frameRef} $maxWidth={maxWidth}>
            <FrameBackground data-morph="background" $color={frameBackgroundColor} />
            <Content data-morph="content">{children}</Content>
            {FRAME_CORNERS.map((corner) => (
                <Piece key={corner} data-morph="piece" data-corner={corner}>
                    <Ring $color={pieceColor} />
                </Piece>
            ))}
        </Frame>
    );
};
