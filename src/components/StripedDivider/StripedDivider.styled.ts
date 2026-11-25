import { styled } from "styled-components";

interface StripedDividerProps {
    $height: number;
    $stripeColor: string;
    $gapColor: string;
}

export const StripedDivider = styled.span.attrs({
    "aria-hidden": "true",
})<StripedDividerProps>`
    display: block;
    width: 100%;
    height: ${({ $height }) => `${$height}px`};
    background: repeating-linear-gradient(
        -42deg,
        ${({ $stripeColor }) => $stripeColor} 8px 24px,
        ${({ $gapColor }) => $gapColor} 24px 40px
    );
`;
