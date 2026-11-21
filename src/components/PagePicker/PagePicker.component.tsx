import { useEffect, useMemo, useRef, useState } from "react";
import { TfiAngleRight } from "react-icons/tfi";

import { normalizeText, padNumber } from "../../utils/text.utils";
import { InputComponent } from "../Input";
import { PopoverComponent } from "../Popover";
import { PopoverEmpty, PopoverSelectedIcon } from "../Popover/Popover.styled";
import {
    PagePickerItem,
    PagePickerList,
    PagePickerStatus,
    PagePickerTrigger,
} from "./PagePicker.styled";

export interface PagePickerProps {
    currentPage: number;
    totalPages: number;
    statusText: string;
    statusTitle?: string;
    statusMinWidth?: number;
    pageLabels?: readonly string[];
    pageTitles?: readonly (string | undefined)[];
    position: "top" | "bottom";
    onPageChange: (page: number) => void;
}

interface PageOption {
    page: number;
    text: string;
    title?: string;
    label?: string;
}

export const PagePickerComponent = ({
    currentPage,
    totalPages,
    statusText,
    statusTitle,
    statusMinWidth,
    pageLabels,
    pageTitles,
    position,
    onPageChange,
}: PagePickerProps) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");

    const listRef = useRef<HTMLUListElement>(null);

    useEffect(() => {
        if (open) {
            listRef.current
                ?.querySelector('[aria-current="page"]')
                ?.scrollIntoView?.({ block: "nearest" });
        }
    }, [open]);

    const normalizedQuery = normalizeText(query);
    const matchingPages: PageOption[] = useMemo(
        () =>
            Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;
                const label = pageLabels?.[index];

                return {
                    page,
                    label,
                    title: pageTitles?.[index],
                    text: label ?? `Page ${padNumber(page, totalPages)}`,
                };
            }).filter(
                ({ page, label }) =>
                    !normalizedQuery ||
                    String(page).includes(normalizedQuery) ||
                    (label !== undefined && normalizeText(label).includes(normalizedQuery))
            ),
        [totalPages, pageLabels, pageTitles, normalizedQuery]
    );

    const handleClose = () => {
        setOpen(false);
        setQuery("");
    };

    const selectPage = (page: number) => {
        handleClose();
        if (page !== currentPage) {
            onPageChange(page);
        }
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const typedPage = Number(normalizedQuery);
        const isExactPage =
            /^\d+$/.test(normalizedQuery) && typedPage >= 1 && typedPage <= totalPages;
        const target = isExactPage ? typedPage : matchingPages[0]?.page;

        if (normalizedQuery && target !== undefined) {
            selectPage(target);
        }
    };

    return totalPages <= 1 ? (
        <PagePickerStatus title={statusTitle} $minWidth={statusMinWidth}>
            {statusText}
        </PagePickerStatus>
    ) : (
        <PopoverComponent
            open={open}
            onClose={handleClose}
            label={`Select page (${position})`}
            placement={position === "bottom" ? "above" : "below"}
            trigger={
                <PagePickerTrigger
                    type="button"
                    aria-label={`Select page (${position})`}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    title={statusTitle}
                    onClick={() => (open ? handleClose() : setOpen(true))}
                    $minWidth={statusMinWidth}
                >
                    {statusText}
                </PagePickerTrigger>
            }
        >
            <form onSubmit={handleSubmit}>
                <InputComponent
                    className="fill-space"
                    id="page-search"
                    type="search"
                    size="s"
                    aria-label="Look for page"
                    placeholder="Look for page"
                    autoComplete="off"
                    value={query}
                    onChange={setQuery}
                />
            </form>
            {matchingPages.length === 0 ? (
                <PopoverEmpty>No matching pages.</PopoverEmpty>
            ) : (
                <PagePickerList ref={listRef}>
                    {matchingPages.map(({ page, text, title }) => (
                        <li key={page}>
                            <PagePickerItem
                                type="button"
                                title={title}
                                aria-current={page === currentPage ? "page" : undefined}
                                data-popover-item
                                onClick={() => selectPage(page)}
                            >
                                {page === currentPage && (
                                    <PopoverSelectedIcon aria-hidden="true">
                                        <TfiAngleRight aria-hidden="true" focusable="false" />
                                    </PopoverSelectedIcon>
                                )}
                                {text}
                            </PagePickerItem>
                        </li>
                    ))}
                </PagePickerList>
            )}
        </PopoverComponent>
    );
};
