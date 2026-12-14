# Meu mês — pacote para Vercel

App pessoal instalável como PWA para registrar gastos, vencimentos e compromissos.

## Ver o app no computador

O projeto é estático: não precisa instalar pacotes nem gerar uma build. Abra um terminal na pasta raiz `Meu-Mes-Vercel` — a mesma pasta onde está `vercel.json` — e inicie um servidor local:

Linux ou macOS:

```bash
python3 -m http.server 8000 --directory dist
```

Windows, se o Python estiver instalado:

```powershell
py -m http.server 8000 --directory dist
```

Depois, abra <http://localhost:8000> no navegador. A pasta `dist` será servida como a raiz do site, incluindo o manifest e o service worker. Para encerrar o servidor, volte ao terminal e pressione `Ctrl+C`. Se a porta 8000 já estiver ocupada, troque `8000` por `8001` no comando e abra <http://localhost:8001>.

Os registros ficam no armazenamento local do navegador usado nesse endereço. A versão local e o site publicado têm armazenamentos separados.

## Publicar na Vercel

1. Extraia este ZIP e abra a pasta Meu-Mes-Vercel no Codex.
2. Edite os arquivos dentro de dist conforme necessário.
3. Importe a pasta em um repositório GitHub e conecte o repositório à Vercel, ou publique pela Vercel CLI.
4. Se precisar ajustar as configurações do projeto, use o preset Other, deixe o Build Command vazio e use dist como Output Directory. O vercel.json já informa a pasta de saída.
5. Publique em HTTPS para habilitar a instalação como PWA.

Este projeto é estático e não precisa instalar dependências nem executar uma etapa de build.

## Arquivos principais

- dist/index.html: estrutura da interface.
- dist/styles.css: visual responsivo para celular.
- dist/app.js: registros, calendário, gráficos e armazenamento local.
- dist/i18n.js: textos em português e inglês.
- dist/preferences.js: tema, idioma e metadados de carregamento.
- dist/manifest.webmanifest: nome, ícones e modo de instalação do PWA.
- dist/manifest.en.webmanifest: metadados de instalação em inglês.
- dist/sw.js: cache da interface para acesso offline após a primeira visita.
- vercel.json: configura dist como pasta publicada na Vercel.

## Dados e instalação

Os lançamentos ficam no armazenamento local do navegador. Não há login, Supabase, API ou sincronização entre aparelhos nesta versão. O tema e o idioma escolhidos também são salvos localmente, em preferências separadas dos registros. Limpar os dados do navegador apaga os registros e as preferências.

No Android, abra o endereço HTTPS no Chrome e use o menu para escolher Instalar app ou Adicionar à tela inicial. Isto instala o PWA; o arquivo não é um APK nativo.
