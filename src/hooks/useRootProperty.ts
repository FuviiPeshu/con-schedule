import { useEffect } from "react";

/** Sets CSS variable on the root element while the component is mounted */
export const useRootProperty = (name: string, value: string) => {
    useEffect(() => {
        const root = document.documentElement;

        root.style.setProperty(name, value);

        return () => {
            root.style.removeProperty(name);
        };
    }, [name, value]);
};
