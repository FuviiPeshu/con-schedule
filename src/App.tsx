import { matchPath, Route, Routes, useLocation } from "react-router-dom";

import { EventDetailsModal } from "./components/EventDetailsModal";
import { LayoutComponent } from "./components/Layout/";
import { MODAL_ANIMATION_MS } from "./configuration";
import { useTrackMorphOrigin } from "./hooks/useMorphOrigin";
import { usePresence } from "./hooks/usePresence";
import { useTruncationTooltips } from "./hooks/useTruncationTooltips";
import { NotFoundPage } from "./pages/NotFoundPage/NotFoundPage.component";
import { SchedulePage } from "./pages/SchedulePage/SchedulePage.component";
import { prefersReducedMotion } from "./utils/dom.utils";
import { getScheduleBehindEvent } from "./utils/navigation.utils";

export default function App() {
    useTruncationTooltips();
    useTrackMorphOrigin();

    const location = useLocation();
    const openEventId = matchPath("/event/:eventId", location.pathname)?.params.eventId ?? null;
    // Keep the event modal mounted until its closing animation finishes
    const { value: eventId, exiting } = usePresence(
        openEventId,
        prefersReducedMotion() ? 0 : MODAL_ANIMATION_MS
    );

    return (
        <LayoutComponent>
            <Routes location={openEventId ? getScheduleBehindEvent(location) : location}>
                <Route path="/" element={<SchedulePage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
            {eventId && <EventDetailsModal key={eventId} eventId={eventId} closing={exiting} />}
        </LayoutComponent>
    );
}
