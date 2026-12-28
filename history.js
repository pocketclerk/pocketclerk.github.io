/* 病史整理板：題目在 SPEC，要加題目改這裡就好。
   note() 產生英文草稿，oral() 產生中文口頭報告，missing() 列出還沒問的。
   全部在瀏覽器裡算，不連網。 */
const HX = (() => {
  /* 題型：text 打字、area 大格子、one 單選、many 可複選、tri 有／沒有／沒問 */
  const SPEC = [
    { id: "basic", t: "基本", q: [
      ["text", "age", "年齡", "58"],
      ["one", "sex", "性別", [["男", "man"], ["女", "woman"]]],
      ["one", "src", "誰講的", [["本人", "the patient"], ["家屬", "family"], ["本人和家屬", "the patient and family"], ["照顧者", "caregiver"]]]] },
    { id: "cc", t: "主訴", q: [
      ["text", "ccz", "病人怎麼說（中文）", "胸口悶痛"],
      ["text", "cce", "英文", "chest tightness"],
      ["text", "dn", "多久（數字）", "2"],
      ["one", "du", "單位", [["小時", "hour"], ["天", "day"], ["週", "week"], ["個月", "month"], ["年", "year"]]]] },
    { id: "hpi", t: "現病史", q: [
      ["one", "on", "怎麼開始", [["突然", "sudden"], ["慢慢", "gradual"]]],
      ["text", "doing", "開始時在做什麼", "爬樓梯"],
      ["text", "loc", "位置", "胸口中間"],
      ["text", "rad", "會不會跑到別的地方", "左肩；沒有就寫沒有"],
      ["many", "ql", "感覺", [["悶", "dull"], ["壓迫", "pressure-like"], ["刺", "sharp"], ["絞", "colicky"], ["燒灼", "burning"], ["抽痛", "throbbing"], ["撕裂", "tearing"], ["痠", "sore"]]],
      ["one", "sv", "0 到 10 分", [..."0123456789"].concat("10").map(n => [n, n])],
      ["one", "tm", "型態", [["一直都在", "constant"], ["一陣一陣", "intermittent"]]],
      ["text", "ep", "每次多久", "5 分鐘"],
      ["one", "co", "跟一開始比", [["變好", "improving"], ["差不多", "stationary"], ["變嚴重", "worsening"]]],
      ["text", "agg", "什麼會更嚴重", "走快、爬樓梯"],
      ["text", "rel", "什麼會比較好", "休息"],
      ["area", "story", "時間軸：先後發生什麼、看過哪裡、做過什麼處理", "兩個月前開始…；上週去診所…"]] },
    { id: "ros", t: "其他症狀", tri: 1, q: [
      ["tri", "全身", [["發燒", "fever"], ["畏寒", "chills"], ["夜間盜汗", "night sweats"], ["體重減輕", "weight loss"], ["疲倦", "fatigue"], ["食慾差", "poor appetite"]]],
      ["tri", "頭頸", [["頭痛", "headache"], ["視力改變", "visual change"], ["喉嚨痛", "sore throat"], ["鼻水", "rhinorrhea"], ["吞嚥困難", "dysphagia"]]],
      ["tri", "心肺", [["胸痛", "chest pain"], ["喘", "dyspnea"], ["躺平會喘", "orthopnea"], ["心悸", "palpitations"], ["冒冷汗", "cold sweating"], ["昏倒", "syncope"], ["腳腫", "leg edema"], ["咳嗽", "cough"], ["有痰", "sputum"], ["咳血", "hemoptysis"]]],
      ["tri", "腸胃", [["腹痛", "abdominal pain"], ["噁心", "nausea"], ["嘔吐", "vomiting"], ["腹瀉", "diarrhea"], ["便秘", "constipation"], ["黑便", "tarry stool"], ["血便", "bloody stool"], ["眼睛或皮膚變黃", "jaundice"]]],
      ["tri", "泌尿", [["解尿痛", "dysuria"], ["頻尿", "urinary frequency"], ["血尿", "hematuria"], ["腰痛", "flank pain"], ["尿量變少", "decreased urine output"]]],
      ["tri", "神經、骨骼、皮膚", [["頭暈", "dizziness"], ["單側無力", "unilateral weakness"], ["麻", "numbness"], ["抽搐", "seizure"], ["關節痛", "joint pain"], ["疹子", "skin rash"], ["容易瘀青", "easy bruising"]]]] },
    { id: "pmh", t: "過去病史、用藥、過敏", q: [
      ["tri", "慢性病", [["高血壓", "hypertension"], ["糖尿病", "diabetes mellitus"], ["高血脂", "dyslipidemia"], ["冠心病", "coronary artery disease"], ["中風", "stroke"], ["慢性腎臟病", "chronic kidney disease"], ["B 肝", "hepatitis B"], ["C 肝", "hepatitis C"], ["氣喘", "asthma"], ["COPD", "COPD"], ["癌症", "malignancy"]]],
      ["text", "pmx", "補充（幾年、控制得如何、其他病）", "HTN for 10 years"],
      ["text", "op", "開過的刀、住過院", "沒有就寫 nil"],
      ["area", "med", "現在吃的藥（含保健品、中藥）", "一行一個；沒有就寫 nil"],
      ["one", "al", "過敏", [["沒有", "no"], ["有", "yes"]]],
      ["text", "alx", "對什麼過敏、什麼反應", "penicillin: rash"]] },
    { id: "soc", t: "家族史、個人史", q: [
      ["text", "fh", "家族史", "father: MI at 60"],
      ["one", "smk", "抽菸", [["不抽", "never smoker"], ["戒了", "ex-smoker"], ["有抽", "current smoker"]]],
      ["text", "smx", "一天幾包、幾年", "1 PPD for 30 years"],
      ["one", "alc", "喝酒", [["不喝", "no alcohol use"], ["應酬", "social drinking"], ["常喝", "regular alcohol use"]]],
      ["one", "btl", "檳榔", [["不吃", "no betel nut use"], ["戒了", "former betel nut use"], ["有吃", "current betel nut use"]]],
      ["text", "job", "職業", ""],
      ["text", "live", "跟誰住、平常能不能自理", "with spouse, ADL independent"],
      ["text", "tocc", "TOCC：旅遊、職業、接觸、群聚", "沒有就寫 nil"],
      ["text", "gyn", "女性：LMP、可能懷孕嗎", ""]] },
    { id: "pe", t: "身體檢查", q: [
      ["text", "vs", "生命徵象", "T 36.6, P 78, RR 16, BP 148/88, SpO2 98%"],
      ["pe", "General", "外觀", [["清醒", "alert"], ["沒有急性不適", "no acute distress"], ["看起來很不舒服", "ill-looking"]]],
      ["pe", "HEENT and neck", "頭頸", [["結膜不蒼白", "conjunctivae not pale"], ["鞏膜不黃", "sclerae anicteric"], ["喉嚨不紅", "throat not injected"], ["脖子軟", "neck supple"], ["沒摸到淋巴結", "no palpable lymphadenopathy"], ["頸靜脈沒怒張", "no jugular vein engorgement"]]],
      ["pe", "Chest", "胸部", [["兩側呼吸音乾淨", "clear breath sounds bilaterally"], ["囉音", "crackles"], ["哮鳴", "wheezes"]]],
      ["pe", "Heart", "心臟", [["心跳規則", "regular heart beat"], ["沒有雜音", "no murmur"], ["有雜音", "murmur"]]],
      ["pe", "Abdomen", "腹部", [["軟", "soft"], ["不脹", "not distended"], ["腸音正常", "normoactive bowel sounds"], ["沒有壓痛", "no tenderness"], ["有壓痛", "tenderness"], ["沒有反彈痛", "no rebound tenderness"]]],
      ["pe", "Back", "背部", [["沒有 CVA 敲痛", "no CVA knocking tenderness"], ["有 CVA 敲痛", "CVA knocking tenderness"]]],
      ["pe", "Extremities and skin", "四肢、皮膚", [["不腫", "no pitting edema"], ["腫", "pitting edema"], ["沒有疹子", "no skin rash"]]],
      ["pe", "Neurological", "神經", [["四肢力氣正常", "full muscle power in all limbs"], ["瞳孔等大有反應", "pupils isocoric with light reflex"]]]] },
    { id: "ap", t: "檢查結果、你的想法", q: [
      ["area", "lab", "抽血、心電圖、影像", ""],
      ["area", "imp", "你覺得有哪些問題（一行一個）", ""]] }
  ];

  const S = (v, k) => String(v[k] || "").trim();
  const nil = s => /^(沒有|無|nil|no|none|denied|-)$/i.test(s);
  const opt = (v, k) => { for (const g of SPEC) for (const q of g.q) if (q[1] === k && q[0] === "one") return q[3].find(o => o[0] === v[k]); };
  const zh = (v, k) => (opt(v, k) || [""])[0], en = (v, k) => (opt(v, k) || ["", ""])[1];
  const list = (a, w) => a.length < 2 ? a.join("") : a.length === 2 ? a.join(` ${w} `) : a.slice(0, -1).join(", ") + `, ${w} ` + a[a.length - 1];
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : "";
  const lines = s => s.split("\n").map(x => x.trim()).filter(Boolean);
  /* 有／沒有：v.tri["fever"] 是 "+" 或 "-" */
  const tri = (v, id, sign, i) => { const out = []; for (const q of SPEC.find(g => g.id === id).q) if (q[0] === "tri") for (const o of q[2]) if ((v.tri || {})[o[1]] === sign) out.push(o[i]); return out; };
  const pe = v => SPEC.find(g => g.id === "pe").q.filter(q => q[0] === "pe").map(q => ({ en: q[1], zh: q[2], got: q[3].filter(o => ((v.pe || {})[q[1]] || []).includes(o[1])), x: String((v.pex || {})[q[1]] || "").trim() })).filter(r => r.got.length || r.x);
  const dur = (v, lang) => { const n = S(v, "dn"), u = opt(v, "du"); if (!n || !u) return ""; return lang === "zh" ? `${n} ${u[0]}` : `${n} ${u[1]}${n === "1" ? "" : "s"}`; };
  const quality = (v, i) => SPEC.find(g => g.id === "hpi").q.find(q => q[1] === "ql")[3].filter(o => (v.ql || []).includes(o[0])).map(o => o[i]);

  function note(v) {
    const out = [], sec = (h, a) => { a = a.filter(Boolean); if (a.length) out.push(h + "\n" + a.join("\n")); };
    const cc = S(v, "cce") || S(v, "ccz"), d = dur(v, "en"), age = S(v, "age"), sex = en(v, "sex");
    sec("Chief complaint", [cc && cap(cc) + (d ? ` for ${d}` : "")]);
    const who = [/^\d+$/.test(age) && `${age}-year-old`, sex || (age ? "patient" : ""), age && !/^\d+$/.test(age) && `(age: ${age})`].filter(Boolean).join(" ");
    const pos = tri(v, "ros", "+", 1), neg = tri(v, "ros", "-", 1), chronic = tri(v, "pmh", "+", 1), rad = S(v, "rad");
    const ql = quality(v, 1);
    sec("Present illness", [
      who && cc && `This ${who}${chronic.length ? ` with a history of ${list(chronic, "and")}` : ""} presented with ${cc}${d ? ` for ${d}` : ""}.`,
      en(v, "src") && `History was obtained from ${en(v, "src")}.`,
      en(v, "on") && `Onset: ${en(v, "on")}${S(v, "doing") ? `, while ${S(v, "doing")}` : ""}`,
      !en(v, "on") && S(v, "doing") && `Onset: while ${S(v, "doing")}`,
      S(v, "loc") && `Location: ${S(v, "loc")}`,
      rad && `Radiation: ${nil(rad) ? "none" : rad}`,
      ql.length && `Quality: ${ql.join(", ")}`,
      S(v, "sv") && `Severity: ${S(v, "sv")}/10`,
      (en(v, "tm") || S(v, "ep")) && `Timing: ${[en(v, "tm"), S(v, "ep") && `${S(v, "ep")} per episode`].filter(Boolean).join(", ")}`,
      en(v, "co") && `Course: ${en(v, "co")}`,
      S(v, "agg") && `Aggravating factors: ${S(v, "agg")}`,
      S(v, "rel") && `Relieving factors: ${S(v, "rel")}`,
      S(v, "story") && `Timeline:\n${lines(S(v, "story")).join("\n")}`,
      pos.length && `Associated symptoms: ${list(pos, "and")}.`,
      neg.length && `The patient denied ${list(neg, "or")}.`]);
    const nochr = tri(v, "pmh", "-", 1), op = S(v, "op"), med = S(v, "med"), alx = S(v, "alx"), fh = S(v, "fh"), tocc = S(v, "tocc");
    sec("Past history", [
      chronic.length && cap(list(chronic, "and")) + ".",
      nochr.length && `No history of ${list(nochr, "or")}.`,
      S(v, "pmx"),
      op && `Operation or admission: ${nil(op) ? "none" : op}`]);
    sec("Current medications", [med && (nil(med) ? "None" : lines(med).join("\n"))]);
    sec("Allergy", [v.al === "沒有" ? "No known allergy" : (alx || v.al === "有") && (alx || "Yes, details to be confirmed")]);
    sec("Family history", [fh && (nil(fh) ? "Non-contributory" : fh)]);
    sec("Personal and social history", [
      en(v, "smk") && cap(en(v, "smk")) + (S(v, "smx") && v.smk !== "不抽" ? `, ${S(v, "smx")}` : ""),
      cap(en(v, "alc")), cap(en(v, "btl")),
      S(v, "job") && `Occupation: ${S(v, "job")}`, S(v, "live") && `Living: ${S(v, "live")}`,
      tocc && `TOCC: ${nil(tocc) ? "none" : tocc}`, S(v, "gyn") && `LMP / pregnancy: ${S(v, "gyn")}`]);
    sec("Physical examination", [S(v, "vs") && `Vital signs: ${S(v, "vs")}`, ...pe(v).map(r => `${r.en}: ${[...r.got.map(o => o[1]), r.x].filter(Boolean).join(", ")}`)]);
    sec("Laboratory and imaging", [S(v, "lab")]);
    sec("Impression", lines(S(v, "imp")).map((x, i) => `${i + 1}. ${x}`));
    return out.join("\n\n");
  }

  function oral(v) {
    const out = [], end = a => { a = a.filter(Boolean); return a.length ? a.join("，") + "。" : ""; };
    const cc = S(v, "ccz") || S(v, "cce"), d = dur(v, "zh"), age = S(v, "age"), sex = v.sex ? v.sex + "性" : "";
    if (cc) out.push(`${age || sex ? `這是一位${age ? ` ${age}${/^\d+$/.test(age) ? " 歲" : ""}` : ""}${sex || "病人"}，` : ""}主訴${cc}${d ? ` ${d}` : ""}。`);
    const ql = quality(v, 0), rad = S(v, "rad"), pos = tri(v, "ros", "+", 0), neg = tri(v, "ros", "-", 0);
    const h = end([
      zh(v, "on") && `${zh(v, "on")}開始`, S(v, "doing") && `當時在${S(v, "doing")}`, S(v, "loc") && `位置在${S(v, "loc")}`,
      rad && (nil(rad) ? "沒有跑到別的地方" : `會跑到${rad}`), ql.length && `感覺是${ql.join("、")}`, S(v, "sv") && `程度 ${S(v, "sv")} 分`,
      zh(v, "tm"), S(v, "ep") && `每次 ${S(v, "ep")}`, zh(v, "co") && (v.co === "差不多" ? "跟一開始差不多" : `現在${zh(v, "co")}`),
      S(v, "agg") && `${S(v, "agg")}會更嚴重`, S(v, "rel") && `${S(v, "rel")}會比較好`]);
    if (h) out.push("現病史：" + h);
    if (S(v, "story")) out.push("經過：" + lines(S(v, "story")).join("；"));
    if (pos.length || neg.length) out.push(end([pos.length && `另外有${pos.join("、")}`, neg.length && `沒有${neg.join("、")}`]));
    const c = tri(v, "pmh", "+", 0), nc = tri(v, "pmh", "-", 0), op = S(v, "op"), med = S(v, "med"), alx = S(v, "alx");
    const p = end([c.length && `有${c.join("、")}`, nc.length && `沒有${nc.join("、")}`, S(v, "pmx"), op && (nil(op) ? "沒開過刀、沒住過院" : `開刀或住院：${op}`),
      med && (nil(med) ? "沒有固定吃藥" : `用藥：${lines(med).join("、")}`), v.al === "沒有" ? "沒有過敏" : alx ? `過敏：${alx}` : v.al === "有" ? "有過敏，內容還要確認" : ""]);
    if (p) out.push("過去病史：" + p);
    const fh = S(v, "fh"), s = end([fh && (nil(fh) ? "沒有特別的家族史" : `家族史：${fh}`),
      zh(v, "smk") && `抽菸：${v.smk}${S(v, "smx") && v.smk !== "不抽" ? `（${S(v, "smx")}）` : ""}`, zh(v, "alc") && `喝酒：${v.alc}`, zh(v, "btl") && `檳榔：${v.btl}`,
      S(v, "job") && `職業：${S(v, "job")}`, S(v, "live") && `居住：${S(v, "live")}`, S(v, "tocc") && `TOCC：${nil(S(v, "tocc")) ? "沒有" : S(v, "tocc")}`, S(v, "gyn") && `月經、懷孕：${S(v, "gyn")}`]);
    if (s) out.push("家族史和個人史：" + s);
    const e = [S(v, "vs") && `生命徵象 ${S(v, "vs")}`, ...pe(v).map(r => `${r.zh}：${[...r.got.map(o => o[0]), r.x].filter(Boolean).join("、")}`)].filter(Boolean);
    if (e.length) out.push("身體檢查：" + e.join("；") + "。");
    if (S(v, "lab")) out.push("檢查結果：" + lines(S(v, "lab")).join("；"));
    if (S(v, "imp")) out.push("我目前想到的問題：" + lines(S(v, "imp")).map((x, i) => `${i + 1}. ${x}`).join("；"));
    return out.join("\n\n");
  }

  /* 只提醒「還沒填」，不判斷病情 */
  function missing(v) {
    const m = [], no = (k, l) => { if (!S(v, k)) m.push(l); }, any = id => tri(v, id, "+", 0).length + tri(v, id, "-", 0).length;
    no("age", "年齡"); no("sex", "性別"); if (!S(v, "ccz") && !S(v, "cce")) m.push("主訴"); if (!dur(v, "zh")) m.push("多久");
    no("on", "怎麼開始"); no("co", "變好還是變嚴重"); no("agg", "什麼會更嚴重"); no("rel", "什麼會比較好");
    if (!any("ros")) m.push("其他症狀"); if (!any("pmh") && !S(v, "pmx")) m.push("慢性病"); no("op", "開刀住院"); no("med", "用藥");
    if (!S(v, "al") && !S(v, "alx")) m.push("過敏"); no("fh", "家族史"); no("smk", "抽菸"); no("alc", "喝酒"); no("tocc", "TOCC");
    if (v.sex === "女") no("gyn", "LMP、懷孕"); no("vs", "生命徵象");
    return m;
  }
  /* 看起來像身分證、居留證、手機、病歷號的字串 */
  function risky(v) {
    const m = (" " + JSON.stringify(v).replace(/\\[nrt]/g, " ") + " ").match(/[^A-Za-z0-9.]([A-Za-z][1289A-Da-d]\d{8}|09\d{2}[- ]?\d{3}[- ]?\d{3}|\d{7,})(?!\d)/);
    return m ? m[1] : "";
  }
  const SAMPLE = { age: "58", sex: "男", src: "本人", ccz: "胸口悶痛", cce: "chest tightness", dn: "2", du: "個月", on: "慢慢", loc: "胸口中間", rad: "沒有", ql: ["悶", "壓迫"], sv: "5", tm: "一陣一陣", ep: "5 分鐘", co: "差不多", agg: "爬樓梯、走快", rel: "休息",
    tri: { "dyspnea": "+", "fever": "-", "cold sweating": "-", "syncope": "-", "leg edema": "-", "cough": "-", "hypertension": "+", "diabetes mellitus": "-" }, pmx: "HTN for 10 years", op: "nil", med: "amlodipine 5 mg QD", al: "沒有", smk: "有抽", smx: "1 PPD for 30 years", alc: "應酬", btl: "不吃",
    vs: "T 36.6, P 78, RR 16, BP 148/88, SpO2 98%", pe: { "Chest": ["clear breath sounds bilaterally"], "Heart": ["regular heart beat", "no murmur"], "Extremities and skin": ["no pitting edema"] } };
  return { SPEC, note, oral, missing, risky, SAMPLE };
})();
if (typeof module !== "undefined") module.exports = HX;
