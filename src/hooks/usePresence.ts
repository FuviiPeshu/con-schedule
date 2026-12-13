import { useEffect, useState } from "react";

/** Keeps the last value during exit delay so its content can animate out */
export const usePresence = <T>(value: T | null, exitMs: number) => {
    const [lastValue, setLastValue] = useState(value);

    useEffect(() => {
        if (value !== null) {
            setLastValue(value);
            return;
        }

        const timer = window.setTimeout(() => setLastValue(null), exitMs);

        return () => window.clearTimeout(timer);
    }, [value, exitMs]);

    const present = value ?? (exitMs > 0 ? lastValue : null);

    return { value: present, exiting: value === null && present !== null };
};
