import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const script = readFileSync(new URL("../server/sw.js",import.meta.url),"utf8");
test("a new worker needs a complete shell, ignores private responses and serves warmed questions offline", async () => {
  const root = "https://example.test/", events = new Map<string,Function>(), stores = new Map<string,Map<string,Response>>();
  let offline = false, active = "";
  function install(version: string) {
    const self = { registration: { scope: root }, clients: { claim() {} },
      addEventListener(name: string, fn: Function) { events.set(name,fn); },
      skipWaiting() { active = version; } };
    const caches = {
      keys: () => [...stores.keys()], delete: (k: string) => stores.delete(k),
      open(k: string) {
        if (!stores.has(k)) stores.set(k,new Map());
        const store = stores.get(k)!;
        return { keys: () => [...store.keys()].map(url => ({ url })), delete: (r: {url:string}) => store.delete(r.url),
          match: (url: string) => store.get(url)?.clone(), put: (url: string,r: Response) => store.set(url,r) };
      },
    };
    runInNewContext(script,{ version, self, URL, caches, shell: { "index.html":"a", "app.js":"b" }, content: { "q/x.json":"c", "packs/stable.json":"x", ["packs/"+version+".json"]:"y" },
      fetch(url: string, opts: RequestInit) {
        assert.ok(opts.integrity);
        assert.equal(opts.credentials,"omit");
        if (offline) throw new Error("offline");
        return new Response(version+url);
      } });
  }
  function fire(name: string,path = "",mode = "navigate") {
    let result: Promise<any> | undefined;
    const capture = (p: Promise<any>) => { result = p; };
    events.get(name)!({ request:{ method:"GET", url:root+path, mode }, waitUntil:capture, respondWith:capture, data:"warm" });
    return result;
  }
  install("1"); await fire("install"); await fire("activate"); await fire("message");
  offline = true;
  assert.equal(await (await fire("fetch","?lang=id")).text(),"1"+root);
  assert.equal(await (await fire("fetch","q/x.json","cors")).text(),"1"+root+"q/x.json");
  assert.equal(fire("fetch","api/me"),undefined);
  assert.equal(fire("fetch","api/attempts"),undefined);
  install("2"); await assert.rejects(fire("install")!);
  assert.equal(active,"1");
  offline = false;
  await fire("install"); await fire("activate");
  assert.equal(active,"2");
  assert.equal(stores.size,2);
  offline = true;
  assert.equal(await (await fire("fetch","packs/stable.json","cors")).text(),"1"+root+"packs/stable.json");
  assert.equal([...stores.values()].some(s => s.has(root+"packs/1.json")),false);
  offline = false;
  assert.equal(await (await fire("fetch")).text(),"2"+root);
});
