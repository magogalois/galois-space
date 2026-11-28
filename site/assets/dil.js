/* Renders ChatGPT "generative UI" markup (<card>, <box>, <svg>, <slider>, {#each}, …)
 * plus Markdown + LaTeX into plain DOM. No framework; widgets re-render on state change
 * and are patched in place so sliders keep working while dragged. */
(function () {
  "use strict";

  const EN = () => window.I18N && window.I18N.lang === "en";
  const L = (ko, en) => (EN() ? en : ko);
  const SANDBOX = () => L("ChatGPT 대화 안에서만 받을 수 있는 파일입니다", "This file is only available inside the original ChatGPT conversation");
  const md = window.markdownit({ html: false, linkify: true, breaks: false });
  const SVG_NS = "http://www.w3.org/2000/svg";
  const SVG_TAGS = new Set(["svg", "g", "path", "circle", "rect", "line", "polyline", "polygon", "ellipse",
    "text", "tspan", "defs", "marker", "linearGradient", "radialGradient", "stop", "clipPath", "use", "pattern", "mask"]);
  const KEEP_CASE = new Set(["viewBox", "preserveAspectRatio", "markerWidth", "markerHeight", "refX", "refY",
    "markerUnits", "gradientUnits", "patternUnits", "textLength", "lengthAdjust", "startOffset", "pathLength"]);
  const BLOCK_START = /^[ \t]{0,3}(?:<(?:[A-Z][A-Za-z0-9]+|card|box|row|grid|AsyncImage|AsyncImageGroup|Chart|LearningViz|WritingBlock|svg|math|title|text|caption|button|slider|divider|icon|badge|radio-group|checkbox|spacer|label|figure-image|callout)\b|\{[@#])/;
  const ICONS = { file: "📄", "file-code": "📄", download: "⬇", "arrow-down": "↓", "arrow-right": "→", check: "✓" };
  const SIZE = { xs: ".75rem", sm: ".875rem", md: "1rem", lg: "1.2rem", xl: "1.45rem", "2xl": "1.85rem", "3xl": "2.3rem" };
  const RADIUS = { none: "0", sm: "6px", md: "10px", lg: "14px", xl: "20px", full: "999px" };

  /* ---------------- math + markdown ---------------- */
  function tex(src, display) {
    try { return katex.renderToString(src, { displayMode: display, throwOnError: false, strict: false }); }
    catch (e) { return `<code>${escapeHtml(src)}</code>`; }
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }
  function mdRender(text, inline) {
    const stash = [];
    const keep = (html) => `\uE000${stash.push(html) - 1}\uE001`;
    text = text
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => keep(tex(m, true)))
      .replace(/\\\[([\s\S]+?)\\\]/g, (_, m) => keep(tex(m, true)))
      .replace(/\\\(([\s\S]+?)\\\)/g, (_, m) => keep(tex(m, false)))
      .replace(/<Entity\s+value="([^"]*)"[^>]*\/>/g, (_, v) => `**${v}**`);
    let html = inline ? md.renderInline(text) : md.render(text);
    html = html.replace(/\uE000(\d+)\uE001/g, (_, i) => stash[+i]);
    return html.replace(/href="sandbox:[^"]*"/g, 'href="#" class="sandbox-link" title="' + SANDBOX() + '"');
  }

  /* ---------------- parser ---------------- */
  function skipString(s, i) { const q = s[i++]; while (i < s.length && s[i] !== q) i += s[i] === "\\" ? 2 : 1; return i + 1; }
  function skipTemplate(s, i) {
    i++;
    while (i < s.length && s[i] !== "`") {
      if (s[i] === "\\") i += 2;
      else if (s[i] === "$" && s[i + 1] === "{") i = skipBraces(s, i + 1);
      else i++;
    }
    return i + 1;
  }
  function skipBraces(s, i) { // s[i] === "{" -> index after matching "}"
    let depth = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === '"' || c === "'") { i = skipString(s, i); continue; }
      if (c === "`") { i = skipTemplate(s, i); continue; }
      if (c === "{") depth++;
      else if (c === "}" && --depth === 0) return i + 1;
      i++;
    }
    throw new Error("unbalanced {");
  }
  const unescapeStr = (v) => v.replace(/\\(["\\])/g, "$1");

  function parseElement(s, i) { // s[i] === "<"
    const start = i;
    const m = /^<([A-Za-z][\w.-]*)/.exec(s.slice(i, i + 64));
    const tag = m[1]; i += m[0].length;
    const attrs = {};
    for (;;) {
      while (/\s/.test(s[i])) i++;
      if (s.startsWith("/>", i)) return { node: { t: "el", tag, attrs, children: [], start }, end: i + 2 };
      if (s[i] === ">") { i++; break; }
      const an = /^[^\s=/>]+/.exec(s.slice(i, i + 64));
      if (!an) throw new Error(`bad attribute in <${tag}> at ${i}`);
      const name = an[0]; i += name.length;
      if (s[i] !== "=") { attrs[name] = { k: "lit", v: true }; continue; }
      i++;
      if (s[i] === '"' || s[i] === "'") { const e = skipString(s, i); attrs[name] = { k: "lit", v: unescapeStr(s.slice(i + 1, e - 1)) }; i = e; }
      else if (s[i] === "{") { const e = skipBraces(s, i); attrs[name] = { k: "expr", v: s.slice(i + 1, e - 1) }; i = e; }
      else { const v = /^[^\s/>]+/.exec(s.slice(i))[0]; attrs[name] = { k: "lit", v }; i += v.length; }
    }
    const raw = tag === "math" || tag === "LearningViz" || tag === "WritingBlock";
    if (raw) {
      const close = s.indexOf(`</${tag}>`, i);
      return { node: { t: "el", tag, attrs, children: [{ t: "text", v: s.slice(i, close) }], start }, end: close + tag.length + 3 };
    }
    const r = parseChildren(s, i, `</${tag}>`);
    return { node: { t: "el", tag, attrs, children: r.nodes, start }, end: r.end + tag.length + 3 };
  }

  // Parses until `stop` ("</tag>", "{/each}", "{:else" …). Returns index of the stop token.
  function parseChildren(s, i, stop) {
    const nodes = [];
    let text = "";
    const flush = () => { if (text) nodes.push({ t: "text", v: text }); text = ""; };
    while (i < s.length) {
      if (stop && s.startsWith(stop, i)) { flush(); return { nodes, end: i }; }
      if (stop === "{/if}" && s.startsWith("{:else", i)) { flush(); return { nodes, end: i }; }
      const c = s[i];
      if (c === "<" && /[A-Za-z]/.test(s[i + 1] || "")) {
        flush(); const r = parseElement(s, i); nodes.push(r.node); i = r.end; continue;
      }
      if (c === "{" && stop) {
        flush();
        const e = skipBraces(s, i);
        const inner = s.slice(i + 1, e - 1).trim();
        if (inner.startsWith("#each")) {
          const m = /^#each\s+([\s\S]+)\s+as\s+([\w$]+|\{[^}]*\}|\[[^\]]*\])(?:\s*,\s*([\w$]+))?\s*$/.exec(inner);
          const r = parseChildren(s, e, "{/each}");
          nodes.push({ t: "each", list: m[1], item: m[2], index: m[3], children: r.nodes });
          i = r.end + 7; continue;
        }
        if (inner.startsWith("#if")) {
          const branches = [];
          let cond = inner.slice(3).trim(), j = e;
          for (;;) {
            const r = parseChildren(s, j, "{/if}");
            branches.push({ cond, children: r.nodes });
            if (s.startsWith("{/if}", r.end)) { i = r.end + 5; break; }
            const ee = skipBraces(s, r.end);
            const tok = s.slice(r.end + 1, ee - 1).trim(); // ":else" or ":else if x"
            cond = tok.startsWith(":else if") ? tok.slice(8).trim() : "true";
            j = ee;
          }
          nodes.push({ t: "if", branches }); continue;
        }
        if (inner.startsWith("@body")) { nodes.push({ t: "body", code: inner.slice(5).trim() }); i = e; continue; }
        nodes.push({ t: "expr", code: inner }); i = e; continue;
      }
      text += c; i++;
    }
    flush();
    if (stop) throw new Error(`missing ${stop}`);
    return { nodes, end: i };
  }

  // Splits a message into markdown chunks and widget chunks.
  function segment(text) {
    const segs = [];
    let mdBuf = "", i = 0, inFence = false;
    const pushMd = () => { if (mdBuf.trim()) segs.push({ kind: "md", text: mdBuf }); mdBuf = ""; };
    while (i < text.length) {
      const nl = text.indexOf("\n", i);
      const lineEnd = nl < 0 ? text.length : nl + 1;
      const line = text.slice(i, lineEnd);
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (!inFence && /^:::writing/.test(line)) {
        const close = text.indexOf("\n:::", lineEnd);
        const end = close < 0 ? text.length : close + 4;
        pushMd(); segs.push({ kind: "writing", text: text.slice(lineEnd, close < 0 ? end : close) });
        i = end; continue;
      }
      if (!inFence && BLOCK_START.test(line)) {
        const at = i + line.search(/[<{]/);
        try {
          const nodes = [];
          let j = at;
          for (;;) { // gather consecutive widget nodes (e.g. {@body} + <card>) into one widget
            if (text[j] === "<") { const r = parseElement(text, j); nodes.push(r.node); j = r.end; }
            else {
              const e = skipBraces(text, j);
              const r = parseChildren(text.slice(0, e) + "\u0001", j, "\u0001");
              nodes.push(...r.nodes); j = e;
            }
            const rest = /^\s*/.exec(text.slice(j))[0];
            const k = j + rest.length;
            if (k < text.length && BLOCK_START.test(text.slice(k, text.indexOf("\n", k) < 0 ? undefined : text.indexOf("\n", k)))) { j = k; continue; }
            break;
          }
          pushMd();
          segs.push({ kind: "widget", nodes });
          i = j; continue;
        } catch (err) {
          console.warn("widget parse failed, showing as text", err);
        }
      }
      mdBuf += line; i = lineEnd;
    }
    pushMd();
    return segs;
  }

  /* ---------------- evaluation ---------------- */
  const fnCache = new Map();
  function compile(code, asStmt) {
    const key = (asStmt ? "S" : "E") + code;
    if (!fnCache.has(key)) {
      let body;
      if (asStmt) {
        const names = [];
        for (const m of code.matchAll(/(?:const|let|var)\s+(\[[^\]]*\]|\{[^}]*\}|[A-Za-z_$][\w$]*)/g))
          names.push(...m[1].replace(/[[\]{}]/g, "").split(",").map((x) => x.split(":").pop().trim()).filter(Boolean));
        body = `with(__s){${code};\nreturn {${names.join(",")}};}`;
      } else body = `with(__s){return (${code}\n);}`;
      fnCache.set(key, new Function("__s", body));
    }
    return fnCache.get(key);
  }
  function ev(code, scope) {
    try { return compile(code, false)(scope); } catch (e) { console.warn("expr failed:", code, e); return undefined; }
  }
  const child = (scope, vars) => Object.assign(Object.create(scope), vars);
  function attrVal(a, scope) { return a == null ? undefined : a.k === "expr" ? ev(a.v, scope) : a.v; }
  function dedent(t) { return t.split("\n").map((l) => l.replace(/^[ \t]+/, "")).join("\n"); }

  /* ---------------- rendering ---------------- */
  let current = null; // widget being rendered (for hooks)
  const DIL = {
    useState(init) {
      const w = current, idx = w.hook++;
      if (!(idx in w.state)) w.state[idx] = typeof init === "function" ? init() : init;
      return [w.state[idx], (v) => { w.state[idx] = typeof v === "function" ? v(w.state[idx]) : v; w.update(); }];
    },
  };
  const GenUI = { openUrl(u) { if (!String(u).startsWith("sandbox:")) window.open(u, "_blank", "noopener"); } };

  function px(v) { return typeof v === "number" ? `${v * 4}px` : v; }
  function size(v) { return typeof v === "number" ? `${v}px` : v; }
  function applyBox(el, A) {
    const st = el.style;
    if (A.background) st.background = A.background;
    if (A.color && A.color !== "default") st.color = A.color;
    if (A.radius) st.borderRadius = RADIUS[A.radius] || size(A.radius);
    if (A.padding != null) {
      if (typeof A.padding === "object") {
        const p = A.padding;
        if (p.x != null) { st.paddingLeft = st.paddingRight = px(p.x); }
        if (p.y != null) { st.paddingTop = st.paddingBottom = px(p.y); }
        for (const s of ["top", "right", "bottom", "left"]) if (p[s] != null) st["padding" + s[0].toUpperCase() + s.slice(1)] = px(p[s]);
      } else st.padding = px(A.padding);
    }
    if (A.gap != null) st.gap = px(A.gap);
    if (A.border === true || A.border === "true") el.classList.add("dil-border");
    else if (A.border && typeof A.border === "object") {
      for (const [side, b] of Object.entries(A.border)) {
        const css = `${b.size || 1}px solid ${b.color || "var(--line)"}`;
        if (side === "all") st.border = css; else st["border" + side[0].toUpperCase() + side.slice(1)] = css;
      }
    }
    if (A.align) st.alignItems = { start: "flex-start", end: "flex-end" }[A.align] || A.align;
    if (A.justify) st.justifyContent = { start: "flex-start", end: "flex-end", between: "space-between" }[A.justify] || A.justify;
    if (A.flex != null) st.flex = String(A.flex);
    for (const k of ["width", "height", "minHeight", "maxWidth", "minWidth", "maxHeight"]) if (A[k] != null) st[k] = size(A[k]);
    if (A.theme === "dark") el.classList.add("dil-dark");
    if (A.wrap) st.flexWrap = "wrap";
  }

  function textHtml(raw, el) {
    const t = dedent(raw).replace(/^\n+|\n+$/g, "");
    if (!t.trim()) return;
    const blocky = /\n\s*\n|^\s*([-*] |\d+\. |\|)/m.test(t);
    const span = document.createElement(blocky ? "div" : "span");
    span.className = "dil-md";
    span.innerHTML = mdRender(t, !blocky);
    el.appendChild(span);
  }

  function renderNodes(nodes, scope, parent, ctx) {
    let buf = "";
    const flush = () => { if (buf) { ctx.svg ? parent.appendChild(document.createTextNode(buf.replace(/\s+/g, " "))) : textHtml(buf, parent); } buf = ""; };
    for (const n of nodes) {
      if (n.t === "text") { buf += n.v; continue; }
      if (n.t === "expr") { const v = ev(n.code, scope); buf += v == null ? "" : String(v); continue; }
      flush();
      if (n.t === "body") {
        try { scope = child(scope, compile(n.code, true)(scope)); } catch (e) { console.warn("@body failed", n.code, e); }
      } else if (n.t === "each") {
        const list = ev(n.list, scope) || [];
        Array.from(list).forEach((item, idx) => {
          let vars = {};
          if (/^[[{]/.test(n.item)) {
            const names = n.item.replace(/[[\]{}]/g, "").split(",").map((x) => x.trim());
            names.forEach((nm, k) => { vars[nm] = n.item[0] === "[" ? item[k] : item[nm]; });
          } else vars[n.item] = item;
          if (n.index) vars[n.index] = idx;
          renderNodes(n.children, child(scope, vars), parent, ctx);
        });
      } else if (n.t === "if") {
        const br = n.branches.find((b) => ev(b.cond, scope));
        if (br) renderNodes(br.children, scope, parent, ctx);
      } else if (n.t === "el") {
        const el = renderEl(n, scope, ctx);
        if (el) parent.appendChild(el);
      }
    }
    flush();
  }

  function renderEl(n, scope, ctx) {
    const A = {};
    for (const [k, a] of Object.entries(n.attrs)) A[k] = attrVal(a, scope);
    const tag = n.tag;

    if (tag === "svg" || (ctx.svg && SVG_TAGS.has(tag))) {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(A)) {
        if (v == null || v === false || /^on/i.test(k) || k === "href" && /^\s*javascript:/i.test(v)) continue;
        const name = k === "className" ? "class" : KEEP_CASE.has(k) ? k : k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
        el.setAttribute(name, v === true ? "" : String(v));
      }
      if (tag === "svg") {
        el.classList.add("dil-svg");
        if (!A.style) el.setAttribute("width", "100%");
        // ChatGPT draws these for a ~360px chat column; keep them near that scale on wide screens.
        const vb = String(A.viewBox || "").trim().split(/[\s,]+/).map(Number);
        if (vb.length === 4 && vb[2] > 0) el.style.maxWidth = `${Math.round(vb[2] * 1.6)}px`;
        el.style.maxHeight = "70vh";
      }
      renderNodes(n.children, scope, el, { ...ctx, svg: true });
      return el;
    }

    const div = (cls) => { const d = document.createElement("div"); d.className = cls; return d; };
    let el;
    switch (tag) {
      case "card": el = div("dil-card"); break;
      case "callout": el = div("dil-callout"); break;
      case "box": el = div("dil-box"); if (A.class === "kp") el.classList.add("dil-kp"); break;
      case "row": el = div("dil-row"); break;
      case "grid": el = div("dil-grid"); el.style.setProperty("--cols", A.columns || 2); break;
      case "grid-item": el = div("dil-cell"); break;
      case "title": el = div("dil-title"); el.style.fontSize = SIZE[A.size] || SIZE.lg; break;
      case "text": el = div("dil-text"); if (A.size) el.style.fontSize = SIZE[A.size]; break;
      case "caption": el = div("dil-caption"); break;
      case "label": el = div("dil-label"); break;
      case "badge": el = document.createElement("span"); el.className = "dil-badge"; break;
      case "spacer": el = div("dil-spacer"); break;
      case "divider": el = document.createElement("hr"); el.className = "dil-divider"; if (A.color) el.style.borderColor = A.color; return el;
      case "icon": el = document.createElement("span"); el.className = "dil-icon"; el.textContent = ICONS[A.name] || "•"; if (A.color) el.style.color = A.color; el.style.fontSize = SIZE[A.size] || ""; return el;
      case "math": {
        el = document.createElement(A.block ? "div" : "span"); el.className = "dil-math";
        const src = A.value != null ? A.value : (n.children[0] && n.children[0].v) || "";
        el.innerHTML = tex(String(src), !!A.block); return el;
      }
      case "button": {
        el = document.createElement("button"); el.className = "dil-button";
        const code = n.attrs.onClick && n.attrs.onClick.v;
        if (code && code.includes("sandbox:")) { el.disabled = true; el.title = SANDBOX(); }
        else if (typeof A.onClick === "function") el.addEventListener("click", () => A.onClick());
        break;
      }
      case "slider": return slider(A);
      case "radio-group": {
        el = div("dil-radio-group"); if (A.direction === "row") el.style.flexDirection = "row";
        renderNodes(n.children, scope, el, { ...ctx, radio: { value: A.value, onChange: A.onChange, name: "r" + Math.random().toString(36).slice(2) } });
        return el;
      }
      case "radio": {
        const r = ctx.radio || {};
        el = document.createElement("label"); el.className = "dil-choice";
        const inp = document.createElement("input"); inp.type = "radio"; inp.name = r.name; inp.value = A.value;
        inp.checked = r.value === A.value;
        inp.addEventListener("change", () => r.onChange && r.onChange(A.value));
        el.appendChild(inp); renderNodes(n.children, scope, el, ctx); return el;
      }
      case "checkbox": {
        el = document.createElement("label"); el.className = "dil-choice";
        const inp = document.createElement("input"); inp.type = "checkbox"; inp.checked = !!A.checked;
        inp.addEventListener("change", (e) => A.onChange && A.onChange(e.target.checked));
        el.appendChild(inp); renderNodes(n.children, scope, el, ctx); return el;
      }
      case "figure-image": {
        el = document.createElement("figure"); el.className = "dil-figure";
        if (A.maxWidth) el.style.maxWidth = A.maxWidth;
        const img = document.createElement("img"); img.src = A.src; img.alt = A.caption || ""; img.loading = "lazy";
        img.addEventListener("click", () => window.dispatchEvent(new CustomEvent("dil:zoom", { detail: { src: img.src } })));
        el.appendChild(img);
        if (A.caption) { const c = document.createElement("figcaption"); c.textContent = A.caption; el.appendChild(c); }
        return el;
      }
      case "AsyncImage": return images(ctx.images[A.ref] || ctx.images[n.start], A, false);
      case "AsyncImageGroup": return images(ctx.images[A.ref] || ctx.images[n.start], A, true);
      case "Chart": return chart(A.content);
      case "LearningViz": return learningViz(A, (n.children[0] && n.children[0].v) || "");
      case "WritingBlock": el = div("dil-writing"); el.innerHTML = mdRender(n.children[0] ? n.children[0].v : "", false); return el;
      case "Entity": el = document.createElement("strong"); el.textContent = A.value; return el;
      default:
        if (window.DILComponents && window.DILComponents[tag]) return window.DILComponents[tag](A);
        el = div("dil-box");
    }
    applyBox(el, A);
    renderNodes(n.children, scope, el, ctx);
    return el;
  }

  function slider(A) {
    const wrap = document.createElement("div"); wrap.className = "dil-slider";
    const inp = document.createElement("input");
    Object.assign(inp, { type: "range", min: A.min ?? 0, max: A.max ?? 100, step: A.step ?? 1 });
    inp.value = A.value;
    inp.addEventListener("input", (e) => A.onChange && A.onChange(Number(e.target.value)));
    wrap.appendChild(inp);
    if (Array.isArray(A.marks)) {
      const marks = document.createElement("div"); marks.className = "dil-marks";
      for (const m of A.marks) { const s = document.createElement("span"); s.textContent = m.label ?? m.value; marks.appendChild(s); }
      wrap.appendChild(marks);
    }
    return wrap;
  }

  function images(items, A, group) {
    const wrap = document.createElement("div");
    wrap.className = group ? "dil-img-group" : "dil-img-one";
    if (A.maxWidth) wrap.style.maxWidth = A.maxWidth;
    const ratio = String(A.aspectRatio || "4:3").replace(":", " / ");
    const list = (items || []).filter((x) => x.src);
    if (!list.length) {
      const ph = document.createElement("div"); ph.className = "dil-img-missing"; ph.style.aspectRatio = ratio;
      ph.textContent = Array.isArray(A.query) ? A.query[0] : A.query || "image";
      wrap.appendChild(ph); return wrap;
    }
    for (const it of list) {
      const fig = document.createElement("figure");
      const img = document.createElement("img");
      img.src = it.src; img.loading = "lazy"; img.alt = Array.isArray(A.query) ? A.query.join(", ") : A.query || "";
      img.style.aspectRatio = ratio; img.style.objectFit = A.fit === "contain" ? "contain" : "cover";
      img.addEventListener("click", () => window.dispatchEvent(new CustomEvent("dil:zoom", { detail: it })));
      fig.appendChild(img);
      if (it.source) {
        const cap = document.createElement("figcaption");
        const a = document.createElement("a"); a.href = it.source; a.target = "_blank"; a.rel = "noopener";
        try { a.textContent = new URL(it.source).hostname.replace(/^www\./, ""); } catch { a.textContent = "source"; }
        cap.appendChild(a); fig.appendChild(cap);
      }
      wrap.appendChild(fig);
    }
    return wrap;
  }

  const PALETTE = ["#3b82c4", "#d0743c", "#2f9e7a", "#a35bc9", "#c9a227"];
  function chart(c) {
    const box = document.createElement("div"); box.className = "dil-chart";
    const canvas = document.createElement("canvas"); box.appendChild(canvas);
    if (!c || !window.Chart) return box;
    requestAnimationFrame(() => {
      const css = getComputedStyle(document.documentElement);
      const ink = css.getPropertyValue("--muted").trim() || "#666", grid = css.getPropertyValue("--line").trim() || "#ddd";
      new Chart(canvas, {
        type: c.chartType === "area" ? "line" : c.chartType || "line",
        data: {
          labels: c.data.map((d) => d[c.xKey]),
          datasets: c.series.map((s, k) => ({ label: s.label || s.dataKey, data: c.data.map((d) => d[s.dataKey]),
            borderColor: PALETTE[k % 5], backgroundColor: PALETTE[k % 5] + "33", tension: 0.35, pointRadius: 2, borderWidth: 2 })),
        },
        options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { labels: { color: ink, boxWidth: 12 } } },
          scales: { x: { ticks: { color: ink }, grid: { color: grid } }, y: { ticks: { color: ink }, grid: { color: grid } } } },
      });
    });
    return box;
  }

  // Stand-ins for ChatGPT's built-in learning visualizations.
  function learningViz(A, body) {
    const type = A.type_id;
    const src = type === "EULER_FORMULA" ? `
{@body const [t,setT]=DIL.useState(60)}
<card gap={3}>
  <caption>EULER FORMULA · ${L("단위원 위의 회전", "rotation on the unit circle")}</caption>
  <math block={true} value="${(body.trim() || "e^{i\\theta}=\\cos\\theta+i\\sin\\theta").replace(/\\/g, "\\\\").replace(/"/g, "")}"/>
  <svg viewBox="0 0 320 260">
    <circle cx="160" cy="130" r="100" fill="none" stroke="currentColor" opacity=".3"/>
    <path d="M40 130 H280 M160 250 V10" stroke="currentColor" opacity=".5"/>
    <line x1="160" y1="130" x2={160+100*Math.cos(t*Math.PI/180)} y2={130-100*Math.sin(t*Math.PI/180)} stroke="#3b82c4" strokeWidth="3"/>
    <line x1={160+100*Math.cos(t*Math.PI/180)} y1="130" x2={160+100*Math.cos(t*Math.PI/180)} y2={130-100*Math.sin(t*Math.PI/180)} stroke="#d0743c" strokeDasharray="4 3" strokeWidth="2"/>
    <circle cx={160+100*Math.cos(t*Math.PI/180)} cy={130-100*Math.sin(t*Math.PI/180)} r="5" fill="#3b82c4"/>
  </svg>
  <row><label>θ = {t}°</label><spacer/><caption>cos θ = {Math.cos(t*Math.PI/180).toFixed(3)} · sin θ = {Math.sin(t*Math.PI/180).toFixed(3)}</caption></row>
  <slider min={0} max={360} step={1} value={t} onChange={setT}/>
</card>` : type === "LOGARITHM_INVERSE_EXPONENTIAL" ? `
{@body const [b,setB]=DIL.useState(${(A.initial_values && A.initial_values.base) || 2})}
{@body const [x,setX]=DIL.useState(${(A.initial_values && A.initial_values.input) || 1})}
<card gap={3}>
  <caption>LOGARITHM · ${L("지수함수의 역함수", "the inverse of the exponential")}</caption>
  <row><label>${L("밑", "base")} b = {b}</label></row>
  <slider min={1.2} max={10} step={0.1} value={b} onChange={setB}/>
  <row><label>x = {x}</label></row>
  <slider min={-3} max={4} step={0.1} value={x} onChange={setX}/>
  <grid columns={2}>
    <grid-item><box border padding={3} radius="md"><caption>${L("지수", "Exponential")}</caption><title size="lg">{b}<sup>{x}</sup> = {Math.pow(b,x).toFixed(3)}</title></box></grid-item>
    <grid-item><box border padding={3} radius="md"><caption>${L("로그", "Logarithm")}</caption><title size="lg">log<sub>{b}</sub> {Math.pow(b,x).toFixed(3)} = {x}</title></box></grid-item>
  </grid>
</card>` : null;
    const host = document.createElement("div");
    if (!src) { host.className = "dil-img-missing"; host.textContent = type || "visualization"; return host; }
    mountWidget(host, segment(src.trim())[0].nodes, {});
    return host;
  }

  /* ---------------- DOM patching (keeps inputs alive while dragging) ---------------- */
  function patch(oldP, newP) {
    const a = Array.from(oldP.childNodes), b = Array.from(newP.childNodes);
    b.forEach((nb, k) => {
      const na = a[k];
      if (!na) { oldP.appendChild(nb); return; }
      if (na.nodeType !== nb.nodeType || na.nodeName !== nb.nodeName || na.nodeName === "CANVAS") { oldP.replaceChild(nb, na); return; }
      if (na.nodeType === 3) { if (na.nodeValue !== nb.nodeValue) na.nodeValue = nb.nodeValue; return; }
      if (na.nodeName === "INPUT") {
        if (na.type !== nb.type) { oldP.replaceChild(nb, na); return; }
        if (document.activeElement !== na) na.value = nb.value;
        na.checked = nb.checked; return; // keep original listeners; they read the latest closure via widget.update
      }
      for (const at of Array.from(na.attributes)) if (!nb.hasAttribute(at.name)) na.removeAttribute(at.name);
      for (const at of Array.from(nb.attributes)) if (na.getAttribute(at.name) !== at.value) na.setAttribute(at.name, at.value);
      patch(na, nb);
    });
    for (let k = a.length - 1; k >= b.length; k--) oldP.removeChild(a[k]);
  }

  function mountWidget(host, nodes, images) {
    const w = { state: {}, hook: 0, inputs: [] };
    const base = { DIL, GenUI };
    const build = () => {
      const frag = document.createElement("div");
      w.hook = 0; current = w;
      try { renderNodes(nodes, base, frag, { images, svg: false }); }
      catch (e) { console.warn("widget render failed", e); }
      finally { current = null; }
      return frag;
    };
    w.update = () => {
      const fresh = build();
      // Inputs are reused by patch(); rebind their handlers to the fresh closures.
      const oldInputs = host.querySelectorAll("input"), newInputs = fresh.querySelectorAll("input");
      patch(host, fresh);
      host.querySelectorAll("input").forEach((inp, k) => {
        const src = newInputs[k];
        if (src && src !== inp && src._dilHandler) inp._dilHandler = src._dilHandler;
      });
      void oldInputs;
    };
    host.classList.add("dil-widget");
    const first = build();
    while (first.firstChild) host.appendChild(first.firstChild);
  }

  // Inputs keep their first listener after patching; route events through a swappable handler instead.
  const origAdd = HTMLInputElement.prototype.addEventListener;
  HTMLInputElement.prototype.addEventListener = function (type, fn, opts) {
    if (type === "input" || type === "change") {
      this._dilHandler = this._dilHandler || {};
      const first = !this._dilHandler[type];
      this._dilHandler[type] = fn;
      if (first) origAdd.call(this, type, (e) => this._dilHandler[type] && this._dilHandler[type].call(this, e), opts);
      return;
    }
    return origAdd.call(this, type, fn, opts);
  };

  /* ---------------- public ---------------- */
  function renderMessage(text, images, target) {
    for (const seg of segment(text)) {
      if (seg.kind === "md") {
        const d = document.createElement("div"); d.className = "md"; d.innerHTML = mdRender(seg.text, false); target.appendChild(d);
      } else if (seg.kind === "writing") {
        const d = document.createElement("div"); d.className = "dil-writing"; d.innerHTML = mdRender(seg.text, false); target.appendChild(d);
      } else {
        const host = document.createElement("div"); mountWidget(host, seg.nodes, images || {}); target.appendChild(host);
      }
    }
  }

  // render \(…\) math inside an element whose HTML was set directly
  function typeset(el) {
    el.innerHTML = el.innerHTML.replace(/\\\(([\s\S]+?)\\\)/g, (_, m) =>
      tex(m.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"), false));
  }

  window.DILRender = { renderMessage, mdRender, typeset };
})();
