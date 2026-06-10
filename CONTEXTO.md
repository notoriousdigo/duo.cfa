# CFA.DUO — Contexto Completo do Projeto

## O que é

App mobile-first (HTML estático, sem servidor) que gamifica o estudo do CFA Level 1, inspirado no Duolingo. Uso individual do Digo durante alguns meses de preparação. Abre direto no browser do celular e pode ser adicionado à tela inicial como PWA.

---

## Decisões de Design (tomadas em sessão de brainstorming)

| Decisão | Escolha |
|---|---|
| Estrutura de progressão | **Híbrido**: lições de múltipla escolha + flashcards automáticos dos erros |
| Gamificação | **Streak + XP + Níveis** (sem corações/vidas) |
| Geração de questões | **Pré-geradas** e embutidas nos arquivos de dados |
| Tamanho da lição | **10 questões** por sessão (~7 min) |
| Visual | **Dark mode** com mascote (Finley, touro cartoon), animações lúdicas |
| Ordem dos conteúdos | **Sequência dos volumes**: Vol 1 → Vol 10 |
| Arquitetura | **Shell + arquivos de dados separados** (Abordagem B) |

---

## Arquitetura

### Estrutura de arquivos

```
CFA.DUO/
├── index.html        ← Tela inicial, mapa de mundos, streak/XP, Finley
├── lesson.html       ← Motor de lições (questões, animações, feedback)
├── review.html       ← Modo flashcard com repetição espaçada (SM-2)
├── data-vol1.js      ← Questões: Quant Methods (Vol 1) + Economics (Vol 2)
├── data-vol2.js      ← Questões: Corporate (Vol 3) + FSA (Vol 4) + Equity (Vol 5)
├── data-vol3.js      ← Questões: Fixed Income (Vol 6) + Derivatives (Vol 7) + Alts (Vol 8) + Portfolio (Vol 9) + Ethics (Vol 10)
├── docs/specs/2026-06-08-cfa-duo-design.md  ← Spec completo do design
└── CONTEXTO.md       ← Este arquivo
```

### Comunicação via localStorage

| Chave | Conteúdo |
|---|---|
| `cfa_state` | `{ streak: { count, lastDate }, xp: { total }, progress: { vol1: { completed: [], stars: {} }, ... } }` |
| `cfa_flashcards` | Array de flashcard objects com metadados SM-2 |
| `cfa_session` | `{ volId, lessonIndex, lessonTitle, ts }` — passado de index.html para lesson.html |
| `cfa_welcomed` | Flag de primeira visita (para mensagem de boas-vindas do Finley) |

### Fluxo de navegação

```
index.html
  → clica numa lição → grava cfa_session → lesson.html?vol=vol1&lesson=0
    → ao terminar → grava progresso/XP/flashcards → index.html
  → clica "Revisar" → review.html
    → ao terminar → index.html
```

---

## Detalhes de cada arquivo

### index.html (613 linhas)

**Componentes:**
- **Header**: logo "CFA.DUO" (gradiente dourado/azul), badge de streak 🔥, barra de XP com nome do nível
- **Review banner**: aparece quando há flashcards pendentes para hoje
- **Mapa de mundos**: 10 círculos em zigzag (classes CSS `zl`/`zr`/`zc`), cada um com anel SVG de progresso e estados: `locked` / `available` (pulsa dourado) / `progress` (azul) / `complete` (verde)
- **Bottom sheet**: desliza ao clicar num mundo, lista 5 lições com estado e estrelas; swipe down para fechar
- **Finley**: mascote touro SVG inline, animação `bob` constante, bolha de fala com mensagens aleatórias

**Lógica de desbloqueio**: próximo mundo libera quando ≥4 de 5 lições do anterior estão completas (80%).

**Dados embutidos**: array `WORLDS` com 10 mundos, títulos e nomes das 5 lições de cada.

**Sistema de níveis:**

| Nível | Nome | XP |
|---|---|---|
| 1 | Analyst Trainee | 0 |
| 2 | Junior Analyst | 500 |
| 3 | Research Associate | 1.500 |
| 4 | Portfolio Analyst | 3.500 |
| 5 | CFA Candidate | 7.000 |
| 6 | Charter Holder | 15.000 |

---

### lesson.html (631 linhas)

**3 tipos de questão:**
- `mcq`: múltipla escolha, opções embaralhadas, feedback imediato verde/vermelho
- `fill`: input numérico, aceita vírgula ou ponto, validação por `parseFloat`
- `order`: tap sequencial para ordenar itens, badges numerados, botão reset

**Fluxo por questão:**
1. Renderiza questão → usuário responde → feedback imediato (cor + Finley reage)
2. Explicação aparece → botão "Continuar →" → próxima questão
3. Não é possível voltar (estilo Duolingo)

**Finley reage:**
- Acerto → animação `fin-jump`, face feliz, partículas douradas/azuis
- Erro → animação `fin-shake`, face triste (olhos caídos, boca virada), tela treme (`scr-shake`)
- Fim da lição → confetti

**Tela de resultado:**
- Pontuação X/10, XP ganho (+15 por acerto +50 bônus de conclusão), estrelas 1-3
- Botão "Revisar Flashcards" aparece se houver erros
- Botão "Próxima Lição" ou "Voltar ao Mapa"

**Geração de flashcards:** cada questão errada vira um flashcard com `front = question.text`, `back = correct_answer + "\n\n" + explanation`, intervalo inicial = 1 dia.

**Carregamento de dados:** `lesson.html` inclui os 3 data files via `<script src="...">`. Se não existirem, usa `DEMO` data (10 questões de TVM). A leitura é: `window.CFA_DATA?.[VOL_ID] || DEMO[VOL_ID] || DEMO.vol1`.

**Parâmetros URL**: `lesson.html?vol=vol1&lesson=0`

---

### review.html (475 linhas)

**Fluxo:**
1. Carrega flashcards com `nextReview <= today` do localStorage
2. Sessões de até 20 cartões
3. Por cartão: frente (pergunta) → "👁 Revelar" → verso (resposta + explicação em gold + separador + explicação)
4. Rating: 😓 Difícil / 🙂 Ok / 😄 Fácil

**Algoritmo SM-2 simplificado:**

| Rating | Intervalo | Ease |
|---|---|---|
| Difícil | 1 dia | ease − 0.2 (min 1.3) |
| Ok | 4 dias (1ª vez) / prev × ease depois | inalterado |
| Fácil | 7 dias (1ª vez) / prev × ease × 1.3 depois | ease + 0.1 (max 2.8) |

**Animação de flip**: CSS 3D `rotateY(180deg)` com `preserve-3d` e `backface-visibility: hidden`.

**Estado vazio**: se não há cartões para hoje, mostra mensagem com data da próxima revisão.

**Tela de conclusão**: stats hard/ok/easy, emoji variável (🏆/💪/📚), confetti.

---

### data-vol1.js (391 linhas) — 80 questões

**Volumes cobertos:**
- `vol1` — Quantitative Methods (40q, 5 lições)
- `vol2` — Economics (40q, 5 lições)

**Lições:**

| Vol | Lição | Tópico |
|---|---|---|
| vol1 | l0 | Rates and Returns |
| vol1 | l1 | Time Value of Money in Finance |
| vol1 | l2 | Statistics & Probability |
| vol1 | l3 | Portfolio Math & Simulation |
| vol1 | l4 | Hypothesis Testing & Regression |
| vol2 | l0 | The Firm & Market Structures |
| vol2 | l1 | Business Cycles & Economic Indicators |
| vol2 | l2 | Fiscal Policy |
| vol2 | l3 | Monetary Policy |
| vol2 | l4 | International Trade & FX |

---

### data-vol2.js (691 linhas) — 119 questões

**Volumes cobertos:**
- `vol3` — Corporate Issuers (40q, 5 lições)
- `vol4` — Financial Statement Analysis (40q, 5 lições)
- `vol5` — Equity Investments (39q, 5 lições)

**Lições:**

| Vol | Lição | Tópico |
|---|---|---|
| vol3 | l0 | Corporate Structures & Governance |
| vol3 | l1 | Working Capital & Liquidity |
| vol3 | l2 | Capital Investments |
| vol3 | l3 | Capital Structure & WACC |
| vol3 | l4 | Business Models & ESG |
| vol4 | l0 | Income Statement Analysis |
| vol4 | l1 | Balance Sheet Analysis |
| vol4 | l2 | Cash Flow Statement Analysis |
| vol4 | l3 | Inventories & Long-Term Assets |
| vol4 | l4 | Liabilities, Equity & Tax |
| vol5 | l0 | Market Organization & Structure |
| vol5 | l1 | Security Market Indexes |
| vol5 | l2 | Market Efficiency |
| vol5 | l3 | Equity Securities Overview |
| vol5 | l4 | Company & Industry Analysis |

---

### data-vol3.js (1163 linhas) — 199 questões

**Volumes cobertos:**
- `vol6` — Fixed Income (39q, 5 lições)
- `vol7` — Derivatives (40q, 5 lições)
- `vol8` — Alternative Investments (40q, 5 lições)
- `vol9` — Portfolio Management (40q, 5 lições)
- `vol10` — Ethics & Professional Standards (40q, 5 lições)

**Lições:**

| Vol | Lição | Tópico |
|---|---|---|
| vol6 | l0 | Fixed Income Features & Cash Flows |
| vol6 | l1 | Fixed Income Markets |
| vol6 | l2 | Bond Valuation & Yield Measures |
| vol6 | l3 | Term Structure of Interest Rates |
| vol6 | l4 | Duration & Convexity |
| vol7 | l0 | Derivative Markets & Features |
| vol7 | l1 | Forward & Futures Pricing |
| vol7 | l2 | Options: Features & Valuation |
| vol7 | l3 | Swaps |
| vol7 | l4 | Options Strategies & Binomial Model |
| vol8 | l0 | Alternative Investment Features |
| vol8 | l1 | Private Capital |
| vol8 | l2 | Real Estate & Infrastructure |
| vol8 | l3 | Hedge Funds |
| vol8 | l4 | Natural Resources & Digital Assets |
| vol9 | l0 | Portfolio Risk & Return: MPT |
| vol9 | l1 | CAPM & Performance Measurement |
| vol9 | l2 | Portfolio Management & IPS |
| vol9 | l3 | Behavioral Biases |
| vol9 | l4 | Risk Management |
| vol10 | l0 | Ethics, Trust & the Code of Ethics |
| vol10 | l1 | Standards II–III: Markets & Client Duties |
| vol10 | l2 | Standards IV–V: Employer & Investment Duties |
| vol10 | l3 | Standards VI–VII & CFA Designation |
| vol10 | l4 | GIPS Standards |

---

## Formato dos dados de questão

```js
window.CFA_DATA = window.CFA_DATA || {};
window.CFA_DATA['vol1'] = {
  title: 'Quantitative Methods',
  icon: '📊',
  lessons: [
    {
      id: 'vol1-l0',
      title: 'Rates and Returns',
      questions: [
        // MCQ
        {
          id: 'v1l0q0',
          type: 'mcq',
          text: 'Enunciado da questão...',
          options: ['A', 'B', 'C', 'D'],
          correct: 2,          // índice 0-based da opção correta
          explanation: 'Explicação detalhada...'
        },
        // Fill-in
        {
          id: 'v1l0q1',
          type: 'fill',
          text: 'Calcule X... (integer)',
          correct: '42',       // string, comparado com parseFloat
          explanation: 'X = ...'
        },
        // Order
        {
          id: 'v1l0q2',
          type: 'order',
          text: 'Ordene os passos...',
          items: ['Passo A', 'Passo B', 'Passo C', 'Passo D'],
          correctOrder: [1, 0, 2, 3],  // índices de items na ordem correta
          explanation: '1) Passo B → 2) Passo A → ...'
        }
      ]
    }
  ]
};
```

---

## Paleta de cores (CSS variables)

```css
--bg:       #0f0f1a   /* fundo */
--surface:  #1a1a2e   /* cards */
--surface2: #252540   /* cards secundários */
--gold:     #f0a500   /* acento principal, XP */
--gold-dk:  #c88000   /* dourado escuro */
--blue:     #4a9eff   /* acento secundário */
--green:    #00d97e   /* acerto */
--red:      #ff4757   /* erro */
--text:     #e8e8f0   /* texto */
--muted:    #7878a0   /* texto secundário */
--border:   #2a2a48   /* bordas */
```

---

## Resumo total de questões

| Arquivo | Volumes | Questões |
|---|---|---|
| data-vol1.js | Vol 1–2 (Quant + Economics) | 80 |
| data-vol2.js | Vol 3–5 (Corporate + FSA + Equity) | 119 |
| data-vol3.js | Vol 6–10 (Fixed Income + Derivatives + Alts + Portfolio + Ethics) | 199 |
| **Total** | **10 volumes, 50 lições** | **398 questões** |

---

## PDFs disponíveis no projeto

Os 10 volumes do CFA Program Curriculum 2025 Level I estão em `C:\Users\RFerr\Claude\Projects\CFA.DUO\`:
- Vol 1. Quantitative Methods
- Vol 2. Economics
- Vol 3. Corporate Issuers
- Vol 4. Financial Statement Analysis
- Vol 5. Equity Investments
- Vol 6. Fixed Income
- Vol 7. Derivatives
- Vol 8. Alternative Investments
- Vol 9. Portfolio Management
- Vol 10. Ethical & Professional Standards

---

## Possíveis melhorias futuras

1. **Mais questões por lição**: atualmente ~8 questões/lição; expandir para 15-20 lendo os PDFs mais profundamente
2. **Questões de cálculo mais desafiadoras**: adicionar mais questões `fill` com fórmulas do CFA (Black-Scholes, Duration, Convexity adjustment, etc.)
3. **Modo simulado**: sessão de 60 questões aleatórias de todos os volumes, com timer
4. **Estatísticas detalhadas**: tela de progresso mostrando % por tópico, streak histórico, gráfico de XP
5. **Notificações**: usar a Web Notifications API para lembrar de revisões diárias
6. **Exportar flashcards**: botão para exportar flashcards em formato Anki (.apkg)
7. **Tema claro**: toggle light/dark mode
8. **Finley animado**: estados adicionais — comemorando level up com animação especial
9. **Questões de prática CFA reais**: integrar questões dos "Practice Problems" dos PDFs (já disponíveis no projeto)
10. **data-vol3.js Vol 6 Fix**: vol6 tem 39q em vez de 40 — adicionar 1 questão na lição l1 ou l2

---

## Como retomar num novo chat

Cole este contexto e diga ao assistente:
> "Tenho um app CFA.DUO já construído. Aqui está o contexto completo: [cole este arquivo]. Quero [sua próxima tarefa]."

O assistente terá tudo que precisa para continuar sem reler toda a conversa.

