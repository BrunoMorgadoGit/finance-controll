(function () {
  "use strict";

  const THEME_KEY = "meu-mes-theme-v1";
  const LOCALE_KEY = "meu-mes-locale-v1";
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const descriptionMeta = document.querySelector('meta[name="description"]');
  const manifestLink = document.getElementById("app-manifest");
  const themeMedia = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function read(key, allowed, fallback) {
    try {
      const value = localStorage.getItem(key);
      return allowed.includes(value) ? value : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  let themeChoice = read(THEME_KEY, ["light", "dark", "system"], "system");
  let locale = read(LOCALE_KEY, ["pt-BR", "en-US"], "pt-BR");

  function resolvedTheme() {
    return themeChoice === "system"
      ? (themeMedia && themeMedia.matches ? "dark" : "light")
      : themeChoice;
  }

  function applyTheme() {
    const theme = resolvedTheme();
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    if (themeMeta) themeMeta.content = theme === "dark" ? "#091827" : "#003bff";
    const statusBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (statusBar) statusBar.content = theme === "dark" ? "black-translucent" : "default";
  }

  function applyLocale() {
    const english = locale === "en-US";
    root.lang = locale;
    document.title = english ? "My Month — expenses and plans" : "Meu mês — gastos e compromissos";
    if (descriptionMeta) {
      descriptionMeta.content = english
        ? "A simple place to keep track of your spending and plans."
        : "Um lugar simples para acompanhar seus gastos e compromissos.";
    }
    if (manifestLink) manifestLink.href = english ? "./manifest.en.webmanifest" : "./manifest.webmanifest";
    const skipLink = document.querySelector(".skip-link");
    if (skipLink) skipLink.textContent = english ? "Skip to content" : "Pular para o conteúdo";
    const loading = document.querySelector(".loading-screen");
    if (loading) {
      loading.setAttribute("aria-label", english ? "Loading your month" : "Carregando seu mês");
      const sub = loading.querySelector(".brand-sub");
      const label = loading.querySelector(".loading-label");
      if (sub) sub.textContent = english ? "Preparing your overview" : "Preparando seu painel";
      if (label) label.textContent = english ? "Loading your month…" : "Carregando seu mês…";
    }
  }

  function setTheme(value) {
    if (!["light", "dark"].includes(value)) return false;
    themeChoice = value;
    applyTheme();
    return write(THEME_KEY, value);
  }

  function setLocale(value) {
    if (!["pt-BR", "en-US"].includes(value)) return false;
    locale = value;
    applyLocale();
    return write(LOCALE_KEY, value);
  }

  applyTheme();
  applyLocale();

  if (themeMedia) {
    const updateSystemTheme = () => {
      if (themeChoice === "system") {
        applyTheme();
        window.dispatchEvent(new Event("meu-mes-system-theme-change"));
      }
    };
    if (typeof themeMedia.addEventListener === "function") themeMedia.addEventListener("change", updateSystemTheme);
    else if (typeof themeMedia.addListener === "function") themeMedia.addListener(updateSystemTheme);
  }

  window.MeuMesPreferences = {
    getTheme: resolvedTheme,
    getLocale: () => locale,
    setTheme: setTheme,
    setLocale: setLocale
  };
})();
