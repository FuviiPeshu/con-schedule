export const TEXT_BLOCK_MAX_WIDTH = "1500px";

export const Z_INDEX = {
    floatingAction: 31,
    popover: 100,
    modal: 1000,
} as const;

export const BORDER_WIDTH = {
    thin: "1px",
    base: "2px",
    medium: "3px",
    thick: "4px",
} as const;
export type BorderWidth = keyof typeof BORDER_WIDTH;

export const DURATION = {
    fast: "150ms",
    base: "256ms",
    slow: "500ms",
    pulse: "2s",
} as const;
export type Duration = keyof typeof DURATION;

export const EASING = {
    standard: "ease",
    out: "ease-out",
    inOut: "ease-in-out",
} as const;
export type Easing = keyof typeof EASING;

interface TransitionParams {
    properties: string | readonly string[];
    duration?: Duration;
    easing?: Easing;
}

export const transition = ({
    properties,
    duration: speed = "base",
    easing: curve = "standard",
}: TransitionParams) =>
    `transition: ${[properties]
        .flat()
        .map((property) => `${property} ${DURATION[speed]} ${EASING[curve]}`)
        .join(", ")};`;
