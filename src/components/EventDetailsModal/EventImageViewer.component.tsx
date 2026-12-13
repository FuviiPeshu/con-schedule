import { useCallback, useState } from "react";

import { MODAL_ANIMATION_MS } from "../../configuration";
import { ModalComponent } from "../Modal";
import { MorphFrameComponent } from "../MorphFrame";
import { EventFullscreenImage } from "./EventDetailsModal.styled";

export const EVENT_IMAGE_DIALOG_ID = "event-image-dialog";

interface EventImageViewerProps {
    imageUrl: string | null;
    closing: boolean;
    onClose: () => void;
    title: string;
    trackColor: string;
}

export const EventImageViewer = ({
    imageUrl,
    closing,
    onClose,
    title,
    trackColor,
}: EventImageViewerProps) => {
    const [loaded, setLoaded] = useState(false);

    const imageRef = useCallback((image: HTMLImageElement | null) => {
        if (image?.complete && image.naturalWidth > 0) {
            setLoaded(true); // cached image is loaded before onLoad fires
        }
    }, []);

    return (
        <ModalComponent
            open={imageUrl !== null}
            onClose={() => !closing && onClose()}
            id={EVENT_IMAGE_DIALOG_ID}
            label={`${title} image viewer`}
            closeLabel="Close image"
            fadeMs={MODAL_ANIMATION_MS}
            closing={closing}
        >
            {imageUrl && (
                <MorphFrameComponent
                    frameBackgroundColor="transparent"
                    pieceColor={trackColor}
                    ready={loaded}
                    closing={closing}
                    grow="container"
                >
                    <EventFullscreenImage
                        ref={imageRef}
                        data-morph="media"
                        src={imageUrl}
                        alt={`${title} event image`}
                        onLoad={() => setLoaded(true)}
                    />
                </MorphFrameComponent>
            )}
        </ModalComponent>
    );
};
