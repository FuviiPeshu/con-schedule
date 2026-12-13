import { styled } from "styled-components";

import { field } from "../../styles/mixins";
import { BORDER_WIDTH } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle, type FontSize } from "../../styles/typography";
import type { InputSize } from "./Input.component";

const MIN_SIZES: Record<
    InputSize,
    { width: string; height: string; padding: string; fontSize: FontSize }
> = {
    s: { width: "32px", height: "32px", padding: "4px 6px", fontSize: "m" },
    m: { width: "64px", height: "42px", padding: "8px 10px", fontSize: "base" },
    l: { width: "128px", height: "48px", padding: "12px 16px", fontSize: "l" },
};

export const StyledInput = styled.input<{ $size: InputSize }>`
    ${field}
    min-width: ${({ $size }) => MIN_SIZES[$size].width};
    min-height: ${({ $size }) => MIN_SIZES[$size].height};
    padding: ${({ $size }) => MIN_SIZES[$size].padding};
    ${({ $size }) => textStyle({ size: MIN_SIZES[$size].fontSize, lineHeight: "none" })}

    &.fill-space {
        position: relative;
        z-index: 1;
        border: none;
        box-shadow: 0 0 0 ${BORDER_WIDTH.base} ${THEME.primary};

        &:focus {
            box-shadow: 0 0 0 ${BORDER_WIDTH.base} ${THEME.primaryAccent};
        }
    }

    &::placeholder {
        color: ${THEME.textSubtle};
    }
`;
