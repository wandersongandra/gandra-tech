# Runbook de blindagem — gandra.tech — 30/12/2026

Ações de painel (Cloudflare e GitHub) que **não** podem ser feitas por código neste repositório.
Execute na ordem indicada e registre a evidência de cada item. Não cole tokens, cookies, e-mails
pessoais ou dados de visitantes neste arquivo.

O código que acompanha este runbook (HSTS no `_headers`, `harden-runner`, OpenSSF Scorecard)
vai por Pull Request separado. **Decisão de 2026-12-30: HSTS é apex-only, SEM `includeSubDomains`
e SEM preload (ver A3). O último passo é ligar `SECURITY_ENFORCE_HARDENING=1`, após o HSTS vivo na borda.**

Legenda: 🟢 baixo risco · 🟡 exige atenção · 🔴 compromisso difícil de reverter.

---

## PARTE A — Cloudflare

### A1. 🟢 CAA records (trava quem pode emitir certificado)

**Por quê:** hoje não há CAA (audit 29/12). Sem CAA, qualquer CA pode emitir certificado para o
domínio. CAA restringe às CAs autorizadas.

**Onde:** Dashboard Cloudflare → domínio `gandra.tech` → **SSL/TLS → Edge Certificates →** role até
**CAA Records** e use o **botão "Add CAA records" / helper automático** da Cloudflare.

> ⚠️ **Use o helper da Cloudflare.** Ele adiciona exatamente as CAs que a Cloudflare usa para o seu
> domínio. Montar a lista à mão e esquecer uma CA **quebra a renovação do certificado**. Só edite
> manualmente se o helper não existir no seu plano.

Se precisar manual (DNS → Records → Add → tipo CAA), inclua ao menos:

```
gandra.tech  CAA  0 issue "letsencrypt.org"
gandra.tech  CAA  0 issue "pki.goog"
gandra.tech  CAA  0 issue "ssl.com"
gandra.tech  CAA  0 issuewild "letsencrypt.org"
gandra.tech  CAA  0 issuewild "pki.goog"
gandra.tech  CAA  0 iodef "mailto:contato.gandratech@gmail.com"
```

**Verificar:**
```bash
dig +short CAA gandra.tech
```
Depois confirme uma renovação/emissão bem-sucedida no painel (Edge Certificates → status "Active").

---

### A2. 🟡 DMARC: sair de `p=none` para enforcement

**Por quê:** DMARC está em `p=none` (audit 29/12) — monitora mas não protege contra spoofing do
seu domínio. Subir para `quarantine` e depois `reject` impede falsificação.

**Onde:** DNS → Records → registro TXT em `_dmarc.gandra.tech`.

**Pré-requisito:** SPF e DKIM já publicados e passando (o checklist mensal cobre isso). **Não pule.**

**Rampa (uma semana em cada etapa, observando os relatórios `rua`):**

1. Monitorar com relatório agregado:
   ```
   _dmarc.gandra.tech  TXT  "v=DMARC1; p=none; rua=mailto:dmarc@gandra.tech; fo=1"
   ```
2. Quarentena parcial:
   ```
   _dmarc.gandra.tech  TXT  "v=DMARC1; p=quarantine; pct=25; rua=mailto:dmarc@gandra.tech; fo=1"
   ```
   suba `pct` para 50 → 100 se os relatórios não mostrarem falha de fonte legítima.
3. Enforcement total:
   ```
   _dmarc.gandra.tech  TXT  "v=DMARC1; p=reject; rua=mailto:dmarc@gandra.tech; fo=1"
   ```

> 🟡 Confirme que `dmarc@gandra.tech` (ou outra caixa que você leia) existe antes. Se todo e-mail
> legítimo sai do mesmo provedor com SPF+DKIM alinhados, a rampa é tranquila.

**Verificar:**
```bash
dig +short TXT _dmarc.gandra.tech
```

---

### A3. 🟡 HSTS apex-only (decisão de 2026-12-30 — SEM preload)

**Decisão:** HSTS forte apenas no apex (`gandra.tech`) e `www`, **sem** `includeSubDomains` e **sem**
preload. Verificação externa (SSL Labs) mostrou que `autoconfig.gandra.tech` e
`autodiscover.gandra.tech` (CNAME da Hostinger) servem certificado `*.mail.hostinger.com`, que **não
cobre** esses nomes (grade T, name mismatch). `includeSubDomains`/`preload` forçariam HTTPS neles e
**quebrariam a auto-configuração de e-mail** (Outlook Autodiscover / Thunderbird), de forma quase
irreversível. Não dá para contornar proxyando esses subdomínios: o contrato de DNS exige que fiquem
DNS-only (ver `scripts/check-dns.mjs`).

**Onde:** SSL/TLS → **Edge Certificates → HTTP Strict Transport Security (HSTS) → Enable**:
- Max Age: **2 anos (63072000)** — o healthcheck exige `max-age` ≥ 63072000
- Include subdomains: **Off**
- Preload: **Off**
- No-Sniff header: **On**

**NÃO** submeter `gandra.tech` em hstspreload.org.

**Verificar:**
```bash
curl -sI https://gandra.tech | grep -i strict-transport-security
# Esperado: max-age=63072000
```

> Nota: a produção já mostrou valores diferentes (`15552000`, depois `31536000`). O painel é a
> fonte-da-verdade; ajuste o Max Age para 63072000. O `_headers` do código também é apex-only.

---

### A4. 🟢 TLS 1.2 + 1.3 aceitos (A+)

**Decisão:** aceitar TLS 1.2 e 1.3 no site público para manter compatibilidade com dispositivos,
navegadores e proxies corporativos. O objetivo passa a ser TLS 1.2 como mínimo efetivo na borda.

**Evidência em 30/12/2026:** o [SSL Labs](https://www.ssllabs.com/ssltest/analyze.html?d=gandra.tech)
avaliou os quatro endpoints IPv4/IPv6 com nota A+. Todos aceitaram TLS 1.2 e 1.3 e recusaram
TLS 1.0 e 1.1. A configuração anterior de 1.3 no painel não se refletiu nesse resultado externo.

**Verificar:** consulte o SSL Labs por endpoint após mudanças na borda. Confirme TLS 1.2 e 1.3
ativos, TLS 1.0 e 1.1 recusados e a nota A+. Confira também `/` e `/contato`.
Se houver divergência, registre o estado do painel e o resultado externo separadamente.

---

### A5. 🟢 WAF — Managed Rules + regras custom

**Onde:** Security → **WAF**.

1. **Managed rules:** habilite o **Cloudflare Managed Ruleset** e o **OWASP Core Ruleset**
   (Security → WAF → Managed rules → Deploy). Comece com ação **Log/Managed Challenge** e promova
   para **Block** após observar falsos positivos em Security Events.
2. **Regra custom — reforço de origem na API** (defesa-em-profundidade; o código já valida origin):
   - WAF → Custom rules → Create:
   - Expressão: `(http.request.uri.path contains "/api/") and (http.host ne "gandra.tech")`
   - Ação: **Block**
3. **Rate limiting dedicado** em `/api/lead` (confirme a regra existente ou crie):
   - Security → WAF → Rate limiting rules
   - Match: `http.request.uri.path eq "/api/lead" and http.request.method eq "POST"`
   - 10 requests / 1 min por IP → **Managed Challenge** ou **Block**.

**Verificar:** Security → **Events** após 24h — confira bloqueios e ausência de falso positivo nas
rotas legítimas (home, `/contato`, `/precos`).

---

### A6. 🟢 Bot protection

**Onde:** Security → **Bots** → habilite **Bot Fight Mode** (ou **Super Bot Fight Mode** se o plano
permitir: "Definitely automated" → Block; "Verified bots" → Allow).

Mantenha a allowlist de crawlers legítimos do checklist (Googlebot, Bingbot, OAI-SearchBot,
PerplexityBot, Claude-SearchBot, Applebot, DuckAssistBot).

---

### A7. 🟢 Page Shield (telemetria de CSP e scripts) — sua escolha de telemetria

**Por quê:** monitora scripts carregados e recebe relatórios de violação de CSP em tempo real — é
como você "vê" tentativas de injeção.

**Onde:** Security → **Page Shield → Enable**. Ative **Script Monitoring** e, se disponível no plano,
os alertas de script/conexão novos.

**Verificar:** Page Shield → aba Scripts deve listar `static.cloudflareinsights.com`,
`challenges.cloudflare.com` (quando o formulário está ativo) e os próprios scripts do site, sem
origens desconhecidas.

---

### A8. 🟡 Cloudflare Access nos previews `*.pages.dev`

**Por quê:** os deploys de preview replicam o site fora do hostname canônico. Hoje há `X-Robots-Tag:
noindex` (bom), mas o conteúdo fica acessível. Access exige login para abrir previews.

**Onde:** Zero Trust → Access → **Applications → Add → Self-hosted**, domínio
`gandra-tech.pages.dev` (e o padrão de preview `*.gandra-tech.pages.dev`), política: **Allow** só
e-mails/identidades suas. (Requer Cloudflare Zero Trust habilitado na conta — plano free cobre o básico.)

**Verificar:** abrir um link de preview numa janela anônima deve pedir autenticação.

---

### A9. 🟢 Secrets e preview

- **Env de preview:** em Pages → Settings → Environment variables, confirme que o ambiente
  **Preview** NÃO tem `RESEND_API_KEY`/`TURNSTILE_SECRET_KEY` reais (a Function responde `503`
  `temporarily_unavailable` sem eles — previews não devem enviar e-mail real).
- **Rotação:** defina cadência (ex.: trimestral) para girar `RESEND_API_KEY` e
  `TURNSTILE_SECRET_KEY`. Girar = criar nova chave no provedor → atualizar o secret no Pages (Production)
  → revogar a antiga → validar envio de um lead de teste.

---

## PARTE B — GitHub (`wandersongandra/gandra-tech`)

### B1. 🟡 Proteção da branch `main`

**Onde:** Settings → **Branches → Add branch ruleset** (ou Branch protection rules) para `main`:
- ✅ Require a pull request before merging (≥1 approval)
- ✅ Require review from Code Owners (já há `CODEOWNERS`)
- ✅ Require conversation resolution before merging
- ✅ Require status checks to pass → selecione: `lint`, `typecheck`, `test`, `build`, `browser-qa`,
  `audit`, `gitleaks`, `codeql`
- ✅ Require branches to be up to date before merging
- ✅ Require linear history
- ✅ Block force pushes · ✅ Restrict deletions
- (opcional 🟡) Require signed commits

**Verificar:** tentar push direto na `main` deve ser recusado.

### B2. 🟢 Recursos de segurança do repositório

**Onde:** Settings → **Advanced Security / Code security**:
- ✅ Secret scanning + **Push protection**
- ✅ Dependabot alerts + **Dependabot security updates** (o `dependabot.yml` já abre PRs de versão)
- ✅ CodeQL / Code scanning (workflow já existe)
- ✅ Private vulnerability reporting

### B3. 🟢 Conta/organização
- ✅ Exigir **2FA** na conta dona do repositório.
- Settings → Actions → General → **Workflow permissions → Read repository contents** (token padrão
  read-only; os workflows elevam só o necessário por job).
- Actions → General → **Allow select actions** fixadas por SHA (o repo já fixa todas por SHA).

**Verificar:** Security → Overview deve mostrar tudo verde, sem alertas abertos.

---

## Ordem recomendada

1. Merge do PR de código (HSTS no `_headers` + `harden-runner` + Scorecard).
2. A1 (CAA) → A2 (DMARC rampa) → A4 (TLS 1.2 + 1.3) → A5/A6/A7 (WAF/Bots/Page Shield) → A8/A9.
3. B1–B3 (GitHub) a qualquer momento.
4. **A3 (HSTS apex-only)**: ligar no painel com Max Age 2 anos, sem includeSubDomains/preload.
5. Avise quando A1/A2 estiverem aplicados: habilito as asserções de DMARC/CAA no healthcheck de 6h
   (PR 3), fechando o loop para pegar regressão automaticamente.
6. **Compatibilizar o monitor (Parte C)** e só então ligar o `enforce` — última chave.

---

## PARTE C — Monitor vs. Bot Fight Mode / Access + enforce (última chave)

Ao ligar `SECURITY_ENFORCE_HARDENING=1`, o healthcheck de 6h ficou **vermelho** — mas não por
regressão do site: o **Bot Fight Mode desafiou o próprio runner** do GitHub Actions (IP Azure),
devolvendo um **403 (HTML de desafio)** a cada requisição. Resultado: ~40 falhas em cascata
(todas as rotas em 403 + todas as asserções de CSP lendo a página de desafio em vez do site) e a
canary do pages.dev recebendo **302 do Cloudflare Access**. O site está correto (`curl` externo dá
200 + headers certos); o que precisa mudar é **deixar a sonda first-party passar**, sem afrouxar a
proteção do público.

A solução no código (já no repo): o monitor se autentica e, se for barrado, aborta com **uma linha
acionável** em vez da cascata. Falta o par no painel + os secrets.

### C1. 🔴 Token do monitor + regra WAF de "skip" (obrigatório para o apex)

1. Gere um token aleatório forte (ex.: `openssl rand -hex 32`). **Não** coloque no código.
2. GitHub → Settings → Secrets and variables → Actions → **Secrets** → New: `PRODUCTION_MONITOR_TOKEN`
   = esse valor.
3. Cloudflare → zona `gandra.tech` → Security → WAF → **Custom rules** → Create:
   - **If** `http.request.headers["x-monitor-token"][0] eq "<MESMO_VALOR>"`
   - **Then** → **Skip** → marque **Super Bot Fight Mode** (e, se existir e estiver desafiando,
     **Browser Integrity Check**). Deixe o restante das proteções ativo.
   - Só requisições com o header exato pulam o desafio; o público continua 100% protegido.

> Se a zona só tiver **Bot Fight Mode** (plano free, não permite exceção por WAF): troque para
> **Super Bot Fight Mode** (Pro+) e crie a regra acima. Não desligue a proteção para resolver isto.

**Verificar:** rode o workflow "Production Security Check" manualmente → o passo
`check-production` deve ler os headers reais e passar. Se ainda vier o desafio, o monitor imprime:
`Monitor bloqueado por Bot Fight Mode/SBFM…` — reveja o valor do secret e a expressão da regra.

### C2. 🟡 Service token do Access para o pages.dev (opcional, reforça a canary)

Sem isto, a canary aceita o **redirect do Access** no `pages.dev` como barreira válida (já passa).
Com isto, ela também confirma que a **Function** rejeita Origin falsificado por trás do Access:

1. Cloudflare → Zero Trust → Access → **Service Auth → Service Tokens** → Create (nome
   `monitor-gandra-tech`). Guarde **Client ID** e **Client Secret**.
2. Na aplicação de Access que cobre `*.pages.dev`, adicione uma policy **Service Auth** que
   permita esse service token.
3. GitHub → Actions → Secrets: `CF_ACCESS_CLIENT_ID` e `CF_ACCESS_CLIENT_SECRET`.

### C3. 🔴 Ligar o enforce — somente depois de C1 verde

Hoje a variável `SECURITY_ENFORCE_HARDENING` está em `1` e deixa o check de 6h vermelho com ruído
(mascarando regressões reais). **Enquanto C1 não estiver aplicado**, volte a variável para warn
(Actions → Variables → `SECURITY_ENFORCE_HARDENING` = `0`, ou remova). Depois de C1 verde, defina
de novo `=1` e rode o workflow para confirmar verde — essa é a última chave da blindagem.
