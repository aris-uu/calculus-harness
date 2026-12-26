// Material Symbols (rounded), inlined as SVG: only the ones used are shipped. Add an import to use another.
import { html } from "lit";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import person from "@material-symbols/svg-400/rounded/person.svg?raw";
import back from "@material-symbols/svg-400/rounded/arrow_back.svg?raw";
import fwd from "@material-symbols/svg-400/rounded/arrow_forward.svg?raw";
import close from "@material-symbols/svg-400/rounded/close.svg?raw";
import check from "@material-symbols/svg-400/rounded/check.svg?raw";
import graph from "@material-symbols/svg-400/rounded/account_tree.svg?raw";
import play from "@material-symbols/svg-400/rounded/play_arrow-fill.svg?raw";
import restart from "@material-symbols/svg-400/rounded/restart_alt.svg?raw";
import search from "@material-symbols/svg-400/rounded/search.svg?raw";
import download from "@material-symbols/svg-400/rounded/download.svg?raw";
import flag from "@material-symbols/svg-400/rounded/flag.svg?raw";
import lock from "@material-symbols/svg-400/rounded/lock.svg?raw";
import remove from "@material-symbols/svg-400/rounded/remove.svg?raw";
import shuffle from "@material-symbols/svg-400/rounded/shuffle.svg?raw";
import dark from "@material-symbols/svg-400/rounded/dark_mode.svg?raw";
import light from "@material-symbols/svg-400/rounded/light_mode.svg?raw";
import more from "@material-symbols/svg-400/rounded/keyboard_arrow_down.svg?raw";
import backspace from "@material-symbols/svg-400/rounded/backspace.svg?raw";
import left from "@material-symbols/svg-400/rounded/chevron_left.svg?raw";
import right from "@material-symbols/svg-400/rounded/chevron_right.svg?raw";
import insights from "@material-symbols/svg-400/rounded/monitoring.svg?raw";
import unsure from "@material-symbols/svg-400/rounded/question_mark.svg?raw";
import list from "@material-symbols/svg-400/rounded/list.svg?raw";
import add from "@material-symbols/svg-400/rounded/add.svg?raw";
import fit from "@material-symbols/svg-400/rounded/fit_screen.svg?raw";
import focus from "@material-symbols/svg-400/rounded/filter_center_focus.svg?raw";
import bulb from "@material-symbols/svg-400/rounded/lightbulb.svg?raw";
import info from "@material-symbols/svg-400/rounded/info.svg?raw";
import link from "@material-symbols/svg-400/rounded/link.svg?raw";
import dots from "@material-symbols/svg-400/rounded/more_vert.svg?raw";
import eye from "@material-symbols/svg-400/rounded/visibility.svg?raw";
import eyeOff from "@material-symbols/svg-400/rounded/visibility_off.svg?raw";
import warn from "@material-symbols/svg-400/rounded/warning.svg?raw";
import skip from "@material-symbols/svg-400/rounded/skip_next.svg?raw";

const all = { person, back, fwd, close, check, graph, play, restart, search, download, flag, lock, remove, shuffle, dark, light, more, backspace, left, right, insights, unsure, list, add, fit, focus, bulb, info, link, dots, eye, eyeOff, warn, skip };
export type IconName = keyof typeof all;
const inner = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.replace(/^<svg[^>]*>|<\/svg>\s*$/g, "")]));
/** Use inside md-* components with slot="icon", or alone. */
export const icon = (n: IconName, slot?: string) => html`<md-icon slot=${slot ?? ""} aria-hidden="true"><svg viewBox="0 -960 960 960" fill="currentColor">${unsafeSVG(inner[n])}</svg></md-icon>`;

/** The official marks, in their own colours as both brands ask. */
export const googleLogo = html`<svg slot="icon" class="brand" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
export const microsoftLogo = html`<svg slot="icon" class="brand" viewBox="0 0 21 21" aria-hidden="true"><path fill="#f25022" d="M1 1h9v9H1z"/><path fill="#7fba00" d="M11 1h9v9h-9z"/><path fill="#00a4ef" d="M1 11h9v9H1z"/><path fill="#ffb900" d="M11 11h9v9h-9z"/></svg>`;
