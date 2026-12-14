(function () {
  "use strict";

  const exact = {
    "Pular para o conteúdo": "Skip to content",
    "Preparando seu painel": "Preparing your overview",
    "Carregando seu mês…": "Loading your month…",
    "Meu mês": "My Month",
    "gastos e compromissos": "expenses and plans",
    "Menu": "Menu",
    "Início": "Home",
    "Agenda": "Calendar",
    "Gastos": "Expenses",
    "Seus registros ficam salvos neste navegador, sem conta ou sincronização.": "Your records stay in this browser. No account or sync is used.",
    "Adicionar à tela inicial": "Add to home screen",
    "Novo gasto": "New expense",
    "Buscar": "Search",
    "Fechar atalhos": "Close shortcuts",
    "Adicionar gasto ou compromisso. Segure para ver atalhos.": "Add an expense or plan. Press and hold for shortcuts.",
    "Toque para adicionar; segure para ver atalhos rápidos": "Tap to add; press and hold for shortcuts",
    "Voltar ao topo": "Back to top",
    "Resumo do mês": "Monthly summary",
    "Comece pelo primeiro gasto": "Start by adding your first expense",
    "Seu primeiro mês acompanhado": "Your first month tracked",
    "Igual ao mês anterior": "Same as last month",
    "Por categoria": "By category",
    "Como seus gastos se dividem": "How your spending is split",
    "Seus gastos por tipo": "Your spending by category",
    "Seus gastos aparecerão por categoria depois do primeiro lançamento.": "Your spending will appear by category after your first entry.",
    "Nenhum pagamento pendente": "No pending payments",
    "Ao cadastrar um gasto com vencimento, ele aparece aqui.": "Add an expense with a due date and it will show up here.",
    "Lembretes de pagamento": "Payment reminders",
    "Contas que ainda precisam ser pagas": "Bills that still need to be paid",
    "Você está em dia": "You are all caught up",
    "Ver contas": "View bills",
    "Paga": "Paid",
    "Nenhuma conta pendente": "No pending bills",
    "Cadastre um gasto e informe o vencimento para acompanhar o pagamento.": "Add an expense and a due date to track its payment.",
    "Adicionar gasto": "Add expense",
    "Nenhuma conta marcada como paga": "No bills marked as paid",
    "Quando você marcar um vencimento como pago, ele fica disponível aqui.": "When you mark a bill as paid, it will appear here.",
    "Nenhum gasto em ": "No expenses in ",
    "Registre uma despesa para acompanhar seus gastos e ver os gráficos do mês.": "Add an expense to track your spending and see monthly charts.",
    "Adicionar primeiro gasto": "Add your first expense",
    "Gastos recentes": "Recent expenses",
    "Seus últimos lançamentos do mês": "Your latest entries this month",
    "Ver todos": "View all",
    "Seu mês, no ritmo certo.": "Your month, in rhythm.",
    "Gastos e compromissos em um só lugar.": "Expenses and plans, all in one place.",
    "Seus dados ficam salvos neste aparelho.": "Your data stays on this device.",
    "Cadastrar gasto": "Add expense",
    "Valor, categoria e pagamento": "Amount, category, and payment",
    "Adicionar compromisso": "Add a plan",
    "Guarde uma data importante": "Save an important date",
    "Uma data para lembrar": "A date to remember",
    "Visão dos gastos": "Spending overview",
    "Compare seus últimos seis meses": "Compare your last six months",
    "Evolução mensal": "Monthly trend",
    "Total gasto em cada mês": "Total spent each month",
    "Compromissos e datas de pagamento.": "Plans and payment due dates.",
    "Sua agenda": "Your calendar",
    "Calendário": "Calendar",
    "Calendário mensal": "Monthly calendar",
    "Selecionar mês": "Select month",
    "Mês anterior": "Previous month",
    "Próximo mês": "Next month",
    "Este mês": "This month",
    "Gastos dos últimos ": "Spending over the last ",
    "Gastos em": "Spending in",
    " meses": " months",
    "Últimos meses": "Recent months",
    "Registre um gasto para acompanhar a evolução.": "Add an expense to track your spending over time.",
    "Registre um gasto para ver a evolução dos últimos meses.": "Add an expense to see your spending trend over recent months.",
    "Compromissos ou vencimentos": "Plans or due dates",
    "Dia livre por enquanto": "Nothing planned yet",
    "Adicione um compromisso ou registre um gasto para esta data.": "Add a plan or expense for this date.",
    "Anotar compromisso": "Add a plan",
    "Novo": "New",
    "Sem horário": "No time set",
    "Pagamento marcado como pago": "Payment marked as paid",
    "Vencimento · ": "Due · ",
    "Vence hoje": "Due today",
    "Vence amanhã": "Due tomorrow",
    "Seu dinheiro": "Your money",
    "Acompanhe compras, contas e pagamentos.": "Track purchases, bills, and payments.",
    "Total registrado no mês": "Total recorded this month",
    "Total pendente neste mês": "Total pending this month",
    "Total marcado como pago": "Total marked as paid",
    "registro": "record",
    "Filtrar gastos": "Filter expenses",
    "Todos": "All",
    "A pagar": "Unpaid",
    "Pagos": "Paid",
    "Backup local": "Local backup",
    "Backup neste aparelho": "Backup on this device",
    "JSON local; nada é enviado à nuvem.": "Local JSON file; nothing is sent to the cloud.",
    "Exportar JSON": "Export JSON",
    "Restaurar": "Restore",
    "Selecionar arquivo de backup": "Choose a backup file",
    "0,00": "0.00",
    "Busque por nome, motivo, categoria, banco ou compromisso.": "Search by name, reason, category, bank, or plan.",
    "Nenhum gasto ou compromisso encontrado.": "No expenses or plans found.",
    " · mostrando os 6 mais recentes": " · showing the 6 latest",
    "Buscar registros": "Search records",
    "Buscar no seu mês": "Search your month",
    "Gastos e compromissos salvos neste aparelho": "Expenses and plans saved on this device",
    "Fechar busca": "Close search",
    "Ex.: mercado, games": "E.g. groceries, games",
    "Buscar gastos e compromissos": "Search expenses and plans",
    "Limpar busca": "Clear search",
    "Adicionar": "Add",
    "Atalhos rápidos": "Quick shortcuts",
    "Ações frequentes para chegar mais rápido": "Frequent actions for quick access",
    "Escolha uma ação para continuar": "Choose an action to continue",
    "Fechar": "Close",
    "Navegação principal": "Main navigation",
    "Meu mês, início": "My Month, home",
    "Mudar idioma para inglês": "Switch language to English",
    "Mudar idioma para português": "Switch language to Portuguese",
    "Ativar tema escuro": "Enable dark theme",
    "Ativar tema claro": "Enable light theme",
    "A preferência não pôde ser salva neste navegador; ela vale até fechar a página.": "This browser could not save the preference; it will last until you close the page.",
    "Compra, conta ou outro gasto": "Purchase, bill, or other expense",
    "Guardar uma data importante": "Save an important date",
    "Contas a pagar": "Bills to pay",
    "Ver vencimentos pendentes": "View unpaid bills",
    "Abrir agenda": "Open calendar",
    "Ver compromissos do mês": "View this month's plans",
    "Navegação inferior": "Bottom navigation",
    "O que vamos anotar?": "What would you like to add?",
    "Escolha o que você quer registrar.": "Choose what you want to record.",
    "Editar gasto": "Edit expense",
    "Descreva o gasto, escolha uma categoria e informe o banco ou cartão.": "Describe the expense, choose a category, and select the bank or card.",
    "O que foi?": "What was it?",
    "Ex.: mercado, jogo novo, almoço…": "E.g. groceries, a new game, lunch…",
    "Use um nome curto para identificar o gasto.": "Use a short name to identify the expense.",
    "Por que você fez esse gasto?": "Why did you spend this?",
    "(opcional)": "(optional)",
    "Ex.: presente, sair com amigos…": "E.g. a gift, going out with friends…",
    "Valor do gasto (R$)": "Expense amount (R$)",
    "Escolha uma categoria": "Choose a category",
    "Qual banco ou cartão você usou?": "Which bank or card did you use?",
    "Data do gasto": "Expense date",
    "Vencimento": "Due date",
    "Já está pago": "Already paid",
    "Se deixar desmarcado, o vencimento aparece nos lembretes.": "If unchecked, the due date will appear in reminders.",
    "Excluir": "Delete",
    "Cancelar": "Cancel",
    "Salvar gasto": "Save expense",
    "Editar compromisso": "Edit plan",
    "Novo compromisso": "New plan",
    "Guarde uma data importante para lembrar depois.": "Save an important date to remember later.",
    "O que você precisa lembrar?": "What do you need to remember?",
    "Ex.: consulta, reunião, aula…": "E.g. appointment, meeting, class…",
    "Data": "Date",
    "Horário": "Time",
    "Observação": "Note",
    "Um detalhe que você não quer esquecer…": "A detail you do not want to forget…",
    "Salvar": "Save",
    "Carregando seu mês": "Loading your month",
    "Deseja continuar?": "Continue?",
    "Essa troca não pode ser desfeita neste app.": "This change cannot be undone in this app.",
    "Integridade SHA-256 verificada.": "SHA-256 integrity verified.",
    "Aviso: este arquivo não possui hash SHA-256 de verificação; restaure apenas arquivos confiáveis.": "Warning: this file has no SHA-256 verification hash; restore only files you trust.",
    "Muitas ações em sequência. Aguarde alguns segundos.": "Too many actions in a row. Please wait a few seconds.",
    "Pagamento marcado como pago.": "Payment marked as paid.",
    "Pagamento voltou para a lista.": "Payment moved back to the list.",
    "Gasto excluído.": "Expense deleted.",
    "Compromisso excluído.": "Plan deleted.",
    "O Meu mês já está instalado neste aparelho.": "My Month is already installed on this device.",
    "App adicionado à tela inicial.": "App added to your home screen.",
    "Você pode instalar quando quiser pelo menu do navegador.": "You can install it anytime from your browser menu.",
    "No Chrome do Android, abra o menu ⋮ e toque em “Instalar app” ou “Adicionar à tela inicial”.": "In Chrome on Android, open the ⋮ menu and tap “Install app” or “Add to home screen”.",
    "Muitas alterações em sequência. Aguarde alguns segundos antes de tentar novamente.": "Too many changes in a row. Please wait a few seconds and try again.",
    "Informe a descrição do gasto (até ": "Enter an expense description (up to ",
    " caracteres).": " characters).",
    "O motivo deve ter até ": "The reason can be up to ",
    "Informe um valor válido entre R$ 0,01 e R$ 999.999.999,99.": "Enter a valid amount between R$ 0.01 and R$ 999,999,999.99.",
    "Selecione uma categoria válida.": "Choose a valid category.",
    "Selecione um banco ou cartão válido.": "Choose a valid bank or card.",
    "Informe uma data válida para o gasto.": "Enter a valid expense date.",
    "Informe um vencimento válido.": "Enter a valid due date.",
    "Limite máximo de registros atingido neste aparelho.": "This device has reached the maximum number of records.",
    "Informe o que você precisa lembrar (até ": "Enter what you need to remember (up to ",
    "Informe uma data válida para o compromisso.": "Enter a valid date for this plan.",
    "Informe um horário válido.": "Enter a valid time.",
    "A observação deve ter até ": "The note can be up to ",
    "Limite máximo de compromissos atingido neste aparelho.": "This device has reached the maximum number of plans.",
    "Gasto atualizado.": "Expense updated.",
    "Gasto adicionado.": "Expense added.",
    "Compromisso atualizado.": "Plan updated.",
    "Compromisso anotado.": "Plan added.",
    "Não foi possível salvar. Confira o espaço disponível no navegador.": "Could not save. Check the available browser storage.",
    "O arquivo precisa conter um objeto JSON.": "The file must contain a JSON object.",
    "Este arquivo não foi exportado pelo Meu Mês.": "This file was not exported by My Month.",
    "A versão deste backup não é compatível com este app.": "This backup version is not compatible with this app.",
    "O backup precisa conter as listas de gastos e compromissos.": "The backup must include expense and plan lists.",
    "O backup excede o limite máximo de registros permitido.": "The backup exceeds the maximum number of allowed records.",
    "Backup JSON com hash SHA-256 baixado para este aparelho.": "JSON backup with SHA-256 hash downloaded to this device.",
    "Backup JSON baixado para este aparelho.": "JSON backup downloaded to this device.",
    "Não foi possível gerar o arquivo de backup.": "Could not create the backup file.",
    "Muitas tentativas de restauração em sequência. Aguarde alguns segundos. Nenhum dado foi alterado.": "Too many restore attempts in a row. Please wait a few seconds. No data was changed.",
    "Arquivo muito grande (limite máximo de 2 MB). Nenhum dado foi alterado.": "File is too large (2 MB maximum). No data was changed.",
    "Não foi possível ler o arquivo selecionado. Tente escolher outro JSON. Nenhum dado foi alterado.": "Could not read the selected file. Try choosing another JSON file. No data was changed.",
    "O arquivo não contém um JSON válido. Nenhum dado foi alterado.": "The file does not contain valid JSON. No data was changed.",
    "Backup rejeitado: metadados de integridade SHA-256 inválidos. Nenhum dado foi alterado.": "Backup rejected: invalid SHA-256 integrity metadata. No data was changed.",
    "Backup rejeitado: o hash SHA-256 não confere. O arquivo foi alterado ou está corrompido.": "Backup rejected: the SHA-256 hash does not match. The file was changed or is corrupted.",
    " Integridade SHA-256 verificada.": " SHA-256 integrity verified.",
    " Aviso: este arquivo não possui hash SHA-256 de verificação; restaure apenas arquivos confiáveis.": " Warning: this file has no SHA-256 verification hash; restore only files you trust.",
    " Essa troca não pode ser desfeita neste app.": " This change cannot be undone in this app.",
    " Deseja continuar?": " Continue?",
    "Restauração cancelada. Seus dados não foram alterados.": "Restore canceled. Your data was not changed.",
    "O backup não foi aplicado porque o navegador não conseguiu salvar os dados.": "The backup was not applied because the browser could not save the data.",
    "Backup restaurado: ": "Backup restored: ",
    "Muitas exportações em sequência. Aguarde alguns segundos antes de tentar novamente.": "Too many exports in a row. Please wait a few seconds and try again.",
    "Muitas ações em sequência. Aguarde alguns segundos antes de tentar novamente.": "Too many changes in a row. Please wait a few seconds and try again.",
    "tem registros": "has records"
  };

  const validationErrors = {
    "registro inválido.": "invalid record.",
    "identificador ausente, muito longo ou repetido.": "missing, too long, or duplicate identifier.",
    "descrição ausente ou muito longa.": "missing or too long description.",
    "o valor precisa estar entre R$ 0,01 e R$ 999.999.999,99.": "amount must be between R$ 0.01 and R$ 999,999,999.99.",
    "o motivo do gasto é inválido.": "expense reason is invalid.",
    "a categoria é inválida.": "category is invalid.",
    "o banco ou cartão é inválido.": "bank or card is invalid.",
    "a data do gasto é inválida.": "expense date is invalid.",
    "o vencimento é inválido.": "due date is invalid.",
    "o estado de pagamento é inválido.": "payment status is invalid.",
    "a data de criação é inválida.": "creation date is invalid.",
    "a data é inválida.": "date is invalid.",
    "o horário é inválido.": "time is invalid.",
    "a observação é inválida.": "note is invalid."
  };

  function locale() {
    return window.MeuMesPreferences ? window.MeuMesPreferences.getLocale() : "pt-BR";
  }

  function translateText(value) {
    const source = String(value == null ? "" : value);
    if (locale() !== "en-US") return source;
    const trimmed = source.trim();
    if (!trimmed) return source;
    let translated = exact[trimmed];
    if (translated === undefined) {
      let match = trimmed.match(/^(\d+)\s+(lançamento|lançamentos)$/);
      if (match) translated = Number(match[1]) + (match[2] === "lançamento" ? " entry" : " entries");
      match = trimmed.match(/^(\d+)\s+(conta pendente|contas pendentes)$/);
      if (match) translated = Number(match[1]) + (match[2] === "conta pendente" ? " pending bill" : " pending bills");
      match = trimmed.match(/^(\d+)\s+(registro|registros)$/);
      if (match) translated = Number(match[1]) + (match[2] === "registro" ? " record" : " records");
      match = trimmed.match(/^(\d+)\s+(gasto|gastos)\s+e\s+(\d+)\s+(compromisso|compromissos)$/);
      if (match) translated = match[1] + (match[2] === "gasto" ? " expense" : " expenses") + " and " + match[3] + (match[4] === "compromisso" ? " plan" : " plans");
      match = trimmed.match(/^(\d+)\s+(gasto|gastos)\s+e\s+(\d+)\s+(compromisso|compromissos)\.?$/);
      if (match) translated = match[1] + (match[2] === "gasto" ? " expense" : " expenses") + " and " + match[3] + (match[4] === "compromisso" ? " plan" : " plans") + (trimmed.endsWith(".") ? "." : "");
      match = trimmed.match(/^(\d+) resultado(s?)(?: · mostrando os 6 mais recentes)?$/);
      if (match) translated = match[1] + (Number(match[1]) === 1 ? " result" : " results") + (trimmed.endsWith("mostrando os 6 mais recentes") ? " · showing the 6 latest" : "");
      match = trimmed.match(/^(\d+)% acima do mês anterior$/);
      if (match) translated = match[1] + "% above last month";
      match = trimmed.match(/^(\d+)% abaixo do mês anterior$/);
      if (match) translated = match[1] + "% below last month";
      match = trimmed.match(/^Vencida há (\d+) (dia|dias)$/);
      if (match) translated = "Overdue by " + match[1] + (match[2] === "dia" ? " day" : " days");
      match = trimmed.match(/^Vence em (.+)$/);
      if (match) translated = "Due on " + match[1];
      match = trimmed.match(/^Marcar (.*) como paga$/);
      if (match) translated = "Mark " + match[1] + " as paid";
      match = trimmed.match(/^Editar (.*)$/);
      if (match) translated = "Edit " + match[1];
      match = trimmed.match(/^(.*), tem registros$/);
      if (match) translated = match[1] + ", has records";
      match = trimmed.match(/^Este backup contém (.+) e substituirá os (.+) atualmente salvos\.(.*)$/);
      if (match) translated = "This backup contains " + translateText(match[1]) + " and will replace the " + translateText(match[2]) + " currently saved." + translateText(match[3]);
      match = trimmed.match(/^Este backup contém (.+)\.(.*)$/);
      if (match) translated = "This backup contains " + translateText(match[1]) + "." + translateText(match[2]);
      match = trimmed.match(/^Backup inválido: (.+) Nenhum dado foi alterado\.$/);
      if (match) translated = "Invalid backup: " + translateText(match[1]) + " No data was changed.";
      match = trimmed.match(/^Backup restaurado: (.+)\.$/);
      if (match) translated = "Backup restored: " + translateText(match[1]) + ".";
      match = trimmed.match(/^(Gasto|Compromisso) (\d+): (.+)$/);
      if (match) translated = (match[1] === "Gasto" ? "Expense " : "Plan ") + match[2] + ": " + (validationErrors[match[3]] || match[3]);
      if (translated === undefined) {
        translated = trimmed;
        Object.keys(exact).sort((a, b) => b.length - a.length).forEach(key => {
          if (key.length > 2 && translated.includes(key)) translated = translated.split(key).join(exact[key]);
        });
        if (translated === trimmed && / caracteres\)\.$/.test(trimmed)) {
          translated = translated.replace(/^Informe (a descrição do gasto|o que você precisa lembrar) \(até (\d+) caracteres\)\.$/, (_, subject, count) => "Enter " + (subject === "a descrição do gasto" ? "an expense description" : "what you need to remember") + " (up to " + count + " characters).");
        }
        if (translated === trimmed && /^O motivo deve ter até \d+ caracteres\.$/.test(trimmed)) translated = trimmed.replace(/^O motivo deve ter até (\d+) caracteres\.$/, "The reason can be up to $1 characters.");
        if (translated === trimmed && /^A observação deve ter até \d+ caracteres\.$/.test(trimmed)) translated = trimmed.replace(/^A observação deve ter até (\d+) caracteres\.$/, "The note can be up to $1 characters.");
      }
    }
    if (translated === undefined) translated = trimmed;
    const leading = source.match(/^\s*/)[0];
    const trailing = source.match(/\s*$/)[0];
    return leading + translated + trailing;
  }

  function translateAttribute(value, attribute) {
    const source = String(value == null ? "" : value);
    if (locale() !== "en-US") return source;
    if (attribute === "aria-label") {
      const translated = translateText(source);
      if (translated !== source) return translated;
      const match = source.match(/^Editar (.*)$/);
      if (match) return "Edit " + match[1];
      const calendarMatch = source.match(/^(.*), tem registros$/);
      if (calendarMatch) return calendarMatch[1] + ", has records";
    }
    return translateText(source);
  }

  function translate(root) {
    if (!root || locale() !== "en-US") return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement && node.parentElement.closest("[data-user-content]")) continue;
      textNodes.push(node);
    }
    textNodes.forEach(node => {
      node.nodeValue = translateText(node.nodeValue);
    });
    root.querySelectorAll("[aria-label], [placeholder], [title]").forEach(element => {
      ["aria-label", "placeholder", "title"].forEach(attribute => {
        if (element.hasAttribute(attribute)) element.setAttribute(attribute, translateAttribute(element.getAttribute(attribute), attribute));
      });
    });
  }

  window.MeuMesI18n = { translate: translate, text: translateText };
})();
