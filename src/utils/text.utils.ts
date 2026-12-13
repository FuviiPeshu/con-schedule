import DOMPurify from "dompurify";
import parse from "html-react-parser";

const EMBEDDED_MARKDOWN_HREF_PATTERN = /href=(['"])\[url\]\((https?:\/\/[^)'"\s]+)\)\1/gi;

/** Normalizes embedded Markdown links in HTML */
const normalizeEmbeddedMarkdownLinks = (value: string): string =>
    value.replace(
        EMBEDDED_MARKDOWN_HREF_PATTERN,
        (_match, quote: string, url: string) => `href=${quote}${url}${quote}`
    );

/** Normalizes string (trims whitespace and converts it to lowercase) */
export const normalizeText = (value: string): string => value.trim().toLocaleLowerCase();

/** Left-pads number with zeros to the width of the given maximum */
export const padNumber = (value: number, maximum: number): string =>
    String(value).padStart(String(maximum).length, "0");

/** Sanitizes HTML before converting it to React elements */
export const renderEventHtml = (value: string): ReturnType<typeof parse> =>
    parse(DOMPurify.sanitize(normalizeEmbeddedMarkdownLinks(value)));
