import { css, styled } from "styled-components";

import { BORDER_WIDTH, transition } from "../../styles/stylePrimitives";
import { THEME } from "../../styles/theme";
import { textStyle, TYPOGRAPHY } from "../../styles/typography";

const DAY_TILE_SLANT = 32;
const DAY_TILE_GAP = 4;
const DAY_TILE_OVERLAP = (DAY_TILE_SLANT - DAY_TILE_GAP) / 2;
const DAY_TILE_CLIP = `polygon(${DAY_TILE_SLANT}px 0, 100% 0, calc(100% - ${DAY_TILE_SLANT}px) 100%, 0 100%)`;
const DAY_TILE_CLIP_MIRRORED = `polygon(0 0, calc(100% - ${DAY_TILE_SLANT}px) 0, 100% 100%, ${DAY_TILE_SLANT}px 100%)`;

export const GridDayPicker = styled.section`
    display: grid;
    gap: 8px;
    padding: 16px;
`;

export const GridDayStrip = styled.div<{ $columns: number; $compact: boolean }>`
    display: grid;
    grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
    gap: ${DAY_TILE_GAP}px;
    margin: 0 ${DAY_TILE_OVERLAP}px;

    ${({ $compact }) =>
        $compact &&
        css`
            ${GridDayButton} {
                height: 64px;
                padding: 0;
            }

            ${GridDayDate} {
                display: contents;
            }

            ${GridDayWeekday} {
                justify-self: end;
                margin-right: var(--day-tile-inset);
                translate: none;
            }

            ${GridDayMeta} {
                justify-self: start;
                margin-left: calc(var(--day-tile-inset) + 4px);
                translate: none;
            }
        `}
`;

interface GridDayButtonProps {
    $active: boolean;
}

export const GridDayCell = styled.div<{ $mirrored: boolean }>`
    --day-tile-clip: ${({ $mirrored }) => ($mirrored ? DAY_TILE_CLIP_MIRRORED : DAY_TILE_CLIP)};
    --day-tile-flip: ${({ $mirrored }) => ($mirrored ? -1 : 1)};
    --day-tile-inset: ${({ $mirrored }) => ($mirrored ? DAY_TILE_SLANT + 4 : 16)}px;

    position: relative;
    display: grid;
    min-width: 0;
    margin: 0 -${DAY_TILE_OVERLAP}px;
`;

export const GridDayEdge = styled.span<{ $side: "start" | "end" }>`
    position: absolute;
    top: 0;
    bottom: 0;
    width: ${DAY_TILE_SLANT}px;
    background: ${THEME.primary};
    pointer-events: none;
    scale: 1 var(--day-tile-flip);

    ${({ $side }) =>
        $side === "start"
            ? css`
                  left: -${DAY_TILE_GAP + 2}px;
                  clip-path: polygon(0 0, 100% 0, 0 100%);
              `
            : css`
                  right: -${DAY_TILE_GAP + 2}px;
                  clip-path: polygon(100% 0, 100% 100%, 0 100%);
              `}
`;

export const GridDayFiller = styled.span`
    background: ${THEME.primary};
    clip-path: var(--day-tile-clip);
`;

export const GridDayButton = styled.button<GridDayButtonProps>`
    position: relative;
    isolation: isolate;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 4px;
    min-width: 0;
    padding: 8px 18px;
    border: 0;
    background: transparent;
    color: ${THEME.text};
    cursor: ${({ disabled }) => (disabled ? "default" : "pointer")};
    opacity: ${({ disabled }) => (disabled ? 0.45 : 1)};
    text-align: center;
    clip-path: var(--day-tile-clip);

    &::before,
    &::after {
        position: absolute;
        inset: 0;
        z-index: -1;
        clip-path: var(--day-tile-clip);
        content: "";
        pointer-events: none;
        ${transition({ properties: ["background-color"], duration: "fast" })}
    }

    &::before {
        background: ${({ $active }) => ($active ? THEME.primaryAction : THEME.primary)};
    }

    &::after {
        inset: ${BORDER_WIDTH.base};
        background: ${({ $active }) => ($active ? THEME.primary : THEME.surfaceRaised)};
    }

    &:not(:disabled):hover {
        color: ${THEME.textAction};
    }

    &:not(:disabled):hover::before {
        background: ${THEME.primaryAction};
    }
`;

export const GridDayDate = styled.span`
    display: grid;
    justify-items: center;
    gap: 2px;
`;

export const GridDayDateDetails = styled.span`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 0;
`;

export const GridDayWeekday = styled.span<GridDayButtonProps>`
    overflow: hidden;
    color: ${THEME.primaryAccent};
    ${TYPOGRAPHY.captionLabel}
    text-overflow: ellipsis;
    translate: 20px;
    white-space: nowrap;

    ${GridDayButton}:not(:disabled):hover & {
        color: ${THEME.primaryAction};
    }
`;

export const GridDayNumber = styled.strong<GridDayButtonProps>`
    color: ${THEME.text};
    ${textStyle({ size: "display", weight: "bold", lineHeight: "none" })}

    ${GridDayButton}:not(:disabled):hover & {
        color: ${THEME.primaryAction};
    }
`;

export const GridDayMeta = styled.span<GridDayButtonProps>`
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 4px;
    color: ${THEME.textSubtle};
    translate: -20px;
    ${textStyle({ size: "s", weight: "semibold", spacing: "s", uppercase: true })}

    ${GridDayButton}:not(:disabled):hover & {
        color: ${THEME.primaryAction};
    }
`;

export const GridDayEventCount = styled.strong<GridDayButtonProps>`
    color: ${THEME.primaryAccent};
    ${textStyle({ size: "m", weight: "bold", lineHeight: "none" })}

    ${GridDayButton}:not(:disabled):hover & {
        color: ${THEME.primaryAction};
    }
`;
