interface RowPackingParams {
    widths: readonly number[];
    gap: number;
    available: number;
}

interface VisibleItemCountParams extends RowPackingParams {
    markerWidth: number;
    maxRows: number;
}

/** Rows taken by elements filled in order (elements wider than row itself get their own row) */
const countRows = ({ widths, gap, available }: RowPackingParams): number => {
    let rows = 1;
    let used = 0;

    widths.forEach((width, index) => {
        const fitted = Math.min(width, available);

        if (index === 0) {
            used = fitted;
        } else if (used + gap + fitted <= available) {
            used += gap + fitted;
        } else {
            rows += 1;
            used = fitted;
        }
    });

    return rows;
};

/** Gets rows needed to show every item */
export const getRowsNeeded = (params: RowPackingParams): number => countRows(params);

interface SplitRowsParams {
    groups: readonly (readonly number[])[];
    gap: number;
    available: number;
}

/** Gets rows needed to show every item when each group starts on its own row */
export const getSplitRowsNeeded = ({ groups, gap, available }: SplitRowsParams): number =>
    groups.reduce((rows, widths) => rows + countRows({ widths, gap, available }), 0);

/** Gets number ofleading items that fit in allowed rows and leaves room for overflow marker when needed */
export const getVisibleItemCount = ({
    widths,
    gap,
    available,
    markerWidth,
    maxRows,
}: VisibleItemCountParams): number => {
    const total = widths.length;

    if (total === 0 || countRows({ widths, gap, available }) <= maxRows) {
        return total;
    }

    for (let count = total - 1; count > 1; count -= 1) {
        const withMarker = [...widths.slice(0, count), markerWidth];

        if (countRows({ widths: withMarker, gap, available }) <= maxRows) {
            return count;
        }
    }

    return 1; // first item should always be shown
};
