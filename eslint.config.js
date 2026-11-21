import tsPlugin from "@typescript-eslint/eslint-plugin";

import transientPropsLast from "./eslint/rules/transient-props-last.js";

const sourceFiles = ["src/**/*.{ts,tsx}"];
const projectPlugin = { rules: { "transient-props-last": transientPropsLast } };

export default [
    { ignores: ["coverage/**", "dist/**"] },
    ...tsPlugin.configs["flat/recommended"].map((config) => ({
        ...config,
        files: config.files ?? sourceFiles,
    })),
    {
        files: ["src/**/*.tsx"],
        plugins: { project: projectPlugin },
        rules: { "project/transient-props-last": "warn" },
    },
];
