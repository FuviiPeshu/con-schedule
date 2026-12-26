/** Marks grid items to make their text follow scroll */
export const GRID_FOLLOW_ATTRIBUTE = "data-follow-scroll";
/** Props to mark grid items to make their text follow scroll */
export const GRID_FOLLOW_PROPS = { [GRID_FOLLOW_ATTRIBUTE]: true };

/** Margin for card's area visibility calculations for performance */
const REACH_PX = 36;

export interface GridVisibleArea {
    top?: number;
    bottom?: number;
    left?: number;
}

/**
 * Sets CSS variables on cards indicating which part of grid is visible. Each gets value clamped to range that
 * can move its text so scrolling restyles only cards crossing edge of visible area instead of all of them
 */
export const publishVisibleArea = (
    container: HTMLElement,
    { top, bottom, left }: GridVisibleArea
) => {
    container.querySelectorAll<HTMLElement>(`[${GRID_FOLLOW_ATTRIBUTE}]`).forEach(({ style }) => {
        const publish = (name: string, value: number | undefined, start: string, size: string) => {
            if (value === undefined) {
                return;
            }

            const from = Number.parseFloat(start);
            const to = from + Number.parseFloat(size);
            const next = `${Math.min(Math.max(value, from - REACH_PX), to + REACH_PX)}px`;

            if (style.getPropertyValue(name) !== next) {
                style.setProperty(name, next);
            }
        };

        publish("--grid-visible-top", top, style.top, style.height);
        publish("--grid-visible-bottom", bottom, style.top, style.height);
        publish("--grid-visible-left", left, style.left, style.width);
    });
};
