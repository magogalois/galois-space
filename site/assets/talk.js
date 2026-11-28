(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);

  // theme toggle (remembered per browser)
  try { const t = localStorage.getItem("theme"); if (t) document.documentElement.dataset.theme = t; } catch {}
  $("themeToggle").addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", document.documentElement.dataset.theme); } catch {}
  });
  $("tocToggle").addEventListener("click", () => document.body.classList.toggle("toc-open"));
  $("toc").addEventListener("click", (e) => { if (e.target.tagName === "A") document.body.classList.remove("toc-open"); });

  const zoom = $("zoom");
  window.addEventListener("dil:zoom", (e) => {
    zoom.querySelector("img").src = e.detail.src;
    const a = zoom.querySelector("a"); a.href = e.detail.source || "#"; a.textContent = e.detail.source ? "출처: " + e.detail.source : "";
    zoom.classList.add("on");
  });
  zoom.addEventListener("click", (e) => { if (e.target.tagName !== "A") zoom.classList.remove("on"); });

  fetch("data.json", { cache: "no-cache" }).then((r) => r.json()).then(render).catch((e) => {
    $("content").textContent = "자료를 불러오지 못했습니다: " + e;
  });

  function tocLink(href, cls, text) {
    const a = document.createElement("a"); a.href = href; a.className = cls; a.textContent = text;
    $("toc").appendChild(a);
  }

  function renderDocument(data) {
    document.title = data.title + " · Galois Space";
    $("title").textContent = data.title;
    $("crumb").textContent = data.title;
    const d = new Date(data.imported);
    $("meta").textContent = `${data.subtitle ? data.subtitle + " · " : ""}${d.toLocaleDateString("ko-KR")}`;
    const content = $("content");
    let hn = 0;
    data.chapters.forEach((ch, i) => {
      const sec = document.createElement("section");
      sec.className = "chapter"; sec.id = ch.id || "c" + (i + 1);
      const head = document.createElement("header");
      head.className = "chapter-head";
      const no = document.createElement("div"); no.className = "chapter-no"; no.textContent = `Chapter ${String(i + 1).padStart(2, "0")}`;
      const h = document.createElement("h2"); h.className = "chapter-title"; h.textContent = ch.title;
      head.append(no, h);
      if (ch.en) { const e = document.createElement("div"); e.className = "chapter-en"; e.textContent = ch.en; head.append(e); }
      if (ch.subtitle) { const s = document.createElement("p"); s.className = "chapter-sub"; s.textContent = ch.subtitle; head.append(s); }
      sec.appendChild(head);
      const body = document.createElement("div"); body.className = "chapter-body";
      DILRender.renderMessage(ch.text, ch.images, body);
      sec.appendChild(body);
      content.appendChild(sec);

      tocLink("#" + sec.id, "q", `${String(i + 1).padStart(2, "0")}. ${ch.title}`);
      const h1s = body.querySelectorAll(".md > h1");
      body.querySelectorAll(h1s.length ? ".md > h1" : ".md > h2").forEach((x) => {
        x.id = "h" + ++hn; tocLink("#" + x.id, "h2", x.textContent);
      });
    });
  }

  function render(data) {
    if (data.format === "document") { renderDocument(data); return watchToc(); }
    document.title = data.title + " · Galois Space";
    $("title").textContent = data.title;
    $("crumb").textContent = data.title;
    const d = new Date(data.imported);
    $("meta").innerHTML = `ChatGPT 대화에서 가져옴 · ${d.toLocaleDateString("ko-KR")} · <a href="${data.source}" target="_blank" rel="noopener">원본 대화</a>`;

    const content = $("content"), toc = $("toc");
    let qn = 0, hn = 0;
    for (const m of data.messages) {
      if (m.role === "user") {
        qn++;
        const box = document.createElement("section");
        box.className = "turn-q"; box.id = "q" + qn;
        box.innerHTML = `<div class="who">질문 ${qn}</div><div class="body">${DILRender.mdRender(m.text, false)}</div>`;
        content.appendChild(box);
        const a = document.createElement("a"); a.className = "q"; a.href = "#q" + qn;
        a.textContent = m.text.replace(/[#*]/g, "").trim().split("\n").filter(Boolean)[0].slice(0, 60);
        toc.appendChild(a);
      } else if (m.role === "assistant") {
        const art = document.createElement("article"); art.className = "turn-a";
        DILRender.renderMessage(m.text, m.images, art);
        content.appendChild(art);
        art.querySelectorAll(".md > h1, .md > h2").forEach((h) => {
          h.id = "h" + ++hn;
          const a = document.createElement("a"); a.href = "#" + h.id; a.className = h.tagName.toLowerCase();
          a.textContent = h.textContent; toc.appendChild(a);
        });
      } else if (m.role === "generated") {
        const fig = document.createElement("figure"); fig.className = "generated";
        const ar = m.width && m.height ? `${m.width} / ${m.height}` : "16 / 9";
        const img = new Image(); img.src = `generated/${m.file}.png`; img.alt = "ChatGPT 생성 일러스트";
        img.onerror = () => { fig.innerHTML = `<div class="missing" style="--ar:${ar}">ChatGPT에서 생성한 일러스트<br><small>generated/${m.file}.png 파일을 넣으면 표시됩니다</small></div>`; };
        img.onclick = () => window.dispatchEvent(new CustomEvent("dil:zoom", { detail: { src: img.src } }));
        fig.appendChild(img); content.appendChild(fig);
      }
    }

    watchToc();
  }

  // highlight current section in the TOC
  function watchToc() {
    const toc = $("toc");
    const links = Array.from(toc.querySelectorAll("a"));
    const targets = links.map((a) => document.querySelector(a.getAttribute("href")));
    const io = new IntersectionObserver((ents) => {
      for (const e of ents) if (e.isIntersecting) {
        const k = targets.indexOf(e.target);
        links.forEach((l, j) => l.classList.toggle("active", j === k));
        if (links[k]) links[k].scrollIntoView({ block: "nearest" });
      }
    }, { rootMargin: "-80px 0px -70% 0px" });
    targets.forEach((t) => t && io.observe(t));
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  }
})();
