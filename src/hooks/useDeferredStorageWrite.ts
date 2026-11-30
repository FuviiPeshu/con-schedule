import { useCallback, useEffect, useRef } from "react";

import { writeStoredValue } from "../utils/storage.utils";

/** Returns a writer that saves only the last of rapid updates once they pause, and a pending one on unmount */
export const useDeferredStorageWrite = <T>(storageKey: string, delayMs: number) => {
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const pendingRef = useRef<{ value: T } | null>(null);

    const flush = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        if (pendingRef.current) {
            writeStoredValue(storageKey, pendingRef.current.value);
            pendingRef.current = null;
        }
    }, [storageKey]);

    useEffect(() => flush, [flush]);

    return useCallback(
        (value: T) => {
            pendingRef.current = { value };

            if (timerRef.current !== null) {
                clearTimeout(timerRef.current);
            }

            timerRef.current = setTimeout(flush, delayMs);
        },
        [delayMs, flush]
    );
};
