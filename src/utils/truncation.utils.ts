const MAX_ANCESTOR_DEPTH = 4;
const AUTO_TITLE_ATTRIBUTE = "data-truncation-title";

const isTruncationStyled = (style: CSSStyleDeclaration) => {
    const lineClamp = style.getPropertyValue("-webkit-line-clamp");

    return style.textOverflow === "ellipsis" || (lineClamp !== "" && lineClamp !== "none");
};

const isOverflowing = (element: HTMLElement) =>
    element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight;

/**
 * Sets a native `title` tooltip with the full text on the closest truncated element
 * (ellipsis or line clamp) at or above the target, and removes it again once the text fits.
 */
export const syncTruncationTitle = (target: EventTarget | null) => {
    let element = target instanceof HTMLElement ? target : null;

    for (let depth = 0; element && depth <= MAX_ANCESTOR_DEPTH; depth += 1) {
        const hasAutoTitle = element.hasAttribute(AUTO_TITLE_ATTRIBUTE);

        if (element.hasAttribute("title") && !hasAutoTitle) {
            return;
        }

        if (isTruncationStyled(getComputedStyle(element)) && isOverflowing(element)) {
            const text = element.textContent?.trim();

            if (text) {
                element.setAttribute("title", text);
                element.toggleAttribute(AUTO_TITLE_ATTRIBUTE, true);
            }

            return;
        }

        if (hasAutoTitle) {
            element.removeAttribute("title");
            element.toggleAttribute(AUTO_TITLE_ATTRIBUTE, false);
        }

        element = element.parentElement;
    }
};
