"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const appSource = fs.readFileSync(path.join(__dirname, "../dist/app.js"), "utf8");
const styles = fs.readFileSync(path.join(__dirname, "../dist/styles.css"), "utf8");

function currentMonthDate(day) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  return year + "-" + String(month + 1).padStart(2, "0") + "-" + String(Math.min(day, lastDay)).padStart(2, "0");
}

function createFixture() {
  return {
    expenses: [
      {
        id: "fixture-lunch",
        title: "Fictitious lunch",
        reason: "Fixture only",
        amount: 12.5,
        category: "Alimentação",
        bank: "Nubank",
        date: currentMonthDate(10),
        dueDate: currentMonthDate(12),
        paid: false,
        createdAt: "2026-12-10T12:00:00.000Z"
      },
      {
        id: "fixture-transit",
        title: "Fictitious bus pass",
        reason: "",
        amount: 30,
        category: "Transporte",
        bank: "Inter",
        date: currentMonthDate(11),
        dueDate: currentMonthDate(20),
        paid: true,
        createdAt: "2026-12-11T12:00:00.000Z"
      }
    ],
    events: [
      {
        id: "fixture-event",
        title: "Fictitious appointment",
        date: currentMonthDate(18),
        time: "10:00",
        note: "Fixture only",
        createdAt: "2026-12-12T12:00:00.000Z"
      }
    ]
  };
}

function createClassList() {
  const values = new Set();
  return {
    add: (...items) => items.forEach(item => values.add(item)),
    remove: (...items) => items.forEach(item => values.delete(item)),
    contains: item => values.has(item),
    toggle: (item, force) => {
      const shouldAdd = force === undefined ? !values.has(item) : force;
      if (shouldAdd) values.add(item);
      else values.delete(item);
    }
  };
}

function createApp(initialData) {
  const local = new Map([["meu-mes-data-v1", JSON.stringify(initialData)]]);
  const session = new Map();
  const appListeners = Object.create(null);
  const modalListeners = Object.create(null);
  const viewportListeners = Object.create(null);
  const styleProperties = new Map();
  const activeElement = { current: null };
  const fakeElement = id => ({
    id: id || "",
    dataset: Object.create(null),
    classList: createClassList(),
    focus() { activeElement.current = this; },
    getAttribute() { return null; },
    textContent: ""
  });

  const shell = fakeElement();
  const mainContent = fakeElement("main-content");
  const searchInput = fakeElement("bottom-search-input");
  const searchResults = { innerHTML: "" };
  const searchClear = { classList: createClassList() };
  const searchToggle = fakeElement();
  const quickAdd = fakeElement();
  const actionDrawer = fakeElement();
  const appRoot = {
    innerHTML: "",
    style: { setProperty: (name, value) => styleProperties.set(name, value) },
    addEventListener: (name, callback) => { appListeners[name] = callback; },
    querySelector(selector) {
      if (selector === ".app-shell") return shell;
      if (selector === "#main-content") return mainContent;
      if (selector === "#bottom-search-input") return searchInput;
      if (selector === "#bottom-search-results") return searchResults;
      if (selector === ".search-clear") return searchClear;
      if (selector.includes("toggle-bottom-search")) return searchToggle;
      if (selector.includes("quick-add")) return quickAdd;
      if (selector === ".drawer-action") return actionDrawer;
      return null;
    },
    querySelectorAll() { return []; }
  };
  const modalInput = fakeElement("expense-title");
  const modalForm = { dataset: Object.create(null) };
  const modalRoot = {
    innerHTML: "",
    addEventListener: (name, callback) => { modalListeners[name] = callback; },
    querySelector(selector) {
      if (selector === "form") return modalForm;
      if (selector.startsWith("input")) return modalInput;
      return null;
    },
    querySelectorAll() { return []; }
  };
  const toastRoot = { classList: createClassList() };
  const document = {
    documentElement: { clientHeight: 780, scrollTop: 0 },
    getElementById(id) {
      return id === "app" ? appRoot : id === "modal-root" ? modalRoot : toastRoot;
    },
    addEventListener() {}
  };
  Object.defineProperty(document, "activeElement", {
    get: () => activeElement.current,
    set: value => { activeElement.current = value; }
  });
  const visualViewport = {
    offsetTop: 0,
    height: 780,
    addEventListener: (name, callback) => { viewportListeners[name] = callback; }
  };
  const window = {
    innerHeight: 780,
    scrollY: 0,
    visualViewport,
    addEventListener() {},
    requestAnimationFrame(callback) { callback(); return 0; },
    setTimeout() { return 1; },
    clearTimeout() {},
    confirm(message) { this.lastConfirm = message; return this.confirmResponse; },
    confirmResponse: false,
    matchMedia() { return { matches: false }; },
    scrollTo() {},
    isSecureContext: false
  };
  const localStorage = {
    getItem: key => local.has(key) ? local.get(key) : null,
    setItem: (key, value) => local.set(key, String(value))
  };
  const sessionStorage = {
    getItem: key => session.has(key) ? session.get(key) : null,
    setItem: (key, value) => session.set(key, String(value))
  };
  const sandbox = { window, document, navigator: {}, localStorage, sessionStorage, TextEncoder };
  vm.runInNewContext(appSource, sandbox);

  return { appRoot, appListeners, modalRoot, modalListeners, local, searchInput, searchResults, styleProperties, viewportListeners, visualViewport, window };
}

function makeTarget({ action, id, view, filter, inDrawer = false }) {
  return {
    dataset: { action, id, view, filter },
    textContent: "",
    classList: { contains: () => false },
    getAttribute: () => null,
    closest(selector) {
      if (selector === "[data-view]") return view ? this : null;
      if (selector === "[data-action]") return action ? this : null;
      if (selector.includes(".bottom-drawer")) return inDrawer ? this : null;
      return null;
    }
  };
}

function click(listeners, target) {
  listeners.click({ target: makeTarget(target), preventDefault() {} });
}

test("a busca acompanha a viewport reduzida, mantém o campo fora da rolagem e restaura a navegação", () => {
  const app = createApp(createFixture());
  click(app.appListeners, { action: "toggle-bottom-search" });

  assert.match(app.appRoot.innerHTML, /class="app-shell bottom-panel-open search-open"/);
  assert.ok(app.appRoot.innerHTML.indexOf('class="drawer-search-field"') < app.appRoot.innerHTML.indexOf('id="bottom-search-results"'));

  app.visualViewport.offsetTop = 24;
  app.visualViewport.height = 320;
  app.viewportListeners.resize();
  assert.equal(app.styleProperties.get("--search-viewport-top"), "24px");
  assert.equal(app.styleProperties.get("--search-viewport-height"), "320px");

  assert.match(styles, /\.app-shell\.search-open \.bottom-nav\s*\{\s*display:\s*none;/);
  assert.match(styles, /\.search-drawer \.drawer-search-field\s*\{\s*flex:\s*0 0 auto;/);
  assert.match(styles, /\.search-drawer \.bottom-search-results\s*\{[^}]*overflow-y:\s*auto;/s);

  app.visualViewport.height = 780;
  app.viewportListeners.resize();
  assert.equal(app.styleProperties.get("--search-viewport-height"), "780px");
  click(app.appListeners, { action: "close-bottom-panel", inDrawer: true });
  assert.doesNotMatch(app.appRoot.innerHTML, /search-open/);
  assert.match(app.appRoot.innerHTML, /class="bottom-nav/);
});

test("a exclusão aparece em todos os filtros e no formulário de edição", () => {
  const app = createApp(createFixture());
  click(app.appListeners, { view: "expenses" });

  for (const [filter, id] of [["all", "fixture-lunch"], ["pending", "fixture-lunch"], ["paid", "fixture-transit"]]) {
    click(app.appListeners, { action: "set-filter", filter });
    assert.ok(app.appRoot.innerHTML.includes('data-action="delete-expense" data-id="' + id + '"'));
  }

  click(app.appListeners, { action: "edit-expense", id: "fixture-transit" });
  assert.ok(app.modalRoot.innerHTML.includes('data-action="delete-expense" data-id="fixture-transit"'));
});

test("a confirmação identifica o gasto e a exclusão persiste somente o ID escolhido", () => {
  const fixture = createFixture();
  const app = createApp(fixture);
  click(app.appListeners, { view: "expenses" });
  click(app.appListeners, { action: "set-filter", filter: "pending" });

  click(app.appListeners, { action: "delete-expense", id: "fixture-lunch" });
  assert.match(app.window.lastConfirm, /Fictitious lunch/);
  assert.deepEqual(JSON.parse(app.local.get("meu-mes-data-v1")), fixture, "cancelar deve preservar todos os registros");

  app.window.confirmResponse = true;
  click(app.appListeners, { action: "delete-expense", id: "fixture-lunch" });
  const saved = JSON.parse(app.local.get("meu-mes-data-v1"));
  assert.deepEqual(saved.expenses.map(item => item.id), ["fixture-transit"]);
  assert.equal(saved.expenses[0].bank, "Inter");
  assert.deepEqual(saved.events.map(item => item.id), ["fixture-event"]);
  assert.doesNotMatch(app.appRoot.innerHTML, /Fictitious lunch/);

  click(app.appListeners, { action: "toggle-bottom-search" });
  app.searchInput.value = "Fictitious lunch";
  app.appListeners.input({ target: app.searchInput });
  assert.match(app.searchResults.innerHTML, /Nenhum gasto ou compromisso encontrado/);
});
