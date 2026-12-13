import { TfiAngleLeft, TfiAngleRight } from "react-icons/tfi";

import { FULL_DAY_PAGE_SIZE } from "../../configuration";
import type { PageSize } from "../../schedule.types";
import { padNumber } from "../../utils/text.utils";
import { PagePickerComponent } from "../PagePicker";
import { SelectComponent } from "../Select";
import {
    PageSizeControl,
    PageSizeLabel,
    PaginationBar,
    PaginationControls,
    PaginationRange,
    PaginationStepButton,
} from "./Pagination.styled";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    pageStart: number;
    pageEnd: number;
    totalItems: number;
    itemLabel?: string;
    /** Optional text override for the pagination range (left section) */
    rangeText?: string;
    /** Optional text override for the pagination status (middle section) */
    statusText?: string;
    /** Optional tooltip for the pagination status */
    statusTitle?: string;
    /** Optional minimum character width for the status to avoid layout shifts */
    statusMinWidth?: number;
    /** Optional description per page (index 0 = page 1) shown in the page picker */
    pageLabels?: readonly string[];
    /** Optional tooltip per page (aligned with `pageLabels`) */
    pageTitles?: readonly (string | undefined)[];
    pageSize: PageSize;
    pageSizeOptions: readonly PageSize[];
    position: "top" | "bottom";
    onPageChange: (page: number) => void;
    onPageSizeChange: (value: string) => void;
}

export const PaginationComponent = ({
    currentPage,
    totalPages,
    pageStart,
    pageEnd,
    totalItems,
    itemLabel = "items",
    rangeText,
    statusText,
    statusTitle,
    statusMinWidth,
    pageLabels,
    pageTitles,
    pageSize,
    pageSizeOptions,
    position,
    onPageChange,
    onPageSizeChange,
}: PaginationProps) => (
    <PaginationBar aria-label={`Schedule pagination (${position})`} $position={position}>
        <PaginationRange>
            {rangeText ?? (
                <>
                    Showing {padNumber(pageStart, totalItems)}-{padNumber(pageEnd, totalItems)} /{" "}
                    {totalItems} {itemLabel}
                </>
            )}
        </PaginationRange>
        {totalItems > 0 && (
            <PaginationControls>
                <PaginationStepButton
                    variant="secondary"
                    aria-label={`Previous page (${position})`}
                    disabled={currentPage === 1}
                    onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                >
                    <TfiAngleLeft aria-hidden="true" focusable="false" />
                </PaginationStepButton>
                <PagePickerComponent
                    currentPage={currentPage}
                    totalPages={totalPages}
                    statusText={
                        statusText ?? `Page ${padNumber(currentPage, totalPages)} / ${totalPages}`
                    }
                    statusMinWidth={statusMinWidth}
                    statusTitle={statusTitle}
                    pageLabels={pageLabels}
                    pageTitles={pageTitles}
                    position={position}
                    onPageChange={onPageChange}
                />
                <PaginationStepButton
                    variant="secondary"
                    aria-label={`Next page (${position})`}
                    disabled={currentPage === totalPages}
                    onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                >
                    <TfiAngleRight aria-hidden="true" focusable="false" />
                </PaginationStepButton>
            </PaginationControls>
        )}
        <PageSizeControl>
            <PageSizeLabel>Page size:</PageSizeLabel>
            <SelectComponent
                size="s"
                aria-label={`Page size (${position})`}
                placement={position === "bottom" ? "top" : "bottom"}
                value={String(pageSize)}
                options={pageSizeOptions.map((option) => ({
                    value: String(option),
                    label: option === FULL_DAY_PAGE_SIZE ? "FULL DAY" : String(option),
                }))}
                onChange={onPageSizeChange}
            />
        </PageSizeControl>
    </PaginationBar>
);
