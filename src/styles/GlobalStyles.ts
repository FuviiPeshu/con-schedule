import { createGlobalStyle } from "styled-components";

import { theme } from "./theme";
import { lineHeight } from "./typography";

export const GlobalStyles = createGlobalStyle`
    *, *::before, *::after {
        box-sizing: border-box;
    }

    html, body, #root {
        min-height: 100%;
    }

    html, body {
        height: 100%;
    }

    body {
        margin: 0;
        background: ${theme.surfaceBase};
        color: ${theme.text};
        font-family: "Verdana", "Trebuchet MS", sans-serif;
        line-height: ${lineHeight.tight};
    }

    button, input, select, textarea {
        font: inherit;
    }

    ::selection {
        background: ${theme.primaryAction};
        color: ${theme.textAction};
    }

    /* registered number can be animated by the scroll, which floatingActionAvoid depends on */
    @property --floating-action-reveal {
        syntax: "<number>";
        inherits: true;
        initial-value: 1;
    }

    /* length of floating button's border pieces (half the edge closes the border) */
    @property --floating-action-edge {
        syntax: "<length-percentage>";
        inherits: false;
        initial-value: 50%;
    }
`;
