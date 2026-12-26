import { useContext, useEffect, useRef, useState } from "react";
import { TfiArrowUp } from "react-icons/tfi";

import { useFloatingActionProximity } from "../../hooks/useFloatingActionProximity";
import { useRootProperty } from "../../hooks/useRootProperty";
import {
    FloatingActionButton,
    FloatingActionCorner,
    floatingActionReach,
    FloatingActionRow,
    FloatingActionSlot,
    scrollTimeline,
} from "../FloatingActionCorner";
import { FloatingActionsContext } from "./ScrollToTopCorner.context";

export const ScrollToTopCornerComponent = () => {
    const [scrollable, setScrollable] = useState(false);
    const [scrollbarWidth, setScrollbarWidth] = useState(0);

    const { scrollPanel, plain, setControlsRow } = useContext(FloatingActionsContext);
    const makesRoom = !plain; // content keeps clear of the corner unless the page opts out
    const stackedClearance = scrollable
        ? floatingActionReach.stackedClearance
        : floatingActionReach.clearance;

    const cornerRef = useRef<HTMLDivElement>(null);
    useFloatingActionProximity(cornerRef);
    useRootProperty("--content-scrollbar-width", `${scrollbarWidth}px`); // keeps corner clear of scrollbar
    useRootProperty("--floating-action-width", `${makesRoom ? floatingActionReach.width : 0}px`);
    useRootProperty(
        "--floating-action-clearance",
        `${makesRoom ? floatingActionReach.clearance : 0}px`
    );
    useRootProperty("--floating-action-stack-clearance", `${makesRoom ? stackedClearance : 0}px`);

    const scrollToTop = () => {
        const top = { top: 0, behavior: "smooth" } as const;
        scrollPanel?.scrollTo(top);
        window.scrollTo(top);
    };

    useEffect(() => {
        const measure = () => {
            const panelScrolls =
                !!scrollPanel && scrollPanel.scrollHeight > scrollPanel.clientHeight + 1;
            const pageScrolls = document.documentElement.scrollHeight > window.innerHeight + 1;

            setScrollable(panelScrolls || pageScrolls);
            setScrollbarWidth(
                scrollPanel ? Math.max(0, scrollPanel.offsetWidth - scrollPanel.clientWidth) : 0
            );
        };

        measure();

        if (typeof ResizeObserver === "undefined") {
            return;
        }
        const observer = new ResizeObserver(measure);
        observer.observe(document.body);

        if (scrollPanel) {
            observer.observe(scrollPanel);

            if (scrollPanel.firstElementChild) {
                observer.observe(scrollPanel.firstElementChild); // the content growing past the panel is what makes it scroll
            }
        }

        return () => observer.disconnect();
    }, [scrollPanel]);

    return (
        <FloatingActionCorner ref={cornerRef}>
            {scrollable && (
                <FloatingActionSlot
                    $axis="height"
                    $timeline={scrollTimeline.content}
                    $mobileTimeline={scrollTimeline.page}
                >
                    <FloatingActionButton
                        variant="icon"
                        aria-label="Scroll to top"
                        title="Scroll to top"
                        onClick={scrollToTop}
                        $timeline={scrollTimeline.content}
                        $mobileTimeline={scrollTimeline.page}
                    >
                        <TfiArrowUp aria-hidden="true" focusable="false" />
                    </FloatingActionButton>
                </FloatingActionSlot>
            )}
            <FloatingActionRow ref={setControlsRow} />
        </FloatingActionCorner>
    );
};
