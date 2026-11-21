const isTransientProp = (attribute) =>
    attribute.type === "JSXAttribute" &&
    attribute.name.type === "JSXIdentifier" &&
    attribute.name.name.startsWith("$");

export default {
    meta: {
        type: "layout",
        docs: {
            description: "Require props starting with '$' to come after regular JSX props.",
        },
        schema: [],
        messages: {
            transientPropsLast: "Prop names starting with '$' must come after all other JSX props.",
        },
    },
    create(context) {
        return {
            JSXOpeningElement(node) {
                const firstTransientIndex = node.attributes.findIndex(isTransientProp);

                if (
                    firstTransientIndex === -1 ||
                    !node.attributes
                        .slice(firstTransientIndex + 1)
                        .some((attribute) => !isTransientProp(attribute))
                ) {
                    return;
                }

                context.report({
                    node: node.attributes[firstTransientIndex],
                    messageId: "transientPropsLast",
                });
            },
        };
    },
};
