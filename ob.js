/* 產科 progress：題目都在 SPEC，要加選項改這裡就好。
   第一格 w 是哪種病人看得到：n 自然產後、c 剖腹產後、a 還沒生（安胎、待產）。
   只把點過的東西排成英文，不判斷正不正常，也不連網。 */
const OB = (() => {
  const TYPES = [["n", "自然產後"], ["c", "剖腹產後"], ["a", "還沒生（安胎、待產）"]];
  /* 選項：[中文, 英文, 是否放進「看過了，都正常」, 互斥組]。同一組只能選一個 */
  const SPEC = [
    { id: "basic", t: "基本", q: [
      ["nca", "text", "age", "年齡", "32"],
      ["nca", "text", "gp", "G / P", "G1P1"],
      ["nca", "text", "ga", "週數（產後就填生產時的週數）", "39+2"],
      ["n", "text", "day", "產後第幾天（PPD）", "1"],
      ["c", "text", "day", "術後第幾天（POD）", "1"],
      ["n", "one", "mode", "怎麼生的", [["自然產", "NSD"], ["真空吸引", "vacuum-assisted vaginal delivery"], ["產鉗", "forceps-assisted vaginal delivery"], ["VBAC", "VBAC"]]],
      ["n", "one", "tear", "會陰", [["沒有裂傷", "intact perineum"], ["有剪會陰", "episiotomy"], ["1 度裂傷", "1st-degree perineal laceration"], ["2 度", "2nd-degree perineal laceration"], ["3 度", "3rd-degree perineal laceration"], ["4 度", "4th-degree perineal laceration"]]],
      ["c", "text", "ind", "剖腹產原因（英文）", "previous C/S"],
      ["a", "text", "why", "住院原因（英文）", "preterm uterine contractions"]] },
    { id: "s", t: "S：她怎麼說", q: [
      ["nc", "tri", "s1", "不舒服", [["傷口痛", "wound pain"], ["子宮收縮痛", "afterpains"], ["大量出血", "heavy vaginal bleeding"], ["頭暈", "dizziness"], ["頭痛", "headache"], ["視力模糊", "blurred vision"], ["發燒", "fever"], ["畏寒", "chills"], ["胸痛", "chest pain"], ["喘", "dyspnea"], ["小腿痛", "calf pain"], ["脹奶痛", "breast engorgement pain"]]],
      ["a", "tri", "s2", "不舒服", [["肚子一陣一陣緊", "uterine contractions"], ["陰道出血", "vaginal bleeding"], ["破水或流水", "leakage of fluid"], ["頭痛", "headache"], ["視力模糊", "blurred vision"], ["上腹痛", "epigastric pain"], ["發燒", "fever"], ["喘", "dyspnea"], ["解尿痛", "dysuria"]]],
      ["a", "one", "fm", "胎動", [["跟平常一樣", "Fetal movement as usual"], ["變少", "Decreased fetal movement"], ["沒感覺到", "No fetal movement perceived"]]],
      ["nc", "one", "pain", "痛幾分（0 到 10）", [..."0123456789", "10"].map(n => [n, `Pain score ${n}/10`])],
      ["nc", "one", "void", "解尿", [["自己解得出來", "Voiding spontaneously"], ["尿管還在", "Urinary catheter in place"], ["解不太出來", "Difficulty voiding"]]],
      ["nc", "one", "gas", "排氣", [["有", "Flatus passed"], ["還沒", "No flatus yet"]]],
      ["nc", "one", "bm", "排便", [["有", "Stool passed"], ["還沒", "No stool passage yet"]]],
      ["nc", "one", "diet", "吃東西", [["吃得下", "Tolerating oral intake"], ["吃不太下", "Poor oral intake"], ["還在禁食", "NPO"]]],
      ["nc", "one", "amb", "下床", [["可以自己走", "Ambulating independently"], ["要人扶", "Ambulating with assistance"], ["還沒下床", "Not yet ambulating"]]],
      ["nc", "one", "feed", "哺乳", [["親餵", "Breastfeeding"], ["瓶餵母乳", "Feeding expressed breast milk"], ["母乳加配方", "Mixed feeding"], ["配方奶", "Formula feeding"]]],
      ["nc", "one", "mood", "心情", [["平穩", "Mood stable"], ["低落或常哭", "Reports low mood or tearfulness"]]],
      ["nca", "text", "sx", "其他（英文）", ""]] },
    { id: "o", t: "O：你看到的", tip: "自己看過、摸過才點。「看過了，都正常」只會補你還沒點的。", q: [
      ["nca", "text", "vs", "生命徵象", "T 36.8, P 82, RR 16, BP 118/72"],
      ["nc", "one", "fun", "子宮軟硬", [["硬", "firm"], ["軟", "boggy"]]],
      ["nc", "one", "fh", "子宮底高度", [["臍上 2 指", "2 fingerbreadths above the umbilicus"], ["臍上 1 指", "1 fingerbreadth above the umbilicus"], ["平臍", "at the umbilicus"], ["臍下 1 指", "1 fingerbreadth below the umbilicus"], ["臍下 2 指", "2 fingerbreadths below the umbilicus"], ["臍下 3 指", "3 fingerbreadths below the umbilicus"]]],
      ["nc", "one", "lc", "惡露顏色", [["紅", "rubra"], ["粉紅、淡褐", "serosa"], ["黃白", "alba"]]],
      ["nc", "one", "la", "惡露量", [["很少", "scant"], ["少", "light"], ["中", "moderate"], ["多", "heavy"]]],
      ["nc", "many", "lx", "惡露其他", [["沒有異味", "no foul odor", 0, "od"], ["有異味", "foul odor", 0, "od"], ["有血塊", "with clots"]]],
      ["n", "many", "Perineal wound", "會陰傷口", [["乾淨", "clean", 1], ["不紅", "no erythema", 1, "e"], ["紅", "erythema", 0, "e"], ["不腫", "no swelling", 1, "s"], ["腫", "swelling", 0, "s"], ["沒有血腫", "no hematoma", 1, "h"], ["血腫", "hematoma", 0, "h"], ["沒有分泌物", "no discharge", 1, "d"], ["有分泌物", "discharge", 0, "d"], ["裂開", "dehiscence"]]],
      ["c", "many", "Abdominal wound", "腹部傷口", [["乾淨、乾燥", "clean and dry", 1, "c"], ["敷料滲濕", "dressing soaked", 0, "c"], ["不紅", "no erythema", 1, "e"], ["紅", "erythema", 0, "e"], ["沒有分泌物", "no discharge", 1, "d"], ["有分泌物", "discharge", 0, "d"], ["裂開", "dehiscence"]]],
      ["ca", "many", "Abdomen", "腹部", [["軟", "soft", 1, "s"], ["硬", "rigid", 0, "s"], ["沒有壓痛", "no tenderness", 1, "t"], ["壓痛", "tenderness", 0, "t"], ["脹", "distended"]]],
      ["nc", "many", "Breasts", "乳房", [["軟", "soft", 1, "s"], ["脹硬", "engorged", 0, "s"], ["不紅", "no erythema", 1, "e"], ["紅", "erythema", 0, "e"], ["乳頭沒破", "no nipple fissure", 1, "n"], ["乳頭破皮", "nipple fissure", 0, "n"]]],
      ["nca", "many", "Lower extremities", "腳", [["不腫", "no edema", 1, "e"], ["腫", "edema", 0, "e"], ["小腿沒有壓痛", "no calf tenderness", 1, "c"], ["小腿壓痛", "calf tenderness", 0, "c"]]],
      ["a", "text", "fhr", "胎心音 baseline（bpm）", "140"],
      ["a", "one", "var", "Variability", [["absent", "absent"], ["minimal", "minimal"], ["moderate", "moderate"], ["marked", "marked"]]],
      ["a", "one", "acc", "Acceleration", [["有", "accelerations present"], ["沒有", "no accelerations"]]],
      ["a", "many", "dec", "Deceleration", [["沒有", "no decelerations", 0, "*"], ["early", "early decelerations"], ["variable", "variable decelerations"], ["late", "late decelerations"], ["prolonged", "prolonged deceleration"]]],
      ["a", "text", "uc", "宮縮", "every 5 min；沒有就寫 none"],
      ["a", "text", "pv", "內診（沒做就空著）", "2 cm / 60% / -2"],
      ["a", "one", "mem", "羊膜", [["沒破", "intact"], ["破了，清澈", "ruptured, clear fluid"], ["破了，有胎便", "ruptured, meconium-stained fluid"], ["破了，帶血", "ruptured, bloody fluid"]]],
      ["nca", "area", "lab", "抽血、超音波（英文）", "Hb 10.8 g/dL"]] },
    { id: "ap", t: "A / P", tip: "計畫照團隊今天決定的點，不確定就先問學長姐。藥名和劑量自己打。", q: [
      ["nca", "area", "prob", "其他問題（英文，一行一個）", "Anemia"],
      ["nc", "plan", "p1", "計畫", [["量生命徵象", "Monitor vital signs"], ["看子宮收縮和惡露", "Monitor uterine contraction and lochia"], ["傷口照護", "Wound care"], ["止痛", "Pain control"], ["鼓勵下床", "Encourage ambulation"], ["注意解尿", "Monitor voiding"], ["哺乳衛教", "Breastfeeding support and education"], ["返家警訊衛教", "Education on postpartum warning signs"], ["準備出院", "Discharge planning"]]],
      ["c", "plan", "p2", "剖腹產後", [["拔尿管", "Remove urinary catheter"], ["慢慢恢復飲食", "Advance diet as tolerated"], ["注意排氣", "Monitor bowel function"]]],
      ["a", "plan", "p3", "計畫", [["胎兒監測", "Fetal heart rate monitoring"], ["看宮縮", "Monitor uterine contractions"], ["注意出血和破水", "Monitor for vaginal bleeding and leakage of fluid"], ["請她注意胎動", "Fetal movement counting"], ["量生命徵象", "Monitor vital signs"], ["追抽血結果", "Follow up laboratory results"], ["看產程", "Monitor labor progress"], ["跟家屬說明", "Explain the current condition and plan to the patient and family"]]],
      ["nca", "area", "px", "其他計畫（英文，一行一個）", "Follow up CBC"]] }
  ];

  const S = (v, k) => String(v[k] || "").trim(), T = v => v.type || "n";
  const items = (v, id) => SPEC.find(g => g.id === id).q.filter(q => q[0].includes(T(v)));
  const all = v => SPEC.flatMap(g => items(v, g.id));
  const find = (v, k) => all(v).find(q => q[2] === k);
  /* 只拿這種病人看得到的欄位，換類型後舊的答案不會混進來 */
  const txt = (v, k) => find(v, k) ? S(v, k) : "";
  const one = (v, k) => { const q = find(v, k); return q ? (q[4].find(o => o[0] === v[k]) || ["", ""])[1] : ""; };
  const many = (v, k) => { const q = find(v, k); return q ? q[4].filter(o => (v[k] || []).includes(o[1])).map(o => o[1]) : []; };
  const tri = (v, sign) => items(v, "s").filter(q => q[1] === "tri").flatMap(q => q[4]).filter(o => (v.tri || {})[o[1]] === sign).map(o => o[1]);
  const lines = s => s.split("\n").map(x => x.trim()).filter(Boolean);
  const list = (a, w) => a.length < 3 ? a.join(` ${w} `) : a.slice(0, -1).join(", ") + `, ${w} ` + a[a.length - 1];
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : "";

  /* 點一個選項：同一組的換掉，"*" 跟其他全部互斥 */
  function pick(v, k, en) {
    const opts = find(v, k)[4], g = e => opts.find(o => o[1] === e)[3], now = v[k] || [];
    if (now.includes(en)) return now.filter(e => e !== en);
    return [...now.filter(e => !(g(en) === "*" || g(e) === "*" || (g(en) && g(e) === g(en)))), en];
  }
  /* 「看過了，都正常」：只補還沒點的組 */
  function normal(v, k) {
    const opts = find(v, k)[4]; let now = v[k] || [];
    const used = new Set(now.map(e => opts.find(o => o[1] === e)[3]).filter(Boolean));
    for (const o of opts) if (o[2] && !now.includes(o[1]) && !(o[3] && used.has(o[3]))) now = [...now, o[1]];
    return now;
  }

  function note(v) {
    const t = T(v), out = [], sec = (h, a) => { a = a.filter(Boolean); if (a.length) out.push(h + "\n" + a.join("\n")); };
    const age = txt(v, "age"), ga = txt(v, "ga"), day = txt(v, "day"), wk = ga && `${ga} weeks`;
    const who = [/^\d+$/.test(age) ? `${age}-year-old` : age, txt(v, "gp")].filter(Boolean).join(" ");
    const cs = "cesarean section", ind = txt(v, "ind");
    let st = "";
    if (t === "a") st = [wk && `GA ${wk}`, txt(v, "why")].filter(Boolean).join(", ");
    else {
      const del = t === "c" ? cs : one(v, "mode");
      if (day || del) st = [day && `${t === "c" ? "POD" : "PPD"} ${day}`, (del || day) && `s/p ${del || "vaginal delivery"}${wk ? ` at ${wk}` : ""}${ind ? ` due to ${ind}` : ""}`].filter(Boolean).join(", ");
      else if (wk) st = `delivered at ${wk}`;
      if (one(v, "tear")) st += `${st ? ", " : ""}${one(v, "tear")}`;
    }
    const head = [who, st].filter(Boolean).join(", ");

    const pos = tri(v, "+"), neg = tri(v, "-");
    const row = a => a.filter(Boolean).map(x => x + ".").join(" ");
    sec("S:", [pos.length && `Reports ${list(pos, "and")}.`, neg.length && `Denies ${list(neg, "or")}.`,
      one(v, "fm") && one(v, "fm") + ".", row(["pain", "void", "gas", "bm"].map(k => one(v, k))), row(["diet", "amb", "feed", "mood"].map(k => one(v, k))), txt(v, "sx")]);

    const fun = [one(v, "fun"), one(v, "fh")].filter(Boolean).join(", "), lo = [one(v, "lc"), one(v, "la") && `${one(v, "la")} amount`, ...many(v, "lx")].filter(Boolean).join(", ");
    const fhr = [txt(v, "fhr") && `baseline ${txt(v, "fhr")}${/^[\d\s–-]+$/.test(txt(v, "fhr")) ? " bpm" : ""}`, one(v, "var") && `${one(v, "var")} variability`, one(v, "acc"), ...many(v, "dec")].filter(Boolean).join(", ");
    const ex = items(v, "o").filter(q => q[1] === "many" && /^[A-Z]/.test(q[2])).map(q => many(v, q[2]).length && `${q[2]}: ${many(v, q[2]).join(", ")}`);
    const lab = lines(txt(v, "lab"));
    sec("O:", [txt(v, "vs") && `Vital signs: ${txt(v, "vs")}`, fun && `Fundus: ${fun}`, lo && `Lochia: ${lo}`, ...ex,
      fhr && `FHR: ${fhr}`, txt(v, "uc") && `Uterine contractions: ${txt(v, "uc")}`, txt(v, "pv") && `Cervix: ${txt(v, "pv")}`, one(v, "mem") && `Membranes: ${one(v, "mem")}`,
      lab.length && `Lab / imaging: ${lab.join("\n")}`]);

    const probs = [head && cap(head), ...lines(txt(v, "prob"))].filter(Boolean);
    sec("A:", probs.map((x, i) => `${i + 1}. ${x}`));
    const plan = [...items(v, "ap").filter(q => q[1] === "plan").flatMap(q => many(v, q[2])), ...lines(txt(v, "px"))];
    sec("P:", plan.map((x, i) => `${i + 1}. ${x}`));
    return out.join("\n\n");
  }

  /* 只提醒「還沒填」，不判斷病情 */
  function missing(v) {
    const m = [];
    for (const q of all(v)) {
      const [, type, k, label] = q;
      if (["sx", "lab", "prob", "px", "lx", "pv", "mem", "p2"].includes(k)) continue;
      const has = type === "tri" ? q[4].some(o => (v.tri || {})[o[1]]) : type === "many" || type === "plan" ? (v[k] || []).length : S(v, k);
      if (!has) m.push(label.replace(/（.*/, ""));
    }
    return m;
  }

  const SAMPLE = { type: "n", age: "32", gp: "G1P1", ga: "39+2", day: "1", mode: "自然產", tear: "2 度",
    tri: { "wound pain": "+", "afterpains": "+", "heavy vaginal bleeding": "-", "dizziness": "-", "headache": "-", "blurred vision": "-", "fever": "-", "chills": "-", "chest pain": "-", "dyspnea": "-", "calf pain": "-" },
    pain: "3", void: "自己解得出來", gas: "有", bm: "還沒", diet: "吃得下", amb: "可以自己走", feed: "親餵", mood: "平穩",
    vs: "T 36.8, P 82, RR 16, BP 118/72", fun: "硬", fh: "臍下 1 指", lc: "紅", la: "中", lx: ["no foul odor"],
    "Perineal wound": ["clean", "no erythema", "swelling", "no hematoma", "no discharge"], "Breasts": ["soft", "no erythema", "no nipple fissure"], "Lower extremities": ["no edema", "no calf tenderness"],
    p1: ["Monitor vital signs", "Monitor uterine contraction and lochia", "Wound care", "Pain control", "Breastfeeding support and education"] };
  return { TYPES, SPEC, note, missing, pick, normal, SAMPLE };
})();
if (typeof module !== "undefined") module.exports = OB;
