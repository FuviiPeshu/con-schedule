const BREAKPOINT = {
    smallMobile: 420,
    mobile: 680,
    tablet: 920,
} as const;

const HEIGHT = {
    short: 680,
    medium: 1000,
} as const;

export const MEDIA_QUERY = {
    smallMobile: `(max-width: ${BREAKPOINT.smallMobile}px)`,
    mobile: `(max-width: ${BREAKPOINT.mobile}px)`,
    tablet: `(max-width: ${BREAKPOINT.tablet}px)`,
    shortScreen: `(max-height: ${HEIGHT.short}px)`,
    desktopLowHeight: `(min-width: ${BREAKPOINT.mobile + 1}px) and (max-height: ${HEIGHT.medium}px)`,
    touch: "(hover: none) and (pointer: coarse)",
} as const;

export const MEDIA = {
    smallMobile: `@media ${MEDIA_QUERY.smallMobile}`,
    mobile: `@media ${MEDIA_QUERY.mobile}`,
    tablet: `@media ${MEDIA_QUERY.tablet}`,
    shortScreen: `@media ${MEDIA_QUERY.shortScreen}`,
    desktopLowHeight: `@media ${MEDIA_QUERY.desktopLowHeight}`,
    touch: `@media ${MEDIA_QUERY.touch}`,
} as const;
