export type SchoolTheme = {
  primaryColor?: string;
  schoolFullName?: string;
  shortName?: string;
};

export function getPrimaryColor(theme: unknown): string {
  if (
    theme &&
    typeof theme === "object" &&
    "primaryColor" in theme &&
    typeof (theme as SchoolTheme).primaryColor === "string"
  ) {
    return (theme as SchoolTheme).primaryColor!;
  }
  return "#000000";
}
