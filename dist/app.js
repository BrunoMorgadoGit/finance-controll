(function () {
  "use strict";

  const STORAGE_KEY = "meu-mes-data-v1";
  const STORAGE_HASH_KEY = "meu-mes-integrity-v1";
  const RATE_LIMIT_KEY = "meu-mes-rate-v1";
  const BACKUP_FORMAT = "meu-mes-backup";
  const BACKUP_VERSION = 1;
  const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
  const MAX_RECORDS_PER_LIST = 10000;
  const MAX_AMOUNT = 999999999.99;
  const MAX_ID_LENGTH = 64;
  const MAX_TITLE_LENGTH = 80;
  const MAX_REASON_LENGTH = 120;
  const MAX_NOTE_LENGTH = 180;
  const VALID_VIEWS = new Set(["home", "calendar", "expenses"]);
  const VALID_FILTERS = new Set(["all", "pending", "paid"]);
  const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
  const RATE_LIMITS = {
    write: { max: 20, windowMs: 60000 },
    backupExport: { max: 5, windowMs: 60000 },
    backupImport: { max: 5, windowMs: 60000 }
  };
  const rateLimitBuckets = new Map();
  let backupBusy = false;
  const appRoot = document.getElementById("app");
  const modalRoot = document.getElementById("modal-root");
  const toastRoot = document.getElementById("toast");
  const preferences = window.MeuMesPreferences;
  const translations = window.MeuMesI18n;
  const currentLocale = () => preferences ? preferences.getLocale() : "pt-BR";
  const translate = value => translations ? translations.text(value) : String(value == null ? "" : value);
  const now = new Date();
  const todayKey = toDateKey(now);

  const bankList = [
    { id: "Nubank", label: "Nubank", initials: "nu", className: "bank-nubank" },
    { id: "Inter", label: "Inter", initials: "inter", className: "bank-inter" },
    { id: "Itaú", label: "Itaú", initials: "itaú", className: "bank-itau" },
    { id: "Banco do Brasil", label: "Banco do Brasil", initials: "bb", className: "bank-bb" },
    { id: "C6 Bank", label: "C6 Bank", initials: "c6", className: "bank-c6" },
    { id: "Santander", label: "Santander", initials: "san", className: "bank-santander" },
    { id: "Caixa", label: "Caixa", initials: "cx", className: "bank-caixa" },
    { id: "Outro", label: "Outro", initials: "•", className: "bank-outro" }
  ];

  const categories = [
    { id: "Alimentação", icon: "🍽️" },
    { id: "Transporte", icon: "🚗" },
    { id: "Casa", icon: "🏠" },
    { id: "Estudos", icon: "📚" },
    { id: "Saúde", icon: "🌿" },
    { id: "Lazer", icon: "🎟️" },
    { id: "Games", icon: "🎮" },
    { id: "Contas", icon: "🧾" },
    { id: "Outros", icon: "✨" }
  ];

  const iconPaths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h8M8 16h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18.5h4"/>',
    moon: '<path d="M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5 8.8 8.8 0 1 0 20.5 14.2Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    edit: '<path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 14h2"/><path d="M7 5V3h10v2"/>',
    tag: '<path d="m20 13-7 7L3 10V3h7l10 10Z"/><circle cx="7.5" cy="7.5" r=".8"/>',
    bank: '<path d="m3 10 9-6 9 6H3Z"/><path d="M5 10v9M9 10v9M15 10v9M19 10v9M3 21h18M2 19h20"/>',
    sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>'
  };

  let data = loadData();
  let activeView = "home";
  let monthCursor = new Date(now.getFullYear(), now.getMonth(), 1);
  let selectedDate = todayKey;
  let expenseFilter = "all";
  let activeModal = null;
  let modalReturnFocus = null;
  let modalExpandPending = false;
  let viewTransitionPending = false;
  let viewSlideDirection = "";
  let previousBottomTabPosition = "";
  let monthShiftDirection = "";
  let bottomPanel = "";
  let bottomSearchQuery = "";
  let searchViewportFrame = 0;
  let bottomAddPressTimer = null;
  let bottomAddPressOrigin = null;
  let suppressQuickAddClickUntil = 0;
  let lastScrollY = window.scrollY || 0;
  let deferredInstallPrompt = null;
  let toastTimer = null;
  let toastSequence = 0;
  let backupStatus = null;

  function icon(name, extraClass) {
    const path = iconPaths[name] || iconPaths.sparkle;
    return '<svg class="' + (extraClass || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  }

  function safeJsonParse(raw) {
    return JSON.parse(raw, (key, value) => (FORBIDDEN_KEYS.has(key) ? undefined : value));
  }

  function constantTimeEqual(left, right) {
    if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
    let diff = 0;
    for (let index = 0; index < left.length; index += 1) {
      diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
    }
    return diff === 0;
  }

  async function computeSha256Hex(text) {
    if (!window.crypto || !window.crypto.subtle || typeof TextEncoder !== "function") return null;
    const encoded = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest("SHA-256", encoded);
    const bytes = new Uint8Array(digest);
    let hex = "";
    for (let index = 0; index < bytes.length; index += 1) {
      hex += bytes[index].toString(16).padStart(2, "0");
    }
    return hex;
  }

  function canonicalBackupPayload(payload) {
    return JSON.stringify({
      format: payload.format,
      version: payload.version,
      exportedAt: payload.exportedAt,
      expenses: payload.expenses.map(item => ({
        id: item.id,
        title: item.title,
        reason: item.reason,
        amount: item.amount,
        category: item.category,
        bank: item.bank,
        date: item.date,
        dueDate: item.dueDate,
        paid: item.paid,
        createdAt: item.createdAt
      })),
      events: payload.events.map(item => ({
        id: item.id,
        title: item.title,
        date: item.date,
        time: item.time,
        note: item.note,
        createdAt: item.createdAt
      }))
    });
  }

  function checkRateLimit(bucketName) {
    const rule = RATE_LIMITS[bucketName];
    if (!rule) return true;
    const nowMs = Date.now();
    let stored = null;
    try {
      const raw = sessionStorage.getItem(RATE_LIMIT_KEY);
      stored = raw ? safeJsonParse(raw) : null;
    } catch (error) {
      stored = null;
    }
    const existing = stored && Array.isArray(stored[bucketName])
      ? stored[bucketName]
      : (rateLimitBuckets.get(bucketName) || []);
    const recent = existing.filter(ts => typeof ts === "number" && Number.isFinite(ts) && nowMs - ts < rule.windowMs);
    if (recent.length >= rule.max) {
      rateLimitBuckets.set(bucketName, recent);
      return false;
    }
    recent.push(nowMs);
    rateLimitBuckets.set(bucketName, recent);
    try {
      const nextStore = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : Object.create(null);
      nextStore[bucketName] = recent;
      sessionStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(nextStore));
    } catch (error) {
      // Ignore sessionStorage restrictions in private browsing modes.
    }
    return true;
  }

  function normalizeExpenseItem(item, index, seenIds) {
    const label = "Gasto " + (index + 1) + ": ";
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return { error: label + "registro inválido." };
    }
    if (typeof item.id !== "string" || !item.id.trim() || item.id.length > MAX_ID_LENGTH || seenIds.has(item.id)) {
      return { error: label + "identificador ausente, muito longo ou repetido." };
    }
    if (typeof item.title !== "string" || !item.title.trim() || item.title.trim().length > MAX_TITLE_LENGTH) {
      return { error: label + "descrição ausente ou muito longa." };
    }
    if (typeof item.amount !== "number" || !Number.isFinite(item.amount) || item.amount <= 0 || item.amount > MAX_AMOUNT) {
      return { error: label + "o valor precisa estar entre R$ 0,01 e R$ 999.999.999,99." };
    }
    const reason = item.reason === undefined ? "" : item.reason;
    if (typeof reason !== "string" || reason.trim().length > MAX_REASON_LENGTH) {
      return { error: label + "o motivo do gasto é inválido." };
    }
    if (typeof item.category !== "string" || !categories.some(entry => entry.id === item.category)) {
      return { error: label + "a categoria é inválida." };
    }
    if (typeof item.bank !== "string" || !bankList.some(entry => entry.id === item.bank)) {
      return { error: label + "o banco ou cartão é inválido." };
    }
    if (!isValidDateKey(item.date)) {
      return { error: label + "a data do gasto é inválida." };
    }
    const dueDate = item.dueDate === undefined ? "" : item.dueDate;
    if (typeof dueDate !== "string" || (dueDate && !isValidDateKey(dueDate))) {
      return { error: label + "o vencimento é inválido." };
    }
    const paid = item.paid === undefined ? !dueDate : item.paid;
    if (typeof paid !== "boolean") {
      return { error: label + "o estado de pagamento é inválido." };
    }
    if (item.createdAt !== undefined && (typeof item.createdAt !== "string" || item.createdAt.length > 40)) {
      return { error: label + "a data de criação é inválida." };
    }
    seenIds.add(item.id);
    return {
      record: {
        id: item.id,
        title: item.title.trim(),
        reason: reason.trim(),
        amount: Math.round(item.amount * 100) / 100,
        category: item.category,
        bank: item.bank,
        date: item.date,
        dueDate: dueDate,
        paid: paid,
        createdAt: item.createdAt || ""
      }
    };
  }

  function normalizeEventItem(item, index, seenIds) {
    const label = "Compromisso " + (index + 1) + ": ";
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return { error: label + "registro inválido." };
    }
    if (typeof item.id !== "string" || !item.id.trim() || item.id.length > MAX_ID_LENGTH || seenIds.has(item.id)) {
      return { error: label + "identificador ausente, muito longo ou repetido." };
    }
    if (typeof item.title !== "string" || !item.title.trim() || item.title.trim().length > MAX_TITLE_LENGTH) {
      return { error: label + "descrição ausente ou muito longa." };
    }
    if (!isValidDateKey(item.date)) {
      return { error: label + "a data é inválida." };
    }
    const time = item.time === undefined ? "" : item.time;
    if (typeof time !== "string" || (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) {
      return { error: label + "o horário é inválido." };
    }
    const note = item.note === undefined ? "" : item.note;
    if (typeof note !== "string" || note.trim().length > MAX_NOTE_LENGTH) {
      return { error: label + "a observação é inválida." };
    }
    if (item.createdAt !== undefined && (typeof item.createdAt !== "string" || item.createdAt.length > 40)) {
      return { error: label + "a data de criação é inválida." };
    }
    seenIds.add(item.id);
    return {
      record: {
        id: item.id,
        title: item.title.trim(),
        date: item.date,
        time: time,
        note: note.trim(),
        createdAt: item.createdAt || ""
      }
    };
  }

  function loadData() {
    try {
      const parsed = safeJsonParse(localStorage.getItem(STORAGE_KEY) || "{}");
      const rawExpenses = Array.isArray(parsed && parsed.expenses) ? parsed.expenses.slice(0, MAX_RECORDS_PER_LIST) : [];
      const rawEvents = Array.isArray(parsed && parsed.events) ? parsed.events.slice(0, MAX_RECORDS_PER_LIST) : [];
      const expenseIds = new Set();
      const expenses = [];
      for (let index = 0; index < rawExpenses.length; index += 1) {
        const res = normalizeExpenseItem(rawExpenses[index], index, expenseIds);
        if (res.record) expenses.push(res.record);
      }
      const eventIds = new Set();
      const events = [];
      for (let index = 0; index < rawEvents.length; index += 1) {
        const res = normalizeEventItem(rawEvents[index], index, eventIds);
        if (res.record) events.push(res.record);
      }
      return { expenses: expenses, events: events };
    } catch (error) {
      return { expenses: [], events: [] };
    }
  }

  function saveData() {
    try {
      const serialized = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, serialized);
      computeSha256Hex(serialized).then(hash => {
        if (!hash) return;
        try {
          localStorage.setItem(STORAGE_HASH_KEY, hash);
        } catch (error) {
          // Ignore quota errors on secondary integrity metadata.
        }
      }).catch(() => {});
      return true;
    } catch (error) {
      showToast("Não foi possível salvar. Confira o espaço disponível no navegador.");
      return false;
    }
  }

  function validateBackup(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return { error: "O arquivo precisa conter um objeto JSON." };
    }
    if (value.format !== BACKUP_FORMAT) {
      return { error: "Este arquivo não foi exportado pelo Meu Mês." };
    }
    if (value.version !== BACKUP_VERSION) {
      return { error: "A versão deste backup não é compatível com este app." };
    }
    if (!Array.isArray(value.expenses) || !Array.isArray(value.events)) {
      return { error: "O backup precisa conter as listas de gastos e compromissos." };
    }
    if (value.expenses.length > MAX_RECORDS_PER_LIST || value.events.length > MAX_RECORDS_PER_LIST) {
      return { error: "O backup excede o limite máximo de registros permitido." };
    }

    const expenseIds = new Set();
    const expenses = [];
    for (let index = 0; index < value.expenses.length; index += 1) {
      const result = normalizeExpenseItem(value.expenses[index], index, expenseIds);
      if (result.error) return { error: result.error };
      expenses.push(result.record);
    }

    const eventIds = new Set();
    const events = [];
    for (let index = 0; index < value.events.length; index += 1) {
      const result = normalizeEventItem(value.events[index], index, eventIds);
      if (result.error) return { error: result.error };
      events.push(result.record);
    }

    return { data: { expenses: expenses, events: events } };
  }

  function setBackupStatus(message, kind, notify) {
    backupStatus = { message: message, kind: kind };
    render();
    if (notify !== false) showToast(message, kind === "success" ? "success" : "neutral");
  }

  function backupRecordSummary(expenseCount, eventCount) {
    return expenseCount + (expenseCount === 1 ? " gasto" : " gastos") + " e " +
      eventCount + (eventCount === 1 ? " compromisso" : " compromissos");
  }

  async function downloadBackup() {
    if (backupBusy) return;
    if (!checkRateLimit("backupExport")) {
      setBackupStatus("Muitas exportações em sequência. Aguarde alguns segundos antes de tentar novamente.", "error");
      return;
    }
    backupBusy = true;
    let url = "";
    try {
      const corePayload = {
        format: BACKUP_FORMAT,
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        expenses: data.expenses,
        events: data.events
      };
      const sha256 = await computeSha256Hex(canonicalBackupPayload(corePayload));
      const backup = sha256
        ? Object.assign({}, corePayload, { integrity: { algorithm: "SHA-256", hash: sha256 } })
        : corePayload;
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "meu-mes-backup-" + toDateKey(new Date()) + ".json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupStatus(sha256 ? "Backup JSON com hash SHA-256 baixado para este aparelho." : "Backup JSON baixado para este aparelho.", "success");
    } catch (error) {
      if (url) URL.revokeObjectURL(url);
      setBackupStatus("Não foi possível gerar o arquivo de backup.", "error");
    } finally {
      backupBusy = false;
    }
  }

  async function importBackupFile(event) {
    const input = event.target;
    if (input.id !== "backup-file") return;
    const file = input.files && input.files[0];
    input.value = "";
    if (!file || backupBusy) return;

    if (!checkRateLimit("backupImport")) {
      setBackupStatus("Muitas tentativas de restauração em sequência. Aguarde alguns segundos. Nenhum dado foi alterado.", "error");
      return;
    }
    if (file.size > MAX_BACKUP_BYTES) {
      setBackupStatus("Arquivo muito grande (limite máximo de 2 MB). Nenhum dado foi alterado.", "error");
      return;
    }

    backupBusy = true;
    try {
      let contents;
      try {
        contents = await file.text();
      } catch (error) {
        setBackupStatus("Não foi possível ler o arquivo selecionado. Tente escolher outro JSON. Nenhum dado foi alterado.", "error");
        return;
      }

      let parsed;
      try {
        parsed = safeJsonParse(contents);
      } catch (error) {
        setBackupStatus("O arquivo não contém um JSON válido. Nenhum dado foi alterado.", "error");
        return;
      }

      const result = validateBackup(parsed);
      if (result.error) {
        setBackupStatus("Backup inválido: " + result.error + " Nenhum dado foi alterado.", "error");
        return;
      }

      const imported = result.data;
      let integrityNotice = "";
      if (parsed.integrity !== undefined) {
        const integrity = parsed.integrity;
        if (!integrity || typeof integrity !== "object" || integrity.algorithm !== "SHA-256" ||
            typeof integrity.hash !== "string" || !/^[a-f0-9]{64}$/i.test(integrity.hash) ||
            typeof parsed.exportedAt !== "string") {
          setBackupStatus("Backup rejeitado: metadados de integridade SHA-256 inválidos. Nenhum dado foi alterado.", "error");
          return;
        }
        const expectedHash = await computeSha256Hex(canonicalBackupPayload({
          format: parsed.format,
          version: parsed.version,
          exportedAt: parsed.exportedAt,
          expenses: imported.expenses,
          events: imported.events
        }));
        if (expectedHash && !constantTimeEqual(expectedHash, integrity.hash.toLowerCase())) {
          setBackupStatus("Backup rejeitado: o hash SHA-256 não confere. O arquivo foi alterado ou está corrompido.", "error");
          return;
        }
        integrityNotice = expectedHash ? " Integridade SHA-256 verificada." : "";
      } else {
        integrityNotice = " Aviso: este arquivo não possui hash SHA-256 de verificação; restaure apenas arquivos confiáveis.";
      }

      const currentCount = data.expenses.length + data.events.length;
      const currentSummary = backupRecordSummary(data.expenses.length, data.events.length);
      const importedSummary = backupRecordSummary(imported.expenses.length, imported.events.length);
      const warning = (currentCount
        ? "Este backup contém " + importedSummary + " e substituirá os " + currentSummary + " atualmente salvos. Essa troca não pode ser desfeita neste app."
        : "Este backup contém " + importedSummary + ".") + integrityNotice + " Deseja continuar?";
      if (!window.confirm(translate(warning))) {
        setBackupStatus("Restauração cancelada. Seus dados não foram alterados.", "neutral");
        return;
      }

      const previousData = data;
      data = imported;
      if (!saveData()) {
        data = previousData;
        setBackupStatus("O backup não foi aplicado porque o navegador não conseguiu salvar os dados.", "error", false);
        return;
      }

      setBackupStatus("Backup restaurado: " + importedSummary + ".", "success");
    } finally {
      backupBusy = false;
    }
  }

  function toDateKey(date) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function dateFromKey(key) {
    const parts = String(key || todayKey).split("-").map(Number);
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  }

  function isValidDateKey(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(0);
    date.setFullYear(year, month - 1, day);
    date.setHours(0, 0, 0, 0);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  function monthKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(value) {
    return new Intl.NumberFormat(currentLocale(), { style: "currency", currency: "BRL" }).format(Number(value) || 0);
  }

  function monthLabel(date) {
    return date.toLocaleDateString(currentLocale(), { month: "long", year: "numeric" });
  }

  function monthShort(date) {
    return date.toLocaleDateString(currentLocale(), { month: "short" }).replace(/\.$/, "");
  }

  function dateLabel(key, longForm) {
    const date = dateFromKey(key);
    return date.toLocaleDateString(currentLocale(), longForm
      ? { weekday: "long", day: "numeric", month: "long" }
      : { day: "numeric", month: "short" });
  }

  function fullTodayLabel() {
    return now.toLocaleDateString(currentLocale(), { weekday: "long", day: "numeric", month: "long" });
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return String(Date.now()) + "-" + Math.random().toString(36).slice(2);
  }

  function bankInfo(bankId) {
    return bankList.find(item => item.id === bankId) || bankList[bankList.length - 1];
  }

  function bankLabel(bankId) {
    const bank = bankInfo(bankId);
    return bank.id === "Outro" && currentLocale() === "en-US" ? "Other" : bank.label;
  }

  function bankMark(bankId, small) {
    const bank = bankInfo(bankId);
    return '<span class="bank-mark ' + bank.className + (small ? " small" : "") + '" title="' + escapeHtml(bankLabel(bank.id)) + '" aria-label="' + escapeHtml(bankLabel(bank.id)) + '">' + escapeHtml(bank.initials) + "</span>";
  }

  function categoryInfo(categoryId) {
    return categories.find(item => item.id === categoryId) || categories[categories.length - 1];
  }

  function categoryLabel(categoryId) {
    if (currentLocale() !== "en-US") return categoryInfo(categoryId).id;
    const labels = {
      "Alimentação": "Food",
      "Transporte": "Transport",
      "Casa": "Home",
      "Estudos": "Education",
      "Saúde": "Health",
      "Lazer": "Leisure",
      "Games": "Gaming",
      "Contas": "Bills",
      "Outros": "Other"
    };
    return labels[categoryInfo(categoryId).id];
  }

  function thisMonthExpenses() {
    const key = monthKey(monthCursor);
    return data.expenses.filter(item => String(item.date || "").slice(0, 7) === key);
  }

  function totalForMonth(date) {
    const key = monthKey(date);
    return data.expenses
      .filter(item => String(item.date || "").slice(0, 7) === key)
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }

  function countPendingBills() {
    return data.expenses.filter(item => item.dueDate && !item.paid).length;
  }

  function getMonthSeries(count) {
    const result = [];
    for (let offset = count - 1; offset >= 0; offset -= 1) {
      result.push(new Date(monthCursor.getFullYear(), monthCursor.getMonth() - offset, 1));
    }
    return result.map(date => ({ date: date, value: totalForMonth(date) }));
  }

  function chartPoints(values, width, height, inset) {
    const top = inset;
    const bottom = height - inset;
    const left = inset;
    const right = width - inset;
    const maxValue = Math.max.apply(null, values.map(item => item.value).concat([1])) * 1.15;
    return values.map((item, index) => {
      const x = left + (right - left) * (values.length <= 1 ? 0 : index / (values.length - 1));
      const y = bottom - ((item.value || 0) / maxValue) * (bottom - top);
      return { x: x, y: y, value: item.value, date: item.date };
    });
  }

  function renderChart(values, compact) {
    const width = compact ? 340 : 540;
    const height = compact ? 92 : 170;
    const inset = compact ? 8 : 12;
    const points = chartPoints(values, width, height, inset);
    const linePath = points.map((point, index) => (index === 0 ? "M" : "L") + point.x.toFixed(1) + " " + point.y.toFixed(1)).join(" ");
    const first = points[0];
    const last = points[points.length - 1];
    const areaPath = linePath + " L" + last.x.toFixed(1) + " " + (height - inset) + " L" + first.x.toFixed(1) + " " + (height - inset) + " Z";
    const grid = [0.25, 0.6, 0.95].map(fraction => {
      const y = inset + (height - inset * 2) * fraction;
      return '<line class="chart-grid" x1="' + inset + '" y1="' + y.toFixed(1) + '" x2="' + (width - inset) + '" y2="' + y.toFixed(1) + '"/>';
    }).join("");
    const circles = points.map((point, index) => {
      const radius = index === points.length - 1 ? (compact ? 3.5 : 4) : (compact ? 2 : 2.7);
      return '<circle class="chart-point" cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="' + radius + '"/>';
    }).join("");
    const labels = values.map(item => "<span>" + escapeHtml(monthShort(item.date)) + "</span>").join("");
    const isEmpty = values.every(item => item.value === 0);
    const emptyLabel = isEmpty
      ? '<div class="chart-empty-label' + (compact ? " compact" : "") + '"><span class="chart-empty-mark">' + icon("receipt") + '</span><span>' + (compact ? "Registre um gasto para acompanhar a evolução." : "Registre um gasto para ver a evolução dos últimos meses.") + "</span></div>"
      : "";
    const seriesPaths = isEmpty ? "" : '<path class="chart-area" d="' + areaPath + '"/><path class="chart-line" d="' + linePath + '"/>' + circles;
    const svg = '<svg class="' + (compact ? "" : "line-chart") + '" viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Gastos dos últimos ' + values.length + ' meses">' +
      '<defs><linearGradient id="' + (compact ? "summaryFill" : "mainFill") + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="var(--chart-fill)" stop-opacity=".28"/><stop offset="100%" stop-color="var(--chart-fill)" stop-opacity=".01"/></linearGradient></defs>' +
      grid + seriesPaths + "</svg>";
    return '<div class="' + (compact ? "summary-chart" : "chart-wrap") + (isEmpty ? " is-empty" : "") + '">' +
      (compact ? '<div class="summary-chart-head"><span>Últimos meses</span><span>' + money(values[values.length - 1].value) + "</span></div>" : "") +
      svg + (compact ? '<div class="summary-chart-labels">' + labels + "</div>" : '<div class="chart-months">' + labels + "</div>") + emptyLabel + "</div>";
  }

  function monthSwitch() {
    const isCurrent = monthKey(monthCursor) === monthKey(now);
    const shiftClass = monthShiftDirection ? " month-shift-" + monthShiftDirection : "";
    return '<div class="month-switch' + shiftClass + '" role="group" aria-label="Selecionar mês">' +
      '<button class="month-arrow" type="button" data-action="shift-month" data-shift="-1" aria-label="Mês anterior">' + icon("left") + "</button>" +
      '<span class="month-switch-label">' + escapeHtml(monthLabel(monthCursor)) + "</span>" +
      '<button class="month-arrow" type="button" data-action="shift-month" data-shift="1" aria-label="Próximo mês">' + icon("right") + "</button>" +
      (isCurrent ? "" : '<button class="month-current" type="button" data-action="go-current-month">Este mês</button>') +
      "</div>";
  }

  function compareLabel(current, previous) {
    if (previous === 0 && current === 0) return '<span class="compare-chip">Comece pelo primeiro gasto</span>';
    if (previous === 0) return '<span class="compare-chip">Seu primeiro mês acompanhado</span>';
    const difference = current - previous;
    const percent = Math.round(Math.abs(difference / previous) * 100);
    if (difference > 0) return '<span class="compare-chip more">' + percent + "% acima do mês anterior</span>";
    if (difference < 0) return '<span class="compare-chip less">' + percent + "% abaixo do mês anterior</span>";
    return '<span class="compare-chip">Igual ao mês anterior</span>';
  }

  function renderSummary() {
    const currentTotal = totalForMonth(monthCursor);
    const previousMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1);
    const currentCount = thisMonthExpenses().length;
    const series = getMonthSeries(5);
    return '<section class="summary-card" aria-label="Resumo do mês">' +
      '<div class="summary-main">' +
        '<span class="summary-label">Gastos em ' + escapeHtml(monthLabel(monthCursor)) + "</span>" +
        '<strong class="summary-amount">' + money(currentTotal) + "</strong>" +
        '<div class="summary-foot"><span>' + currentCount + (currentCount === 1 ? " lançamento" : " lançamentos") + "</span><span class=\"summary-dot\"></span><span>" + countPendingBills() + (countPendingBills() === 1 ? " conta pendente" : " contas pendentes") + "</span></div>" +
      "</div>" +
      renderChart(series, true) +
      "</section>";
  }

  function renderCategoryCard() {
    const totals = Object.create(null);
    thisMonthExpenses().forEach(item => {
      const key = categoryInfo(item.category).id;
      totals[key] = (totals[key] || 0) + (Number(item.amount) || 0);
    });
    const items = Object.keys(totals).map(key => ({ name: categoryLabel(key), value: totals[key], icon: categoryInfo(key).icon }))
      .sort((a, b) => b.value - a.value);
    const max = Math.max.apply(null, items.map(item => item.value).concat([1]));
    const list = items.length
      ? '<div class="category-list">' + items.map(item =>
        '<div class="category-row"><div class="category-head"><span class="category-name"><span class="category-emoji">' + item.icon + "</span>" + escapeHtml(item.name) + '</span><span class="category-value">' + money(item.value) + '</span></div><div class="category-track"><div class="category-fill" style="width:' + Math.max(4, item.value / max * 100).toFixed(1) + '%"></div></div></div>'
      ).join("") + "</div>"
      : '<div class="category-empty"><span class="category-empty-mark">' + icon("receipt") + '</span><p>Seus gastos aparecerão por categoria depois do primeiro lançamento.</p></div>';
    return '<section class="card"><div class="card-header"><div><h2 class="card-title">Por categoria</h2><p class="card-caption">' + (items.length ? "Como seus gastos se dividem" : "Seus gastos por tipo") + "</p></div></div>" + list + "</section>";
  }

  function unpaidBills() {
    return data.expenses.filter(item => item.dueDate && !item.paid)
      .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
  }

  function dueDescription(key) {
    const days = Math.round((dateFromKey(key) - dateFromKey(todayKey)) / 86400000);
    if (days < 0) return "Vencida há " + Math.abs(days) + (Math.abs(days) === 1 ? " dia" : " dias");
    if (days === 0) return "Vence hoje";
    if (days === 1) return "Vence amanhã";
    return "Vence em " + dateLabel(key, false);
  }

  function renderBillRow(item) {
    const overdue = item.dueDate < todayKey;
    return '<div class="bill-row">' + bankMark(item.bank, true) +
      '<div class="bill-copy"><div class="bill-name" data-user-content>' + escapeHtml(item.title) + '</div><div class="bill-meta">' + escapeHtml(dueDescription(item.dueDate)) + "</div></div>" +
      '<span class="bill-amount' + (overdue ? " overdue" : "") + '">' + money(item.amount) + "</span>" +
      '<button class="paid-button" type="button" data-action="toggle-paid" data-id="' + escapeHtml(item.id) + '" aria-label="Marcar ' + escapeHtml(item.title) + ' como paga">' + icon("check") + "</button></div>";
  }

  function renderBillsCard() {
    const bills = unpaidBills().slice(0, 4);
    const list = bills.length
      ? '<div class="bill-list">' + bills.map(renderBillRow).join("") + "</div>"
      : '<div class="empty-panel" style="padding:16px 8px 10px"><div class="empty-icon">' + icon("check") + '</div><strong>Nenhum pagamento pendente</strong><p>Ao cadastrar um gasto com vencimento, ele aparece aqui.</p></div>';
    return '<section class="card upcoming-card"><div class="card-header"><div><h2 class="card-title">Lembretes de pagamento</h2><p class="card-caption">' + (bills.length ? "Contas que ainda precisam ser pagas" : "Você está em dia") + '</p></div><button class="text-link" type="button" data-view="expenses" data-filter="pending">Ver contas</button></div>' + list + "</section>";
  }

  function renderExpenseRow(item, options) {
    const category = categoryInfo(item.category);
    const date = options && options.useDueDate ? item.dueDate : item.date;
    const showDue = Boolean(item.dueDate);
    let duePill = "";
    if (showDue) {
      const overdue = !item.paid && item.dueDate < todayKey;
      duePill = '<span class="due-pill' + (item.paid ? " paid" : overdue ? " overdue" : "") + '">' + (item.paid ? "Paga" : escapeHtml(dueDescription(item.dueDate))) + "</span>";
    }
    const editButton = '<button class="row-edit" type="button" data-action="edit-expense" data-id="' + escapeHtml(item.id) + '" aria-label="Editar ' + escapeHtml(item.title) + '">' + icon("edit") + "</button>";
    const deleteVerb = currentLocale() === "en-US" ? "Delete" : "Excluir";
    const deleteButton = '<button class="row-delete" type="button" data-action="delete-expense" data-id="' + escapeHtml(item.id) + '" aria-label="' + escapeHtml(deleteVerb + " " + item.title) + '" title="' + escapeHtml(deleteVerb + " " + item.title) + '">' + icon("trash") + "<span>Excluir</span></button>";
    return '<div class="expense-row">' + bankMark(item.bank, false) +
          '<div class="expense-copy"><div class="expense-name" data-user-content>' + escapeHtml(item.title) + '</div>' + (typeof item.reason === "string" && item.reason.trim() ? '<div class="expense-reason" data-user-content>' + escapeHtml(item.reason) + '</div>' : "") + '<div class="expense-meta"><span>' + category.icon + " " + escapeHtml(categoryLabel(item.category || "Outros")) + '</span><span class="meta-separator"></span><span>' + escapeHtml(dateLabel(date, false)) + "</span>" + (duePill ? '<span class="meta-separator"></span>' + duePill : "") + "</div></div>" +
      '<span class="expense-amount">' + money(item.amount) + '</span><div class="expense-row-actions">' + editButton + deleteButton + "</div></div>";
  }

  function renderEmptyExpenses(kind) {
    if (kind === "pending") {
      return '<div class="empty-panel"><div class="empty-icon">' + icon("check") + '</div><strong>Nenhuma conta pendente</strong><p>Cadastre um gasto e informe o vencimento para acompanhar o pagamento.</p><button class="button-secondary" type="button" data-action="add-expense">Adicionar gasto</button></div>';
    }
    if (kind === "paid") {
      return '<div class="empty-panel"><div class="empty-icon">' + icon("check") + '</div><strong>Nenhuma conta marcada como paga</strong><p>Quando você marcar um vencimento como pago, ele fica disponível aqui.</p><button class="button-secondary" type="button" data-action="add-expense">Adicionar gasto</button></div>';
    }
    return '<div class="empty-panel"><div class="empty-icon">' + icon("file") + '</div><strong>Nenhum gasto em ' + escapeHtml(monthLabel(monthCursor)) + '</strong><p>Registre uma despesa para acompanhar seus gastos e ver os gráficos do mês.</p><button class="button-primary" type="button" data-action="add-expense">' + icon("plus") + "Adicionar primeiro gasto</button></div>";
  }

  function renderRecent() {
    const items = thisMonthExpenses().slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5);
    const body = items.length
      ? items.map(item => renderExpenseRow(item)).join("")
      : renderEmptyExpenses("all");
    return '<div class="section-row"><div><h2 class="section-title">Gastos recentes</h2><p class="section-subtitle">Seus últimos lançamentos do mês</p></div><button class="text-link" type="button" data-view="expenses">Ver todos</button></div><section class="card recent-card">' + body + "</section>";
  }

  function renderHome() {
    const series = getMonthSeries(6);
    return '<div class="home-page"><div class="page-heading"><div><p class="eyebrow">' + escapeHtml(fullTodayLabel()) + '</p><h1>Seu mês, no ritmo certo.</h1><p class="page-description">Gastos e compromissos em um só lugar.</p></div></div>' +
      '<div class="privacy-inline">' + icon("shield") + "<span>Seus dados ficam salvos neste aparelho.</span></div>" +
      monthSwitch() + renderSummary() +
      '<div class="quick-actions"><button class="quick-action quick-action-primary" type="button" data-action="add-expense"><span class="quick-action-icon">' + icon("receipt") + '</span><span><strong>Cadastrar gasto</strong><small>Valor, categoria e pagamento</small></span></button><button class="quick-action" type="button" data-action="add-event"><span class="quick-action-icon orange">' + icon("calendar") + '</span><span><strong>Adicionar compromisso</strong><small>Guarde uma data importante</small></span></button></div>' +
      '<div class="section-row"><div><h2 class="section-title">Visão dos gastos</h2><p class="section-subtitle">Compare seus últimos seis meses</p></div></div>' +
      '<div class="insights-grid"><section class="card"><div class="card-header"><div><h2 class="card-title">Evolução mensal</h2><p class="card-caption">Total gasto em cada mês</p></div></div>' + renderChart(series, false) + "</section>" + renderCategoryCard() + "</div>" +
      renderBillsCard() + renderRecent() + "</div>";
  }

  function dateHasExpenses(key) {
    return data.expenses.some(item => item.date === key || item.dueDate === key);
  }

  function renderCalendarGrid() {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;
    const cells = [];
    for (let index = 0; index < totalCells; index += 1) {
      const dayNumber = index - offset + 1;
      const date = new Date(year, month, dayNumber);
      const key = toDateKey(date);
      const inMonth = date.getMonth() === month;
      const isSelected = key === selectedDate;
      const isToday = key === todayKey;
      const hasEvent = data.events.some(item => item.date === key);
      const hasSpend = data.expenses.some(item => item.date === key);
      const hasDue = data.expenses.some(item => item.dueDate === key);
      const dots = (hasSpend ? '<i class="calendar-dot"></i>' : "") +
        (hasEvent ? '<i class="calendar-dot event"></i>' : "") +
        (hasDue && !hasEvent ? '<i class="calendar-dot event"></i>' : "");
      cells.push('<button class="calendar-day' + (inMonth ? "" : " muted") + (isSelected ? " selected" : "") + (isToday ? " today" : "") + '" type="button" data-action="select-date" data-date="' + key + '" aria-label="' + escapeHtml(dateLabel(key, true)) + (hasSpend || hasEvent || hasDue ? ", tem registros" : "") + '">' + date.getDate() + '<span class="calendar-dots">' + dots + "</span></button>");
    }
    return cells.join("");
  }

  function renderSelectedDay() {
    const events = data.events.filter(item => item.date === selectedDate).sort((a, b) => String(a.time || "").localeCompare(String(b.time || "")));
    const expenses = data.expenses.filter(item => item.date === selectedDate);
    const bills = data.expenses.filter(item => item.dueDate === selectedDate);
    const eventRows = events.map(item =>
      '<div class="agenda-item"><span class="agenda-icon">' + icon("calendar") + '</span><div class="agenda-copy"><div class="agenda-name" data-user-content>' + escapeHtml(item.title) + '</div><div class="agenda-time">' + (item.time ? escapeHtml(item.time) : "Sem horário") + "</div>" + (item.note ? '<div class="agenda-note" data-user-content>' + escapeHtml(item.note) + "</div>" : "") + '</div><button class="row-edit" type="button" data-action="edit-event" data-id="' + escapeHtml(item.id) + '" aria-label="Editar compromisso">' + icon("edit") + "</button></div>"
    ).join("");
    const expenseRows = expenses.map(item =>
      '<div class="agenda-item"><span class="agenda-icon spend">' + icon("receipt") + '</span><div class="agenda-copy"><div class="agenda-name" data-user-content>' + escapeHtml(item.title) + '</div><div class="agenda-time">' + escapeHtml(categoryLabel(item.category || "Outros")) + " · " + money(item.amount) + "</div>" + (typeof item.reason === "string" && item.reason.trim() ? '<div class="agenda-note" data-user-content>' + escapeHtml(item.reason) + "</div>" : "") + "</div>" + bankMark(item.bank, true) + "</div>"
    ).join("");
    const billRows = bills.filter(item => item.date !== selectedDate).map(item =>
      '<div class="agenda-item"><span class="agenda-icon">' + icon(item.paid ? "check" : "clock") + '</span><div class="agenda-copy"><div class="agenda-name" data-user-content>' + escapeHtml(item.title) + '</div><div class="agenda-time">' + (item.paid ? "Pagamento marcado como pago" : "Vencimento · " + money(item.amount)) + "</div></div>" + bankMark(item.bank, true) + "</div>"
    ).join("");
    const allRows = eventRows + billRows + expenseRows;
    const content = allRows || '<div class="empty-panel" style="padding:18px 5px"><div class="empty-icon">' + icon("sparkle") + '</div><strong>Dia livre por enquanto</strong><p>Adicione um compromisso ou registre um gasto para esta data.</p><button class="button-secondary" type="button" data-action="add-event">' + icon("plus") + "Anotar compromisso</button></div>";
    const dayDate = dateFromKey(selectedDate);
    return '<section class="card calendar-detail-card"><div class="selected-date-heading"><h2>' + escapeHtml(dateLabel(selectedDate, true)) + '</h2><button class="button-quiet" type="button" data-action="add-event">' + icon("plus") + "Novo</button></div>" + content + "</section>";
  }

  function renderCalendar() {
    const monday = new Date(2026, 0, 5);
    const weekdays = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
      const label = day.toLocaleDateString(currentLocale(), { weekday: "short" }).replace(/\.$/, "");
      return '<div class="weekday">' + escapeHtml(currentLocale() === "pt-BR" ? label.toLocaleLowerCase("pt-BR") : label) + "</div>";
    }).join("");
    return '<div class="page-heading"><div><p class="eyebrow">Sua agenda</p><h1>Calendário</h1><p class="page-description">Compromissos e datas de pagamento.</p></div><button class="button-secondary" type="button" data-action="add-event">' + icon("plus") + "Novo compromisso</button></div>" +
      monthSwitch() +
      '<div class="calendar-layout"><section class="card calendar-card" aria-label="Calendário mensal"><div class="calendar-weekdays">' + weekdays + '</div><div class="calendar-grid">' + renderCalendarGrid() + '</div><div class="calendar-legend"><span><i class="calendar-dot"></i>Gastos</span><span><i class="calendar-dot event"></i>Compromissos ou vencimentos</span></div></section>' +
      renderSelectedDay() + "</div>";
  }

  function getFilteredExpenses() {
    if (expenseFilter === "pending") {
      return data.expenses.filter(item => item.dueDate && !item.paid && item.dueDate.slice(0, 7) === monthKey(monthCursor))
        .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
    }
    if (expenseFilter === "paid") {
      return data.expenses.filter(item => item.dueDate && item.paid && item.dueDate.slice(0, 7) === monthKey(monthCursor))
        .sort((a, b) => String(b.dueDate).localeCompare(String(a.dueDate)));
    }
    return thisMonthExpenses().slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function renderExpenseList(items) {
    if (items.length === 0) return renderEmptyExpenses(expenseFilter);
    if (expenseFilter !== "all") return items.map(item => renderExpenseRow(item, { useDueDate: true })).join("");
    const groups = Object.create(null);
    items.forEach(item => {
      const key = isValidDateKey(item.date) ? item.date : todayKey;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return Object.keys(groups).map(key =>
      '<div class="date-group"><div class="list-section-label">' + escapeHtml(dateLabel(key, true)) + '</div>' + groups[key].map(item => renderExpenseRow(item)).join("") + "</div>"
    ).join("");
  }

  function renderBackupPanel() {
    const feedback = backupStatus
      ? '<p class="backup-status ' + backupStatus.kind + '" role="status" aria-live="polite">' + escapeHtml(backupStatus.message) + "</p>"
      : "";
    return '<section class="backup-panel" aria-label="Backup local"><div class="backup-copy"><strong>Backup neste aparelho</strong><span>JSON local; nada é enviado à nuvem.</span></div>' +
      '<div class="backup-actions"><button class="backup-button" type="button" data-action="export-backup">' + icon("download") + "Exportar JSON</button>" +
      '<button class="backup-button" type="button" data-action="restore-backup">' + icon("upload") + "Restaurar</button>" +
      '<input id="backup-file" type="file" accept=".json,application/json" aria-label="Selecionar arquivo de backup" hidden></div>' + feedback + "</section>";
  }

  function renderExpenses() {
    const items = getFilteredExpenses();
    const total = expenseFilter === "all"
      ? totalForMonth(monthCursor)
      : items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const label = expenseFilter === "all" ? "Total registrado no mês" : expenseFilter === "pending" ? "Total pendente neste mês" : "Total marcado como pago";
    return '<div class="page-heading"><div><p class="eyebrow">Seu dinheiro</p><h1>Gastos</h1><p class="page-description">Acompanhe compras, contas e pagamentos.</p></div></div>' +
      monthSwitch() +
      '<section class="summary-card expenses-summary"><div class="summary-main"><span class="summary-label">' + label + '</span><strong class="summary-amount">' + money(total) + '</strong><div class="summary-foot"><span>' + items.length + (items.length === 1 ? " registro" : " registros") + "</span></div></div></section>" +
      renderBackupPanel() +
      '<div class="filter-row" role="tablist" aria-label="Filtrar gastos">' +
        '<button class="filter-chip' + (expenseFilter === "all" ? " active" : "") + '" type="button" data-action="set-filter" data-filter="all" role="tab" aria-selected="' + (expenseFilter === "all") + '">Todos</button>' +
        '<button class="filter-chip' + (expenseFilter === "pending" ? " active" : "") + '" type="button" data-action="set-filter" data-filter="pending" role="tab" aria-selected="' + (expenseFilter === "pending") + '">A pagar</button>' +
        '<button class="filter-chip' + (expenseFilter === "paid" ? " active" : "") + '" type="button" data-action="set-filter" data-filter="paid" role="tab" aria-selected="' + (expenseFilter === "paid") + '">Pagos</button>' +
      '</div><section class="card expense-list-card">' + renderExpenseList(items) + "</section>";
  }

  function navButton(view, label, iconName) {
    const active = activeView === view;
    const transition = active && viewTransitionPending ? " view-transition" : "";
    return '<button class="nav-link' + (active ? " active" : "") + transition + '" type="button" data-view="' + view + '" aria-current="' + (active ? "page" : "false") + '">' + icon(iconName) + "<span>" + label + "</span></button>";
  }

  function bottomLink(view, label, iconName) {
    const active = activeView === view;
    const transition = active && viewTransitionPending ? " view-transition" : "";
    const agenda = view === "calendar";
    return '<button class="bottom-link' + (active ? " active" : "") + (agenda ? " bottom-agenda" : "") + transition + '" type="button" data-view="' + view + '" aria-current="' + (active ? "page" : "false") + '">' + (agenda ? '<span class="bottom-agenda-icon">' + icon(iconName) + "</span>" : icon(iconName)) + "<span>" + label + "</span></button>";
  }

  function bottomTabPosition(view) {
    return view === "home" || view === "calendar" || view === "expenses" ? view : "";
  }

  function viewOrder(view) {
    return view === "home" ? 0 : view === "calendar" ? 1 : 2;
  }

  function normalizeSearchText(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase(currentLocale());
  }

  function renderBottomSearchResults(query) {
    const normalizedQuery = normalizeSearchText(query).trim();
    if (!normalizedQuery) return '<p class="drawer-hint">Busque por nome, motivo, categoria, banco ou compromisso.</p>';

    const matches = [];
    data.expenses.forEach(item => {
      const searchText = [item.title, item.reason, item.category, categoryLabel(item.category), item.bank, bankLabel(item.bank), dateLabel(item.date, false), item.dueDate && dateLabel(item.dueDate, false)].join(" ");
      if (normalizeSearchText(searchText).includes(normalizedQuery)) {
        matches.push({ type: "expense", id: item.id, title: item.title, detail: [categoryLabel(item.category), dateLabel(item.date, false)].filter(Boolean).join(" · "), value: money(item.amount), date: item.date });
      }
    });
    data.events.forEach(item => {
      const searchText = [item.title, item.note, item.time, dateLabel(item.date, false)].join(" ");
      if (normalizeSearchText(searchText).includes(normalizedQuery)) {
        matches.push({ type: "event", id: item.id, title: item.title, detail: [dateLabel(item.date, false), item.time].filter(Boolean).join(" · "), value: "", date: item.date });
      }
    });
    matches.sort((left, right) => String(right.date).localeCompare(String(left.date)));
    if (!matches.length) return '<p class="drawer-empty">Nenhum gasto ou compromisso encontrado.</p>';

    const resultLabel = matches.length === 1 ? "1 resultado" : matches.length + " resultados";
    return '<p class="drawer-result-count" role="status">' + resultLabel + (matches.length > 6 ? " · mostrando os 6 mais recentes" : "") + '</p><div class="drawer-results">' + matches.slice(0, 6).map(item =>
      '<button class="drawer-result" type="button" data-action="open-search-result-' + item.type + '" data-id="' + escapeHtml(item.id) + '"><span class="drawer-result-icon' + (item.type === "event" ? " event" : "") + '">' + icon(item.type === "event" ? "calendar" : "receipt") + '</span><span class="drawer-result-copy"><strong data-user-content>' + escapeHtml(item.title) + '</strong><small>' + escapeHtml(item.detail) + '</small></span>' + (item.value ? '<span class="drawer-result-value">' + escapeHtml(item.value) + "</span>" : "") + "</button>"
    ).join("") + "</div>";
  }

  function renderBottomPanel() {
    if (!bottomPanel) return "";
    if (bottomPanel === "search") {
      return '<section class="bottom-drawer search-drawer" role="search" aria-label="Buscar registros"><div class="drawer-heading"><div><strong>Buscar no seu mês</strong><small>Gastos e compromissos salvos neste aparelho</small></div><button class="drawer-close" type="button" data-action="close-bottom-panel" aria-label="Fechar busca">' + icon("close") + "</button></div>" +
        '<div class="drawer-search-field">' + icon("search") + '<input id="bottom-search-input" type="search" value="' + escapeHtml(bottomSearchQuery) + '" placeholder="Ex.: mercado, games" aria-label="Buscar gastos e compromissos" autocomplete="off"><button class="search-clear' + (bottomSearchQuery ? " visible" : "") + '" type="button" data-action="clear-bottom-search" aria-label="Limpar busca">' + icon("close") + "</button></div>" +
        '<div id="bottom-search-results" class="bottom-search-results" aria-live="polite">' + renderBottomSearchResults(bottomSearchQuery) + "</div></section>";
    }

    const shortcuts = bottomPanel === "shortcuts";
    const actions = [
      { action: "bottom-add-expense", label: "Cadastrar gasto", detail: "Compra, conta ou outro gasto", iconName: "receipt" },
      { action: "bottom-add-event", label: "Adicionar compromisso", detail: "Guardar uma data importante", iconName: "calendar" }
    ];
    if (shortcuts) {
      actions.push(
        { action: "bottom-pending", label: "Contas a pagar", detail: "Ver vencimentos pendentes", iconName: "clock" },
        { action: "bottom-open-agenda", label: "Abrir agenda", detail: "Ver compromissos do mês", iconName: "calendar" }
      );
    }
    return '<section class="bottom-drawer action-drawer' + (shortcuts ? " shortcut-drawer" : "") + '" aria-label="' + (shortcuts ? "Atalhos rápidos" : "Adicionar") + '"><div class="drawer-heading"><div><strong>' + (shortcuts ? "Atalhos rápidos" : "O que vamos anotar?") + '</strong><small>' + (shortcuts ? "Ações frequentes para chegar mais rápido" : "Escolha uma ação para continuar") + '</small></div><button class="drawer-close" type="button" data-action="close-bottom-panel" aria-label="Fechar atalhos">' + icon("close") + '</button></div><div class="drawer-actions">' + actions.map(item =>
      '<button class="drawer-action" type="button" data-action="' + item.action + '"><span class="drawer-action-icon">' + icon(item.iconName) + '</span><span><strong>' + item.label + '</strong><small>' + item.detail + "</small></span></button>"
    ).join("") + "</div></section>";
  }

  function renderBottomNav() {
    const tabPosition = bottomTabPosition(activeView) || "none";
    const fromPosition = previousBottomTabPosition;
    const tabTranslate = { home: "0%", expenses: "333%", calendar: "444%" };
    const toTranslate = tabTranslate[tabPosition] || "0%";
    const fromTranslate = tabTranslate[fromPosition] || "0%";
    const slideIndicator = viewTransitionPending && fromPosition && tabPosition !== "none" && fromPosition !== tabPosition;
    const searchActive = bottomPanel === "search";
    const addActive = bottomPanel === "actions" || bottomPanel === "shortcuts";
    return '<nav class="bottom-nav' + (slideIndicator ? " tab-sliding" : "") + '" aria-label="Navegação inferior" data-tab-position="' + tabPosition + '" style="--tab-from:' + fromTranslate + ";--tab-to:" + toTranslate + '">' +
      bottomLink("home", "Início", "home") +
      '<button class="bottom-search' + (searchActive ? " active" : "") + '" type="button" data-action="toggle-bottom-search" aria-label="Buscar" aria-expanded="' + searchActive + '">' + icon("search") + "<span>Buscar</span></button>" +
      '<button class="bottom-add' + (addActive ? " expanded" : "") + '" type="button" data-action="quick-add" aria-label="' + (addActive ? "Fechar atalhos" : "Adicionar gasto ou compromisso. Segure para ver atalhos.") + '" title="Toque para adicionar; segure para ver atalhos rápidos" aria-expanded="' + addActive + '">' + icon(addActive ? "close" : "plus") + "</button>" +
      bottomLink("expenses", "Gastos", "receipt") +
      bottomLink("calendar", "Agenda", "calendar") + "</nav>";
  }

  function toggleBottomPanel(panel) {
    if (bottomPanel === panel) {
      closeBottomPanel(true);
      return;
    }
    bottomPanel = panel;
    if (panel === "search") bottomSearchQuery = "";
    render();
    const target = panel === "search" ? appRoot.querySelector("#bottom-search-input") : appRoot.querySelector(".drawer-action");
    target?.focus({ preventScroll: true });
  }

  function closeBottomPanel(restoreFocus) {
    const closedPanel = bottomPanel;
    bottomPanel = "";
    bottomSearchQuery = "";
    render();
    if (!restoreFocus) return;
    const target = appRoot.querySelector(closedPanel === "search" ? '[data-action="toggle-bottom-search"]' : '[data-action="quick-add"]');
    target?.focus({ preventScroll: true });
  }

  function syncSearchViewport() {
    const viewport = window.visualViewport;
    const top = viewport && Number.isFinite(viewport.offsetTop) ? viewport.offsetTop : 0;
    const height = viewport && Number.isFinite(viewport.height)
      ? viewport.height
      : window.innerHeight || document.documentElement.clientHeight;
    appRoot.style.setProperty("--search-viewport-top", Math.max(0, top) + "px");
    appRoot.style.setProperty("--search-viewport-height", Math.max(0, height) + "px");
  }

  function scheduleSearchViewportSync() {
    if (searchViewportFrame) return;
    searchViewportFrame = window.requestAnimationFrame(() => {
      searchViewportFrame = 0;
      syncSearchViewport();
    });
  }

  function updateScrollEffects() {
    const shell = appRoot.querySelector(".app-shell");
    if (!shell) return;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const scrollingDown = scrollY > lastScrollY + 2;
    const scrollingUp = scrollY < lastScrollY - 2;
    shell.classList.toggle("is-scrolled", scrollY > 24);
    shell.classList.toggle("show-back-to-top", scrollY > 420);
    if (bottomPanel || activeModal || scrollY < 90 || scrollingUp) shell.classList.remove("nav-hidden");
    else if (scrollingDown && scrollY > 140) shell.classList.add("nav-hidden");
    lastScrollY = scrollY;
  }

  function render() {
    const viewContent = activeView === "calendar" ? renderCalendar() : activeView === "expenses" ? renderExpenses() : renderHome();
    const viewClass = viewTransitionPending ? " view-reveal view-slide-" + viewSlideDirection : "";
    const shellClasses = "app-shell" + (bottomPanel ? " bottom-panel-open" : "") + (bottomPanel === "actions" || bottomPanel === "shortcuts" ? " actions-panel-open" : "") + (bottomPanel === "search" ? " search-open" : "");
    const theme = preferences ? preferences.getTheme() : "light";
    const english = currentLocale() === "en-US";
    const themeAction = theme === "dark" ? (english ? "Enable light theme" : "Ativar tema claro") : (english ? "Enable dark theme" : "Ativar tema escuro");
    const languageAction = english ? "Mudar idioma para português" : "Mudar idioma para inglês";
    appRoot.innerHTML =
      '<div class="' + shellClasses + '"><aside class="sidebar"><a class="brand" href="./" data-view="home" aria-label="Meu mês, início"><span class="brand-mark">M</span><span><strong class="brand-name">Meu mês</strong><small class="brand-sub">gastos e compromissos</small></span></a>' +
        '<div class="sidebar-label">Menu</div><nav class="nav-list" aria-label="Navegação principal">' + navButton("home", "Início", "home") + navButton("calendar", "Agenda", "calendar") + navButton("expenses", "Gastos", "receipt") + '</nav>' +
        '<div class="sidebar-spacer"></div><div class="privacy-note">' + icon("shield") + "<span>Seus registros ficam salvos neste navegador, sem conta ou sincronização.</span></div>" +
        '<button class="install-side" type="button" data-action="install">' + icon("phone") + "Adicionar à tela inicial</button></aside>" +
        '<section class="main-shell"><header class="topbar"><div class="topbar-caption">' + escapeHtml(fullTodayLabel()) + '</div><div class="mobile-brand"><span class="brand-mark">M</span><strong class="brand-name">Meu mês</strong></div>' +
          '<div class="topbar-actions"><button class="icon-button theme-toggle" type="button" data-action="toggle-theme" aria-label="' + escapeHtml(themeAction) + '" title="' + escapeHtml(themeAction) + '" aria-pressed="' + (theme === "dark") + '">' + icon(theme === "dark" ? "sun" : "moon") + '</button><button class="language-toggle" type="button" data-action="toggle-language" aria-label="' + escapeHtml(languageAction) + '" title="' + escapeHtml(languageAction) + '">' + (english ? "PT" : "EN") + '</button><button class="icon-button install-mobile" type="button" data-action="install" aria-label="Adicionar à tela inicial">' + icon("phone") + '</button><button class="button-primary" type="button" data-action="add-expense">' + icon("plus") + "Novo gasto</button></div></header>" +
          '<main id="main-content" class="content' + viewClass + '" tabindex="-1">' + viewContent + "</main></section>" +
        renderBottomNav() + renderBottomPanel() +
        '<button class="back-to-top" type="button" data-action="back-to-top" aria-label="Voltar ao topo" title="Voltar ao topo">' + icon("up") + "</button></div>";
    modalRoot.innerHTML = renderModal(modalExpandPending);
    if (translations) {
      translations.translate(appRoot);
      translations.translate(modalRoot);
    }
    syncSearchViewport();
    const appShell = appRoot.querySelector(".app-shell");
    if (appShell) appShell.inert = Boolean(activeModal);
    updateScrollEffects();
    viewTransitionPending = false;
    viewSlideDirection = "";
    monthShiftDirection = "";
    modalExpandPending = false;
  }

  function prepareViewTransition(nextView) {
    if (activeView === nextView) return;
    previousBottomTabPosition = bottomTabPosition(activeView);
    viewSlideDirection = viewOrder(nextView) >= viewOrder(activeView) ? "next" : "previous";
    viewTransitionPending = true;
  }

  function renderBankOptions(selected) {
    return bankList.map(bank =>
      '<option value="' + escapeHtml(bank.id) + '"' + (bank.id === selected ? " selected" : "") + ">" + escapeHtml(bankLabel(bank.id)) + "</option>"
    ).join("");
  }

  function renderCategoryPicker(selected) {
    const selectedCategory = categories.some(category => category.id === selected) ? selected : categories[0].id;
    return categories.map(category =>
      '<label class="category-option"><input class="category-option-input" type="radio" name="category" value="' + escapeHtml(category.id) + '"' + (category.id === selectedCategory ? " checked" : "") + ' required><span class="category-option-visual"><span class="category-option-icon" aria-hidden="true">' + category.icon + '</span><span class="category-option-label">' + escapeHtml(categoryLabel(category.id)) + "</span></span></label>"
    ).join("");
  }

  function renderModal(expanding) {
    if (!activeModal) return "";
    const sheetClass = expanding ? "sheet sheet-expanding" : "sheet";
    if (activeModal.type === "chooser") {
      return '<div class="sheet-overlay" data-action="close-modal"><section class="' + sheetClass + '" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="sheet-heading"><div><h2 id="sheet-title">O que vamos anotar?</h2><p>Escolha o que você quer registrar.</p></div><button class="close-button" type="button" data-action="close-modal" aria-label="Fechar">' + icon("close") + "</button></div>" +
        '<div class="quick-actions modal-choices"><button class="quick-action quick-action-primary" type="button" data-action="choose-expense"><span class="quick-action-icon">' + icon("receipt") + '</span><span><strong>Cadastrar gasto</strong><small>Valor, categoria e pagamento</small></span></button><button class="quick-action" type="button" data-action="choose-event"><span class="quick-action-icon orange">' + icon("calendar") + '</span><span><strong>Adicionar compromisso</strong><small>Uma data para lembrar</small></span></button></div></section></div>';
    }
    if (activeModal.type === "expense") {
      const item = activeModal.id ? data.expenses.find(entry => entry.id === activeModal.id) : null;
      if (activeModal.id && !item) return "";
      const dateValue = item ? item.date : (selectedDate && activeView === "calendar" ? selectedDate : todayKey);
      const dueValue = item ? (item.dueDate || "") : "";
      const bank = item ? item.bank : "Nubank";
      const bankData = bankInfo(bank);
      return '<div class="sheet-overlay" data-action="close-modal"><section class="' + sheetClass + '" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="sheet-heading"><div><h2 id="sheet-title">' + (item ? "Editar gasto" : "Cadastrar gasto") + '</h2><p>Descreva o gasto, escolha uma categoria e informe o banco ou cartão.</p></div><button class="close-button" type="button" data-action="close-modal" aria-label="Fechar">' + icon("close") + '</button></div>' +
        '<form id="expense-form" data-id="' + escapeHtml(item ? item.id : "") + '"><div class="form-grid">' +
          '<div class="field full"><label class="field-label-with-icon" for="expense-title">' + icon("receipt") + 'O que foi?</label><input id="expense-title" name="title" type="text" maxlength="80" placeholder="Ex.: mercado, jogo novo, almoço…" value="' + escapeHtml(item ? item.title : "") + '" required autocomplete="off"><small class="field-hint">Use um nome curto para identificar o gasto.</small></div>' +
          '<div class="field full"><label class="field-label-with-icon" for="expense-reason">' + icon("sparkle", "field-icon-orange") + 'Por que você fez esse gasto? <span class="optional-label">(opcional)</span></label><input id="expense-reason" name="reason" type="text" maxlength="120" placeholder="Ex.: presente, sair com amigos…" value="' + escapeHtml(item ? item.reason || "" : "") + '" autocomplete="off"></div>' +
          '<div class="field full"><label class="field-label-with-icon" for="expense-amount">' + icon("wallet") + 'Valor do gasto (R$)</label><input id="expense-amount" name="amount" type="number" inputmode="decimal" min="0.01" max="' + MAX_AMOUNT + '" step="0.01" placeholder="0,00" value="' + escapeHtml(item ? item.amount : "") + '" required></div>' +
          '<div class="field full"><span class="field-label field-label-with-icon" id="expense-category-label">' + icon("tag") + 'Escolha uma categoria</span><div class="category-picker" role="radiogroup" aria-labelledby="expense-category-label">' + renderCategoryPicker(item ? item.category : "Alimentação") + "</div></div>" +
          '<div class="field full"><label class="field-label-with-icon" for="expense-bank">' + icon("bank") + 'Qual banco ou cartão você usou?</label><div class="bank-select-wrap"><span class="bank-preview" data-bank-preview>' + bankMark(bank, true) + '</span><select id="expense-bank" name="bank" required>' + renderBankOptions(bank) + "</select></div></div>" +
          '<div class="field"><label class="field-label-with-icon" for="expense-date">' + icon("calendar") + 'Data do gasto</label><input id="expense-date" name="date" type="date" value="' + escapeHtml(dateValue) + '" required></div>' +
          '<div class="field"><label class="field-label-with-icon" for="expense-due">' + icon("clock") + 'Vencimento <span class="optional-label">(opcional)</span></label><input id="expense-due" name="dueDate" type="date" value="' + escapeHtml(dueValue) + '"></div>' +
          '<div class="field full"><label class="check-row"><input name="paid" type="checkbox"' + (item && item.paid ? " checked" : "") + '><span class="check-copy"><strong>' + icon("check") + 'Já está pago</strong><small>Se deixar desmarcado, o vencimento aparece nos lembretes.</small></span></label></div>' +
        '</div><p class="form-error" data-form-error role="alert" aria-live="polite"></p><div class="form-actions">' +
          (item ? '<button class="button-danger" type="button" data-action="delete-expense" data-id="' + escapeHtml(item.id) + '">' + icon("trash") + "Excluir</button>" : "<span></span>") +
          '<div class="form-actions-end"><button class="button-secondary" type="button" data-action="close-modal">Cancelar</button><button class="button-primary" type="submit">' + icon("check") + (item ? "Salvar gasto" : "Cadastrar gasto") + "</button></div></div></form></section></div>";
    }
    if (activeModal.type === "event") {
      const item = activeModal.id ? data.events.find(entry => entry.id === activeModal.id) : null;
      if (activeModal.id && !item) return "";
      const dateValue = item ? item.date : (activeModal.date || selectedDate || todayKey);
      return '<div class="sheet-overlay" data-action="close-modal"><section class="' + sheetClass + '" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="sheet-heading"><div><h2 id="sheet-title">' + (item ? "Editar compromisso" : "Novo compromisso") + '</h2><p>Guarde uma data importante para lembrar depois.</p></div><button class="close-button" type="button" data-action="close-modal" aria-label="Fechar">' + icon("close") + '</button></div>' +
        '<form id="event-form" data-id="' + escapeHtml(item ? item.id : "") + '"><div class="form-grid">' +
          '<div class="field full"><label class="field-label-with-icon" for="event-title">' + icon("calendar") + 'O que você precisa lembrar?</label><input id="event-title" name="title" type="text" maxlength="80" placeholder="Ex.: consulta, reunião, aula…" value="' + escapeHtml(item ? item.title : "") + '" required autocomplete="off"></div>' +
          '<div class="field"><label class="field-label-with-icon" for="event-date">' + icon("calendar") + 'Data</label><input id="event-date" name="date" type="date" value="' + escapeHtml(dateValue) + '" required></div>' +
          '<div class="field"><label class="field-label-with-icon" for="event-time">' + icon("clock") + 'Horário <span class="optional-label">(opcional)</span></label><input id="event-time" name="time" type="time" value="' + escapeHtml(item ? item.time || "" : "") + '"></div>' +
          '<div class="field full"><label class="field-label-with-icon" for="event-note">' + icon("file") + 'Observação <span class="optional-label">(opcional)</span></label><textarea id="event-note" name="note" maxlength="180" placeholder="Um detalhe que você não quer esquecer…" data-user-content>' + escapeHtml(item ? item.note || "" : "") + "</textarea></div>" +
        '</div><p class="form-error" data-form-error role="alert" aria-live="polite"></p><div class="form-actions">' +
          (item ? '<button class="button-danger" type="button" data-action="delete-event" data-id="' + escapeHtml(item.id) + '">' + icon("trash") + "Excluir" : "<span></span>") +
          '<div class="form-actions-end"><button class="button-secondary" type="button" data-action="close-modal">Cancelar</button><button class="button-primary" type="submit">' + icon("check") + (item ? "Salvar" : "Anotar compromisso") + "</button></div></div></form></section></div>";
    }
    return "";
  }

  function showToast(message, kind) {
    const sequence = ++toastSequence;
    toastRoot.textContent = translate(message);
    toastRoot.classList.remove("success");
    toastRoot.classList.add("show");
    if (kind === "success" && toastRoot.classList.contains("show")) toastRoot.classList.add("success");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      if (sequence === toastSequence) toastRoot.classList.remove("show", "success");
    }, 2800);
  }

  function openModal(type, id, date) {
    if (!activeModal && !modalReturnFocus) {
      const target = document.activeElement;
      modalReturnFocus = target && typeof target.focus === "function" ? {
        action: target.dataset && target.dataset.action || "",
        view: target.dataset && target.dataset.view || "",
        id: target.dataset && target.dataset.id || "",
        label: (target.getAttribute("aria-label") || target.textContent || "").replace(/\s+/g, " ").trim()
      } : null;
    }
    modalExpandPending = Boolean(activeModal);
    activeModal = { type: type, id: id || null, date: date || null };
    render();
    const target = modalRoot.querySelector("input:not([type=checkbox]):not([type=hidden]), textarea") ||
      modalRoot.querySelector(".sheet button:not(.close-button)") || modalRoot.querySelector(".close-button");
    if (target) target.focus({ preventScroll: true });
  }

  function closeModal(force) {
    const form = modalRoot.querySelector("form");
    const discardMessage = currentLocale() === "en-US"
      ? "You have unsaved changes. Do you want to discard them?"
      : "Você tem alterações não salvas. Deseja descartá-las?";
    if (!force && form && form.dataset.dirty === "true" && !window.confirm(discardMessage)) return;
    activeModal = null;
    render();
    const returnFocus = modalReturnFocus;
    modalReturnFocus = null;
    let target = null;
    if (returnFocus) {
      const candidates = appRoot.querySelectorAll("[data-action], [data-view]");
      for (const candidate of candidates) {
        const action = candidate.dataset.action || "";
        const view = candidate.dataset.view || "";
        const id = candidate.dataset.id || "";
        const label = (candidate.getAttribute("aria-label") || candidate.textContent || "").replace(/\s+/g, " ").trim();
        if (action !== returnFocus.action || view !== returnFocus.view || id !== returnFocus.id || label !== returnFocus.label) continue;
        target = candidate;
        break;
      }
    }
    (target || appRoot.querySelector("#main-content"))?.focus({ preventScroll: true });
  }

  function focusMainContent() {
    modalReturnFocus = null;
    appRoot.querySelector("#main-content")?.focus({ preventScroll: true });
  }

  function shiftMonth(amount) {
    if (!Number.isInteger(amount) || (amount !== -1 && amount !== 1)) return;
    const nextCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + amount, 1);
    if (nextCursor.getFullYear() < 1970 || nextCursor.getFullYear() > 2100) return;
    monthShiftDirection = amount < 0 ? "previous" : "next";
    monthCursor = nextCursor;
    if (activeView === "calendar") selectedDate = toDateKey(monthCursor);
    render();
  }

  function markPaid(id) {
    if (!checkRateLimit("write")) {
      showToast("Muitas ações em sequência. Aguarde alguns segundos.");
      return;
    }
    const item = data.expenses.find(entry => entry.id === id);
    if (!item) return;
    const previousPaidState = item.paid;
    item.paid = !item.paid;
    if (!saveData()) {
      item.paid = previousPaidState;
      return;
    }
    render();
    showToast(item.paid ? "Pagamento marcado como pago." : "Pagamento voltou para a lista.", "success");
  }

  function deleteRecord(type, id) {
    if (!checkRateLimit("write")) {
      showToast("Muitas ações em sequência. Aguarde alguns segundos.");
      return;
    }
    const list = type === "expense" ? data.expenses : data.events;
    const item = list.find(entry => entry.id === id);
    if (!item) return;
    const english = currentLocale() === "en-US";
    const confirmMessage = type === "expense"
      ? (english
        ? 'Delete the expense "' + item.title + '" (' + money(item.amount) + ')?'
        : 'Excluir o gasto "' + item.title + '" (' + money(item.amount) + ')?')
      : english ? "Delete this plan?" : "Excluir este compromisso?";
    if (!window.confirm(confirmMessage)) return;
    if (type === "expense") data.expenses = data.expenses.filter(entry => entry.id !== id);
    else data.events = data.events.filter(entry => entry.id !== id);
    if (!saveData()) {
      if (type === "expense") data.expenses = list;
      else data.events = list;
      return;
    }
    closeModal(true);
    showToast(type === "expense" ? "Gasto excluído." : "Compromisso excluído.", "success");
  }

  function installApp() {
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) {
      showToast("O Meu mês já está instalado neste aparelho.");
      return;
    }
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(choice => {
        const accepted = Boolean(choice && choice.outcome === "accepted");
        showToast(accepted ? "App adicionado à tela inicial." : "Você pode instalar quando quiser pelo menu do navegador.", accepted ? "success" : "neutral");
        deferredInstallPrompt = null;
      });
      return;
    }
    showToast("No Chrome do Android, abra o menu ⋮ e toque em “Instalar app” ou “Adicionar à tela inicial”.");
  }

  function showFormError(form, message) {
    const error = form.querySelector("[data-form-error]");
    if (!error) return;
    error.textContent = translate(message);
    error.classList.add("visible");
    const field = form.querySelector(":invalid");
    if (field) field.focus();
  }

  function clearFormError(form) {
    const error = form.querySelector("[data-form-error]");
    if (!error) return;
    error.textContent = "";
    error.classList.remove("visible");
  }

  function handleClick(event) {
    const viewButton = event.target.closest("[data-view]");
    if (viewButton) {
      event.preventDefault();
      const targetView = viewButton.dataset.view;
      if (!VALID_VIEWS.has(targetView)) return;
      if (activeView !== targetView) viewTransitionPending = true;
      activeView = targetView;
      if (viewButton.dataset.filter && VALID_FILTERS.has(viewButton.dataset.filter)) {
        expenseFilter = viewButton.dataset.filter;
      }
      prepareViewTransition(viewButton.dataset.view);
      activeView = viewButton.dataset.view;
      if (viewButton.dataset.filter) expenseFilter = viewButton.dataset.filter;
      bottomPanel = "";
      bottomSearchQuery = "";
      render();
      return;
    }

    const button = event.target.closest("[data-action]");
    if (!button) return;
    if (bottomPanel && !button.closest(".bottom-drawer, .bottom-nav, .back-to-top")) {
      closeBottomPanel(false);
      return;
    }
    const action = button.dataset.action;

    if (action === "close-modal") {
      if (button.classList.contains("sheet-overlay") && event.target !== button) return;
      closeModal();
    } else if (action === "quick-add") {
      if (Date.now() < suppressQuickAddClickUntil) return;
      toggleBottomPanel("actions");
    } else if (action === "toggle-bottom-search") {
      toggleBottomPanel("search");
    } else if (action === "close-bottom-panel") {
      closeBottomPanel(true);
    } else if (action === "clear-bottom-search") {
      bottomSearchQuery = "";
      const input = appRoot.querySelector("#bottom-search-input");
      const results = appRoot.querySelector("#bottom-search-results");
      if (input) input.value = "";
      if (results) {
        results.innerHTML = renderBottomSearchResults("");
        if (translations) translations.translate(results);
      }
      button.classList.remove("visible");
      input?.focus({ preventScroll: true });
    } else if (action === "bottom-add-expense" || action === "bottom-add-event") {
      modalReturnFocus = { action: "quick-add", view: "", id: "", label: "Adicionar gasto ou compromisso. Segure para ver atalhos." };
      bottomPanel = "";
      bottomSearchQuery = "";
      openModal(action === "bottom-add-expense" ? "expense" : "event", null, action === "bottom-add-event" ? selectedDate : null);
    } else if (action === "bottom-pending") {
      bottomPanel = "";
      bottomSearchQuery = "";
      expenseFilter = "pending";
      prepareViewTransition("expenses");
      activeView = "expenses";
      render();
    } else if (action === "bottom-open-agenda") {
      bottomPanel = "";
      bottomSearchQuery = "";
      prepareViewTransition("calendar");
      activeView = "calendar";
      render();
    } else if (action === "open-search-result-expense" || action === "open-search-result-event") {
      modalReturnFocus = { action: "toggle-bottom-search", view: "", id: "", label: "Buscar" };
      bottomPanel = "";
      bottomSearchQuery = "";
      openModal(action === "open-search-result-expense" ? "expense" : "event", button.dataset.id);
    } else if (action === "choose-expense") {
      openModal("expense");
    } else if (action === "choose-event") {
      openModal("event");
    } else if (action === "add-expense") {
      openModal("expense");
    } else if (action === "add-event") {
      openModal("event", null, selectedDate);
    } else if (action === "edit-expense") {
      openModal("expense", button.dataset.id);
    } else if (action === "edit-event") {
      openModal("event", button.dataset.id);
    } else if (action === "delete-expense") {
      deleteRecord("expense", button.dataset.id);
    } else if (action === "delete-event") {
      deleteRecord("event", button.dataset.id);
    } else if (action === "toggle-paid") {
      markPaid(button.dataset.id);
    } else if (action === "shift-month") {
      shiftMonth(Number(button.dataset.shift));
    } else if (action === "go-current-month") {
      monthCursor = new Date(now.getFullYear(), now.getMonth(), 1);
      if (activeView === "calendar") selectedDate = todayKey;
      render();
    } else if (action === "select-date") {
      if (!isValidDateKey(button.dataset.date)) return;
      selectedDate = button.dataset.date;
      const clickedDate = dateFromKey(selectedDate);
      if (clickedDate.getMonth() !== monthCursor.getMonth() || clickedDate.getFullYear() !== monthCursor.getFullYear()) {
        monthCursor = new Date(clickedDate.getFullYear(), clickedDate.getMonth(), 1);
      }
      render();
    } else if (action === "set-filter") {
      if (!VALID_FILTERS.has(button.dataset.filter)) return;
      expenseFilter = button.dataset.filter;
      render();
    } else if (action === "export-backup") {
      downloadBackup();
    } else if (action === "restore-backup") {
      const input = appRoot.querySelector("#backup-file");
      if (input) input.click();
    } else if (action === "install") {
      installApp();
    } else if (action === "toggle-theme") {
      const nextTheme = preferences && preferences.getTheme() === "dark" ? "light" : "dark";
      const saved = preferences ? preferences.setTheme(nextTheme) : false;
      render();
      appRoot.querySelector('[data-action="toggle-theme"]')?.focus({ preventScroll: true });
      if (!saved) showToast("A preferência não pôde ser salva neste navegador; ela vale até fechar a página.");
    } else if (action === "toggle-language") {
      const nextLocale = currentLocale() === "en-US" ? "pt-BR" : "en-US";
      const saved = preferences ? preferences.setLocale(nextLocale) : false;
      render();
      appRoot.querySelector('[data-action="toggle-language"]')?.focus({ preventScroll: true });
      if (!saved) showToast("A preferência não pôde ser salva neste navegador; ela vale até fechar a página.");
    } else if (action === "back-to-top") {
      const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  }

  function handleSubmit(event) {
    const form = event.target;
    if (form.id !== "expense-form" && form.id !== "event-form") return;
    event.preventDefault();
    if (!checkRateLimit("write")) {
      showFormError(form, "Muitas alterações em sequência. Aguarde alguns segundos antes de tentar novamente.");
      return;
    }
    const formData = new FormData(form);
    const id = form.dataset.id;

    if (form.id === "expense-form") {
      const title = String(formData.get("title") || "").trim();
      const reason = String(formData.get("reason") || "").trim();
      const amountInput = String(formData.get("amount") || "").trim().replace(",", ".");
      const amount = amountInput ? Number(amountInput) : NaN;
      const category = String(formData.get("category") || "");
      const bank = String(formData.get("bank") || "");
      const date = String(formData.get("date") || "");
      const dueDate = String(formData.get("dueDate") || "");
      if (!title || title.length > MAX_TITLE_LENGTH) {
        showFormError(form, "Informe a descrição do gasto (até " + MAX_TITLE_LENGTH + " caracteres).");
        return;
      }
      if (reason.length > MAX_REASON_LENGTH) {
        showFormError(form, "O motivo deve ter até " + MAX_REASON_LENGTH + " caracteres.");
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT) {
        showFormError(form, "Informe um valor válido entre R$ 0,01 e R$ 999.999.999,99.");
        return;
      }
      if (!categories.some(item => item.id === category)) {
        showFormError(form, "Selecione uma categoria válida.");
        return;
      }
      if (!bankList.some(item => item.id === bank)) {
        showFormError(form, "Selecione um banco ou cartão válido.");
        return;
      }
      if (!isValidDateKey(date)) {
        showFormError(form, "Informe uma data válida para o gasto.");
        return;
      }
      if (dueDate && !isValidDateKey(dueDate)) {
        showFormError(form, "Informe um vencimento válido.");
        return;
      }
      const existing = id ? data.expenses.find(item => item.id === id) : null;
      if (!existing && data.expenses.length >= MAX_RECORDS_PER_LIST) {
        showFormError(form, "Limite máximo de registros atingido neste aparelho.");
        return;
      }
      const record = {
        id: existing ? existing.id : makeId(),
        title: title,
        reason: reason,
        amount: Math.round(amount * 100) / 100,
        category: category,
        bank: bank,
        date: date,
        dueDate: dueDate,
        paid: dueDate ? formData.has("paid") : true,
        createdAt: existing ? existing.createdAt : new Date().toISOString()
      };
      const previousExpenses = data.expenses;
      data.expenses = existing
        ? data.expenses.map(item => item.id === id ? record : item)
        : data.expenses.concat(record);
      if (!saveData()) {
        data.expenses = previousExpenses;
        return;
      }
      if (activeView === "calendar") {
        selectedDate = date;
        const expenseDate = dateFromKey(date);
        monthCursor = new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 1);
      }
      activeModal = null;
      render();
      focusMainContent();
      showToast(existing ? "Gasto atualizado." : "Gasto adicionado.", "success");
      return;
    }

    const title = String(formData.get("title") || "").trim();
    const date = String(formData.get("date") || "");
    const time = String(formData.get("time") || "");
    const note = String(formData.get("note") || "").trim();
    if (!title || title.length > MAX_TITLE_LENGTH) {
      showFormError(form, "Informe o que você precisa lembrar (até " + MAX_TITLE_LENGTH + " caracteres).");
      return;
    }
    if (!isValidDateKey(date)) {
      showFormError(form, "Informe uma data válida para o compromisso.");
      return;
    }
    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      showFormError(form, "Informe um horário válido.");
      return;
    }
    if (note.length > MAX_NOTE_LENGTH) {
      showFormError(form, "A observação deve ter até " + MAX_NOTE_LENGTH + " caracteres.");
      return;
    }
    const existing = id ? data.events.find(item => item.id === id) : null;
    if (!existing && data.events.length >= MAX_RECORDS_PER_LIST) {
      showFormError(form, "Limite máximo de compromissos atingido neste aparelho.");
      return;
    }
    const record = {
      id: existing ? existing.id : makeId(),
      title: title,
      date: date,
      time: time,
      note: note,
      createdAt: existing ? existing.createdAt : new Date().toISOString()
    };
    const previousEvents = data.events;
    data.events = existing
      ? data.events.map(item => item.id === id ? record : item)
      : data.events.concat(record);
    if (!saveData()) {
      data.events = previousEvents;
      return;
    }
    selectedDate = date;
    const parsedDate = dateFromKey(date);
    monthCursor = new Date(parsedDate.getFullYear(), parsedDate.getMonth(), 1);
    prepareViewTransition("calendar");
    activeView = "calendar";
    bottomPanel = "";
    bottomSearchQuery = "";
    activeModal = null;
    render();
    focusMainContent();
    showToast(existing ? "Compromisso atualizado." : "Compromisso anotado.", "success");
  }

  appRoot.addEventListener("click", handleClick);
  appRoot.addEventListener("change", importBackupFile);
  appRoot.addEventListener("input", event => {
    if (event.target.id !== "bottom-search-input") return;
    bottomSearchQuery = event.target.value;
    const results = appRoot.querySelector("#bottom-search-results");
    const clearButton = appRoot.querySelector(".search-clear");
    if (results) {
      results.innerHTML = renderBottomSearchResults(bottomSearchQuery);
      if (translations) translations.translate(results);
    }
    if (clearButton) clearButton.classList.toggle("visible", Boolean(bottomSearchQuery));
  });
  appRoot.addEventListener("pointerdown", event => {
    const addButton = event.target.closest('[data-action="quick-add"]');
    if (!addButton || (event.button !== undefined && event.button !== 0)) return;
    window.clearTimeout(bottomAddPressTimer);
    bottomAddPressOrigin = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    bottomAddPressTimer = window.setTimeout(() => {
      suppressQuickAddClickUntil = Date.now() + 900;
      bottomPanel = "shortcuts";
      render();
      appRoot.querySelector(".drawer-action")?.focus({ preventScroll: true });
    }, 520);
  });
  document.addEventListener("pointermove", event => {
    if (!bottomAddPressOrigin || event.pointerId !== bottomAddPressOrigin.pointerId) return;
    if (Math.abs(event.clientX - bottomAddPressOrigin.x) < 10 && Math.abs(event.clientY - bottomAddPressOrigin.y) < 10) return;
    window.clearTimeout(bottomAddPressTimer);
    bottomAddPressTimer = null;
    bottomAddPressOrigin = null;
  }, { passive: true });
  document.addEventListener("pointerup", () => {
    window.clearTimeout(bottomAddPressTimer);
    bottomAddPressTimer = null;
    bottomAddPressOrigin = null;
  });
  document.addEventListener("pointercancel", () => {
    window.clearTimeout(bottomAddPressTimer);
    bottomAddPressTimer = null;
    bottomAddPressOrigin = null;
  });
  appRoot.addEventListener("contextmenu", event => {
    const addButton = event.target.closest('[data-action="quick-add"]');
    if (!addButton) return;
    event.preventDefault();
    window.clearTimeout(bottomAddPressTimer);
    suppressQuickAddClickUntil = Date.now() + 900;
    bottomPanel = "shortcuts";
    render();
    appRoot.querySelector(".drawer-action")?.focus({ preventScroll: true });
  });
  modalRoot.addEventListener("click", handleClick);
  modalRoot.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    const dialog = modalRoot.querySelector('[role="dialog"]');
    if (!dialog) return;
    const focusable = Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(element => !element.hasAttribute("hidden") && element.getAttribute("aria-hidden") !== "true");
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });
  modalRoot.addEventListener("submit", handleSubmit);
  modalRoot.addEventListener("input", event => {
    const form = event.target.closest("form");
    if (form) {
      form.dataset.dirty = "true";
      clearFormError(form);
    }
  });
  modalRoot.addEventListener("change", event => {
    const form = event.target.closest("form");
    if (form) {
      form.dataset.dirty = "true";
      clearFormError(form);
    }
    if (event.target.id !== "expense-bank") return;
    const preview = modalRoot.querySelector("[data-bank-preview]");
    if (preview) preview.innerHTML = bankMark(event.target.value, true);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (activeModal) closeModal();
    else if (bottomPanel) closeBottomPanel(true);
  });
  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  window.addEventListener("resize", scheduleSearchViewportSync, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", scheduleSearchViewportSync, { passive: true });
    window.visualViewport.addEventListener("scroll", scheduleSearchViewportSync, { passive: true });
  }

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });
  window.addEventListener("appinstalled", () => showToast("Meu mês foi adicionado à tela inicial.", "success"));
  window.addEventListener("meu-mes-system-theme-change", () => render());
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }

  render();
})();
