/* Language (ko/en) and theme (light/dark) for every page.
 * Load in <head> without defer so the theme is applied before first paint. */
(function () {
  "use strict";
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  /* ---------- language ---------- */
  const qs = new URLSearchParams(location.search).get("lang");
  let lang = qs === "en" || qs === "ko" ? qs : store.get("lang");
  if (lang !== "en" && lang !== "ko") lang = /^ko\b/i.test(navigator.language || "") ? "ko" : "en";
  if (qs) store.set("lang", lang);
  document.documentElement.lang = lang;

  /* ---------- theme ---------- */
  const root = document.documentElement;
  const saved = store.get("theme");
  if (saved === "dark" || saved === "light") root.dataset.theme = saved;
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;

  const DICT = {
    ko: {
      "nav.seminar": "Seminar", "nav.ai": "AI",
      "toggle.lang": "EN", "toggle.lang.title": "Switch to English",
      "toggle.theme.dark": "다크 모드로 전환", "toggle.theme.light": "라이트 모드로 전환",
      "hero.chip": "Seminar · AI · Notes",
      "hero.lede": "과학과 수학, 그리고 인공지능.<br>세미나에서 나눈 질문과 AI 기술의 기초를<br>정리하는 공간입니다.",
      "hero.btn.ai": "AI · Signal Processing",
      "sem.eyebrow": "Part 01 · Seminar",
      "sem.desc": "과학과 수학, 인공지능을 인문학적 질문으로 풀어 가는 세미나 자료입니다.",
      "ai.eyebrow": "Part 02 · AI",
      "ai.desc": "음성 AI를 만드는 데 필요한 기술을 기초부터 정리한 문서입니다. 수식과 함께 직접 움직여 볼 수 있는 시각화를 담았습니다.",
      "card.open": "자료 보기", "card.chapters": (n) => `${n}개 챕터 보기`, "soon.chapter": "다음 챕터를 준비하고 있습니다",
      "stat.chapters": "챕터", "stat.sections": "섹션", "stat.formulas": "수식", "stat.images": "이미지",
      "empty.seminar": "아직 등록된 세미나 자료가 없습니다.", "empty.ai": "준비 중입니다.",
      "cta.eyebrow": "Keep Asking", "cta.p": "인공지능이 답을 만드는 시대, 더 좋은 질문을 하는 사람이 되기 위해.", "cta.btn": "세미나 자료 읽기",
      "doc.toc": "목차", "doc.load.fail": "자료를 불러오지 못했습니다: ", "doc.chapter": "Chapter",
      "doc.kicker.seminar": "Seminar", "doc.ko.only": "",
      "file.sandbox": "ChatGPT 대화 안에서만 받을 수 있는 파일입니다",
    },
    en: {
      "nav.seminar": "Seminar", "nav.ai": "AI",
      "toggle.lang": "한국어", "toggle.lang.title": "한국어로 보기",
      "toggle.theme.dark": "Switch to dark mode", "toggle.theme.light": "Switch to light mode",
      "hero.chip": "Seminar · AI · Notes",
      "hero.lede": "Science, mathematics, and artificial intelligence.<br>Questions from our seminars and the foundations<br>of AI technology, in one place.",
      "hero.btn.ai": "AI · Signal Processing",
      "sem.eyebrow": "Part 01 · Seminar",
      "sem.desc": "Seminar notes that explore science, mathematics, and AI through questions from the humanities.",
      "ai.eyebrow": "Part 02 · AI",
      "ai.desc": "Documents that build up the technology behind voice AI from the basics, with formulas and visualizations you can play with.",
      "card.open": "Read", "card.chapters": (n) => `View ${n} chapter${n === 1 ? "" : "s"}`, "soon.chapter": "More chapters are on the way",
      "stat.chapters": "Chapters", "stat.sections": "Sections", "stat.formulas": "Formulas", "stat.images": "Images",
      "empty.seminar": "No seminar notes yet.", "empty.ai": "Coming soon.",
      "cta.eyebrow": "Keep Asking", "cta.p": "In an age when AI produces the answers, let us become people who ask better questions.", "cta.btn": "Read the seminar notes",
      "doc.toc": "Contents", "doc.load.fail": "Could not load this document: ", "doc.chapter": "Chapter",
      "doc.kicker.seminar": "Seminar",
      "file.sandbox": "This file is only available inside the original ChatGPT conversation",
    },
  };

  function t(key, ...args) {
    const v = (DICT[lang] && DICT[lang][key]) ?? DICT.ko[key] ?? key;
    return typeof v === "function" ? v(...args) : v;
  }

  /* toggle buttons: any element with data-toggle="lang" / data-toggle="theme" */
  const SUN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';

  function paintToggles() {
    document.querySelectorAll('[data-toggle="theme"]').forEach((b) => {
      const dark = isDark();
      b.innerHTML = dark ? SUN : MOON;
      b.title = t(dark ? "toggle.theme.light" : "toggle.theme.dark");
      b.setAttribute("aria-label", b.title);
    });
    document.querySelectorAll('[data-toggle="lang"]').forEach((b) => {
      b.textContent = t("toggle.lang"); b.title = t("toggle.lang.title"); b.setAttribute("aria-label", b.title);
    });
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  }

  function setTheme(mode) {
    root.dataset.theme = mode; store.set("theme", mode); paintToggles();
    window.dispatchEvent(new CustomEvent("themechange", { detail: mode }));
  }
  function setLang(l) {
    store.set("lang", l);
    // drop ?lang=… (it would override the saved choice), then always do a full reload;
    // navigating to the same URL with a #hash would only scroll, not reload.
    const u = new URL(location.href);
    if (u.searchParams.has("lang")) {
      u.searchParams.set("lang", l);
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    }
    location.reload();
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-toggle]");
    if (!b) return;
    if (b.dataset.toggle === "theme") setTheme(isDark() ? "light" : "dark");
    if (b.dataset.toggle === "lang") setLang(lang === "ko" ? "en" : "ko");
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (!root.dataset.theme) { paintToggles(); window.dispatchEvent(new CustomEvent("themechange")); } });
  document.addEventListener("DOMContentLoaded", paintToggles);

  window.I18N = { lang, t, isDark, setTheme, setLang, paintToggles,
    pick: (obj, key) => (lang === "en" && obj && obj[key + "_en"]) || (obj && obj[key]),
    date: (s) => new Date(s).toLocaleDateString(lang === "en" ? "en-US" : "ko-KR", { year: "numeric", month: "long", day: "numeric" }) };
})();
