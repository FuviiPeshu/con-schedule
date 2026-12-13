export interface FrameNotch {
    width: number;
    depth: number;
    slantOffset: number;
}

interface FrameShapeParams {
    notch: FrameNotch | null;
    /** Just thickness of the border */
    border: number;
}

export interface FrameShape {
    backgroundClipPath: string;
    borderClipPath: string;
}

type Point = readonly [x: string, y: string];

export type FrameCorner = "tl" | "tr" | "bl" | "br";

export const FRAME_CORNERS: FrameCorner[] = ["tl", "tr", "bl", "br"];

const round = (value: number) => Math.round(value * 100) / 100;
const px = (value: number) => `${round(value)}px`;
const fromEnd = (inset: number) => (inset === 0 ? "100%" : `calc(100% - ${px(inset)})`);
const polygon = (points: Point[], fillRule = "") =>
    `polygon(${fillRule}${points.map(([x, y]) => `${x} ${y}`).join(", ")})`;

/** Get outline of the frame (including notch if it has one) */
const getOutline = (notch: FrameNotch | null): Point[] =>
    notch
        ? [
              ["0px", "0px"],
              [px(notch.width), "0px"],
              [px(notch.width + notch.slantOffset), px(notch.depth)],
              ["100%", px(notch.depth)],
              ["100%", "100%"],
              ["0px", "100%"],
          ]
        : [
              ["0px", "0px"],
              ["100%", "0px"],
              ["100%", "100%"],
              ["0px", "100%"],
          ];

/** Get inner outline of the frame (its moved inwards by the border's thickness) */
const getInnerOutline = (notch: FrameNotch | null, border: number): Point[] => {
    const bottom = fromEnd(border);
    const right = fromEnd(border);

    if (!notch) {
        return [
            [px(border), px(border)],
            [right, px(border)],
            [right, bottom],
            [px(border), bottom],
        ];
    }

    const length = Math.hypot(notch.slantOffset, notch.depth);
    const sideways = (border * notch.depth) / length;
    const climb = (border * (length - notch.slantOffset)) / (length * notch.depth);
    const top = notch.width + climb * notch.slantOffset - sideways;

    return [
        [px(border), px(border)],
        [px(top), px(border)],
        [px(top + notch.slantOffset), px(notch.depth + border)],
        [right, px(notch.depth + border)],
        [right, bottom],
        [px(border), bottom],
    ];
};

/** Get outline and border of the frame */
export const getFrameShape = ({ notch, border }: FrameShapeParams): FrameShape => {
    const outline = getOutline(notch);
    const inner = getInnerOutline(notch, border);

    return {
        backgroundClipPath: notch ? polygon(outline) : "none",
        borderClipPath: polygon([...outline, outline[0], ...inner, inner[0]], "evenodd, "),
    };
};

interface TabClipParams {
    bevel: number;
    height: number;
    inset: number;
    bottomInset?: number;
}

/** Get tab's inner shape (keep slanted edge parallel to the outside edge) */
export const getTabClip = ({ bevel, height, inset, bottomInset = 0 }: TabClipParams) => {
    const slope = bevel / height;
    const shift = (inset * Math.hypot(bevel, height)) / height;

    return polygon([
        [px(inset), px(inset)],
        [fromEnd(bevel - inset * slope + shift), px(inset)],
        [fromEnd(shift + bottomInset * slope), fromEnd(bottomInset)],
        [px(inset), fromEnd(bottomInset)],
    ]);
};

const getCornerClip = (corner: FrameCorner, reachX: string, reachY: string) => {
    const farX = `calc(100% - ${reachX})`;
    const farY = `calc(100% - ${reachY})`;

    switch (corner) {
        case "tl":
            return `inset(0px ${farX} ${farY} 0px)`;
        case "tr":
            return `inset(0px 0px ${farY} ${farX})`;
        case "bl":
            return `inset(${farY} ${farX} 0px 0px)`;
        case "br":
            return `inset(${farY} 0px 0px ${farX})`;
    }
};

/** Get full corner clip (added overlap of one pixel to avoid seams) */
export const getGrownCornerClip = (corner: FrameCorner) =>
    getCornerClip(corner, "(50% + 1px)", "(50% + 1px)");

/** Get small corner clip (before it grows) */
export const getBracketCornerClip = (corner: FrameCorner, length: number, notchDepth: number) =>
    getCornerClip(corner, px(length), px(length + (corner === "tr" ? notchDepth : 0)));
