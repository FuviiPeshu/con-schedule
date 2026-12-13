import { css } from "styled-components";

export const FONT_SIZE = {
    xxs: "0.5rem",
    xs: "0.55rem",
    s: "0.64rem",
    m: "0.8rem",
    base: "1rem",
    l: "1.1rem",
    xl: "1.2rem",
    xxl: "1.28rem",
    display: "1.5rem",
    title: "2rem",
    big: "3rem",
    giant: "4.4rem",
} as const;
export type FontSize = keyof typeof FONT_SIZE;

export const FONT_WEIGHT = {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
} as const;
export type FontWeight = keyof typeof FONT_WEIGHT;

export const LINE_HEIGHT = {
    none: 1,
    tight: 1.2,
    relaxed: 1.4,
} as const;
export type LineHeight = keyof typeof LINE_HEIGHT;

export const LETTER_SPACING = {
    none: "0",
    xs: "0.02em",
    s: "0.04em",
    m: "0.06em",
    l: "0.08em",
} as const;
export type LetterSpacing = keyof typeof LETTER_SPACING;

interface TextStyleParams {
    size?: FontSize;
    weight?: FontWeight;
    lineHeight?: LineHeight;
    spacing?: LetterSpacing;
    uppercase?: boolean;
}

export const textStyle = ({
    size,
    weight,
    lineHeight: height,
    spacing,
    uppercase,
}: TextStyleParams) => css`
    ${size ? `font-size: ${FONT_SIZE[size]};` : ""}
    ${weight ? `font-weight: ${FONT_WEIGHT[weight]};` : ""}
    ${height ? `line-height: ${LINE_HEIGHT[height]};` : ""}
    ${spacing ? `letter-spacing: ${LETTER_SPACING[spacing]};` : ""}
    ${uppercase ? "text-transform: uppercase;" : ""}
`;

export const TYPOGRAPHY = {
    captionLabel: textStyle({ size: "s", spacing: "l", uppercase: true }),
    uppercaseLabel: textStyle({ size: "m", spacing: "l", uppercase: true }),
    boldUppercaseLabel: textStyle({ size: "m", weight: "bold", spacing: "l", uppercase: true }),
    boldUppercaseHeading: textStyle({
        size: "base",
        weight: "bold",
        spacing: "l",
        uppercase: true,
    }),
    displayHeading: textStyle({ size: "giant", weight: "extrabold", lineHeight: "none" }),
} as const;
