import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { DURATION } from "../styles/stylePrimitives";
import { prefersReducedMotion } from "../utils/dom.utils";

export const NO_ROOMS: ReadonlySet<string> = new Set();

interface RoomTransitionState {
    hidden: ReadonlySet<string>;
    /** Rooms in transition */
    changing: ReadonlySet<string>;
    /** Changing rooms still drawn the way they were before */
    pending: ReadonlySet<string>;
}

/** Lets rooms collapse or expand when their visibility changes */
export const useGridRoomCollapse = (hiddenRooms: ReadonlySet<string>) => {
    const [state, setState] = useState<RoomTransitionState>({
        hidden: hiddenRooms,
        changing: NO_ROOMS,
        pending: NO_ROOMS,
    });
    const timersRef = useRef(new Map<string, number>());
    const flipped = [...new Set([...state.hidden, ...hiddenRooms])].filter(
        (room) => state.hidden.has(room) !== hiddenRooms.has(room)
    );

    // Set start states so hidden rooms stay mounted so shown rooms can animate from collapsed ones
    if (flipped.length > 0) {
        const still = prefersReducedMotion();
        const changing = new Set(state.changing);
        const pending = new Set(state.pending);

        if (still) {
            setState({ hidden: hiddenRooms, changing: NO_ROOMS, pending: NO_ROOMS });
        } else {
            flipped.forEach((room) => {
                if (pending.has(room)) {
                    changing.delete(room);
                    pending.delete(room);
                } else {
                    changing.add(room);
                    pending.add(room);
                }
            });

            setState({ hidden: hiddenRooms, changing, pending });
        }
    }

    useLayoutEffect(() => {
        if (state.pending.size === 0) {
            return;
        }

        state.pending.forEach((room) => {
            window.clearTimeout(timersRef.current.get(room));
        });

        let secondFrame = 0;
        const firstFrame = window.requestAnimationFrame(() => {
            secondFrame = window.requestAnimationFrame(() => {
                state.pending.forEach((room) => {
                    timersRef.current.set(
                        room,
                        window.setTimeout(() => {
                            setState((current) => ({
                                ...current,
                                changing: new Set(
                                    [...current.changing].filter((other) => other !== room)
                                ),
                            }));
                        }, DURATION.slow)
                    );
                });
                setState((current) => ({ ...current, pending: NO_ROOMS }));
            });
        });

        return () => {
            window.cancelAnimationFrame(firstFrame);
            window.cancelAnimationFrame(secondFrame);
        };
    }, [state.pending]);

    useEffect(() => () => timersRef.current.forEach((timer) => window.clearTimeout(timer)), []);

    const collapsedRooms = useMemo(
        () =>
            new Set(
                [...state.changing].filter(
                    (room) => state.hidden.has(room) !== state.pending.has(room)
                )
            ),
        [state]
    );

    return { changingRooms: state.changing, collapsedRooms };
};
