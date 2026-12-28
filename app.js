{
  const $ = id => document.getElementById(id), el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const k in a) k === "text" ? e.textContent = a[k] : e.setAttribute(k, a[k]); e.append(...kids); return e; };

  /* 名字和連結來自 config.js */
  for (const e of document.querySelectorAll("[data-name]")) e.textContent = SITE.name;
  for (const [k, url] of [["ig", SITE.instagram], ["gh", SITE.github]]) for (const e of document.querySelectorAll(`[data-link=${k}]`)) if (/^https:\/\//.test(url)) { e.href = url; e.hidden = false; }

  /* 分頁：#home #history #ob #prompts */
  const VIEWS = ["home", "history", "ob", "prompts"];
  const go = () => { const h = location.hash.slice(1), v = VIEWS.includes(h) ? h : "home"; for (const x of VIEWS) $(x).hidden = x !== v; for (const a of document.querySelectorAll("nav.tabs a")) a.getAttribute("href") === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); };
  addEventListener("hashchange", () => { go(); if (VIEWS.includes(location.hash.slice(1))) scrollTo(0, 0); }); go();

  /* 複製：不能自動複製時把字選起來 */
  const copy = async (node, msg) => {
    try { await navigator.clipboard.writeText("value" in node ? node.value : node.textContent); msg.textContent = "已複製"; }
    catch { if (node.select) { node.focus(); node.select(); } else getSelection().selectAllChildren(node); msg.textContent = "文字已選起來，請手動複製"; }
    setTimeout(() => { msg.textContent = ""; }, 4000);
  };
  for (const b of document.querySelectorAll("[data-copy]")) b.addEventListener("click", () => copy($(b.dataset.copy), b.nextElementSibling));

  /* ---- 病史整理板 ---- */
  const KEY = "history-board-v1", form = $("hx-form");
  let v = {}, mode = "oral", mine = {};
  const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ v, mode, mine })); } catch { /* 不能存也照常用 */ } };

  const field = (label, node) => el("label", { class: "f" }, el("span", { text: label }), node);
  const chips = (label, opts, data) => el("div", { class: "f", role: "group", "aria-label": label }, el("span", { text: label }), el("div", { class: "chips" }, ...opts.map(o => { const b = el("button", { type: "button", text: o }); Object.assign(b.dataset, data, { o }); return b; })));
  HX.SPEC.forEach((g, gi) => {
    const box = el("details", { id: "g-" + g.id }), grid = el("div", { class: "grid" });
    if (gi < 4) box.open = true;
    box.append(el("summary", { text: g.t }), grid);
    if (g.tri) grid.append(el("p", { class: "tip wide", text: "點一下是「有」，再點是「沒有」，再點清掉。沒點就是還沒問，不會寫進去。" }));
    if (g.id === "pe") grid.append(el("p", { class: "tip wide", text: "自己檢查過的才點。沒點的不會寫進去。" }));
    g.q.forEach((q, i) => {
      const [type, k, label, x] = q; let n;
      if (type === "text") n = field(label, el("input", { id: "hx-" + k, "data-k": k, placeholder: x, autocomplete: "off", ...(k === "dn" ? { inputmode: "numeric" } : {}) }));
      else if (type === "area") { n = field(label, el("textarea", { id: "hx-" + k, "data-k": k, rows: 3, placeholder: x })); n.classList.add("wide"); }
      else if (type === "one") n = chips(label, x.map(o => o[0]), { one: k });
      else if (type === "many") n = chips(label, x.map(o => o[0]), { many: k });
      else if (type === "tri") { n = chips(k, label.map(o => o[0]), { tri: "1" }); n.querySelectorAll("button").forEach((b, j) => { b.dataset.e = label[j][1]; }); n.lastChild.append(el("button", { type: "button", class: "rest", "data-rest": "1", text: "其他都問了，沒有" })); }
      else if (type === "pe") { n = chips(label, x.map(o => o[0]), { pe: k }); n.querySelectorAll("button").forEach((b, j) => { b.dataset.e = x[j][1]; }); n.append(el("input", { id: "hx-pex-" + i, "data-pex": k, placeholder: "其他發現（位置、大小）", "aria-label": label + "其他發現", autocomplete: "off" })); }
      if (type !== "text") n.classList.add("wide");
      if (type === "one" && x.length < 5) n.classList.remove("wide");
      grid.append(n);
    });
    form.append(box);
  });

  const paint = () => {
    for (const b of form.querySelectorAll("button[data-o]")) {
      const d = b.dataset; let s = "";
      if (d.one) s = v[d.one] === d.o ? "+" : ""; else if (d.many) s = (v[d.many] || []).includes(d.o) ? "+" : "";
      else if (d.pe) s = ((v.pe || {})[d.pe] || []).includes(d.e) ? "+" : ""; else s = (v.tri || {})[d.e] || "";
      d.s = s; if (d.tri) b.setAttribute("aria-label", d.o + (s === "+" ? "：有" : s === "-" ? "：沒有" : "：還沒問")); else b.setAttribute("aria-pressed", String(!!s));
    }
    for (const e of form.querySelectorAll("[data-k],[data-pex]")) { const t = e.dataset.k ? v[e.dataset.k] || "" : (v.pex || {})[e.dataset.pex] || ""; if (e.value !== t) e.value = t; }
  };
  const run = () => {
    const made = HX[mode](v), m = HX.missing(v), r = HX.risky({ v, mine });
    if (mine[mode] === undefined) $("hx-out").value = made; else if ($("hx-out").value !== mine[mode]) $("hx-out").value = mine[mode];
    $("hx-redo").hidden = mine[mode] === undefined;
    $("hx-miss").textContent = !made ? "點幾個選項，這裡就會出現文字。" : m.length ? "還沒填：" + m.join("、") : "常問的項目都填了。";
    $("hx-risk").hidden = !r; $("hx-risk").textContent = r ? `「${r}」看起來像病歷號、身分證號或電話，請刪掉。` : "";
    for (const b of document.querySelectorAll("[data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
    save();
  };
  form.addEventListener("submit", e => e.preventDefault());
  form.addEventListener("input", e => { const d = e.target.dataset; if (d.k) v[d.k] = e.target.value; else if (d.pex) v.pex = { ...v.pex, [d.pex]: e.target.value }; run(); });
  form.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset, flip = (a, x) => a.includes(x) ? a.filter(y => y !== x) : [...a, x];
    if (d.rest) { const t = { ...v.tri }; for (const c of b.parentNode.querySelectorAll("[data-tri]")) if (!t[c.dataset.e]) t[c.dataset.e] = "-"; v.tri = t; }
    else if (d.one) v[d.one] = v[d.one] === d.o ? "" : d.o;
    else if (d.many) v[d.many] = flip(v[d.many] || [], d.o);
    else if (d.pe) v.pe = { ...v.pe, [d.pe]: flip((v.pe || {})[d.pe] || [], d.e) };
    else { const t = { ...v.tri }, s = t[d.e]; if (!s) t[d.e] = "+"; else if (s === "+") t[d.e] = "-"; else delete t[d.e]; v.tri = t; }
    paint(); run();
  });
  $("hx-out").addEventListener("input", e => { mine[mode] = e.target.value; run(); });
  $("hx-redo").addEventListener("click", () => { delete mine[mode]; run(); });
  for (const b of document.querySelectorAll("[data-mode]")) b.addEventListener("click", () => { mode = b.dataset.mode; run(); });
  /* 會蓋掉內容的按鈕要按兩次 */
  const twice = (b, f, has = () => HX.note(v) || Object.keys(mine).length) => { const t = b.textContent; let k = 0; b.addEventListener("click", () => { if (k || !has()) { clearTimeout(k); k = 0; b.textContent = t; f(); return; } b.textContent = "再按一次，現在的內容會不見"; k = setTimeout(() => { k = 0; b.textContent = t; }, 4000); }); };
  const load = x => { v = JSON.parse(JSON.stringify(x)); mine = {}; paint(); run(); };
  twice($("hx-clear"), () => load({})); twice($("hx-sample"), () => load(HX.SAMPLE));
  $("hx-jump").addEventListener("click", () => $("hx-result").scrollIntoView());

  const old = read(); v = old.v || {}; mine = old.mine || {}; if (old.mode === "note") mode = "note"; paint(); run();

  /* ---- 產科 progress ---- */
  {
    const KEY = "ob-progress-v1", form = $("ob-form");
    let v = {}, mine;
    try { const o = JSON.parse(sessionStorage.getItem(KEY)) || {}; v = o.v || {}; mine = o.mine; } catch { /* 沒存過 */ }
    const build = () => {
      const t = v.type || "n", shut = new Set([...form.querySelectorAll("details:not([open])")].map(d => d.id));
      form.replaceChildren(chips("哪一種病人", OB.TYPES.map(x => x[1]), { type: "1" }), el("p", { class: "tip", text: "切換類型時，共用的答案會留著。換一位病人請先按「全部清掉」。" }));
      for (const g of OB.SPEC) {
        const box = el("details", { id: "ob-g-" + g.id }), grid = el("div", { class: "grid" }); box.open = !shut.has(box.id);
        box.append(el("summary", { text: g.t }), grid);
        if (g.tip) grid.append(el("p", { class: "tip wide", text: g.tip }));
        for (const [w, type, k, label, x] of g.q) {
          if (!w.includes(t)) continue; let n;
          if (type === "text") n = field(label, el("input", { "data-k": k, placeholder: x, autocomplete: "off" }));
          else if (type === "area") n = field(label, el("textarea", { "data-k": k, rows: 2, placeholder: x }));
          else {
            n = chips(label, x.map(o => o[0]), type === "one" ? { one: k } : type === "tri" ? { tri: "1" } : { many: k });
            n.querySelectorAll("button").forEach((b, j) => { b.dataset.e = x[j][1]; });
            const more = (text, d) => { const b = el("button", { type: "button", class: "rest", text }); Object.assign(b.dataset, d); n.lastChild.append(b); };
            if (type === "tri") { n.insertBefore(el("p", { class: "tip", text: "點一下是「有」，再點是「沒有」，再點清掉。" }), n.lastChild); more("其他都問了，沒有", { rest: "1" }); }
            if (type === "many" && x.some(o => o[2])) more("看過了，都正常", { ok: k });
          }
          if (type !== "text" || /^(vs|sx)$/.test(k)) n.classList.add("wide");
          grid.append(n);
        }
        form.append(box);
      }
    };
    const paint = () => {
      for (const b of form.querySelectorAll("button[data-o]")) {
        const d = b.dataset, on = d.type ? OB.TYPES.find(x => x[1] === d.o)[0] === (v.type || "n") : d.one ? v[d.one] === d.o : (v[d.many] || []).includes(d.e);
        d.s = d.tri ? (v.tri || {})[d.e] || "" : on ? "+" : "";
        if (d.tri) b.setAttribute("aria-label", d.o + (d.s === "+" ? "：有" : d.s === "-" ? "：沒有" : "：還沒問")); else b.setAttribute("aria-pressed", String(on));
      }
      for (const e of form.querySelectorAll("[data-k]")) if (e.value !== (v[e.dataset.k] || "")) e.value = v[e.dataset.k] || "";
    };
    const run = () => {
      const made = OB.note(v), m = OB.missing(v), r = HX.risky({ v, mine }), out = $("ob-out"), want = mine === undefined ? made : mine;
      if (out.value !== want) out.value = want;
      $("ob-redo").hidden = mine === undefined;
      $("ob-miss").textContent = !made ? "點幾個選項，這裡就會出現文字。" : m.length ? "還沒填：" + m.join("、") : "列出的項目都填了。";
      $("ob-risk").hidden = !r; $("ob-risk").textContent = r ? `「${r}」看起來像病歷號、身分證號或電話，請刪掉。` : "";
      try { sessionStorage.setItem(KEY, JSON.stringify({ v, mine })); } catch { /* 不能存也照常用 */ }
    };
    form.addEventListener("submit", e => e.preventDefault());
    form.addEventListener("input", e => { if (e.target.dataset.k) { v[e.target.dataset.k] = e.target.value; run(); } });
    form.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.type) { v.type = OB.TYPES.find(x => x[1] === d.o)[0]; build(); form.querySelector('[data-type][data-o="' + d.o + '"]').focus(); }
      else if (d.rest) { v.tri = { ...v.tri }; for (const c of b.parentNode.querySelectorAll("[data-tri]")) v.tri[c.dataset.e] ||= "-"; }
      else if (d.ok) v[d.ok] = OB.normal(v, d.ok);
      else if (d.one) v[d.one] = v[d.one] === d.o ? "" : d.o;
      else if (d.many) v[d.many] = OB.pick(v, d.many, d.e);
      else { const t = { ...v.tri }, s = t[d.e]; if (!s) t[d.e] = "+"; else if (s === "+") t[d.e] = "-"; else delete t[d.e]; v.tri = t; }
      paint(); run();
    });
    $("ob-out").addEventListener("input", e => { mine = e.target.value; run(); });
    $("ob-redo").addEventListener("click", () => { mine = undefined; run(); });
    const load = x => { v = JSON.parse(JSON.stringify(x)); mine = undefined; build(); paint(); run(); }, has = () => OB.note(v) || mine !== undefined;
    twice($("ob-clear"), () => load({ type: v.type }), has); twice($("ob-sample"), () => load(OB.SAMPLE), has);
    $("ob-jump").addEventListener("click", () => $("ob-result").scrollIntoView());
    build(); paint(); run();
  }
}
