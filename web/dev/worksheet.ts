import "@fontsource-variable/roboto-flex";
import "../src/base.css";
import "@material/web/button/filled-button.js";
import { html, render } from "lit";
import { applyTheme } from "../src/theme.ts";
import { L } from "../src/i18n.ts";
import { text } from "../src/tex.ts";
import { loadQuestion, type InputVariant } from "../src/data.ts";
import { finalLine } from "../src/lines.ts";
import { mountWorksheet, type WorksheetView } from "../src/worksheet.ts";
applyTheme();
const params = new URLSearchParams(location.search);
const examples:Record<string, InputVariant> = {
  derivative: {
    p:L("Turunkan $y=\\sin(3x^2)$.", "Differentiate $y=\\sin(3x^2)$."),
    l:["$y'=$"], a:["6x\\cos(3x^2)"], w:{vals:[["y","\\sin(3x^2)"],["y'","6x\\cos(3x^2)"],["u","3x^2"],["u'","6x"]]},
    bad:[["\\cos(3x^2)","chain",L("Bagaimana dengan turunan dalamnya?", "What about the inner derivative?")]],
  },
  limit:{p:"$\\displaystyle\\lim_{x\\to 0}\\frac{\\sin(3x)}x$",a:["3"],w:{lim:["\\sin(3x)/x","x","0"]}},
  integral:{p:"$\\displaystyle\\int_0^1 x\\sqrt{1+x^2}\\,dx$",a:["(2\\sqrt{2}-1)/3"],w:{int:["x\\sqrt{1+x^2}","x","0","1"]}},
};
let sheet:WorksheetView;
async function show(topic:string) {
  sheet?.destroy();
  const v = examples[topic] ?? (await loadQuestion(topic)).v[Number(params.get("v")??0)] as InputVariant;
  const submit = () => {
    const rows = sheet.lines(), i = Math.max(0,rows.findLastIndex(l=>!!l.x));
    sheet.mark(i,finalLine(v,rows)); sheet.focus(i);
  };
  render(html`<main style="display:grid;gap:16px;width:100%;max-width:600px;margin:0 auto;padding:12px 16px 16px;grid-template-columns:minmax(0,1fr)">
    <p class="title-l" style="position:sticky;top:0;background:var(--md-sys-color-surface);z-index:2;padding:12px 0;overflow:auto">${text(v.p)}</p>
    <div id="sheet"></div>
    <md-filled-button style="justify-self:end;min-height:48px" @click=${submit}>${L("Periksa","Check")}</md-filled-button>
  </main>`,document.getElementById("app")!);
  const key = "dev.ws."+topic+location.search;
  sheet = mountWorksheet(document.getElementById("sheet")!,v,{
    topic,live:!params.has("test"),lines:JSON.parse(sessionStorage.getItem(key)??"[]"),
    onChange(){ sessionStorage.setItem(key,JSON.stringify(sheet.lines())); },
    onLine(){}, onSubmit:submit,
  });
  Object.assign(window,{sheet,v,show});
  sheet.focus();
}
show(params.get("q")??"derivative");
