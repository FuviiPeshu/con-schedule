import { RuleTester } from "eslint";
import { describe, it } from "vitest";

import transientPropsLast from "./transient-props-last.js";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
    languageOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        parserOptions: { ecmaFeatures: { jsx: true } },
    },
});

ruleTester.run("transient-props-last", transientPropsLast, {
    valid: [
        { code: '<Button type="button" aria-pressed={active} $active={active} />' },
        { code: "<Button $active />" },
        { code: "<Button {...props} $active={active} />" },
        { code: '<Button type="button" onClick={handleClick} data-morph-tab $active />' },
        { code: "<Button {...props} data-morph-tab $active />" },
        { code: '<div title="$active" />' },
    ],
    invalid: [
        {
            code: '<Button $active={active} type="button" />',
            errors: [{ messageId: "transientPropsLast" }],
        },
        {
            code: "<Button $active {...props} />",
            errors: [{ messageId: "transientPropsLast" }],
        },
        {
            code: '<Button data-morph-tab type="button" />',
            errors: [{ messageId: "valuelessPropsAfterRegular" }],
        },
        {
            code: "<Button data-morph-tab {...props} />",
            errors: [{ messageId: "valuelessPropsAfterRegular" }],
        },
    ],
});
