// Cookie on the Home Screen. The cats are the author's own pictures, traced into flat shapes (not included).
const CATS = /*CATS*/;
const APP = "https://claude.ai/artifact/YOUR-POCKET-COOKIE-ARTIFACT";
const P = (light, dark) => ({ light, dark });
const GROUND = P("#D6E6F5", "#16283F"), FLOOR = P("#BCD5EC", "#0E1B2D"), INK = P("#1D3350", "#EAF2FB"), GRAY = P("#1D3350C4", "#EAF2FBB8"), FAINT = P("#1D335038", "#EAF2FB38"), BAR = P("#2F6FB3", "#8FC1F2"), PEN = "#FFE27A", PENINK = "#1D3350";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading", textAlign: "leading" };
const pin = (...kids) => ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading" }, kids);
const at = (x, y, w, h, kid) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kid);
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });

// from start.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));

const num = v => (typeof v === "number" && isFinite(v) && v > 0 ? v : 0);
const money = v => "$" + Math.round(v).toLocaleString("en-AU");
const sum = list => list.reduce((a, b) => a + b, 0);

// The same rules as the mood on the Pocket Cookie page.
const LABEL = { happy: "Cookie is happy", lie: "Cookie is calm", beg: "Cookie is begging", shocked: "Cookie is shocked", angry: "Cookie is angry", sleep: "Cookie is asleep" };
const facts = ctx => {
  const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), first = s.week ? dayOf(s.week, ctx.timeZone) : NaN, day = today - first;
  const spent = sum(s.days), hour = +formatOf("en-US", { timeZone: ctx.timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(ctx.now)) % 24, gone = Math.min(Math.max(day + 1, 1), 7) / 7;
  const mood = hour >= 23 || hour < 5 ? "sleep" : !s.at ? "lie" : spent > s.budget * 1.5 && spent > s.earned ? "angry" : spent > s.budget ? "shocked" : spent >= s.budget * 0.85 ? "beg" : spent <= s.budget * gone || s.earned > spent ? "happy" : "lie";
  const gap = Math.round(spent) - Math.round(s.budget);
  return { spent, day, mood, first, old: s.at > 0 && ctx.now - s.at > 2 * DAY, week: day >= 7 ? "Last week" : "This week", over: gap > 0, gap: gap > 0 ? money(gap) + " over" : money(-gap) + " left" };
};

// Each cat is a stack of flat shapes: "rrggbb" + outlines, 2 letters for each x and y.
const A = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_", DRAWN = {};
const shapes = name => DRAWN[name] ??= CATS[name].s.split("|").map(p => ({ fill: "#" + p.slice(0, 6), d: p.slice(6).split(" ").flatMap(o => {
  const v = i => Math.round((A.indexOf(o[i]) * 64 + A.indexOf(o[i + 1])) / 4.095) / 1000, d = [];
  for (let i = 0; i < o.length; i += 4) d.push([i ? "L" : "M", v(i), v(i + 2)]);
  return [...d, ["Z"]];
}) }));
// The cat stands on the line y = floor, its right side at x = right, inside w x h.
const cat = (ctx, mood, right, floor, w, h) => {
  const r = CATS[mood].r, cw = Math.min(w, h / r), ch = cw * r;
  const art = ZStack({ align: "topLeading", width: cw, height: ch, label: LABEL[mood] }, shapes(mood).map(p => Path({ d: p.d, fill: p.fill, width: cw, height: ch })));
  return at(right - cw, floor - ch, cw, ch, art);
};

const pen = (value, font) => t(value, font, "bold", { color: PENINK, background: PEN, cornerRadius: 8, padding: { horizontal: 8 }, height: font * 1.2, contentTransition: "numericText", accentable: true, privacy: true });
const age = (ctx, font) => HStack({ spacing: 4 }, t("Age", font, "regular", { color: GRAY }), Text({ date: ctx.state.at, style: "relative", font, color: GRAY, lineLimit: 1, ...LEFT }));
// 7 days, Monday first. A day with nothing is a dot.
const week = (s, f, w, h) => { const top = Math.max(...s.days, 1);
  return HStack({ spacing: 0, width: w }, s.days.map((v, i) => VStack({ spacing: 4, width: w / 7 },
    ZStack({ align: "bottom", width: 10, height: h }, Capsule({ width: 10, height: Math.max(10, v / top * h), fill: v > 0 ? BAR : FAINT, privacy: true })),
    t(sayDay(4 + i, "en-AU", { weekday: "narrow" }), 13, i === f.day ? "bold" : "regular", { color: i === f.day ? INK : GRAY })))); };
// Words and number open Pocket Cookie.
const hero = (ctx, f, w) => Link(APP, VStack({ align: "leading", spacing: 2, width: w, frameAlign: "leading" },
  f.old ? age(ctx, 15) : t(f.week, 15, "semibold", LEFT), pen(money(f.spent), 34),
  t(f.gap + (f.over ? " " : " of ") + money(ctx.state.budget) + (f.over ? " budget" : ""), 13, "semibold", { ...LEFT, minScale: 0.8, padding: { top: 2 }, privacy: true })));
// The breakdown: 6 kinds, the smallest together when there are more. Early in the week the history takes the free room.
const kinds = (list, w, title) => {
  const cell = c => VStack({ align: "leading", spacing: 4, width: w / 2, height: 46, frameAlign: "leading" }, c ? [t(c[0], 13, "regular", { color: GRAY, ...LEFT }), t(money(c[1]), 13, "bold", { ...LEFT, privacy: true })] : null);
  return VStack({ align: "leading", spacing: 0, width: w }, title ? t("Where it went", 15, "semibold", { height: 26, frameAlign: "topLeading", maxWidth: "infinity" }) : null,
    [0, 2, 4].filter(i => i < list.length).map(i => HStack({ spacing: 0, height: 46 }, cell(list[i]), cell(list[i + 1]))));
};
const below = (ctx, f, w, room) => {
  const all = Object.entries(ctx.state.cats).sort((a, b) => b[1] - a[1]), list = all.length > 6 ? [...all.slice(0, 5), ["All the rest", sum(all.slice(5).map(c => c[1]))]] : all;
  const n = Math.ceil(list.length / 2), title = n > 1 || room > 200 && n > 0, used = n ? n * 46 + (title ? 26 : 0) + 16 : 0, left = room - used - 28, chart = ctx.state.weeks.length > 0 && left >= 70;
  if (!n && !chart) return t("Nothing spent yet", 20, "bold", LEFT);
  return VStack({ align: "leading", spacing: 16, width: w }, n ? kinds(list, w, title) : null, chart ? history(ctx, f, w, left) : null);
};
const history = (ctx, f, w, h) => { const ws = ctx.state.weeks, n = ws.length;
  return VStack({ align: "leading", spacing: 6, width: w }, t("Last " + n + " weeks", 15, "semibold", { height: 22, ...LEFT }),
    Chart({ type: "bar", data: ws.map((y, i) => ({ x: sayDay(f.first - (n - 1 - i) * 7, "en-AU", { day: "numeric", month: "numeric" }), y })), color: BAR, highlight: -1, goal: ctx.state.budget, barRadius: 5, barWidth: 0.5, xAxis: true, yAxis: false, axisColor: GRAY, width: w, height: h, privacy: true, label: "Spending by week, the dashed line is the budget" })); };

widget = {
  layout: 2,
  initialState: { at: 0, week: "", budget: 0, earned: 0, days: [0, 0, 0, 0, 0, 0, 0], weeks: [], cats: {} },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), time = d && typeof d.at === "string" ? Date.parse(d.at) : NaN;
    if (isNaN(time) || !num(d.budget) || !/^\d{4}-\d{2}-\d{2}$/.test(d.week)) return;
    const list = v => (Array.isArray(v) ? v : []);
    Object.assign(ctx.state, { at: time, week: d.week, budget: num(d.budget), earned: num(d.earned), days: Array.from({ length: 7 }, (_, i) => num(list(d.days)[i])), weeks: list(d.weeks).slice(-6).map(num),
      cats: Object.fromEntries(list(d.cats).filter(c => c && typeof c.name === "string" && c.name.trim() && num(c.amount)).slice(0, 12).map(c => [c.name.trim(), num(c.amount)])) });
  },
  // Cookie sleeps from 23:00 to 5:00.
  timeline(ctx) {
    const d = new Date(ctx.now), on = (n, h) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h).getTime() + 1000;
    return [on(0, 5), on(0, 23), on(1, 0), on(1, 5), on(1, 23)].filter(x => x > ctx.now).map(x => ({ at: x, state: {} }));
  },
  render(ctx) {
    const { width: W, height: H, family: F, state: s } = ctx, f = facts(ctx), small = F === "small", wide = F === "extraWide", tall = F === "large" || F === "extraLarge";
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: BAR, color: INK, design: "rounded", fullBleed: true, padding: 0, ...FULL, align: "topLeading", frameAlign: "topLeading" };
    const floor = tall ? 162 : H, words = tall || wide ? (wide ? 180 : 160) : 160;
    if (!s.at) return ZStack(root, tall || wide ? at(0, wide ? H * 0.72 : H * 0.6, W, H, Rectangle({ fill: FLOOR, width: W, height: H * 0.4 })) : null,
      at(20, 20, small ? 122 : 150, 60, VStack({ align: "leading", spacing: 4 }, t("Cookie", small ? 17 : 28, "bold"), t("First look at 7 am", 13, "regular", { color: GRAY }))),
      cat(ctx, f.mood, tall ? W - 24 : wide ? W - 60 : small ? W - 14 : W - 14, tall ? H * 0.6 : wide ? H * 0.72 : H, tall ? 290 : wide ? 340 : small ? 134 : 160, tall ? H * 0.6 - 100 : wide ? 230 : small ? 84 : 146));
    if (small) return ZStack(root, at(20, 16, 122, 74, VStack({ align: "leading", spacing: 3, width: 122, frameAlign: "leading" },
      f.old ? age(ctx, 13) : t(f.week, 13, "semibold", LEFT), pen(money(f.spent), 28), t(f.gap, 13, "semibold", { ...LEFT, privacy: true }))),
      cat(ctx, f.mood, W - 16, H, 118, 74));
    const top = at(20, 16, words, 126, VStack({ align: "leading", spacing: 8, width: words, frameAlign: "leading" }, hero(ctx, f, words), week(s, f, words, 18)));
    if (!tall && !wide) return ZStack(root, cat(ctx, f.mood, W - 16, H, 144, 144), top);
    if (wide) { const half = W / 2;
      return ZStack(root, at(half, 0, half, H, Rectangle({ fill: FLOOR, width: half, height: H })), cat(ctx, f.mood, half - 16, H, 290, 196), top,
        at(half + 20, 20, half - 40, 318, below(ctx, f, half - 40, 318))); }
    return ZStack(root, at(0, floor, W, H - floor, Rectangle({ fill: FLOOR, width: W, height: H - floor })), cat(ctx, f.mood, W - 16, floor, 144, 144), top,
      at(20, floor + 12, W - 40, H - floor - 32, below(ctx, f, W - 40, H - floor - 32)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = ctx.state, n = sum(s.days); return s.at ? Gauge({ value: Math.min(n, s.budget), max: s.budget, valueLabel: money(n), label: "Spent this week", style: "circularCapacity", privacy: true }) : Icon("cat", { font: 28, label: "Cookie" }); },
    rectangular: ctx => { const s = ctx.state, f = facts(ctx);
      return VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, HStack({ spacing: 4 }, Icon("cat", { font: 14, style: "fill" }), t(s.at ? f.week : "Cookie", 15, "semibold", { color: "primary" })),
        t(s.at ? money(f.spent) + ", " + f.gap : "Ready at 7 am", 15, "regular", { color: "primary", minScale: 0.7, privacy: true }), s.at ? Progress({ value: Math.min(f.spent, s.budget), total: s.budget, privacy: true }) : null); },
    inline: ctx => { const s = ctx.state, f = facts(ctx); return Text(s.at ? "Spent " + money(f.spent) + " of " + money(s.budget) : "Cookie at 7 am", { privacy: true }); },
  },
};
