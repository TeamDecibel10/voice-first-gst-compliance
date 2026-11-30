export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, full: 999 } as const;

export type Breakpoint = "compact" | "medium" | "expanded";

export function breakpointFor(width: number): Breakpoint {
  if (width >= 1024) return "expanded";
  if (width >= 600) return "medium";
  return "compact";
}
