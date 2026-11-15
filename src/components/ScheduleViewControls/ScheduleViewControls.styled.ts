import { css, styled } from "styled-components";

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
            align-items: stretch;
            gap: 8px;
            min-height: 0;
            margin: 16px 0;
            padding: 0 4px;
        `}
`;
