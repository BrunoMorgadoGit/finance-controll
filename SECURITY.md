# Política de Segurança

## Modelo de Arquitetura e Privacidade

O **Meu mês** é uma aplicação web estática (PWA) executada 100% no navegador do usuário:

- Não possui backend, banco de dados remoto, autenticação de usuários ou APIs externas.
- Não armazena nem envia credenciais, chaves de API ou dados financeiros para servidores.
- Todos os lançamentos ficam armazenados exclusivamente no `localStorage` do navegador do próprio dispositivo.

## Controles de Segurança Implementados

- **Cabeçalhos HTTP de Segurança (`vercel.json`)**: `Content-Security-Policy` restritiva (`default-src 'self'`, `script-src 'self'`, `connect-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` e `Strict-Transport-Security`.
- **Integridade com Hash SHA-256 (`Web Crypto API`)**: backups exportados e dados persistidos localmente incluem verificação de integridade SHA-256 para detectar alterações ou corrupção de arquivos JSON.
- **Proteção contra Ataques no Cliente**:
  - Escapamento HTML rigoroso contra XSS.
  - Validação estrita de esquemas, limites de tamanho de arquivo/registros e listas de permissão (allowlists) para categorias, bancos, visualizações e filtros.
  - Prevenção contra *Prototype Pollution* (`Object.create(null)` e bloqueio de chaves reservadas como `__proto__`, `constructor` e `prototype`).
  - *Rate Limiting* no cliente para ações de escrita, exportação e restauração de backup.
  - *Service Worker* restrito à mesma origem, respostas `basic` com status `200` e rotas da aplicação.

## Reportando Vulnerabilidades

Se você identificar uma vulnerabilidade de segurança neste repositório:

1. **Não** abra uma issue pública com detalhes exploráveis.
2. Utilize a aba **Security → Advisories → Report a vulnerability** (Private Vulnerability Reporting) no GitHub do projeto.
3. Inclua uma descrição clara do problema, passos para reprodução e impacto estimado.
