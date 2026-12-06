import { css, styled } from "styled-components";

import { media } from "../../styles/media";
import { ellipsis } from "../../styles/mixins";
import { theme } from "../../styles/theme";
import { textStyle } from "../../styles/typography";
import { ButtonComponent } from "../Button";
import { floatingActionAvoid } from "../FloatingActionCorner";
import { PagePickerStatus, PagePickerTrigger } from "../PagePicker/PagePicker.styled";
import { PopoverAnchor } from "../Popover/Popover.styled";
import { SelectTrigger } from "../Select/Select.styled";

export const PaginationBar = styled.nav<{ $position: "top" | "bottom" }>`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    grid-template-areas: "range controls size";
    align-items: center;
    column-gap: 16px;
    margin: 16px 0 8px;
    text-transform: uppercase;

    ${media.mobile} {
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-areas:
            "range size"
            "controls controls";
        column-gap: 8px;
        row-gap: 8px;

        ${({ $position }) =>
            $position === "top"
                ? css`
                      margin: 0 0 16px;
                  `
                : css`
                      grid-template-areas: "controls controls";

                      ${PaginationRange}, ${PageSizeControl} {
                          display: none;
                      }
                  `}
    }

    ${floatingActionAvoid}
`;

export const PaginationRange = styled.span`
    grid-area: range;
    min-width: 0;
    color: ${theme.primaryAccent};
    ${textStyle({ size: "m", spacing: "s" })}
    ${ellipsis}

    ${media.mobile} {
        white-space: normal;
    }
`;

export const PaginationControls = styled.div`
    display: flex;
    align-items: center;
    grid-area: controls;
    justify-content: center;
    gap: 8px;
    min-width: 0;

    ${media.mobile} {
        ${PopoverAnchor}, ${PagePickerStatus} {
            flex: 1 1 auto;
            min-width: 0;
        }

        ${PagePickerTrigger} {
            width: 100%;
            min-height: 40px;
        }
    }
`;

export const PaginationStepButton = styled(ButtonComponent)`
    ${media.mobile} {
        flex: none;
        min-width: 40px;
        min-height: 40px;
    }
`;

export const PageSizeControl = styled.label`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    grid-area: size;
    justify-self: end;
    min-width: 0;
    color: ${theme.textSubtle};
    ${textStyle({ size: "m", spacing: "s" })}

    ${PopoverAnchor} {
        min-width: 100px;
    }

    ${media.mobile} {
        ${SelectTrigger} {
            min-height: 40px;
        }
    }
`;

export const PageSizeLabel = styled.span`
    flex: 0 1 auto;
    color: ${theme.primaryAccent};

    ${media.mobile} {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }
`;
