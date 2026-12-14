const isTransientProp = (attribute) =>
    attribute.type === "JSXAttribute" &&
    attribute.name.type === "JSXIdentifier" &&
    attribute.name.name.startsWith("$");

const isValuelessProp = (attribute) =>
    attribute.type === "JSXAttribute" && attribute.value === null && !isTransientProp(attribute);

export default {
    meta: {
        type: "layout",
        docs: {
            description:
                "Require valueless JSX props to follow regular props and '$' props to come last.",
        },
        schema: [],
        messages: {
            valuelessPropsAfterRegular: "Valueless JSX props must come after regular JSX props.",
            transientPropsLast: "Prop names starting with '$' must come after all other JSX props.",
        },
    },
    create(context) {
        return {
            JSXOpeningElement(node) {
                const firstTransientIndex = node.attributes.findIndex(isTransientProp);
                const firstValuelessIndex = node.attributes.findIndex(isValuelessProp);

                if (
                    firstTransientIndex !== -1 &&
                    node.attributes
                        .slice(firstTransientIndex + 1)
                        .some((attribute) => !isTransientProp(attribute))
                ) {
                    context.report({
                        node: node.attributes[firstTransientIndex],
                        messageId: "transientPropsLast",
                    });
                }

                if (
                    firstValuelessIndex !== -1 &&
                    node.attributes
                        .slice(firstValuelessIndex + 1)
                        .some(
                            (attribute) =>
                                !isValuelessProp(attribute) && !isTransientProp(attribute)
                        )
                ) {
                    context.report({
                        node: node.attributes[firstValuelessIndex],
                        messageId: "valuelessPropsAfterRegular",
                    });
                }
            },
        };
    },
};
