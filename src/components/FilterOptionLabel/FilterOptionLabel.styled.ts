import { styled } from "styled-components";

import { BORDER_WIDTH } from "../../styles/stylePrimitives";

export const FilterOptionLabel = styled.span`
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: 8px;
    min-width: 0;
`;

export const FilterOptionSwatch = styled.span<{ $color: string }>`
    flex: 0 0 16px;
    width: 16px;
    height: 16px;
    margin-left: auto;
    background: ${({ $color }) => $color};
`;

export const FilterOptionNameFrame = styled.span`
    position: relative;
    display: inline-flex;
    flex: 0 1 auto;
    align-items: center;
    max-width: 100%;
    min-width: 0;
    padding: 2px 8px;
`;

export const FilterOptionCorner = styled.span<{ $color: string }>`
    position: absolute;
    width: 8px;
    height: 8px;
    border: ${BORDER_WIDTH.base} solid ${({ $color }) => $color};
    pointer-events: none;

    &[data-corner="tr"] {
        top: 0;
        right: 0;
        border-width: ${BORDER_WIDTH.base} ${BORDER_WIDTH.base} 0 0;
    }

    &[data-corner="bl"] {
        bottom: 0;
        left: 0;
        border-width: 0 0 ${BORDER_WIDTH.base} ${BORDER_WIDTH.base};
    }
`;

export const FilterOptionName = styled.span`
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;
