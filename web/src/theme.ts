// Material 3 colour roles from one source colour, light and dark.
import { argbFromHex, DynamicScheme, Hct, hexFromArgb, MaterialDynamicColors, SchemeTonalSpot } from "@material/material-color-utilities";
const SOURCE = "#2f6a4f";
const KEY = "calc-trainer.theme";
const ROLES = ["primary", "onPrimary", "primaryContainer", "onPrimaryContainer", "secondary", "onSecondary", "secondaryContainer", "onSecondaryContainer", "tertiary", "onTertiary", "tertiaryContainer", "onTertiaryContainer", "error", "onError", "errorContainer", "onErrorContainer", "background", "onBackground", "surface", "onSurface", "surfaceVariant", "onSurfaceVariant", "surfaceDim", "surfaceBright", "surfaceContainerLowest", "surfaceContainerLow", "surfaceContainer", "surfaceContainerHigh", "surfaceContainerHighest", "outline", "outlineVariant", "inverseSurface", "inverseOnSurface", "inversePrimary", "scrim", "shadow"] as const;
const mq = matchMedia("(prefers-color-scheme: dark)");
export const isDark = () => { const s = localStorage.getItem(KEY); return s ? s === "dark" : mq.matches; };
export function applyTheme() {
  const dark = isDark(), s: DynamicScheme = new SchemeTonalSpot(Hct.fromInt(argbFromHex(SOURCE)), dark, 0), r = document.documentElement;
  for (const k of ROLES) r.style.setProperty(`--md-sys-color-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}`, hexFromArgb((MaterialDynamicColors as any)[k].getArgb(s)));
  // a second colour that tells itself apart from the green in thin digits, which the tertiary (blue-green) does not
  r.style.setProperty("--second", hexFromArgb(Hct.from(45, 80, dark ? 80 : 45).toInt()));
  r.style.colorScheme = dark ? "dark" : "light";
}
/** null: as the device does. */
export const themeChoice = () => localStorage.getItem(KEY) as "light" | "dark" | null;
export function setTheme(t: "light" | "dark" | null) { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); applyTheme(); }
export function toggleTheme() { localStorage.setItem(KEY, isDark() ? "light" : "dark"); applyTheme(); }
mq.addEventListener("change", applyTheme);
