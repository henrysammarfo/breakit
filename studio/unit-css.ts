// Layout unit for *.u.css: `76u` becomes calc(76 * var(--u)). Used by vite.config.ts and tested.
export const unitCss = (code: string): string => code.replace(/(-?\d*\.?\d+)u\b/g, "calc($1 * var(--u))");
