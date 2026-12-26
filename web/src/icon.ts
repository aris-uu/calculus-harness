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

const all = { person, back, fwd, close, check, graph, play, restart, search, download, flag, lock, remove, shuffle, dark, light, more, backspace, left, right, insights, unsure, list, add, fit, focus };
export type IconName = keyof typeof all;
const inner = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.replace(/^<svg[^>]*>|<\/svg>\s*$/g, "")]));
/** Use inside md-* components with slot="icon", or alone. */
export const icon = (n: IconName, slot?: string) => html`<md-icon slot=${slot ?? ""} aria-hidden="true"><svg viewBox="0 -960 960 960" fill="currentColor">${unsafeSVG(inner[n])}</svg></md-icon>`;
