// import { themeEF31 } from "./themeEF31";

export const THEME_COMMON = {
    white: "#ffffff",
    black: "#000000",
};

export const THEME_BASE = {
    ...THEME_COMMON,

    primary: "#00504a",
    primaryDeep: "#003633",
    primaryAction: "#ffd700",
    primaryAccent: "#7faca9",

    surfaceBase: "#181B1B",
    surfaceRaised: "#262c2c",
    surfaceDark: "#000000",
    surfaceHover: "#424f4f",

    text: "#e5eeed",
    textAccent: "#D4DBDA",
    textMuted: "#D4DBDA",
    textSubtle: "#7faca9",
    textHighlight: "#ffd700",
    textAction: "#001a18",

    statusWarning: "#ee5e22",
    statusError: "#b21542",
    statusGood: "#33CC14",
} as const;
export type Theme = Record<keyof typeof THEME_BASE, string>;

export const THEME = {
    ...THEME_COMMON,
    ...THEME_BASE,
    // ...themeEF31,
};
