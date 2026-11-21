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
    ],
});
