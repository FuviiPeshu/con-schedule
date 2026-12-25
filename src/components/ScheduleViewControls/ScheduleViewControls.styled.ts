import { css, styled } from "styled-components";

import {
    SegmentedButton,
    SegmentedButtonIcon,
    SegmentedGroup,
} from "../SegmentedButtonGroup/SegmentedButtonGroup.styled";

export const ViewControls = styled.div<{ $collapsed?: boolean }>`
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    min-height: 64px;
    margin-bottom: 16px;

    ${({ $collapsed }) =>
        $collapsed &&
        css`
            width: 100%;
            gap: 16px;
            min-height: 0;
            margin: 16px 0;

            ${SegmentedGroup} {
                width: 42px;
            }

            ${SegmentedButton} {
                height: 42px;
                min-height: 42px;
                padding: 0;
                place-items: center;
            }

            ${SegmentedButton}:has(${SegmentedButtonIcon}) ${SegmentedButtonIcon} {
                width: 24px;
                height: 24px;
            }
        `}
`;
