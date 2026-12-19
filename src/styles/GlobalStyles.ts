import { createGlobalStyle } from "styled-components";

import { THEME } from "./theme";
import { LINE_HEIGHT } from "./typography";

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
        background: ${THEME.surfaceBase};
        color: ${THEME.text};
        font-family: "Verdana", "Trebuchet MS", sans-serif;
        line-height: ${LINE_HEIGHT.tight};
    }

    button, input, select, textarea {
        font: inherit;
    }

    ::selection {
        background: ${THEME.primaryAction};
        color: ${THEME.textAction};
    }

    /* floatingActionAvoid depends on this number driven by scroll position */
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

    /** dynamic width of controls sidebar */
    @property --schedule-sidebar-width {
        syntax: "<length>";
        inherits: true;
        initial-value: 360px;
    }
`;
