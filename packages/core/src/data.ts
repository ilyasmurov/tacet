// Geometry of the Tacet set — outline with cuts.
//
// Exports ICONS, ANIM, SOLID_BY_DEFAULT and the types. Stroke width and cuts are
// computed in stroke.ts, rendering lives in renderSpec.ts; this file is data only.
//
// Rules for a glyph: 24×24 viewBox, round caps and joins, the glyph stays inside
// the box. A cut lives in `gaps` as [start%, width%] along the contour length
// normalised to 100 through pathLength — meaning it can be moved or removed
// without touching the path itself. An accent detail is flagged `accent: true`
// and painted with --tacet-accent in variants C and D. A hard-coded colour comes
// only through `col` (priorities). Glyph names are frozen: imports rely on them.

export type Gap = [number, number];

export interface Part {
  t: "path" | "circle" | "rect" | "hole";
  d?: string;
  cx?: number; cy?: number; r?: number;
  x?: number; y?: number; w?: number; h?: number; rx?: number;
  gaps?: Gap[] | null | undefined;
  accent?: boolean;
  /**
   * Accent on a stretch of the contour rather than on the whole part: the same
   * [start%, width%] pairs as `gaps`. Painted in variants C and D as a second
   * path over this one, so a glyph drawn as a single stroke keeps its single
   * stroke and still carries a coloured detail.
   */
  accentSpans?: Gap[] | undefined;
  /**
   * Radius of a filled dot as a share of the stroke width. When set it replaces
   * `r` at render time, so the dots of Ё, ! and ? keep their weight next to the
   * strokes at any size, the way the colon of a number does. `r` stays in the
   * data as the radius at size 24 for readers of the raw geometry.
   */
  rOfStroke?: number | undefined;
  fill?: boolean;
  activeFill?: boolean;
  masked?: boolean;
  col?: string;
  dashArray?: string;
  tf?: string;
  scaleStroke?: boolean;
  sw?: number;
}

export type IconDef = (Part | null)[];
export type AnimMode = "draw" | "spin" | "pop" | "fade";
export interface AnimCfg { mode?: AnimMode; dur?: number; deg?: number; stagger?: number; seq?: number; }

// ── part builders ──
const p = (d: string, gaps?: Gap[] | null, o: Partial<Part> = {}): Part => ({ t: "path", d, gaps, ...o });
const c = (cx: number, cy: number, r: number, gaps?: Gap[] | null, o: Partial<Part> = {}): Part => ({ t: "circle", cx, cy, r, gaps, ...o });
const rc = (x: number, y: number, w: number, h: number, rx: number, gaps?: Gap[] | null, o: Partial<Part> = {}): Part => ({ t: "rect", x, y, w, h, rx, gaps, ...o });
const dot = (cx: number, cy: number, r: number, o: Partial<Part> = {}): Part => ({ t: "circle", cx, cy, r, fill: true, ...o });
/** A dot of a letter or a mark: 0.62 of the stroke, the share the colon of a number uses. */
const strokeDot = (cx: number, cy: number, o: Partial<Part> = {}): Part => ({ t: "circle", cx, cy, r: 0.8, fill: true, rOfStroke: 0.62, ...o });

// shared "file" primitives (attachment family)
const FB = "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z";
const FF = "M14 2v5a1 1 0 0 0 1 1h5";

// `satisfies` rather than a Record<string, IconDef> annotation: with the
// annotation IconName degrades into string, and the package loses both name
// completion and typo checking.
export const ICONS = {
    // ── shell / navigation ──
    "home": [p("M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z", [[8, 9], [58, 9]])],
    "inbox": [p("M5.4 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.4-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.8 1.1z", [[13, 9], [60, 9]]), p("M22 12h-6l-2 3h-4l-2-3H2", [[42, 14]], { accent: true })],
    "search": [c(11, 11, 7, [[12, 12], [62, 10]]), p("m20 20-3.5-3.5")],
    "bell": [p("M6 8a6 6 0 1 1 12 0c0 4 1.5 5 2 6H4c.5-1 2-2 2-6Z", [[14, 10], [60, 10]]), p("M10 19a2 2 0 0 0 4 0", null, { accent: true })],
    "settings": [p("M4 6.5h10M18.5 6.5H20M4 12h3M11.5 12H20M4 17.5h10M18.5 17.5H20"), c(16, 6.5, 2, [[20, 22]], { accent: true }), c(9, 12, 2, [[20, 22]]), c(16, 17.5, 2, [[20, 22]])],
    "calendar": [rc(3, 5, 18, 16, 2, [[12, 9], [62, 9]]), p("M3 10h18", [[40, 20]]), p("M8 3v4M16 3v4", null, { accent: true })],
    "calendar-clock": [rc(3, 5, 18, 16, 2, [[12, 9], [58, 9]], { masked: true }), p("M3 10h18", [[42, 18]], { masked: true }), p("M8 3v4M16 3v4", null, { accent: true }), { t: "hole", cx: 17.5, cy: 17.5, r: 5.3 }, c(17.5, 17.5, 4, [[22, 16]], { accent: true }), p("M17.5 15.4v2.1l1.5 1", null, { accent: true })],
    "users": [p("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", [[40, 18]]), c(9, 7, 4, [[15, 14]]), p("M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8", null, { accent: true })],
    "user": [c(12, 7.75, 4.25, [[18, 13]], { accent: true }), p("M4.5 20.5v-.75a6.25 6.25 0 0 1 6.25-6.25h2.5a6.25 6.25 0 0 1 6.25 6.25v.75", [[42, 16]])],
    "building": [rc(4, 3, 16, 18, 1.5, [[13, 9], [62, 9]]), p("M9.5 21v-4h5v4"), dot(8, 7, 0.85, { accent: true }), dot(12, 7, 0.85), dot(16, 7, 0.85, { accent: true }), dot(8, 11, 0.85), dot(12, 11, 0.85, { accent: true }), dot(16, 11, 0.85)],
    "layout-grid": [rc(3.5, 3.5, 7.4, 7.4, 2, [[15, 12]]), rc(13.1, 3.5, 7.4, 7.4, 2, null, { accent: true }), rc(3.5, 13.1, 7.4, 7.4, 2, [[60, 12]]), rc(13.1, 13.1, 7.4, 7.4, 2, [[15, 12]])],
    "folder-kanban": [p("M3 6.5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", [[12, 9], [58, 9]]), p("M9 12v4", null, { accent: true }), p("M12 10.5v5.5"), p("M15 12v3", null, { accent: true })],
    "layers": [p("M12 2.5 21 7l-9 4.5L3 7z", [[14, 9], [58, 9]]), p("M3 12l9 4.5 9-4.5", [[40, 14]], { accent: true }), p("M3 17l9 4.5 9-4.5", [[40, 14]])],
    "columns": [rc(3, 4.5, 4.6, 15, 1.2, [[16, 11]]), rc(9.7, 4.5, 4.6, 15, 1.2, null, { accent: true }), rc(16.4, 4.5, 4.6, 15, 1.2, [[62, 11]])],
    "menu": [p("M4 7h16", [[58, 16]]), p("M4 12h16", [[16, 16]], { accent: true }), p("M4 17h16", [[58, 16]])],
    "filter": [p("M3 5h18l-7 8v7l-4-2v-5z", [[14, 9], [58, 9]])],
    "globe": [c(12, 12, 9, [[13, 9], [62, 9]]), p("M3 12h18", [[42, 16]], { accent: true }), p("M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", [[42, 14]])],

    // ── tasks ──
    "list-checks": [p("M11 6.5h9", [[55, 16]]), p("M11 12h9", [[16, 16]]), p("M11 17.5h9", [[55, 16]]), p("M3.5 6.5 5 8l2.5-2.5", null, { accent: true }), p("M3.5 17.5 5 19l2.5-2.5", null, { accent: true })],
    "circle": [c(12, 12, 8.5, [[13, 9], [62, 9]])],
    "check-circle": [c(12, 12, 8.5, [[13, 9], [62, 9]]), p("M8.3 12.2l2.4 2.4 4.9-5.4", null, { accent: true })],
    "flag": [p("M5 15s1-1 4-1 5 2 8 2 3-1 3-1V4s-1 1-3 1-5-2-8-2-4 1-4 1z", [[14, 9], [60, 9]]), p("M5 21.5V15", null, { accent: true })],
    "tag": [p("M11.7 3.2A1.8 1.8 0 0 0 10.4 2.7H4.5A1.8 1.8 0 0 0 2.7 4.5v5.9a1.8 1.8 0 0 0 .53 1.27l7.8 7.8a2.2 2.2 0 0 0 3.1 0l5.9-5.9a2.2 2.2 0 0 0 0-3.1z", [[12, 9], [58, 9]]), dot(7.5, 7.5, 1.2, { accent: true })],
    "sticky-note": [p("M4 4.5h16v10l-5.5 5.5H4z", [[12, 9], [58, 9]]), p("M20 14.5h-5.5v5.5", null, { accent: true })],
    "list-tree": [p("M8 6.5h12", [[58, 14]]), p("M12 12h8", [[55, 14]], { accent: true }), p("M12 17.5h8", [[55, 14]]), p("M4.5 4.5v11.5a2 2 0 0 0 2 2H9", [[45, 14]])],
    "box": [p("M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z", [[12, 9], [58, 9]]), p("M3.3 7 12 12l8.7-5", [[40, 14]], { accent: true }), p("M12 22V12")],
    "hourglass": [p("M6 3.5H18C18 7.5 15 8.5 12 12C15 15.5 18 16.5 18 20.5H6C6 16.5 9 15.5 12 12C9 8.5 6 7.5 6 3.5Z", [[52, 8], [4, 8]]), dot(12, 12, 1.1, { accent: true })],
    "rocket": [p("M12 2.5c2.8 1.7 4.5 4.9 4.5 8.5v3l-2 2h-5l-2-2v-3c0-3.6 1.7-6.8 4.5-8.5z", [[13, 9], [58, 9]]), c(12, 9.5, 1.7, [[22, 18]], { accent: true }), p("M8 16l-2.5 1.5.5 3 3-1"), p("M16 16l2.5 1.5-.5 3-3-1"), p("M10.5 18.5 12 22l1.5-3.5", null, { accent: true })],
    "star": [p("m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.8l-5.8 3 1.1-6.4L2.6 9.8l6.5-.9z", [[8, 8], [55, 8]])],
    "pin": [p("M9.3 3h5.4l-.6 6 3.4 3.5V14H6.5v-1.5L9.9 9z", [[14, 10], [62, 10]]), p("M12 14v7.5", null, { accent: true })],
    "clock": [c(12, 12, 9, [[13, 9], [62, 9]]), p("M12 7v5l3.5 2", null, { accent: true })],
    "history": [p("M4 12a8 8 0 1 1 2.4 5.7", [[16, 10]]), p("M4 8v4h4", null, { accent: true }), p("M12 8v4.5l3 1.8", null, { accent: true })],
    "smile": [c(12, 12, 9, [[13, 9], [62, 9]]), p("M8.5 14a4.5 4.5 0 0 0 7 0", [[42, 14]], { accent: true }), dot(9, 10, 1.15), dot(15, 10, 1.15)],

    // ── task statuses (tracker) ──
    "status-backlog": [p("M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z", [[12, 9], [58, 9]]), p("M3.3 7 12 12l8.7-5", [[40, 14]], { accent: true }), p("M12 22V12")],
    "status-todo": [p("M5 12h14", [[30, 18]]), p("M13 6l6 6-6 6", null, { accent: true })],
    "status-progress": [p("M14 4.5l5.5 5.5-2 2-1.5-1.5-6.5 6.5a1.8 1.8 0 0 1-2.5-2.5l6.5-6.5-1.5-1.5z", [[13, 9], [60, 9]]), p("M14 4.5 12 6.5l3.5 3.5 2-2z", null, { accent: true })],
    "status-done": [p("M4 12l5 5 11-11", [[42, 14]], { accent: true })],
    "status-canceled": [p("m18 6-12 12", [[40, 20]], { accent: true }), p("m6 6 12 12", [[40, 20]], { accent: true })],

    // ── priorities (tracker) ──
    "priority-low": [p("m6 10 6 6 6-6", [[42, 16]], { col: "oklch(0.62 0.01 256)" })],
    "priority-medium": [p("m6 14 6-6 6 6", [[42, 16]], { col: "oklch(0.62 0.19 258)" })],
    "priority-high": [p("m6.5 11 5.5-4.5 5.5 4.5", null, { col: "oklch(0.8 0.15 84)" }), p("m6.5 15.5 5.5-4.5 5.5 4.5", null, { col: "oklch(0.8 0.15 84)" })],
    "priority-urgent": [rc(3.5, 3.5, 17, 17, 4.5, [[13, 9], [62, 9]], { col: "oklch(0.62 0.2 25)" }), p("M12 7.5v5", null, { col: "oklch(0.62 0.2 25)" }), dot(12, 16, 1.2, { col: "oklch(0.62 0.2 25)" })],

    // ── status-picker glyphs ──
    "circle-dot": [c(12, 12, 8, [[13, 9], [62, 9]]), dot(12, 12, 2.3, { accent: true })],
    "loading": [p("M12 3.5v3.5", null, { accent: true }), p("M12 17v3.5", null, { accent: true }), p("M3.5 12h3.5"), p("M17 12h3.5"), p("M6.4 6.4 8.9 8.9"), p("M15.1 15.1 17.6 17.6"), p("M17.6 6.4 15.1 8.9", null, { accent: true }), p("M8.9 15.1 6.4 17.6", null, { accent: true })],
    "circle-plus": [c(12, 12, 8, [[13, 9], [62, 9]]), p("M12 8.5v7", null, { accent: true }), p("M8.5 12h7", null, { accent: true })],
    "timer": [c(12, 13.5, 7, [[13, 9], [62, 9]]), p("M9.5 2.5h5", null, { accent: true }), p("M12 2.5v2"), p("M12 13.5V10", null, { accent: true })],
    "archive": [rc(3, 4, 18, 4.2, 1.5, [[14, 10], [64, 10]]), p("M4.7 8.2v9.8a2 2 0 0 0 2 2h10.6a2 2 0 0 0 2-2V8.2", [[42, 14]]), p("M9.75 12h4.5", null, { accent: true })],
    "flask": [p("M9.3 3.5h5.4", null, { accent: true }), p("M10.3 3.5v6L5.6 17.8a2 2 0 0 0 1.7 3h9.4a2 2 0 0 0 1.7-3L13.7 9.5v-6", [[14, 9], [58, 9]]), p("M8 15h8", null, { accent: true })],
    "ban": [c(12, 12, 8.5, [[13, 9], [62, 9]]), p("M6 6 18 18", null, { accent: true })],
    "bug": [p("M8.5 9a3.5 3.5 0 0 1 7 0", [[42, 14]]), rc(7.3, 9, 9.4, 9.5, 4.7, [[13, 9], [62, 9]]), p("M12 12.5v6", null, { accent: true }), p("M7.3 11.5 4.3 10M7.3 15H4M7.3 18.5l-2.8 1.6"), p("M16.7 11.5 19.7 10M16.7 15H20M16.7 18.5l2.8 1.6"), p("M10 6.7 9 5M14 6.7 15 5", null, { accent: true })],
    "code": [p("M8.5 8 4 12l4.5 4", [[42, 14]], { accent: true }), p("M15.5 8 20 12l-4.5 4", [[42, 14]], { accent: true }), p("M13.5 5 10.5 19", [[45, 16]])],
    "target": [c(12, 12, 8.5, [[13, 9], [62, 9]]), c(12, 12, 4.5, [[22, 16]]), dot(12, 12, 1.4, { accent: true })],
    "lightbulb": [p("M8.4 15.4a5.5 5.5 0 1 1 7.2 0c-.7.6-1.1 1.2-1.3 2.1H9.7c-.2-.9-.6-1.5-1.3-2.1z", [[14, 9], [58, 9]]), p("M9.5 20h5", null, { accent: true }), p("M10.5 22h3")],
    "zap": [p("M12.7 2.5 4.5 13.5h6.3l-1.5 8 8.2-11h-6.3z", [[14, 9], [58, 9]]), dot(19, 4.5, 1, { accent: true })],

    // ── product / sections ──
    "desktop-download": [rc(3, 4, 18, 12, 2, [[13, 9], [62, 9]]), p("M8 20.5h8"), p("M12 16.5v4"), p("M12 6.5v5", null, { accent: true }), p("M9.3 8.8 12 11.5 14.7 8.8", null, { accent: true })],
    "palette": [p("M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 2-.9 2-1.8 0-.4-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.8.7-1.5 1.5-1.5H16a4.5 4.5 0 0 0 4.5-4.5c0-4.3-3.8-7-8.5-7z", [[13, 9], [60, 9]]), dot(7.8, 11, 1.1, { accent: true }), dot(11.5, 7.8, 1.1), dot(15.8, 10, 1.1, { accent: true })],
    "composition": [rc(3, 3.5, 18, 17, 2.5, [[13, 9], [62, 9]]), dot(7, 8, 1.5, { accent: true }), p("M10.5 8h6.5"), dot(7, 12, 1.5), p("M10.5 12h6.5"), dot(7, 16, 1.5, { accent: true }), p("M10.5 16h6.5")],
    "team": [p("M8.5 3.5 3.8 5.4a1.5 1.5 0 0 0-.85 1.9l.7 2.6a1 1 0 0 0 .95.7H6.5v9.4a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V10.5h1.9a1 1 0 0 0 .95-.7l.7-2.6a1.5 1.5 0 0 0-.85-1.9L15.5 3.5", [[13, 9], [60, 9]]), p("M8.5 3.5a3.5 3.5 0 0 0 7 0", null, { accent: true })],
    "ai-extract": [p("M14 4.5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h5.5", [[42, 14]]), p("M14 4.5 19 9.5V12", [[40, 14]]), p("M13.5 4.5V10h5", null), p("M17.5 14.3l1.1 2.9 2.9 1.1-2.9 1.1-1.1 2.9-1.1-2.9-2.9-1.1 2.9-1.1z", null, { accent: true, fill: true })],
    "activity": [p("M3 12h4l2.5-7 5 14 2.5-7H21", [[14, 9], [60, 9]], { accent: true })],
    "gauge": [p("M4 16.5a8 8 0 1 1 16 0", [[14, 9], [58, 9]]), p("M12 16.5l3.5-4", null, { accent: true }), dot(12, 16.5, 1.3, { accent: true })],
    "memory": [rc(3, 7, 18, 8, 1.5, [[13, 9], [62, 9]]), p("M6 15v3M10 15v3M14 15v3M18 15v3"), p("M7.5 10.5v2.5M12 10.5v2.5M16.5 10.5v2.5", null, { accent: true })],
    "waveform": [p("M4 10v4", null, { accent: true }), p("M8 6.5v11"), p("M12 4v16", null, { accent: true }), p("M16 6.5v11"), p("M20 10v4", null, { accent: true })],
    "db-dump": [p("M4.5 5.5c0-1.4 3.4-2.5 7.5-2.5s7.5 1.1 7.5 2.5-3.4 2.5-7.5 2.5-7.5-1.1-7.5-2.5z", [[14, 9], [60, 9]]), p("M4.5 5.5v6c0 1.4 3.4 2.5 7.5 2.5", [[42, 14]]), p("M19.5 5.5v5", null), p("M4.5 11.5v6c0 1.3 2.9 2.4 6.6 2.5", [[42, 14]]), p("M17 14.5v5.5", null, { accent: true }), p("M14 17l3 3 3-3", null, { accent: true })],

    // ── projects / deploy / infra ──
    "git-branch": [p("M6 4.5v15", [[45, 16]]), c(6, 4.2, 2.2, [[20, 16]]), c(6, 19.8, 2.2, [[20, 16]]), c(18, 7.2, 2.2, [[20, 16]], { accent: true }), p("M18 9.5v.5a4 4 0 0 1-4 4H8", [[40, 14]], { accent: true })],
    "git-merge": [c(6, 6, 2.2, [[20, 16]]), c(6, 18, 2.2, [[20, 16]]), c(15.2, 6, 2.2, [[20, 16]], { accent: true }), p("M6 8.2v9.6", [[45, 14]]), p("M6 13a7 7 0 0 0 7-7", [[42, 14]], { accent: true })],
    "git-commit": [p("M2.5 12h6", [[52, 16]]), p("M15.5 12h6", [[52, 16]]), c(12, 12, 3.6, [[13, 9], [62, 9]], { accent: true })],
    "git-pull-request": [c(6, 5, 2.2, [[20, 16]]), c(6, 19, 2.2, [[20, 16]]), c(18, 19, 2.2, [[20, 16]], { accent: true }), p("M6 7.2v9.6", [[45, 14]]), p("M18 8v8.8", [[45, 14]]), p("M13 5h3a2 2 0 0 1 2 2v1", [[40, 14]], { accent: true })],
    "server": [rc(3, 4, 18, 6, 1.5, [[13, 9], [62, 9]]), rc(3, 14, 18, 6, 1.5, [[13, 9], [62, 9]]), dot(7, 7, 1, { accent: true }), dot(7, 17, 1, { accent: true }), p("M11 7h6"), p("M11 17h6")],
    "database": [p("M4.5 5.5c0-1.4 3.4-2.5 7.5-2.5s7.5 1.1 7.5 2.5-3.4 2.5-7.5 2.5-7.5-1.1-7.5-2.5z", [[14, 9], [60, 9]]), p("M4.5 5.5v6c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-6", [[42, 14]], { accent: true }), p("M4.5 11.5v6c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-6", [[42, 14]])],
    "cloud": [p("M6.5 18.5A4.5 4.5 0 0 1 6 9.6a6 6 0 0 1 11.6 1.4A3.75 3.75 0 0 1 17.5 18.5z", [[14, 9], [60, 9]])],
    "cpu": [rc(6, 6, 12, 12, 2, [[13, 9], [62, 9]]), rc(9.5, 9.5, 5, 5, 1, [[25, 18]], { accent: true }), p("M9 2.5v3.5M15 2.5v3.5M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5")],
    "hard-drive": [p("M22 12H2", [[45, 14]]), p("M5.4 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.4-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.8 1.1z", [[12, 9], [58, 9]]), dot(6.5, 16, 1, { accent: true }), p("M10.5 16h6")],
    "shield": [p("M12 2.5 4.5 5.5v6c0 5 3.5 8 7.5 10 4-2 7.5-5 7.5-10v-6z", [[13, 9], [60, 9]]), dot(12, 10, 1.5, { accent: true }), p("M12 11.5v3.5", null, { accent: true })],
    "key": [c(8, 15, 4.5, [[14, 10], [60, 10]], { accent: true }), p("M11.2 11.8 20 3", [[40, 16]]), p("M17 6l2.5 2.5"), p("M20 3l1.5 1.5")],
    "plug": [p("M9 4v5", [[45, 16]], { accent: true }), p("M15 4v5", [[45, 16]], { accent: true }), p("M6.5 9h11v2a5.5 5.5 0 0 1-11 0z", [[14, 9], [58, 9]]), p("M12 16.5V21")],
    "wrench": [p("M16.7 3.6a4.6 4.6 0 0 0-6 6L4.4 15.9a2 2 0 0 0 0 2.8l.9.9a2 2 0 0 0 2.8 0l6.3-6.3a4.6 4.6 0 0 0 6-6l-2.6 2.6-2.4-.6-.6-2.4z", [[13, 9], [60, 9]])],
    "bot": [rc(4, 8, 16, 12, 3, [[13, 9], [62, 9]]), p("M12 4.5V8"), dot(12, 3.4, 1.1, { accent: true }), dot(9, 13, 1.1, { accent: true }), dot(15, 13, 1.1, { accent: true }), p("M9.5 16.5h5")],
    "sparkles": [p("M12 3l1.8 4.8 4.7 1.7-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.7z", [[14, 9], [58, 9]], { accent: true }), p("M18 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z")],

    // ── calls ──
    "phone": [p("M6.5 3.5 9 4l1 3.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 3.5 1 .5 2.5a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z", [[12, 9], [58, 9]])],
    "phone-off": [p("M6.5 3.5 9 4l1 3.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 3.5 1 .5 2.5a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z", [[12, 9], [58, 9]]), p("M20 4 4 20", [[42, 16]], { accent: true })],
    "phone-missed": [p("M6.5 3.5 9 4l1 3.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 3.5 1 .5 2.5a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z", [[12, 9], [58, 9]]), p("M15.5 3.5 21 9M21 3.5 15.5 9", null, { accent: true })],
    "mic": [rc(9, 3, 6, 11, 3, [[14, 10], [60, 10]]), p("M5.5 11a6.5 6.5 0 0 0 13 0", [[42, 14]], { accent: true }), p("M12 17.5V21"), p("M8.5 21h7")],
    "mic-off": [rc(9, 3, 6, 9, 3, [[14, 10]]), p("M5.5 11a6.5 6.5 0 0 0 9.5 5.2", [[42, 14]]), p("M18.5 11a6.5 6.5 0 0 1-.3 2"), p("M12 17.5V21"), p("M8.5 21h7"), p("M20 4 4 20", [[42, 16]], { accent: true })],
    "video": [rc(3, 6, 13, 12, 2.5, [[14, 10], [62, 10]]), p("m21 8-5 4 5 4z", [[40, 16]], { accent: true })],
    "video-off": [rc(3, 6, 13, 12, 2.5, [[14, 10], [62, 10]]), p("m21 8-5 4 5 4z", [[40, 16]]), p("M4 20 20 4", [[42, 16]], { accent: true })],
    "screen-share": [rc(2.5, 4.5, 19, 12, 2, [[13, 9], [62, 9]]), p("M8 20.5h8"), p("M12 16.5v4"), p("M12 13V7.5M9.5 10 12 7.5 14.5 10", null, { accent: true })],
    "hand": [p("M9 11V5a1.6 1.6 0 0 1 3.2 0v6", [[45, 14]]), p("M12.2 11V4a1.6 1.6 0 0 1 3.2 0v7", [[45, 14]]), p("M15.4 9a1.6 1.6 0 0 1 3.2 0v6a6 6 0 0 1-12 0v-2a1.6 1.6 0 0 1 3.2 0", [[14, 9]], { accent: true })],
    "volume": [p("M11 5 6.5 9H3v6h3.5L11 19z", [[14, 9], [58, 9]]), p("M15.5 8.5a5 5 0 0 1 0 7", null, { accent: true }), p("M18.5 5.5a9 9 0 0 1 0 13")],
    "message-square": [p("M4 4.5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 3.5V16.5H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z", [[12, 9], [58, 9]])],
    "messages-square": [p("M3 4h13a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H8l-3 2.5V13H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z", [[12, 9], [58, 9]]), p("M8 15.5v1a1 1 0 0 0 1 1h9l3 2.5V10a1 1 0 0 0-1-1h-1", [[40, 14]], { accent: true })],
    "disc": [c(12, 12, 9, [[13, 9], [62, 9]]), dot(12, 12, 2.6, { accent: true })],

    // ── actions / states ──
    "plus": [p("M12 5v14", [[26, 20]]), p("M5 12h14", [[54, 20]])],
    "x": [p("m18 6-12 12", [[40, 20]]), p("m6 6 12 12", [[40, 20]])],
    "check": [p("M4 12l5 5 11-11", [[42, 14]])],
    "edit": [p("M11 4.5H5.5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V13", [[38, 16]]), p("M17.5 3a2 2 0 0 1 2.8 2.8L11.8 14.3l-3.6.9.9-3.6z", [[16, 10]], { accent: true })],
    "copy": [rc(9, 9, 12.5, 12.5, 2.5, [[13, 9], [62, 9]]), p("M5.5 14.5h-1a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1", null, { accent: true })],
    "trash": [p("M4 7h16", [[60, 18]]), p("M9.5 7V5A1.5 1.5 0 0 1 11 3.5h2A1.5 1.5 0 0 1 14.5 5v2"), p("M6 7l.9 12.6A2 2 0 0 0 8.9 21.5h6.2a2 2 0 0 0 2-1.9L18 7", [[42, 12]]), p("M10 11v6M14 11v6", null, { accent: true })],
    "link": [p("M10 14a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1L11.4 5.5", [[16, 10]]), p("M14 10a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.6-1.6", [[16, 10]], { accent: true })],
    "download": [p("M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", [[40, 16]]), p("M7 10l5 5 5-5", null, { accent: true }), p("M12 15V3", [[55, 20]])],
    "upload": [p("M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", [[40, 16]]), p("M7 8l5-5 5 5", null, { accent: true }), p("M12 3v12", [[55, 20]])],
    "external": [p("M18 13.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5.5", [[40, 14]]), p("M15 3h6v6", null, { accent: true }), p("M10 14 21 3", [[45, 18]])],
    "send": [p("M14.5 21.3a.5.5 0 0 0 .94-.02l5.9-17.2a.5.5 0 0 0-.64-.64L3.5 9.34a.5.5 0 0 0-.02.94l7.2 2.9a2 2 0 0 1 1.12 1.11z", [[13, 9], [58, 9]]), p("M20.6 3.4 11 13", [[45, 14]])],
    "reply": [p("M3.5 12H15a5 5 0 0 1 5 5v2", [[42, 14]]), p("M3.5 12 9 7M3.5 12 9 17", null, { accent: true })],
    "mail": [rc(3, 5, 18, 14, 2, [[14, 10], [62, 10]]), p("m3 7 9 7 9-7", [[42, 14]], { accent: true })],
    "paperclip": [p("M20 11.5 11.5 20a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.6 1.6 0 0 1-2.3-2.3l7.6-7.6", [[16, 10]])],
    "megaphone": [p("M3 11 18 5v13l-6-2.5", [[14, 9]]), p("M3 11v3a1.5 1.5 0 0 0 1.5 1.5H12", [[42, 14]]), p("M7 15.5 8 20", null, { accent: true }), p("M21 9.5v4")],
    "refresh": [p("M21 12a9 9 0 1 1-2.64-6.36", [[30, 12], [66, 12]]), p("M21 3v5.5h-5.5", null, { accent: true })],
    "eye": [p("M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z", [[12, 9], [62, 9]]), c(12, 12, 3, [[22, 18]], { accent: true })],
    "eye-off": [p("M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z", [[12, 9], [62, 9]]), c(12, 12, 3, [[22, 18]]), p("M4 4 20 20", [[42, 16]], { accent: true })],
    "lock": [rc(4, 11, 16, 10, 2, [[16, 11], [64, 11]]), p("M8 11V7a4 4 0 1 1 8 0v4", [[42, 14]]), dot(12, 16, 1.4, { accent: true })],
    "log-in": [p("M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4", [[40, 16]]), p("M10 17l5-5-5-5", null, { accent: true }), p("M15 12H3", [[34, 22]])],
    "log-out": [p("M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", [[40, 16]]), p("M16 17l5-5-5-5", null, { accent: true }), p("M21 12H9", [[34, 22]])],
    "user-plus": [c(9, 7.5, 4, [[15, 14]]), p("M2.5 20.5v-1a5.5 5.5 0 0 1 5.5-5.5h2", [[42, 14]]), p("M17 13v6M14 16h6", null, { accent: true })],
    "user-x": [c(9, 7.5, 4, [[15, 14]]), p("M2.5 20.5v-1a5.5 5.5 0 0 1 5.5-5.5h2", [[42, 14]]), p("M15 14l5 5M20 14l-5 5", null, { accent: true })],
    "crown": [p("M3 7l4 4 5-6 5 6 4-4-2 11H5z", [[14, 9], [58, 9]]), p("M5 20.5h14", null, { accent: true })],
    "grip": [dot(9, 6, 1.4), dot(15, 6, 1.4), dot(9, 12, 1.4, { accent: true }), dot(15, 12, 1.4, { accent: true }), dot(9, 18, 1.4), dot(15, 18, 1.4)],
    "more-h": [dot(5, 12, 1.8), dot(12, 12, 1.8), dot(19, 12, 1.8)],
    "more-v": [dot(12, 5, 1.8), dot(12, 12, 1.8), dot(12, 19, 1.8)],
    "chevron-right": [p("m9 18 6-6-6-6", [[42, 16]])],
    "chevron-left": [p("m15 18-6-6 6-6", [[42, 16]])],
    "chevron-down": [p("m6 9 6 6 6-6", [[42, 16]])],
    "chevron-up": [p("m6 15 6-6 6 6", [[42, 16]])],
    "arrow-left": [p("M19 12H5", [[30, 18]]), p("M5 12 11 6M5 12 11 18", null, { accent: true })],
    "arrow-right": [p("M5 12h14", [[30, 18]]), p("M19 12 13 6M19 12 13 18", null, { accent: true })],
    "arrow-up": [p("M12 19V5", [[30, 18]]), p("M12 5 6 11M12 5 18 11", null, { accent: true })],
    "info": [c(12, 12, 9, [[13, 9], [62, 9]]), p("M12 11.5V16"), dot(12, 8.2, 1.1, { accent: true })],
    "alert": [p("M10.3 4.5 2.8 17.5a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.5a2 2 0 0 0-3.4 0z", [[14, 9], [60, 9]]), p("M12 9.5v4.5"), dot(12, 17.2, 1.1, { accent: true })],
    "help-circle": [c(12, 12, 9, [[13, 9], [62, 9]]), p("M9.2 9.5a2.8 2.8 0 0 1 5.3 1c0 2-2.7 2.5-2.7 4", null, { accent: true }), dot(12, 17, 1.1, { accent: true })],
    "sun": [c(12, 12, 4.5, [[20, 14]]), p("M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2", null, { accent: true }), p("M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4")],
    "moon": [p("M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z", [[13, 9], [60, 9]])],

    // ── text editor / rich toolbar ──
    // The letters of the formatting icons are the Tacet capitals themselves, scaled
    // into the icon (TACET-45): B, U and S here, A in translate, 2 in sub/superscript.
    "bold": [p("M7.69 4.5V19.5"), p("M7.69 4.5H12.28C14.34 4.5 15.75 5.91 15.75 8.06C15.75 10.22 14.34 11.63 12.19 11.63C14.81 11.63 16.5 13.22 16.5 15.56C16.5 18 14.81 19.5 12.56 19.5H7.69", [[30, 6]], { accentSpans: [[56, 30]] })],
    "italic": [p("M11 4.5h8", [[52, 16]]), p("M5 19.5h8", [[52, 16]]), p("M14.5 4.5 9.5 19.5", [[45, 14]], { accent: true })],
    "underline": [p("M8.1 4.5V11.85C8.1 14.55 9.75 16.5 12 16.5C14.25 16.5 15.9 14.55 15.9 11.85V4.5", [[18, 7]]), p("M5 20.5h14", [[54, 16]], { accent: true })],
    "strikethrough": [p("M4 12h16", [[54, 16]], { accent: true }), p("M16.03 7.22C15.19 5.53 13.69 4.5 11.91 4.5C9.56 4.5 7.88 6 7.88 8.06C7.88 9.13 8.31 9.9 9.06 10.5", [[40, 12]]), p("M15.18 13.5C15.9 14.15 16.31 14.97 16.31 16.03C16.31 18.09 14.44 19.5 12 19.5C9.94 19.5 8.25 18.47 7.5 16.78", [[40, 12]])],
    "list-bulleted": [p("M9 6.5h11", [[55, 14]]), p("M9 12h11", [[16, 14]]), p("M9 17.5h11", [[55, 14]]), dot(4.5, 6.5, 1.3, { accent: true }), dot(4.5, 12, 1.3, { accent: true }), dot(4.5, 17.5, 1.3, { accent: true })],
    "list-numbered": [p("M10 6.5h10", [[55, 14]]), p("M10 12h10", [[16, 14]]), p("M10 17.5h10", [[55, 14]]), p("M2.99 5.67C3.39 5.44 3.76 5.11 4.02 4.7V8.3", null, { accent: true }), p("M2.72 11.17C2.76 10.61 3.24 10.2 3.8 10.2C4.39 10.2 4.88 10.63 4.88 11.19C4.88 12.05 3.98 12.74 2.79 13.73C2.71 13.79 2.74 13.8 2.88 13.8H4.88", null, { accent: true }), p("M2.76 16.22C2.99 15.9 3.35 15.7 3.78 15.7C4.34 15.7 4.77 16.06 4.77 16.56C4.77 17.05 4.34 17.41 3.58 17.41C4.45 17.41 4.95 17.82 4.95 18.36C4.95 18.92 4.45 19.3 3.8 19.3C3.31 19.3 2.9 19.12 2.65 18.81", null, { accent: true })],
    "list-todo": [p("M10 6.5h10", [[55, 14]]), p("M10 17.5h10", [[55, 14]]), rc(3, 4.3, 4.4, 4.4, 1.2, [[15, 12]]), p("M3.9 15.6l1.1 1.1 2.1-2.3", null, { accent: true })],
    "quote": [c(7.5, 8, 2.8, [[16, 12]]), p("M10.3 8.5c0 4-1.2 6-4 7", [[42, 14]]), c(16, 8, 2.8, [[16, 12]], { accent: true }), p("M18.8 8.5c0 4-1.2 6-4 7", [[42, 14]], { accent: true })],
    "code-inline": [p("M9 8 5 12l4 4", [[42, 14]], { accent: true }), p("M15 8 19 12l-4 4", [[42, 14]], { accent: true })],
    "code-block": [rc(3, 4.5, 18, 15, 2, [[13, 9], [62, 9]]), p("M9 10.5 6.5 13 9 15.5", [[42, 14]], { accent: true }), p("M15 10.5 17.5 13 15 15.5", [[42, 14]], { accent: true })],
    "heading-1": [p("M4 6v12", [[45, 14]]), p("M12 6v12", [[45, 14]]), p("M4 12h8", [[52, 14]], { accent: true }), p("M16.41 11.86C17.36 11.33 18.2 10.55 18.83 9.6V18", null, { accent: true })],
    "heading-2": [p("M4 6v12", [[45, 14]]), p("M12 6v12", [[45, 14]]), p("M4 12h8", [[52, 14]], { accent: true }), p("M15.78 11.86C15.89 10.55 16.99 9.6 18.3 9.6C19.67 9.6 20.82 10.6 20.82 11.91C20.82 13.91 18.72 15.53 15.94 17.84C15.76 17.98 15.83 18 16.15 18H20.82", null, { accent: true })],
    "heading-3": [p("M4 6v12", [[45, 14]]), p("M12 6v12", [[45, 14]]), p("M4 12h8", [[52, 14]], { accent: true }), p("M15.89 10.81C16.41 10.07 17.25 9.6 18.25 9.6C19.56 9.6 20.56 10.44 20.56 11.6C20.56 12.75 19.56 13.59 17.78 13.59C19.82 13.59 20.98 14.54 20.98 15.8C20.98 17.11 19.82 18 18.3 18C17.15 18 16.2 17.58 15.62 16.85", null, { accent: true })],
    "link-add": [p("M10 14a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1L11.4 5.5", [[16, 10]]), p("M14 10a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.6-1.6", [[16, 10]], { accent: true })],
    "divider": [p("M4 12h16", [[54, 16]], { accent: true }), p("M6 6.5h12", [[58, 22]]), p("M6 17.5h12", [[58, 22]])],
    "highlighter": [p("M9 11l4-4 4 4-4 4z", [[14, 9]]), p("M13 7l3-3 4 4-3 3", [[40, 14]], { accent: true }), p("M9 11l-2 2v3h3l2-2", [[42, 14]]), p("M5 20.5h6", null, { accent: true })],
    "indent": [p("M4 6.5h16", [[58, 16]]), p("M10 12h10", [[55, 14]]), p("M4 17.5h16", [[58, 16]]), p("M4 10l3 2-3 2", null, { accent: true })],
    "outdent": [p("M4 6.5h16", [[58, 16]]), p("M10 12h10", [[55, 14]]), p("M4 17.5h16", [[58, 16]]), p("M7 10l-3 2 3 2", null, { accent: true })],
    "image": [rc(3, 4.5, 18, 15, 2.5, [[13, 9], [62, 9]]), c(8.5, 9.5, 1.8, [[22, 16]], { accent: true }), p("M4 17l4.5-4.5a2 2 0 0 1 2.8 0L17 18", [[42, 14]]), p("M14.5 15.5l2-2a2 2 0 0 1 2.8 0l1.2 1.2", null, { accent: true })],
    "file-add": [p("M13 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.5z", [[13, 9], [60, 9]]), p("M13 3.5V9.5h5.5", [[42, 14]]), p("M12 12.5v5M9.5 15h5", null, { accent: true })],
    "attachment": [p("M20 11.5 11.5 20a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.6 1.6 0 0 1-2.3-2.3l7.6-7.6", [[16, 10]], { accent: true })],
    "table": [rc(3, 4.5, 18, 15, 2, [[13, 9], [62, 9]]), p("M3 10h18", [[42, 16]], { accent: true }), p("M3 15h18", [[42, 16]]), p("M9 10v9.5", [[45, 16]]), p("M15 10v9.5", [[45, 16]], { accent: true })],
    "emoji-insert": [c(12, 12, 9, [[13, 9], [62, 9]]), p("M8.5 14a4.5 4.5 0 0 0 7 0", [[42, 14]], { accent: true }), dot(9, 10, 1.15), dot(15, 10, 1.15)],
    "subscript": [p("M5 6l7 9M12 6l-7 9", [[42, 14]]), p("M16.97 15.52C17.04 14.67 17.75 14.06 18.6 14.06C19.48 14.06 20.23 14.71 20.23 15.56C20.23 16.85 18.87 17.9 17.07 19.4C16.96 19.49 17 19.5 17.21 19.5H20.23", null, { accent: true })],
    "superscript": [p("M5 9l7 9M12 9l-7 9", [[42, 14]]), p("M16.97 5.52C17.04 4.67 17.75 4.06 18.6 4.06C19.48 4.06 20.23 4.71 20.23 5.56C20.23 6.85 18.87 7.9 17.07 9.4C16.96 9.49 17 9.5 17.21 9.5H20.23", null, { accent: true })],
    "align-left": [p("M4 6h16", [[58, 16]]), p("M4 12h10", [[52, 14]], { accent: true }), p("M4 18h13", [[58, 16]])],
    "align-center": [p("M4 6h16", [[58, 16]]), p("M7 12h10", [[52, 14]], { accent: true }), p("M5.5 18h13", [[58, 16]])],
    "align-right": [p("M4 6h16", [[58, 16]]), p("M10 12h10", [[52, 14]], { accent: true }), p("M7 18h13", [[58, 16]])],
    "align-justify": [p("M4 6h16", [[58, 16]]), p("M4 12h16", [[16, 16]], { accent: true }), p("M4 18h16", [[58, 16]])],
    "clear-format": [p("M5 7V4.5h14V7", [[42, 14]]), p("M12 4.5 8.5 15", [[45, 14]]), p("M6 18.5h6", [[54, 16]]), p("M15 15l5 5M20 15l-5 5", null, { accent: true })],
    "collapse": [p("M9 6l6 6-6 6", [[42, 16]], { accent: true }), p("M4.5 4.5v15", [[45, 16]])],
  "mention": [c(12, 12, 4, [[20, 16]], { accent: true }), p("M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1", [[45, 12]])],
    "task-link": [p("M9.5 4 7.5 20", [[45, 14]]), p("M16.5 4 14.5 20", [[45, 14]]), p("M5 9.5h14", [[52, 14]], { accent: true }), p("M4.5 14.5h14", [[52, 14]], { accent: true })],

    // ── active / toggled states ──
    "check-circle-active": [c(12, 12, 8.5, null, { activeFill: true, masked: true }), { t: "hole", d: "M8.3 12.2l2.4 2.4 4.9-5.4", sw: 2.3 }],
    "star-active": [p("m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.8l-5.8 3 1.1-6.4L2.6 9.8l6.5-.9z", null, { activeFill: true })],
    "bell-active": [p("M6 8a6 6 0 1 1 12 0c0 4 1.5 5 2 6H4c.5-1 2-2 2-6Z", null, { activeFill: true }), p("M10 19a2 2 0 0 0 4 0")],
    "play": [p("M8 5.5v13a1 1 0 0 0 1.5.9l11-6.5a1 1 0 0 0 0-1.8l-11-6.5A1 1 0 0 0 8 5.5z", [[14, 10], [62, 10]])],
    "pause": [rc(6.5, 5, 4, 14, 1.3, null, { activeFill: true }), rc(13.5, 5, 4, 14, 1.3, null, { activeFill: true })],

    // ── new: attachments & file types ──
    "file": [p(FB, [[13, 9], [58, 9]]), p(FF, [[42, 14]])],
    "file-up": [p(FB, [[13, 9], [58, 9]]), p(FF, [[42, 14]]), p("M12 12v6", null, { accent: true }), p("m9 15 3-3 3 3", null, { accent: true })],
    "file-image": [p(FB, [[13, 9], [58, 9]]), p(FF, [[42, 14]]), c(10, 12.5, 1.6, [[22, 16]], { accent: true }), p("m20 17-1.3-1.3a2.4 2.4 0 0 0-3.4 0L9.5 21.5", [[42, 14]], { accent: true })],
    "file-video": [p(FB, [[13, 9], [58, 9]]), p(FF, [[42, 14]]), p("M9.5 13v6l5-3z", null, { accent: true })],
    "file-audio": [p(FB, [[13, 9], [58, 9]]), p(FF, [[42, 14]]), p("M9 18.5v-6l3 1.4", [[42, 14]], { accent: true }), c(7.2, 18.5, 1.6, [[22, 16]], { accent: true })],
    "file-archive": [p(FB, [[13, 9], [58, 9]]), p(FF, [[42, 14]]), p("M9 6v1M9 10v1M9 14v1", null, { accent: true }), c(9, 19, 1.6, [[22, 16]], { accent: true })],
    "file-spreadsheet": [p(FB, [[13, 9], [58, 9]]), p(FF, [[42, 14]]), p("M8 13h2M14 13h2M8 17h2M14 17h2", null, { accent: true })],
    "presentation": [p("M2 3.5h20", [[58, 14]]), p("M21 3.5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11", [[13, 9], [60, 9]]), p("m7 21 5-5 5 5", null, { accent: true })],
    "music": [p("M9 18V5l12-2v13", [[35, 12]]), c(6, 18, 3, [[18, 18]], { accent: true }), c(18, 16, 3, [[18, 18]])],

    // ── new: absences / status badges ──
    "palmtree": [p("M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4", [[42, 14]]), p("M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3", [[42, 14]]), p("M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35", [[13, 9], [60, 9]]), p("M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14", [[42, 14]])],
    "plane": [p("M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z", [[13, 9], [58, 9]])],
    "pill": [p("m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z", [[13, 9], [58, 9]]), p("m8.5 8.5 7 7", null, { accent: true })],
    "thermometer": [p("M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z", [[13, 9], [58, 9]]), p("M12 10v5", null, { accent: true })],
    "briefcase": [p("M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16", [[42, 14]], { accent: true }), rc(2, 6, 20, 14, 2, [[13, 9], [62, 9]])],
    "cake": [p("M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8", [[13, 9], [58, 9]]), p("M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1", [[45, 14]]), p("M2 21h20", [[58, 14]]), p("M7 8.5v2.5M12 8.5v2.5M17 8.5v2.5"), dot(7, 4.7, 1, { accent: true }), dot(12, 4.7, 1, { accent: true }), dot(17, 4.7, 1, { accent: true })],

    // ── new: calls / devices ──
    "phone-outgoing": [p("M6.5 3.5 9 4l1 3.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 3.5 1 .5 2.5a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z", [[12, 9], [58, 9]]), p("M16 8.5 21.5 3", null, { accent: true }), p("M17 3h4.5v4.5", null, { accent: true })],
    "phone-incoming": [p("M6.5 3.5 9 4l1 3.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 3.5 1 .5 2.5a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z", [[12, 9], [58, 9]]), p("M21.5 3 16 8.5", null, { accent: true }), p("M16.5 4v4.5h4.5", null, { accent: true })],
    "screen-share-off": [p("M13 3.5H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2.5", [[13, 9], [58, 9]]), p("M8 20.5h8"), p("M12 16.5v4"), p("M22 3.5l-5 5", null, { accent: true }), p("M17 3.5l5 5", null, { accent: true })],
    "monitor-off": [p("M17 16.5H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 1.2-1.83", [[42, 14]]), p("M8.7 3.5H20a2 2 0 0 1 2 2v9a2 2 0 0 1-.3 1.05", [[42, 14]]), p("M8 20.5h8"), p("M12 16.5v4"), p("M2.5 2.5 21.5 21.5", [[45, 14]], { accent: true })],
    "captions": [rc(3, 5, 18, 14, 2, [[13, 9], [62, 9]]), p("M7 15h4M15 15h2M7 11h2M13 11h4", null, { accent: true })],
    "signal-low": [p("M4 20.5v-2", null, { accent: true }), p("M9 20.5v-5", null, { accent: true }), p("M14 20.5v-9"), p("M19 20.5v-14")],
    "zoom-in": [c(11, 11, 8, [[13, 9], [62, 9]]), p("m20.5 20.5-3.7-3.7"), p("M11 8v6M8 11h6", null, { accent: true })],
    "zoom-out": [c(11, 11, 8, [[13, 9], [62, 9]]), p("m20.5 20.5-3.7-3.7"), p("M8 11h6", null, { accent: true })],
    "user-check": [c(9, 7, 4, [[15, 14]]), p("M2.5 20.5v-1.5a4.5 4.5 0 0 1 4.5-4.5h3.5", [[42, 14]]), p("M15 12.5 17 14.5 21 10.5", null, { accent: true })],
    "monitor": [rc(2, 3, 20, 14, 2, [[13, 9], [62, 9]]), p("M8 21h8"), p("M12 17v4")],
    "smartphone": [rc(5, 2, 14, 20, 3, [[13, 9], [62, 9]]), dot(12, 18, 1, { accent: true })],
    "app-window": [rc(2, 4, 20, 16, 2, [[13, 9], [62, 9]]), p("M2 8.5h20", [[42, 16]]), dot(5.5, 6.2, 0.9, { accent: true }), dot(8.5, 6.2, 0.9, { accent: true })],
    "bell-off": [p("M6 8a6 6 0 1 1 12 0c0 4 1.5 5 2 6H4c.5-1 2-2 2-6Z", [[14, 10], [60, 10]]), p("M10 19a2 2 0 0 0 4 0"), p("M20 4 4 20", [[42, 16]], { accent: true })],

    // ── new: chat / feed ──
    "check-check": [p("M2 12.5 7 17.5 17 6.5", [[42, 14]]), p("M13 16.5 14.5 18 22 9.5", null, { accent: true })],
    "pin-off": [p("M9.3 3h5.4l-.6 6 3.4 3.5V14H6.5v-1.5L9.9 9z", [[14, 10], [62, 10]]), p("M12 14v7.5"), p("M4 4 20 20", [[42, 16]], { accent: true })],
    "hash": [p("M4 9h16", [[58, 14]]), p("M4 15h16", [[58, 14]]), p("M10 3 8 21", [[45, 14]]), p("M16 3 14 21", [[45, 14]])],
    "dot": [dot(12, 12, 2)],

    // ── new: tasks / projects / admin ──
    "circle-x": [c(12, 12, 8.5, [[13, 9], [62, 9]]), p("M15 9 9 15", null, { accent: true }), p("M9 9 15 15", null, { accent: true })],
    "x-circle": [c(12, 12, 8.5, [[13, 9], [62, 9]]), p("M15 9 9 15", null, { accent: true }), p("M9 9 15 15", null, { accent: true })],
    "octagon-x": [p("M2.6 16.7A2 2 0 0 1 2 15.3V8.7a2 2 0 0 1 .6-1.4l4.7-4.7A2 2 0 0 1 8.7 2h6.6a2 2 0 0 1 1.4.6l4.7 4.7a2 2 0 0 1 .6 1.4v6.6a2 2 0 0 1-.6 1.4l-4.7 4.7a2 2 0 0 1-1.4.6H8.7a2 2 0 0 1-1.4-.6z", [[13, 9], [62, 9]]), p("M15 9 9 15", null, { accent: true }), p("M9 9 15 15", null, { accent: true })],
    "git-pull-request-closed": [c(6, 6, 2.2, [[20, 16]]), p("M6 8.2v10", [[45, 14]]), c(18, 18, 2.2, [[20, 16]]), p("M18 11.5v4.3"), p("M21 3 15.5 8.5", null, { accent: true }), p("M15.5 3 21 8.5", null, { accent: true })],
    "workflow": [rc(3, 3, 8, 8, 2, [[15, 12]]), p("M7 11v4a2 2 0 0 0 2 2h4", [[42, 14]], { accent: true }), rc(13, 13, 8, 8, 2, [[15, 12]])],
    "user-pen": [c(10, 7, 4, [[15, 14]]), p("M11.5 15H7a4 4 0 0 0-4 4v2", [[42, 14]]), p("M21.4 16.6a1.4 1.4 0 0 0-3-3l-4 4a2 2 0 0 0-.5.85l-.85 2.87a.5.5 0 0 0 .62.62l2.87-.85a2 2 0 0 0 .85-.5z", [[16, 10]], { accent: true })],
    "user-cog": [c(9, 7, 4, [[15, 14]]), p("M10 15H6a4 4 0 0 0-4 4v2", [[42, 14]]), c(18, 15, 2.6, [[22, 16]], { accent: true }), p("M18 11.4v-1M18 19.6v-1M21.9 12.7l.9-.5M13.3 17.3l.9-.5M21.9 17.3l.9.5M13.3 12.7l.9.5", null, { accent: true })],
    "chevrons-up-down": [p("m7 15 5 5 5-5", [[42, 14]]), p("m7 9 5-5 5 5", [[42, 14]])],
    "minus": [p("M5 12h14", [[54, 20]])],
    "square": [rc(3, 3, 18, 18, 3, [[13, 9], [62, 9]])],
    "unlink": [p("M18.84 12.25 20.56 10.54a5 5 0 0 0-.12-7.07 5 5 0 0 0-6.95 0l-1.72 1.71", [[16, 10]]), p("M5.17 11.75 3.46 13.46a5 5 0 0 0 .12 7.07 5 5 0 0 0 6.95 0l1.71-1.71", [[16, 10]]), p("M8 2v3M2 8h3M16 19v3M19 16h3", null, { accent: true })],
    "train": [p("M8 3.1V7a4 4 0 0 0 8 0V3.1", [[42, 14]]), p("M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z", [[13, 9], [60, 9]]), p("m9 15-1-1", null, { accent: true }), p("m15 15 1-1", null, { accent: true }), p("m8 19-2 3"), p("m16 19 2 3")],
    "dollar-sign": [p("M12 2.5v19", [[45, 14]]), p("M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6", [[42, 14]])],

    // ── new: documents / folders ──
    "folder-open": [p("m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2", [[13, 9], [58, 9]])],
    "folder-plus": [p("M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z", [[13, 9], [58, 9]]), p("M12 11.5v5M9.5 14h5", null, { accent: true })],
    "folder-input": [p("M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1", [[13, 9], [60, 9]]), p("M2 13h10", [[45, 14]], { accent: true }), p("m9 16 3-3-3-3", null, { accent: true })],
    "folder-tree": [p("M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z", [[13, 9], [60, 9]]), p("M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z", [[42, 14]]), p("M3 5a2 2 0 0 0 2 2h3", null, { accent: true }), p("M3 3v13a2 2 0 0 0 2 2h3", [[45, 14]], { accent: true })],

    // ─────────────────────────────────────────────────────────────────
    // Below are glyphs from the Ansamblist set. Names were converted to
    // hyphens: the set keeps one naming style, and INSTRUMENTS keys are
    // translated on the spot.
    // ─────────────────────────────────────────────────────────────────

    // ── instruments and roles ──
    "vocals": [rc(9, 2, 6, 12, 3, [[14, 11], [60, 11]]), p("M5 11a7 7 0 0 0 14 0", [[42, 14]], { accent: true }), p("M12 18v3.5"), p("M8.5 21.5h7")],
    "guitar-electric": [p("M12 10.2c1.9 0 2.7 1.2 2.4 2.5-.2 1 .5 1.5 1.1 2.1 1.2 1.2 1.1 3.4-.4 4.7a5 5 0 0 1-6.2 0c-1.5-1.3-1.6-3.5-.4-4.7.6-.6 1.3-1.1 1.1-2.1-.3-1.3.5-2.5 2.4-2.5z", [[12, 9], [58, 9]]), p("M12 10.2V2.2", [[28, 22]]), p("M10 14.6h4M10 17h4", null, { accent: true })],
    "guitar-acoustic": [p("M12 9.5c2 0 2.9 1.3 2.6 2.7-.2 1.1.5 1.6 1.2 2.3 1.3 1.3 1.2 3.6-.4 5a5.4 5.4 0 0 1-6.8 0c-1.6-1.4-1.7-3.7-.4-5 .7-.7 1.4-1.2 1.2-2.3-.3-1.4.6-2.7 2.6-2.7z", [[12, 9], [58, 9]]), c(12, 15.6, 1.6, null, { accent: true }), p("M12 9.5V2.5", [[30, 24]]), p("M9.9 4.4h4.2")],
    "guitar-bass": [p("M12 10.2c1.9 0 2.7 1.2 2.4 2.5-.2 1 .5 1.5 1.1 2.1 1.2 1.2 1.1 3.4-.4 4.7a5 5 0 0 1-6.2 0c-1.5-1.3-1.6-3.5-.4-4.7.6-.6 1.3-1.1 1.1-2.1-.3-1.3.5-2.5 2.4-2.5z", [[12, 9], [58, 9]]), p("M12 10.2V2", [[28, 22]]), dot(12, 14.6, 1.05, { accent: true }), dot(12, 17.6, 1.05, { accent: true })],
    "drums": [p("M4.5 12c0-1.8 3.4-3.2 7.5-3.2s7.5 1.4 7.5 3.2", [[38, 18]]), p("M4.5 12v5c0 1.8 3.4 3.2 7.5 3.2s7.5-1.4 7.5-3.2v-5", [[12, 9], [62, 9]]), p("M6 2.5l4.7 5.4", null, { accent: true }), p("M18 2.5l-4.7 5.4", null, { accent: true })],
    "piano": [rc(3, 4.5, 18, 15, 2, [[13, 9], [62, 9]]), p("M3 13.5h18", [[44, 14]]), p("M7.5 19.5v-6M12 19.5v-6M16.5 19.5v-6", null, { accent: true })],
    "keyboards": [rc(2.5, 6, 19, 12, 2, [[13, 9], [62, 9]]), p("M8.9 18v-7.5M15.1 18v-7.5"), p("M6.3 6v5M12 6v5M17.7 6v5", null, { accent: true })],
    "synthesizer": [rc(3, 7.5, 18, 9.5, 1.5, [[13, 9], [62, 9]]), p("M3 12.25h18", [[42, 16]]), p("M9 17v-4.75M15 17v-4.75"), dot(6.6, 10, 1.05, { accent: true }), dot(10.6, 10, 1.05, { accent: true }), p("M14.4 10h3.2")],
    "violin": [p("M12 9.4c1.9 0 2.7 1.3 2.5 2.7-.15 1 .5 1.5 1 2.1 1 1.2.9 3.1-.4 4.4a4.4 4.4 0 0 1-6.2 0c-1.3-1.3-1.4-3.2-.4-4.4.5-.6 1.15-1.1 1-2.1-.2-1.4.6-2.7 2.5-2.7z", [[12, 9], [58, 9]], { tf: "translate(-1.5 0)" }), p("M10.5 9.4V3.25"), dot(10.5, 2.4, 1), p("M4.5 21.5 20.5 5.5", [[34, 14]], { accent: true })],
    "viola": [p("M12 9.4c1.9 0 2.7 1.3 2.5 2.7-.15 1 .5 1.5 1 2.1 1 1.2.9 3.1-.4 4.4a4.4 4.4 0 0 1-6.2 0c-1.3-1.3-1.4-3.2-.4-4.4.5-.6 1.15-1.1 1-2.1-.2-1.4.6-2.7 2.5-2.7z", [[12, 9], [58, 9]]), p("M12 9.4V3"), dot(12, 2.2, 1, { accent: true }), p("M10.2 14.2v1.8M13.8 14.2v1.8")],
    "cello": [p("M12 9.4c1.9 0 2.7 1.3 2.5 2.7-.15 1 .5 1.5 1 2.1 1 1.2.9 3.1-.4 4.4a4.4 4.4 0 0 1-6.2 0c-1.3-1.3-1.4-3.2-.4-4.4.5-.6 1.15-1.1 1-2.1-.2-1.4.6-2.7 2.5-2.7z", [[12, 9], [58, 9]], { tf: "translate(-2.4 -3.4) scale(1.2)" }), p("M12 7.9V2.5"), p("M12 19.3V22", null, { accent: true }), p("M10 13.6v2.2M14 13.6v2.2")],
    "double-bass": [p("M12 9.4c1.9 0 2.7 1.3 2.5 2.7-.15 1 .5 1.5 1 2.1 1 1.2.9 3.1-.4 4.4a4.4 4.4 0 0 1-6.2 0c-1.3-1.3-1.4-3.2-.4-4.4.5-.6 1.15-1.1 1-2.1-.2-1.4.6-2.7 2.5-2.7z", [[12, 9], [58, 9]], { tf: "translate(-3.6 -4.6) scale(1.3)" }), p("M12 7.6V2.6"), dot(12, 2, 1, { accent: true }), p("M9.8 13.4v2.4M14.2 13.4v2.4")],
    "flute": [rc(2.5, 10.3, 19, 3.4, 1.7, [[14, 10], [64, 10]]), dot(6, 12, 0.8, { accent: true }), dot(10.5, 12, 0.8), dot(14, 12, 0.8), dot(17.5, 12, 0.8)],
    "clarinet": [rc(10.2, 2.5, 3.6, 13.5, 1.2, [[16, 11], [64, 11]]), p("M8.7 21c.3-1.9 1.6-3.1 3.3-3.1s3 1.2 3.3 3.1", null, { accent: true }), dot(12, 6.5, 0.8), dot(12, 9.5, 0.8), dot(12, 12.5, 0.8)],
    "saxophone": [p("M4 5h2.3c.9 0 1.2-.4 1.6-.9.5-.7 1.6-.4 1.6.5v13a4.15 4.15 0 0 0 8.3 0V12.2l2.8-2.8L14.6 11.1v6.6", [[20, 8], [58, 8]]), dot(11.5, 9, 1, { accent: true }), dot(11.5, 12, 1, { accent: true })],
    "trumpet": [p("M2.5 9.5h10.5", [[28, 18]]), p("M13 9.5c3.5-.4 5.5-2.4 8.5-2.9v6.8c-3-.5-5-2.5-8.5-2.9z", [[15, 10]]), p("M6 9.5v5M8.75 9.5v5M11.5 9.5v5", null, { accent: true }), p("M6 14.5h5.5")],
    "trombone": [p("M4.5 13H4.25a1.75 1.75 0 1 1 0-3.5H15.5", [[55, 12]]), p("M4.5 13h9.5", [[18, 14]]), p("M15.5 9.5c2.3-.5 3.8-2.3 6-2.8v10.6c-2.2-.5-3.7-2.3-6-2.8z", [[15, 10]], { accent: true }), p("M14 13v-3.5")],
    "french-horn": [c(12, 13, 7, [[14, 10], [60, 10]]), c(12, 13, 2.4, [[22, 18]], { accent: true }), p("M17 17.8 20.75 21.5"), p("M9.5 6.7 8 3")],
    "tuba": [p("M7.25 6.5V15a4.75 4.75 0 0 0 9.5 0V6.5", [[18, 10], [64, 10]]), p("M5.75 6.5c0-1.7 2.8-3 6.25-3s6.25 1.3 6.25 3", null, { accent: true }), dot(12, 13.5, 1), dot(12, 16.5, 1)],
    "harmonica": [rc(3, 9, 18, 6, 1.5, [[14, 10], [64, 10]]), p("M7.5 9v6M12 9v6M16.5 9v6", null, { accent: true })],
    "accordion": [rc(3, 4, 4.6, 16, 1.4, [[16, 11]]), rc(16.4, 4, 4.6, 16, 1.4, [[64, 11]]), p("M9.5 4.75v14.5M12 4.75v14.5M14.5 4.75v14.5"), dot(5.3, 8, 0.8, { accent: true }), dot(5.3, 11.5, 0.8, { accent: true }), p("M18.7 8v7")],
    "banjo": [c(12, 14.5, 6, [[12, 9], [58, 9]]), dot(12, 14.5, 1.3, { accent: true }), p("M12 8.5V2.5", [[30, 24]]), p("M10 4h4")],
    "mandolin": [p("M12 8.7c3.3 0 5.4 2.4 5.4 5.4a5.4 5.4 0 0 1-10.8 0c0-3 2.1-5.4 5.4-5.4z", [[12, 9], [58, 9]]), dot(12, 14.4, 1.4, { accent: true }), p("M12 8.7V2.5", [[30, 24]]), p("M10.1 3.6h3.8")],
    "ukulele": [p("M12 9.5c2 0 2.9 1.3 2.6 2.7-.2 1.1.5 1.6 1.2 2.3 1.3 1.3 1.2 3.6-.4 5a5.4 5.4 0 0 1-6.8 0c-1.6-1.4-1.7-3.7-.4-5 .7-.7 1.4-1.2 1.2-2.3-.3-1.4.6-2.7 2.6-2.7z", [[12, 9], [58, 9]], { tf: "translate(2.64 3.8) scale(0.78)" }), dot(12, 16, 1.15, { accent: true }), p("M12 11.2V4.6"), p("M10.4 5.4h3.2")],
    "harp": [p("M6 21.5V6c0-1.9 1.3-3.2 3.2-3.2 3 0 6.4 1.9 8 5.2.9 1.9 1.3 4.2 1.3 6.5v7", [[14, 9], [60, 9]]), p("M4.5 21.5h15.5"), p("M10 21.5V5.2M13.5 21.5V7.4M17 21.5V10.6", null, { accent: true })],
    "percussion": [p("M12 4.5 19.5 19H4.5z", [[16, 10], [62, 10]]), p("M12 4.5V2.5"), p("M17.5 3.5l-3.2 6", null, { accent: true })],
    "djembe": [p("M6 6c0-1.4 2.7-2.5 6-2.5s6 1.1 6 2.5", null, { accent: true }), p("M6 6c.4 2.9 2.4 4.7 2.9 6.9.4 1.7.2 3.4-.7 5L7 20.5h10l-1.2-2.6c-.9-1.6-1.1-3.3-.7-5 .5-2.2 2.5-4 2.9-6.9", [[14, 9], [60, 9]])],
    "cajon": [rc(5.5, 3.5, 13, 17.5, 2, [[13, 9], [62, 9]]), c(12, 15, 2.5, [[25, 20]], { accent: true }), dot(8, 6, 0.7), dot(16, 6, 0.7)],
    "turntables": [rc(2.5, 5.5, 19, 13, 2, [[13, 9], [62, 9]]), c(9.5, 12, 4, [[22, 16]]), dot(9.5, 12, 1.1, { accent: true }), p("M17.5 8.5v4"), dot(17.5, 8.5, 1.1)],
    "sampler": [rc(3.5, 5, 17, 14, 2, [[13, 9], [62, 9]]), p("M6.5 12.5H8l1.5-3.5 2.3 7 1.7-3.5h4", null, { accent: true })],
    "dj": [c(7.6, 12, 4.9, [[14, 10], [60, 10]]), dot(7.6, 12, 1.1, { accent: true }), c(16.4, 12, 4.9, [[64, 10]]), dot(16.4, 12, 1.1, { accent: true })],
    "producer": [p("M6 3.5v3M6 10.5V20.5M12 3.5V13M12 17v3.5M18 3.5V5M18 9v11.5"), c(6, 8.5, 2, [[20, 22]], { accent: true }), c(12, 15, 2, [[20, 22]]), c(18, 7, 2, [[20, 22]])],
    "sound-engineer": [c(12, 12, 7.5, [[14, 10], [60, 10]]), p("M12 12l3.7-3.7", null, { accent: true }), dot(5.4, 18.6, 0.7), dot(12, 21.4, 0.7), dot(18.6, 18.6, 0.7)],
    "backing-vocals": [rc(6.5, 2.5, 5.5, 10.5, 2.75, [[16, 11]]), p("M3.5 10.5a5.75 5.75 0 0 0 11.5 0", [[42, 14]]), p("M9.25 16.75V19.5"), p("M6 19.5h6.5"), p("M17 7a5.5 5.5 0 0 1 0 7", null, { accent: true }), p("M20 4.5a10 10 0 0 1 0 12")],
    "beatbox": [p("M4 9.5v5", null, { accent: true }), p("M8 6.5v11"), p("M12 3.5v17", [[35, 16]]), p("M16 6.5v11"), p("M20 9.5v5", null, { accent: true })],
    "mc-rap": [c(16.3, 7.7, 4.1, [[14, 10], [60, 10]]), p("M13.4 10.6 4.6 19.4"), p("M4 21.5l1.8-1.8"), p("M15 5 19 9M16.9 4.9 19.1 7.1", null, { accent: true })],
    "songwriter": [p("M17.2 2.9a2 2 0 0 1 2.9 2.9L8.9 17 4.5 18l1.1-4.4z", [[16, 10]]), c(16.6, 19.4, 1.9, [[24, 16]], { accent: true }), p("M18.5 19.4v-4.8l3-.8", null, { accent: true })],
    "composer": [p("M3 7.5h18", [[42, 14]]), p("M3 12h18", [[10, 12]]), p("M3 16.5h18", [[62, 14]]), dot(14.8, 11.9, 1.7, { accent: true }), p("M16.6 11.9V5.2", null, { accent: true })],
    "beatmaker": [rc(3.5, 3.5, 17, 17, 2.5, [[13, 9], [62, 9]]), rc(6.9, 6.9, 3.9, 3.9, 1), rc(13.2, 6.9, 3.9, 3.9, 1, null, { accent: true }), rc(6.9, 13.2, 3.9, 3.9, 1, null, { accent: true }), rc(13.2, 13.2, 3.9, 3.9, 1)],
    "arranger": [rc(3, 4.5, 10.5, 4.4, 1.4, [[16, 12]]), rc(7.5, 9.8, 13.5, 4.4, 1.4, [[62, 12]], { accent: true }), rc(3, 15.1, 8, 4.4, 1.4, [[40, 12]])],
    "conductor": [p("M4.5 19.5 18 6", [[36, 16]]), dot(4.2, 19.8, 1.15), p("M14.5 3c2.9.6 5.4 3.1 6 6", null, { accent: true })],
    "music-teacher": [p("M3.5 6c2.6-1.1 5.4-1 8.5.9 3.1-1.9 5.9-2 8.5-.9v12.4c-2.6-1.1-5.4-1-8.5.9-3.1-1.9-5.9-2-8.5-.9z", [[12, 8], [60, 8]]), p("M12 6.9v12.4", [[38, 24]], { accent: true })],
    "bayan": [rc(3, 4, 4.6, 16, 1.4, [[16, 11]]), rc(16.4, 4, 4.6, 16, 1.4, [[64, 11]]), p("M9.5 4.75v14.5M12 4.75v14.5M14.5 4.75v14.5"), dot(18.7, 7.5, 0.75, { accent: true }), dot(18.7, 10.5, 0.75, { accent: true }), dot(18.7, 13.5, 0.75, { accent: true }), dot(5.3, 9, 0.75), dot(5.3, 12, 0.75)],
    "balalaika": [p("M12 8.5 17.75 19a1 1 0 0 1-.9 1.5H7.15a1 1 0 0 1-.9-1.5z", [[14, 10], [62, 10]]), p("M12 8.5V2.5", [[30, 24]]), dot(12, 15.5, 1.2, { accent: true })],
    "domra": [c(12, 15, 5.2, [[12, 9], [58, 9]]), c(12, 15, 1.6, [[25, 20]], { accent: true }), p("M12 9.8V2.5", [[30, 24]]), p("M10.3 3.4h3.4")],
    "gusli": [p("M4 7h16l-2.6 10.5H6.6z", [[14, 10], [62, 10]]), p("M9.3 9.5v5.5M12 9.5v5.5M14.7 9.5v5.5", null, { accent: true })],
    "duduk": [rc(10.5, 4, 3, 16.5, 1.5, [[16, 11], [64, 11]]), p("M10.9 2.4h2.2", null, { accent: true }), p("M12 2.4V4"), dot(12, 8.5, 0.75), dot(12, 11.5, 0.75), dot(12, 14.5, 0.75)],
    "bagpipes": [c(12, 13.2, 4.7, [[14, 10], [60, 10]]), p("M10.3 8.9 8.4 3M12.8 8.7l.8-6M15 9.9 18.6 5", null, { accent: true }), p("M13.8 17.6 16 21.75")],
    "jaw-harp": [p("M8 17.5V11c0-4 1.6-6.5 4-6.5s4 2.5 4 6.5v6.5", [[16, 10], [64, 10]]), p("M8 11.5h8", [[40, 20]]), p("M12 11.5V21", null, { accent: true })],
    "sitar": [c(7.3, 17, 4.4, [[12, 9], [58, 9]]), p("M10.4 13.9 20.6 3.7", [[35, 20]]), p("M18.2 2.5l3.3 3.3"), dot(7.3, 17, 1.2, { accent: true })],
    "kalimba": [rc(5, 4.5, 14, 17, 3, [[13, 9], [62, 9]]), p("M9.2 4.9v5.6M12 4.9v7.2M14.8 4.9v5.6", null, { accent: true }), c(12, 16.6, 1.7, [[25, 18]])],
    "handpan": [c(12, 12, 8.7, [[13, 9], [62, 9]]), dot(12, 12, 1.5, { accent: true }), dot(12, 6.9, 0.85), dot(16.4, 9.45, 0.85), dot(16.4, 14.55, 0.85), dot(12, 17.1, 0.85), dot(7.6, 14.55, 0.85), dot(7.6, 9.45, 0.85)],
    "didgeridoo": [p("M3.5 20.5 18 3.5", [[36, 16]]), p("M6.8 22 20.5 5.9", [[16, 12]]), p("M10.4 13.2l2.3 2M14.6 8.3l2.3 2", null, { accent: true })],
    "oboe": [rc(10.7, 4.2, 2.6, 13, 1.1, [[16, 11], [64, 11]]), p("M12 4.2V2", null, { accent: true }), p("M9.6 20.7c.2-1.6 1.2-2.6 2.4-2.6s2.2 1 2.4 2.6"), dot(12, 8, 0.7), dot(12, 11, 0.7), dot(12, 14, 0.7)],
    "bassoon": [rc(9.4, 2.5, 3.4, 19, 1.7, [[16, 11], [64, 11]]), p("M12.8 8c2.5 0 4.7-1 5.7-3.2", null, { accent: true }), dot(11.1, 12, 0.75), dot(11.1, 15, 0.75)],
    "piccolo": [rc(5.5, 10.6, 13, 2.8, 1.4, [[14, 10], [64, 10]]), dot(8.5, 12, 0.75, { accent: true }), dot(12, 12, 0.75), dot(15, 12, 0.75)],
    "recorder": [rc(9.9, 2.5, 4.2, 17, 2.1, [[16, 11], [64, 11]]), p("M9.9 6.4h4.2", null, { accent: true }), dot(12, 10.5, 0.8), dot(12, 13.5, 0.8), dot(12, 16.5, 0.8)],
    "conga": [p("M7 5.2 8.1 18.6c.1 1.4 1.8 2.4 3.9 2.4s3.8-1 3.9-2.4L17 5.2", [[14, 10], [62, 10]]), p("M7 5.2c0-1.3 2.2-2.3 5-2.3s5 1 5 2.3", null, { accent: true }), p("M7.5 10.5h9", [[40, 20]])],
    "bongo": [c(8, 13, 4.8, [[12, 9], [58, 9]]), c(17.3, 14, 3.4, [[64, 12]], { accent: true })],
    "xylophone": [rc(3.1, 4, 3.4, 16, 1.7, [[16, 11]]), rc(7.8, 5.8, 3.4, 12.4, 1.7, [[62, 11]]), rc(12.5, 7.6, 3.4, 8.8, 1.7, [[16, 11]], { accent: true }), rc(17.2, 9.4, 3.4, 5.2, 1.7, [[62, 11]])],
    "vibraphone": [rc(4, 4.5, 16, 3.4, 1.7, [[16, 11]]), rc(5.7, 10.3, 12.6, 3.4, 1.7, [[62, 11]], { accent: true }), rc(7.4, 16.1, 9.2, 3.4, 1.7, [[16, 11]])],
    "marimba": [p("M3 6h18l-2.5 12h-13z", [[14, 10], [62, 10]]), p("M8.2 6.6 9.4 17.4M12 6.6v10.8M15.8 6.6l-1.2 10.8", null, { accent: true })],
    "timpani": [p("M3.75 9.5h16.5l-1.3 6.2c-.6 2.9-3.1 4.8-6.95 4.8s-6.35-1.9-6.95-4.8z", [[14, 10], [62, 10]]), p("M14.5 7 18.7 2.8", null, { accent: true }), dot(19.4, 2.2, 1.15, { accent: true })],
    "other": [c(12, 12, 9, [[13, 9], [62, 9]]), dot(7.8, 12, 1.1), dot(12, 12, 1.1, { accent: true }), dot(16.2, 12, 1.1)],

    // ── creators and services ──
    "hosting": [c(12, 6.4, 3.5, [[18, 13]]), p("M12 9.9V19", [[45, 18]]), p("M8 21.5h8"), dot(12, 6.4, 1.1, { accent: true })],
    "catering": [p("M4 15.5c0-4.4 3.6-8 8-8s8 3.6 8 8", [[14, 10], [58, 10]]), p("M2.5 15.5h19", [[42, 16]]), dot(12, 5.4, 1.15, { accent: true })],
    "transport-logistics": [rc(2.5, 6.5, 12, 9.5, 1.5, [[13, 9], [62, 9]]), p("M14.5 9.5h3.4a1 1 0 0 1 .8.4l2.5 3.1a1 1 0 0 1 .3.6v2.4a.5.5 0 0 1-.5.5h-1.6", [[40, 14]]), c(7, 17.6, 1.9, [[25, 18]], { accent: true }), c(17, 17.6, 1.9, [[25, 18]], { accent: true })],
    "legal-consulting": [p("M12 3.5V17", [[45, 16]]), p("M8.25 20.5h7.5"), p("M5.5 6.5h13", [[40, 18]]), p("M5.5 6.5 3.1 11.5M5.5 6.5l2.4 5"), p("M2.75 11.5a2.75 2.75 0 0 0 5.5 0", null, { accent: true }), p("M18.5 6.5l-2.4 5M18.5 6.5l2.4 5"), p("M15.75 11.5a2.75 2.75 0 0 0 5.5 0", null, { accent: true })],
    "security": [p("M12 2.5 4.5 5.5v6c0 5 3.5 8 7.5 10 4-2 7.5-5 7.5-10v-6z", [[13, 9], [60, 9]]), dot(12, 10, 1.5, { accent: true }), p("M12 11.5v3.5", null, { accent: true })],
    "photographer": [p("M9.2 4.5 7.5 7H4.5A1.5 1.5 0 0 0 3 8.5v9A1.5 1.5 0 0 0 4.5 19h15a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 19.5 7h-3l-1.7-2.5z", [[10, 8], [58, 8]]), c(12, 12.7, 4.1, [[20, 16]], { accent: true }), c(12, 12.7, 1.5), dot(18.1, 9.4, 0.8)],
    "videographer": [c(7, 5.7, 2.5, [[22, 18]]), c(12.6, 5.7, 2.5, [[64, 18]]), rc(3, 8.2, 12.5, 9.3, 2, [[13, 9], [62, 9]]), p("m20.75 9.5-5.25 2.6v1.8l5.25 2.6z", null, { accent: true })],
    "recording": [c(12, 12, 8.5, [[13, 9], [62, 9]]), dot(12, 12, 3.2, { accent: true })],
    "mixing": [rc(3.5, 4, 17, 16, 2, [[13, 9], [62, 9]]), p("M8 7.5v9M12 7.5v9M16 7.5v9"), p("M6.6 10.5h2.8M10.6 13.8h2.8M14.6 9.2h2.8", null, { accent: true })],
    "mastering": [p("M2.5 12c1.6-4.2 3.2-4.2 4.8 0s3.2 4.2 4.8 0 3.2-4.2 4.8 0 3.1 4.1 4.6.3", [[16, 10], [60, 10]]), dot(20, 5, 1.15, { accent: true })],
    "rehearsal": [p("M10 3.5h4l3 16.5H7z", [[14, 10], [62, 10]]), p("M8 15.5h8", [[40, 20]]), p("M12 15.5 16.4 6.6", null, { accent: true }), dot(16.8, 5.6, 1.05, { accent: true })],
    "booking": [rc(3, 5, 18, 16, 2, [[12, 9], [62, 9]]), p("M3 10h18", [[40, 20]]), p("M8 3v4M16 3v4"), p("M9 15.3l2 2 4-4.3", null, { accent: true })],
    "distribution": [c(12, 4.5, 2.1, [[22, 18]], { accent: true }), c(5, 18.5, 2.1, [[22, 18]]), c(19, 18.5, 2.1, [[22, 18]]), p("M12 6.6v4.9M10.7 13.2 6.3 16.9M13.3 13.2l4.4 3.7")],
    "promotion": [p("M19 4.5 6.5 8.7H5a1.5 1.5 0 0 0-1.5 1.5v3.6A1.5 1.5 0 0 0 5 15.3h1.5L19 19.5z", [[14, 9], [60, 9]]), p("M8 15.6 9.4 20.5", null, { accent: true }), p("M21.5 9.75v4.5")],
    "lighting": [rc(8.5, 2.5, 7, 4.5, 1.5, [[16, 12]]), p("M9.5 7 5.5 18.5M14.5 7l4 11.5", [[55, 20]]), p("M5 19c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5", null, { accent: true })],
    "equipment-rental": [rc(3.5, 5.5, 17, 13.5, 2, [[13, 9], [62, 9]]), p("M9.5 5.5V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1"), c(12, 12.5, 3.3, [[22, 18]], { accent: true }), dot(6.2, 8.2, 0.7), dot(17.8, 8.2, 0.7)],
    "artwork-design": [p("M12 21.5a9.5 9.5 0 1 1 9.5-9.5c0 2.1-1.6 3.2-3.2 3.2h-2.1a2.1 2.1 0 0 0-1.6 3.6c.7.8.3 2.7-2.6 2.7z", [[13, 9], [60, 9]]), dot(7.8, 10.2, 1.15), dot(12, 7.6, 1.15, { accent: true }), dot(16.2, 10.2, 1.15)],
    "merch-production": [p("M8.5 3.5c0 1.9 1.6 3.2 3.5 3.2s3.5-1.3 3.5-3.2L20.5 6l-2 4-2-.8v11.3h-9V9.2l-2 .8-2-4z", [[14, 9], [60, 9]])],
    "livestream": [dot(12, 12, 1.7, { accent: true }), p("M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7", null, { accent: true }), p("M5.6 18.4a9 9 0 0 1 0-12.8", [[40, 22]]), p("M18.4 5.6a9 9 0 0 1 0 12.8", [[40, 22]])],

    // ── UI from Ansamblist ──
    "heart": [p("M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z", [[9, 8], [55, 8]], { accent: true })],
    "comment": [p("M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8z", [[10, 9], [58, 9]])],
    "share": [c(18, 5, 2.6, [[18, 20]]), c(6, 12, 2.6, [[18, 20]], { accent: true }), c(18, 19, 2.6, [[18, 20]]), p("M8.4 10.8l7.2-4.2M8.4 13.2l7.2 4.2")],
    "bookmark": [p("M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z", [[9, 9], [52, 9]])],
    "map-pin": [p("M12 22s8-7 8-13a8 8 0 1 0-16 0c0 6 8 13 8 13Z", [[12, 9], [58, 9]]), c(12, 9, 3, null, { accent: true })],
    "ticket": [p("M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z", [[12, 8], [58, 8]]), p("M13 7.5v2M13 11v2M13 14.5v2", null, { accent: true })],
    "camera": [p("M9.2 4.5 7.5 7H4.5A1.5 1.5 0 0 0 3 8.5v9A1.5 1.5 0 0 0 4.5 19h15a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 19.5 7h-3l-1.7-2.5z", [[10, 8], [58, 8]]), c(12, 12.7, 3.4, [[20, 16]], { accent: true })],
    "rotate": [rc(3.5, 10, 10.5, 10.5, 2, [[13, 9], [62, 9]]), p("M9 5.5h6a4.5 4.5 0 0 1 4.5 4.5v6.5", [[42, 14]]), p("M17 14 19.5 16.5 22 14", null, { accent: true })],
    "slash": [p("M15.5 4.5 8.5 19.5", [[42, 18]])],
    "post": [rc(3.5, 3.5, 17, 17, 2.5, [[13, 9], [62, 9]]), dot(7.7, 8.1, 1.35, { accent: true }), p("M11.2 8.1h6.3"), p("M7 12.9h10M7 16.4h6.5")],
    "headphones": [p("M4 15.5v-3.3a8 8 0 0 1 16 0v3.3", [[40, 16]]), rc(3.25, 14.5, 3.5, 6.5, 1.75, [[20, 14]], { accent: true }), rc(17.25, 14.5, 3.5, 6.5, 1.75, [[20, 14]])],
    "grid": [rc(3, 3, 7.5, 9.5, 1.8, [[15, 12]]), rc(13.5, 3, 7.5, 5.5, 1.8, null, { accent: true }), rc(13.5, 11.5, 7.5, 9.5, 1.8, [[60, 12]]), rc(3, 15.5, 7.5, 5.5, 1.8, [[15, 12]])],
    "bolt": [p("M12.7 2.5 4.5 13.5h6.3l-1.5 8 8.2-11h-6.3z", [[14, 9], [58, 9]]), dot(19.2, 4.2, 1.1, { accent: true })],
    "cap": [p("M2.5 9.5 12 5l9.5 4.5L12 14z", [[12, 9], [58, 9]]), p("M6.5 11.7v4.2c0 1.5 2.5 2.6 5.5 2.6s5.5-1.1 5.5-2.6v-4.2", [[42, 14]]), p("M21.5 9.5v4.6", null, { accent: true }), dot(21.5, 15.4, 1, { accent: true })],
    "note": [c(7.9, 18.2, 2.9, [[22, 16]], { accent: true }), p("M10.8 18.2V4.5", [[38, 18]]), p("M10.8 4.5c3.1.8 5 2.5 5 5.4")],
    "repost": [p("M17 2.5 21 6.5l-4 4", null, { accent: true }), p("M21 6.5H8a4 4 0 0 0-4 4v1", [[40, 16]]), p("M7 21.5l-4-4 4-4", null, { accent: true }), p("M3 17.5h13a4 4 0 0 0 4-4v-1", [[40, 16]])],
    "verified": [p("M12 2.5 4.5 5.5v6c0 5 3.5 8 7.5 10 4-2 7.5-5 7.5-10v-6z", [[13, 9], [60, 9]]), p("M9 11.7l2 2 4-4.2", null, { accent: true })],
    "heart-active": [p("M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z", null, { activeFill: true })],
    "bookmark-active": [p("M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z", null, { activeFill: true })],
    "play-active": [p("M8 5.5v13a1 1 0 0 0 1.5.9l11-6.5a1 1 0 0 0 0-1.8l-11-6.5A1 1 0 0 0 8 5.5z", null, { activeFill: true })],
    // ─────────────────────────────────────────────────────────────────
    // September 2026 batch. Drawn for Taskless, the phone and Ansamblist;
    // one family per source task (TACET-13, 16..23).
    // ─────────────────────────────────────────────────────────────────

    // ── audio routes (TACET-13) ──
    "speaker": [rc(6.5, 2.5, 11, 19, 2.5, [[13, 9], [62, 9]]), c(12, 15, 3.6, [[22, 16]], { accent: true }), dot(12, 7, 1.1, { accent: true })],
    "receiver": [p("M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0", [[14, 9], [60, 9]]), p("M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4", null, { accent: true })],
    "bluetooth": [p("M12 2v20", [[45, 14]]), p("M7 7l10 10-5 5M7 17 17 7l-5-5", null, { accent: true })],

    // ── calls and volume (TACET-16) ──
    "phone-hang-up": [p("M2.6 14.4a1.6 1.6 0 0 1 .1-2.3A13.5 13.5 0 0 1 12 8.5a13.5 13.5 0 0 1 9.3 3.6 1.6 1.6 0 0 1 .1 2.3l-1.6 1.9a1.6 1.6 0 0 1-2 .3l-2.3-1.4a1.6 1.6 0 0 1-.8-1.7l.2-1.3a9 9 0 0 0-5.8 0l.2 1.3a1.6 1.6 0 0 1-.8 1.7l-2.3 1.4a1.6 1.6 0 0 1-2-.3z", [[13, 9], [62, 9]])],
    "switch-camera": [p("M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5", [[42, 14]]), p("M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5", [[42, 14]]), c(12, 12, 3, [[22, 16]], { accent: true }), p("m18 22-3-3 3-3", null, { accent: true }), p("m6 2 3 3-3 3", null, { accent: true })],
    "volume-off": [p("M11 5 6.5 9H3v6h3.5L11 19z", [[14, 9], [58, 9]]), p("M20 4 4 20", [[42, 16]], { accent: true })],
    "volume-low": [p("M11 5 6.5 9H3v6h3.5L11 19z", [[14, 9], [58, 9]]), p("M15.5 8.5a5 5 0 0 1 0 7", null, { accent: true })],

    // ── shield states (TACET-17) ──
    "shield-off": [p("M12 2.5 4.5 5.5v6c0 5 3.5 8 7.5 10 4-2 7.5-5 7.5-10v-6z", [[13, 9], [60, 9]]), p("M20 4 4 20", [[42, 16]], { accent: true })],
    "shield-alert": [p("M12 2.5 4.5 5.5v6c0 5 3.5 8 7.5 10 4-2 7.5-5 7.5-10v-6z", [[13, 9], [60, 9]]), p("M12 6.5v6", null, { accent: true }), dot(12, 16.2, 1.35, { accent: true })],

    // ── folders and files (TACET-18) ──
    "folder": [p("M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z", [[13, 9], [58, 9]])],
    "file-code": [p(FB, [[13, 9], [58, 9]]), p(FF, [[42, 14]]), p("m10 13-2 2 2 2", null, { accent: true }), p("m14 13 2 2-2 2", null, { accent: true })],
    "file-text": [p(FB, [[13, 9], [58, 9]]), p(FF, [[42, 14]]), p("M9 13h6"), p("M9 17h4", null, { accent: true })],
    "type": [p("M4.5 7.5V4.5h15v3", [[42, 14]]), p("M12 4.5v15", [[45, 14]]), p("M8.5 19.5h7", null, { accent: true })],

    // ── windows and actions (TACET-19) ──
    "undo": [p("M4 9h10.5a5.5 5.5 0 0 1 0 11H11", [[42, 14]]), p("M9 14 4 9l5-5", null, { accent: true })],
    "redo": [p("M20 9H9.5a5.5 5.5 0 0 0 0 11H13", [[42, 14]]), p("M15 14l5-5-5-5", null, { accent: true })],
    "maximize": [p("M21 3l-7 7", [[42, 16]]), p("M3 21l7-7", [[42, 16]]), p("M15 3h6v6", null, { accent: true }), p("M9 21H3v-6", null, { accent: true })],
    "minimize": [p("M14 10l7-7", [[42, 16]]), p("M3 21l7-7", [[42, 16]]), p("M20 10h-6V4", null, { accent: true }), p("M4 14h6v6", null, { accent: true })],
    "panel-left": [rc(3, 4, 18, 16, 2, [[13, 9], [62, 9]]), p("M9 4v16", [[45, 14]], { accent: true })],
    "panel-right": [rc(3, 4, 18, 16, 2, [[13, 9], [62, 9]]), p("M15 4v16", [[45, 14]], { accent: true })],
    "chevrons-down-up": [p("m7 20 5-5 5 5", [[42, 14]]), p("m7 4 5 5 5-5", [[42, 14]])],
    "arrow-down": [p("M12 5v14", [[30, 18]]), p("M12 19 6 13M12 19l6-6", null, { accent: true })],
    // dashArray rather than gaps: with gaps the solid variant would turn it into `circle`.
    "circle-dashed": [c(12, 12, 8.5, null, { dashArray: "7 5.5" })],

    // ── sections and feed (TACET-20) ──
    "gantt": [p("M3 3v16a2 2 0 0 0 2 2h16", [[42, 14]]), p("M8 7h6"), p("M11 11.5h7", null, { accent: true }), p("M6 16h6")],
    "bar-chart": [p("M3 3v16a2 2 0 0 0 2 2h16", [[42, 14]]), p("M8 17v-3"), p("M13 17V6", null, { accent: true }), p("M18 17v-7")],
    "flame": [p("M12 3c.5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3", [[40, 14]]), p("M6 12a2.5 2.5 0 0 0 2.5 2.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6", null, { accent: true })],
    "trophy": [p("M18 2.5H6v6.5a6 6 0 0 0 12 0z", [[13, 9], [62, 9]]), p("M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18"), p("M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 21.5M14 14.7V17c0 .6.5 1 1 1.2 1.1.6 2 2 2 3.3"), p("M4 21.5h16", null, { accent: true })],
    "alarm-clock": [c(12, 13, 7.5, [[13, 9], [62, 9]]), p("M12 9.5v3.5l2.3 1.5", null, { accent: true }), p("M5.5 3.5 2.5 6M18.5 3.5l3 2.5"), p("M6 19.5 4.5 21.5M18 19.5l1.5 2")],

    // ── editor headings (TACET-21) ──
    "heading-4": [p("M4 6v12", [[45, 14]]), p("M12 6v12", [[45, 14]]), p("M4 12h8", [[52, 14]], { accent: true }), p("M19.82 18V9.76L15.78 14.8C15.57 15.06 15.68 15.27 15.99 15.27H21.24", null, { accent: true })],
    "heading-5": [p("M4 6v12", [[45, 14]]), p("M12 6v12", [[45, 14]]), p("M4 12h8", [[52, 14]], { accent: true }), p("M20.61 9.6H16.83C16.57 9.6 16.46 9.76 16.41 10.02L16.15 12.96C16.73 12.59 17.41 12.44 18.14 12.44C19.77 12.44 20.93 13.64 20.93 15.22C20.93 16.85 19.72 18 18.14 18C17.15 18 16.25 17.58 15.62 16.9", null, { accent: true })],
    "heading-6": [p("M4 6v12", [[45, 14]]), p("M12 6v12", [[45, 14]]), p("M4 12h8", [[52, 14]], { accent: true }), p("M20.4 10.44C19.88 9.92 19.19 9.6 18.46 9.6C16.83 9.6 15.68 11.49 15.68 15.38C15.68 16.82 16.85 18 18.3 18C19.75 18 20.93 16.82 20.93 15.38C20.93 13.93 19.75 12.75 18.3 12.75C17.99 12.75 17.65 12.8 17.33 12.9", null, { accent: true })],

    // ── people and devices (TACET-22) ──
    "qr-code": [rc(3, 3, 6, 6, 1.2, [[15, 12]]), rc(15, 3, 6, 6, 1.2, [[15, 12]]), rc(3, 15, 6, 6, 1.2, [[15, 12]]), dot(6, 6, 1), dot(18, 6, 1), dot(6, 18, 1), rc(14.5, 14.5, 3.5, 3.5, 0.8, null, { accent: true }), p("M21 14.5v3.5M21 21h-3.5M14.5 21v-1", null, { accent: true })],
    "user-minus": [c(9, 7.5, 4, [[15, 14]]), p("M2.5 20.5v-1a5.5 5.5 0 0 1 5.5-5.5h2", [[42, 14]]), p("M14.5 16h6", null, { accent: true })],
    "tablet": [rc(2, 4, 20, 16, 2.5, [[13, 9], [62, 9]]), dot(19, 12, 1, { accent: true })],
    "terminal": [rc(3, 4, 18, 16, 2, [[13, 9], [62, 9]]), p("M7 9l3 3-3 3", null, { accent: true }), p("M12 15h5")],
    "signal": [p("M4 20.5v-2", null, { accent: true }), p("M9 20.5v-5", null, { accent: true }), p("M14 20.5v-9", null, { accent: true }), p("M19 20.5v-14", null, { accent: true })],
    "signal-off": [p("M4 20.5v-2"), p("M9 20.5v-5"), p("M14 20.5v-9"), p("M19 20.5v-14"), p("M3.5 3.5 8.5 8.5M8.5 3.5 3.5 8.5", null, { accent: true })],

    // ── money and player (TACET-23) ──
    "credit-card": [rc(2, 5, 20, 14, 2, [[13, 9], [62, 9]]), p("M2 10h20", [[42, 16]], { accent: true }), p("M6 15h4")],
    "wallet": [p("M17 9.5v-4H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2H5a2 2 0 0 1-2-2", [[13, 9], [60, 9]]), dot(17.2, 15, 1.2, { accent: true })],
    "skip-back": [p("M19 5.5v13a1 1 0 0 1-1.5.9l-9-6.5a1 1 0 0 1 0-1.8l9-6.5A1 1 0 0 1 19 5.5z", [[14, 10], [62, 10]]), p("M5 5.5v13", null, { accent: true })],
    "skip-forward": [p("M5 5.5v13a1 1 0 0 0 1.5.9l9-6.5a1 1 0 0 0 0-1.8l-9-6.5A1 1 0 0 0 5 5.5z", [[14, 10], [62, 10]]), p("M19 5.5v13", null, { accent: true })],
    "repeat": [p("M5 17.5V8a2 2 0 0 1 2-2h11", [[40, 16]]), p("m15 3 3 3-3 3", null, { accent: true }), p("M19 6.5V16a2 2 0 0 1-2 2H6", [[40, 16]]), p("m9 15-3 3 3 3", null, { accent: true })],
    "shuffle": [p("M2.5 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7h5", [[42, 14]]), p("M18 2.5 21.5 6 18 9.5", null, { accent: true }), p("M2.5 6h1.9c1.5 0 2.9.9 3.6 2.2"), p("M21.6 18h-5.4c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"), p("M18 14.5 21.5 18 18 21.5", null, { accent: true })],

    // ── base interface glyphs (TACET-25) ──
    "cog": [p("M10.6 2.5h2.8l.5 2.3 1.6.7 2-1.3 2 2-1.3 2 .7 1.6 2.3.5v2.8l-2.3.5-.7 1.6 1.3 2-2 2-2-1.3-1.6.7-.5 2.3h-2.8l-.5-2.3-1.6-.7-2 1.3-2-2 1.3-2-.7-1.6-2.3-.5v-2.8l2.3-.5.7-1.6-1.3-2 2-2 2 1.3 1.6-.7z", [[12, 6], [62, 6]]), c(12, 12, 3, [[22, 16]], { accent: true })],
    "printer": [rc(2.5, 8, 19, 8, 2, [[13, 9], [62, 9]]), p("M7 8V3.5h10V8", [[45, 14]]), rc(7, 14.5, 10, 6, 1, null, { accent: true })],
    "clipboard": [p("M9 4.5H6.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2H15", [[13, 9], [60, 9]]), rc(9, 2.5, 6, 4, 1.4, null, { accent: true })],
    "save": [p("M4.5 3.5h11L20.5 8.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5a1.5 1.5 0 0 1 1-1.5z", [[13, 9], [60, 9]]), p("M8 3.5v4.5h6V3.5", [[45, 14]]), rc(8, 13.5, 8, 7, 1, null, { accent: true })],
    "sort": [p("M4 6.5h12"), p("M4 12h8"), p("M4 17.5h4"), p("M19 8v11", [[45, 14]], { accent: true }), p("M16.5 16.5 19 19l2.5-2.5", null, { accent: true })],
    "move": [p("M12 3.5v17", [[44, 12]]), p("M3.5 12h17", [[44, 12]]), p("M9.5 6 12 3.5 14.5 6M9.5 18 12 20.5 14.5 18", null, { accent: true }), p("M6 9.5 3.5 12 6 14.5M18 9.5 20.5 12 18 14.5", null, { accent: true })],
    "unlock": [rc(4, 11, 16, 10, 2, [[16, 11], [64, 11]]), p("M8 11V7a4 4 0 0 1 7.5-1.9", [[42, 14]]), dot(12, 16, 1.4, { accent: true })],
    "scissors": [p("M8.2 15.8 18.5 4", [[42, 14]]), p("M15.8 15.8 5.5 4", [[42, 14]]), c(6.5, 18, 2.8, [[20, 16]], { accent: true }), c(17.5, 18, 2.8, [[20, 16]], { accent: true })],
    // ── AI generation (TACET-73) ──
    // The clapper's arm is the accent: it is what tells a film studio from a
    // camera in a call (`video`). Hinged at the body's top-left corner, so the
    // draw-in reads as the clap.
    "clapperboard": [p("M3 10h18v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18z", [[13, 9], [62, 9]]), p("M3 10 20 6.5l-.65-3.13-17 3.5z", null, { accent: true }), p("m7.76 9.02.73-3.41", null, { accent: true }), p("m12.86 7.97.73-3.41", null, { accent: true })],
    // Filled like the bars of `pause` and of the same area (2 × 4×14 ≈ 10.5²),
    // with their corner radius, so the pair reads as one transport.
    "stop": [rc(6.75, 6.75, 10.5, 10.5, 1.3, null, { activeFill: true })],

    // ── subscriptions and backups (TACET-74) ──
    // Letters rather than a metaphor: "AI" is read at 14px, where a brain or a
    // chip turns into a blot. The frame is a square, not a wide badge, so the
    // glyph stands as tall as its neighbours in a column.
    "ai": [rc(3, 3, 18, 18, 4, [[13, 8], [62, 8]]), p("M7.19 15.7L10.3 8.3L13.41 15.7", null, { accent: true }), p("M8.31 13.26h3.98", null, { accent: true }), p("M16.71 8.3v7.4", null, { accent: true })],
    // The calendar's own frame without the header line: the renewal loop needs
    // that room to stay legible at 16px.
    "subscription": [rc(3, 5, 18, 16, 2, [[12, 9], [62, 9]]), p("M8 3v4M16 3v4"), p("M15.31 11.7A3.8 3.8 0 1 0 15.65 14.59", [[46, 14]], { accent: true }), p("M15.88 9.34v2.74h-2.74", null, { accent: true })],
    // The pair of `db-dump`: same cylinder, the arrow turns back instead of
    // pointing down — a copy you can return to, not data being taken out.
    "db-restore": [p("M4.5 5.5c0-1.4 3.4-2.5 7.5-2.5s7.5 1.1 7.5 2.5-3.4 2.5-7.5 2.5-7.5-1.1-7.5-2.5z", [[14, 9], [60, 9]]), p("M4.5 5.5v6c0 1 1.8 1.9 4.7 2.3", [[46, 13]]), p("M4.5 11.5v6c0 1.1 2 2.1 5.4 2.4", [[46, 13]]), p("M19.5 5.5v4.6"), p("M13.89 15.3A3.8 3.8 0 1 1 13.55 18.19", [[46, 14]], { accent: true }), p("M13.32 12.94v2.74h2.74", null, { accent: true })],

    "translate": [p("M3.5 6h9", [[50, 14]]), p("M8 4v2"), p("M10.5 6c0 4.5-2.5 7.5-6 9.5", [[42, 14]]), p("M5.5 11c1.2 2.2 3 3.8 5.5 4.8"), p("M13.7 20.5L16.53 11.59C16.68 11.12 17.32 11.12 17.47 11.59L20.3 20.5", null, { accent: true }), p("M14.99 17.14H19.01", null, { accent: true })],

    // ── digits (TACET-28) ──
    // One stroke each, in the order a hand writes the figure: the draw-in follows
    // the pen, and a transition from one digit to another has exactly one contour
    // to flow along. The first cut in each list is the one variants A and C keep.
    // 6 and 9 carry no cuts: the loop stops short of the stem by shape, because a
    // cut reaching the end of a contour leaves dashFor's 0.01 dash there as a dot.
    // 9 is 6 turned by 180° with the path reversed.
    "digit-0": [p("M12 4C9.24 4 7 7.58 7 12C7 16.42 9.24 20 12 20C14.76 20 17 16.42 17 12C17 7.58 14.76 4 12 4", [[13, 9], [62, 9]], { accentSpans: [[22, 40]] })],
    "digit-1": [p("M8.4 8.3C10.2 7.3 11.8 5.8 13 4V20", [[70, 8]], { accentSpans: [[0, 29]] })],
    "digit-2": [p("M7.2 8.3C7.4 5.8 9.5 4 12 4C14.6 4 16.8 5.9 16.8 8.4C16.8 12.2 12.8 15.3 7.5 19.7C7.17 19.97 7.3 20 7.9 20H16.8", [[26, 7]], { accentSpans: [[77, 23]] })],
    "digit-3": [p("M7.4 6.3C8.4 4.9 10 4 11.9 4C14.4 4 16.3 5.6 16.3 7.8C16.3 10 14.4 11.6 11 11.6C14.9 11.6 17.1 13.4 17.1 15.8C17.1 18.3 14.9 20 12 20C9.8 20 8 19.2 6.9 17.8", [[22, 7], [73, 7]], { accentSpans: [[0, 47]] })],
    "digit-4": [p("M14.9 20V4.3L7.2 13.9C6.8 14.4 7 14.8 7.6 14.8H17.6", [[24, 8]], { accentSpans: [[74, 26]] })],
    "digit-5": [p("M16.4 4H9.2C8.7 4 8.5 4.3 8.4 4.8L7.9 10.4C9 9.7 10.3 9.4 11.7 9.4C14.8 9.4 17 11.7 17 14.7C17 17.8 14.7 20 11.7 20C9.8 20 8.1 19.2 6.9 17.9", [[58, 8]], { accentSpans: [[0, 20]] })],
    "digit-6": [p("M16 5.6C15 4.6 13.7 4 12.3 4C9.2 4 7 7.6 7 15C7 17.76 9.24 20 12 20C14.76 20 17 17.76 17 15C17 12.24 14.76 10 12 10C11.4 10 10.76 10.1 10.15 10.29", null, { accentSpans: [[86, 14]] })],
    "digit-7": [p("M7 4H17C14.4 7.5 12.3 13 11.3 20", [[62, 9]], { accentSpans: [[0, 37]] })],
    "digit-8": [p("M12 4C9.8 4 8.2 5.5 8.2 7.6C8.2 9.7 10 10.9 12 11.6C14.5 12.4 16.4 13.8 16.4 16C16.4 18.4 14.4 20 12 20C9.6 20 7.6 18.4 7.6 16C7.6 13.8 9.5 12.4 12 11.6C14 10.9 15.8 9.7 15.8 7.6C15.8 5.5 14.2 4 12 4", [[88, 6], [56, 6]], { accentSpans: [[0, 23], [94, 6]] })],
    "digit-9": [p("M13.85 13.71C13.24 13.9 12.6 14 12 14C9.24 14 7 11.76 7 9C7 6.24 9.24 4 12 4C14.76 4 17 6.24 17 9C17 16.4 14.8 20 11.7 20C10.3 20 9 19.4 8 18.4", null, { accentSpans: [[0, 14]] })],

    // ── capitals (TACET-45) ──
    // Pen strokes in the order a hand writes the letter: the draw-in follows the
    // pen, stroke after stroke. Widths are proportional — the Text layout takes
    // each letter's own ink and adds side bearings and kerning from kerning.ts.
    // One accent per letter, on the element that tells it from its look-alikes:
    // a bar, a leg, a tail, a diacritic, or a stretch of the main stroke between
    // corners, joints and cuts. A letter is never painted whole.
    "latin-a": [p("M6.4 20L11.2 4.9C11.46 4.1 12.54 4.1 12.8 4.9L17.6 20", [[64, 7]]), p("M8.6 14.3H15.4", null, { accent: true })],
    "latin-b": [p("M7.4 4V20"), p("M7.4 4H12.3C14.5 4 16 5.5 16 7.8C16 10.1 14.5 11.6 12.2 11.6C15 11.6 16.8 13.3 16.8 15.8C16.8 18.4 15 20 12.6 20H7.4", [[30, 6]], { accentSpans: [[56, 30]] })],
    "latin-c": [p("M16.9 7.2C15.9 5.2 14.1 4 11.9 4C9 4 6.9 7.2 6.9 12C6.9 16.8 9 20 11.9 20C14.1 20 15.9 18.8 16.9 16.8", [[40, 7]], { accentSpans: [[82, 18]] })],
    "latin-d": [p("M7.4 4V20"), p("M7.4 4H10.9C14.4 4 16.9 7.3 16.9 12C16.9 16.7 14.4 20 10.9 20H7.4", [[56, 7]], { accentSpans: [[14, 32]] })],
    "latin-e": [p("M16.2 4H8.2C7.8 4 7.4 4.4 7.4 4.8V19.2C7.4 19.6 7.8 20 8.2 20H16.4", [[28, 7]]), p("M7.4 12H14.6", null, { accent: true })],
    "latin-f": [p("M16.2 4H8.2C7.8 4 7.4 4.4 7.4 4.8V20", [[62, 8]]), p("M7.4 12H14.2", null, { accent: true })],
    "latin-g": [p("M16.8 7.4C15.8 5.3 14 4 11.9 4C9 4 6.9 7.2 6.9 12C6.9 16.8 9 20 11.9 20C14.8 20 16.9 17.7 16.9 13.8V13.3C16.9 12.9 16.6 12.6 16.2 12.6H12.8", [[22, 7]], { accentSpans: [[84, 16]] })],
    "latin-h": [p("M7 4V20", [[20, 9]]), p("M17 4V20", [[64, 9]]), p("M7 12H17", null, { accent: true })],
    "latin-i": [p("M12 4V20", [[62, 9]], { accentSpans: [[0, 34]] })],
    "latin-j": [p("M15 4V15.6C15 18.1 13.4 20 11 20C9 20 7.6 18.8 7 17.1", [[30, 8]], { accentSpans: [[66, 34]] })],
    "latin-k": [p("M7.4 4V20", [[16, 11]]), p("M16.4 4L8.5 11.3C8.1 11.7 8.1 12.3 8.5 12.7L16.9 20", null, { accentSpans: [[52, 48]] })],
    "latin-l": [p("M7.6 4V19.2C7.6 19.6 8 20 8.4 20H16.4", [[34, 8]], { accentSpans: [[80, 20]] })],
    "latin-m": [p("M5.4 20V5.3C5.4 4.3 6.6 3.9 7.2 4.7L12 11.9L16.8 4.7C17.4 3.9 18.6 4.3 18.6 5.3V20", [[12, 6], [83, 6]], { accentSpans: [[38, 24]] })],
    "latin-n": [p("M7 20V5.1C7 4.3 8 4 8.5 4.6L15.5 19.4C16 20 17 19.7 17 18.9V4", [[14, 6]], { accentSpans: [[36, 28]] })],
    "latin-o": [p("M12 4C8.5 4 5.8 7.6 5.8 12C5.8 16.4 8.5 20 12 20C15.5 20 18.2 16.4 18.2 12C18.2 7.6 15.5 4 12 4", [[30, 8], [80, 8]], { accentSpans: [[40, 36]] })],
    "latin-p": [p("M7.4 4V20"), p("M7.4 4H12.4C14.6 4 16.1 5.6 16.1 8.2C16.1 10.8 14.6 12.4 12.4 12.4H7.4", [[52, 8]], { accentSpans: [[8, 36]] })],
    "latin-q": [p("M12 4C8.5 4 5.8 7.6 5.8 12C5.8 16.4 8.5 20 12 20C15.5 20 18.2 16.4 18.2 12C18.2 7.6 15.5 4 12 4", [[30, 8], [80, 8]]), p("M13.8 15.6L17.6 20.4", null, { accent: true })],
    "latin-r": [p("M7.4 4V20"), p("M7.4 4H12.4C14.6 4 16.1 5.6 16.1 8C16.1 10.4 14.6 12 12.4 12H7.4", [[38, 8]]), p("M12.3 12L16.8 20", null, { accent: true })],
    "latin-s": [p("M16.3 6.9C15.4 5.1 13.8 4 11.9 4C9.4 4 7.6 5.6 7.6 7.8C7.6 10.1 9.5 11.1 12.1 11.9C14.8 12.8 16.6 14 16.6 16.3C16.6 18.5 14.6 20 12 20C9.8 20 8 18.9 7.2 17.1", [[47, 7]], { accentSpans: [[0, 20]] })],
    "latin-t": [p("M5.8 4H18.2", null, { accent: true }), p("M12 4V20", [[48, 9]])],
    "latin-u": [p("M6.8 4V13.8C6.8 17.4 9 20 12 20C15 20 17.2 17.4 17.2 13.8V4", [[18, 7]], { accentSpans: [[38, 30]] })],
    "latin-v": [p("M5.8 4L11.2 19.3C11.45 20 12.55 20 12.8 19.3L18.2 4", [[20, 7]], { accentSpans: [[42, 16]] })],
    "latin-w": [p("M4.4 4L7.5 19.1C7.7 20.1 8.9 20.1 9.2 19.2L12 10.6L14.8 19.2C15.1 20.1 16.3 20.1 16.5 19.1L19.6 4", [[20, 6], [76, 6]], { accentSpans: [[40, 20]] })],
    "latin-x": [p("M6.2 4L17.8 20", [[20, 8]]), p("M17.8 4L6.2 20", null, { accentSpans: [[55, 45]] })],
    "latin-y": [p("M5.8 4L12 12.2"), p("M18.2 4L12 12.2V20", [[20, 9]], { accentSpans: [[48, 52]] })],
    "latin-z": [p("M6.6 4H16.9C17.4 4 17.6 4.5 17.3 4.9L6.7 19.1C6.4 19.5 6.6 20 7.1 20H17.4", [[14, 6]], { accentSpans: [[80, 20]] })],
    // Cyrillic. The eleven letters shaped like Latin ones (А В Е К М Н О Р С Т Х)
    // repeat the Latin drawings under their own names; a test keeps them equal.
    "cyrillic-a": [p("M6.4 20L11.2 4.9C11.46 4.1 12.54 4.1 12.8 4.9L17.6 20", [[64, 7]]), p("M8.6 14.3H15.4", null, { accent: true })],
    "cyrillic-be": [p("M16.4 4H8.2C7.8 4 7.4 4.4 7.4 4.8V19.2C7.4 19.6 7.8 20 8.2 20H12.6C15 20 16.7 18.4 16.7 15.9C16.7 13.4 15 11.8 12.6 11.8H7.4", [[34, 7]], { accentSpans: [[0, 16]] })],
    "cyrillic-ve": [p("M7.4 4V20"), p("M7.4 4H12.3C14.5 4 16 5.5 16 7.8C16 10.1 14.5 11.6 12.2 11.6C15 11.6 16.8 13.3 16.8 15.8C16.8 18.4 15 20 12.6 20H7.4", [[30, 6]], { accentSpans: [[56, 30]] })],
    "cyrillic-ghe": [p("M16.4 4H8.2C7.8 4 7.4 4.4 7.4 4.8V20", [[62, 8]], { accentSpans: [[0, 33]] })],
    "cyrillic-de": [p("M7.3 20C9 16.9 9.5 11.4 9.5 4H16.3V20", [[36, 8]]), p("M5.6 22.4V20.7C5.6 20.3 5.9 20 6.3 20H17.7C18.1 20 18.4 20.3 18.4 20.7V22.4", null, { accent: true })],
    "cyrillic-ie": [p("M16.2 4H8.2C7.8 4 7.4 4.4 7.4 4.8V19.2C7.4 19.6 7.8 20 8.2 20H16.4", [[28, 7]]), p("M7.4 12H14.6", null, { accent: true })],
    "cyrillic-io": [p("M16.2 4H8.2C7.8 4 7.4 4.4 7.4 4.8V19.2C7.4 19.6 7.8 20 8.2 20H16.4", [[28, 7]]), p("M7.4 12H14.6"), strokeDot(9.8, 1.9, { accent: true }), strokeDot(14, 1.9, { accent: true })],
    "cyrillic-zhe": [p("M12 4V20", null, { accent: true }), p("M5.3 4L10.8 11.2C11.1 11.6 11.1 12.2 10.8 12.6L4.9 20", [[30, 9]]), p("M18.7 4L13.2 11.2C12.9 11.6 12.9 12.2 13.2 12.6L19.1 20", [[62, 9]])],
    "cyrillic-ze": [p("M8.1 5.7C8.8 4.6 9.9 4 11.2 4C12.9 4 14.1 5.1 14.1 6.8C14.1 8.6 12.9 9.9 11.1 9.9H8.7", null, { accentSpans: [[85, 15]] }), p("M11.1 9.9C14.2 9.9 16.2 12 16.2 15C16.2 17.9 14.1 20 11.5 20C9.9 20 8.5 19.4 7.6 18.2", [[52, 9]])],
    "cyrillic-i": [p("M7 4V18.9C7 19.7 8 20 8.5 19.4L15.5 4.6C16 4 17 4.3 17 5.1V20", [[14, 6]], { accentSpans: [[36, 28]] })],
    "cyrillic-short-i": [p("M7 4V18.9C7 19.7 8 20 8.5 19.4L15.5 4.6C16 4 17 4.3 17 5.1V20", [[14, 6]]), p("M9.6 1.4C10.2 2.3 11 2.8 12 2.8C13 2.8 13.8 2.3 14.4 1.4", null, { accent: true })],
    "cyrillic-ka": [p("M7.4 4V20", [[16, 11]]), p("M16.4 4L8.5 11.3C8.1 11.7 8.1 12.3 8.5 12.7L16.9 20", null, { accentSpans: [[52, 48]] })],
    "cyrillic-el": [p("M6.2 19.8C7.9 17 8.8 12 8.8 4.8C8.8 4.4 9.2 4 9.6 4H16C16.4 4 16.8 4.4 16.8 4.8V20", [[62, 7]], { accentSpans: [[0, 34]] })],
    "cyrillic-em": [p("M5.4 20V5.3C5.4 4.3 6.6 3.9 7.2 4.7L12 11.9L16.8 4.7C17.4 3.9 18.6 4.3 18.6 5.3V20", [[12, 6], [83, 6]], { accentSpans: [[38, 24]] })],
    "cyrillic-en": [p("M7 4V20", [[20, 9]]), p("M17 4V20", [[64, 9]]), p("M7 12H17", null, { accent: true })],
    "cyrillic-o": [p("M12 4C8.5 4 5.8 7.6 5.8 12C5.8 16.4 8.5 20 12 20C15.5 20 18.2 16.4 18.2 12C18.2 7.6 15.5 4 12 4", [[30, 8], [80, 8]], { accentSpans: [[40, 36]] })],
    "cyrillic-pe": [p("M7 20V4.8C7 4.4 7.4 4 7.8 4H16.2C16.6 4 17 4.4 17 4.8V20", [[15, 7], [82, 7]], { accentSpans: [[40, 20]] })],
    "cyrillic-er": [p("M7.4 4V20"), p("M7.4 4H12.4C14.6 4 16.1 5.6 16.1 8.2C16.1 10.8 14.6 12.4 12.4 12.4H7.4", [[52, 8]], { accentSpans: [[8, 36]] })],
    "cyrillic-es": [p("M16.9 7.2C15.9 5.2 14.1 4 11.9 4C9 4 6.9 7.2 6.9 12C6.9 16.8 9 20 11.9 20C14.1 20 15.9 18.8 16.9 16.8", [[40, 7]], { accentSpans: [[82, 18]] })],
    "cyrillic-te": [p("M5.8 4H18.2", null, { accent: true }), p("M12 4V20", [[48, 9]])],
    "cyrillic-u": [p("M6.2 4L11.9 14.2", [[40, 12]]), p("M17.8 4L11 18.4C10.4 19.6 9.4 20.1 8 19.8", null, { accentSpans: [[70, 30]] })],
    "cyrillic-ef": [p("M12 4V20", [[70, 10]]), p("M12 7.4C8.6 7.4 6.2 9.1 6.2 11.6C6.2 14.1 8.6 15.8 12 15.8C15.4 15.8 17.8 14.1 17.8 11.6C17.8 9.1 15.4 7.4 12 7.4", [[40, 8], [90, 6]], { accentSpans: [[48, 40]] })],
    "cyrillic-ha": [p("M6.2 4L17.8 20", [[20, 8]]), p("M17.8 4L6.2 20", null, { accentSpans: [[55, 45]] })],
    "cyrillic-tse": [p("M7 4V19.2C7 19.6 7.4 20 7.8 20H17.4C17.8 20 18.2 20.3 18.2 20.7V22.6", [[25, 8]], { accentSpans: [[88, 12]] }), p("M16.6 4V20")],
    "cyrillic-che": [p("M7 4V9.4C7 11.6 8.6 13 11 13H16.8", [[20, 10]], { accentSpans: [[62, 38]] }), p("M16.8 4V20")],
    "cyrillic-sha": [p("M6 4V19.2C6 19.6 6.4 20 6.8 20H17.2C17.6 20 18 19.6 18 19.2V4", [[20, 7], [80, 7]]), p("M12 4V20", null, { accent: true })],
    "cyrillic-shcha": [p("M6 4V19.2C6 19.6 6.4 20 6.8 20H17.6C18.1 20 18.4 20.3 18.4 20.8V22.6", [[28, 8]], { accentSpans: [[89, 11]] }), p("M11.5 4V20"), p("M17 4V20")],
    "cyrillic-hard-sign": [p("M5.2 4H8.2V19.2C8.2 19.6 8.6 20 9 20H12.8C15.1 20 16.8 18.4 16.8 16C16.8 13.6 15.1 12 12.8 12H8.2", [[40, 6]], { accentSpans: [[0, 12]] })],
    "cyrillic-yeru": [p("M6.4 4V19.2C6.4 19.6 6.8 20 7.2 20H10.7C12.9 20 14.4 18.5 14.4 16.1C14.4 13.7 12.9 12.2 10.7 12.2H6.4", [[20, 8]]), p("M18 4V20", null, { accent: true })],
    "cyrillic-soft-sign": [p("M7.4 4V19.2C7.4 19.6 7.8 20 8.2 20H12.6C15 20 16.7 18.4 16.7 16C16.7 13.6 15 12 12.6 12H7.4", [[20, 8]], { accentSpans: [[50, 30]] })],
    "cyrillic-e": [p("M7.1 7.2C8.1 5.2 9.9 4 12.1 4C15 4 17.1 7.2 17.1 12C17.1 16.8 15 20 12.1 20C9.9 20 8.1 18.8 7.1 16.8", [[40, 7]]), p("M10.2 12H17", null, { accent: true })],
    "cyrillic-yu": [p("M5.6 4V20"), p("M5.6 12H9.4", null, { accent: true }), p("M13.9 4C11.3 4 9.4 7.6 9.4 12C9.4 16.4 11.3 20 13.9 20C16.5 20 18.4 16.4 18.4 12C18.4 7.6 16.5 4 13.9 4", [[30, 8], [80, 8]])],
    "cyrillic-ya": [p("M16.6 4H11.6C9.4 4 7.9 5.6 7.9 8C7.9 10.4 9.4 12 11.6 12H16.6", [[38, 8]]), p("M16.6 4V20"), p("M11.7 12L7.2 20", null, { accent: true })],
    // Punctuation of the Text layout. Capitals only, so the hyphen, the dash,
    // the guillemets and the brackets sit on the middle of the capitals; the full
    // stop, the comma and the ellipsis sit on the baseline. No accent, save the
    // dots of ! and ?.
    "mark-period": [strokeDot(12, 19.8)],
    "mark-comma": [p("M12.3 18.9V20.2C12.3 21.1 11.9 21.9 11.2 22.5")],
    "mark-colon": [strokeDot(12, 10.8), strokeDot(12, 19.8)],
    "mark-semicolon": [strokeDot(12, 10.8), p("M12.3 18.9V20.2C12.3 21.1 11.9 21.9 11.2 22.5")],
    "mark-hyphen": [p("M9.8 12H14.2")],
    "mark-dash": [p("M5.4 12H18.6", [[60, 8]])],
    "mark-exclamation": [p("M12 4V14.4", [[58, 11]]), strokeDot(12, 19.8, { accent: true })],
    "mark-question": [p("M8.3 7.5C8.7 5.5 10.3 4 12.2 4C14.5 4 16 5.6 16 7.5C16 9.4 14.9 10.4 13.6 11.2C12.6 11.8 12 12.7 12 13.9V14.4", [[36, 8]]), strokeDot(12, 19.8, { accent: true })],
    "mark-quote-open": [p("M11.4 8.4L8.4 11.4C8.1 11.7 8.1 12.3 8.4 12.6L11.4 15.6"), p("M15.8 8.4L12.8 11.4C12.5 11.7 12.5 12.3 12.8 12.6L15.8 15.6")],
    "mark-quote-close": [p("M8.2 8.4L11.2 11.4C11.5 11.7 11.5 12.3 11.2 12.6L8.2 15.6"), p("M12.6 8.4L15.6 11.4C15.9 11.7 15.9 12.3 15.6 12.6L12.6 15.6")],
    "mark-paren-open": [p("M13.8 2.4C11.2 5.2 9.9 8.5 9.9 12C9.9 15.5 11.2 18.8 13.8 21.6", [[62, 9]])],
    "mark-paren-close": [p("M10.2 2.4C12.8 5.2 14.1 8.5 14.1 12C14.1 15.5 12.8 18.8 10.2 21.6", [[29, 9]])],
    "mark-apostrophe": [p("M12.3 4V5.3C12.3 6.2 11.9 7 11.2 7.6")],
    "mark-ellipsis": [strokeDot(8.4, 19.8), strokeDot(12, 19.8), strokeDot(15.6, 19.8)],
} satisfies Record<string, IconDef>;

export const ANIM: Record<string, AnimCfg> = {
    menu: { mode: "draw", stagger: 150 },
    columns: { mode: "draw", stagger: 150 },
    "layout-grid": { mode: "draw", stagger: 130 },
    "list-checks": { mode: "draw", stagger: 110 },
    waveform: { mode: "draw", stagger: 120 },
    server: { mode: "draw", stagger: 140 },
    code: { mode: "draw", stagger: 220 },
    "code-inline": { mode: "draw", stagger: 220 },
    "code-block": { mode: "draw", stagger: 200 },
    "arrow-left": { mode: "draw", seq: 300 },
    "arrow-right": { mode: "draw", seq: 300 },
    "arrow-up": { mode: "draw", seq: 300 },
    reply: { mode: "draw", seq: 320 },
    loading: { mode: "spin", deg: 300, dur: 700 },
    refresh: { mode: "spin", deg: 200 },
    settings: { mode: "draw" },
    "status-done": { mode: "draw" },
    "status-canceled": { mode: "draw" },
    "check-circle": { mode: "draw" },
    "check-circle-active": { mode: "pop" },
    "star-active": { mode: "pop" },
    "bell-active": { mode: "pop" },
    "priority-urgent": { mode: "draw" },
    check: { mode: "draw" },
    x: { mode: "draw" },
    plus: { mode: "draw" },
    sparkles: { mode: "draw", stagger: 200 },
    zap: { mode: "draw" },
    captions: { mode: "draw", stagger: 120 },
    "signal-low": { mode: "draw", seq: 120 },
    hash: { mode: "draw", stagger: 140 },
    workflow: { mode: "draw", stagger: 160 },
    cake: { mode: "draw", stagger: 120 },
    "check-check": { mode: "draw", seq: 260 },
    "file-up": { mode: "draw", stagger: 120 },
    "circle-x": { mode: "draw" },
    "x-circle": { mode: "draw" },
    "octagon-x": { mode: "draw" },
    clapperboard: { mode: "draw", stagger: 140 },
    stop: { mode: "pop" },
    ai: { mode: "draw", stagger: 120 },
    subscription: { mode: "draw", stagger: 120 },
    "db-restore": { mode: "draw", stagger: 120 },
};

export type IconName = keyof typeof ICONS;

// Zones that should render as a full SOLID outline by default (no broken-outline
// cuts) unless the caller overrides. In the component:
//   const solid = solidProp ?? SOLID_BY_DEFAULT.includes(name);
// and when solid is true, ignore `gaps` and use dash "100 0".
export const SOLID_BY_DEFAULT: string[] = [
  // calls / devices
  "phone", "phone-off", "phone-missed", "phone-outgoing", "phone-incoming",
  "mic", "mic-off", "video", "video-off", "screen-share", "screen-share-off",
  "monitor-off", "captions", "signal-low", "hand", "volume", "disc", "play", "pause",
  // task statuses
  "status-backlog", "status-todo", "status-progress", "status-done", "status-canceled",
  // September 2026: audio routes, call controls, signal bars, player transport
  "speaker", "receiver", "bluetooth",
  "phone-hang-up", "switch-camera", "volume-off", "volume-low",
  "signal", "signal-off", "skip-back", "skip-forward",
  // TACET-73
  "stop",
];

