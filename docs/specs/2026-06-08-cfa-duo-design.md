# CFA.DUO — Design Spec
**Data:** 2026-06-08  
**Status:** Aprovado

---

## Visão Geral

App mobile-first (HTML aberto no browser, adicionado à tela inicial) que gamifica o estudo do CFA Level 1. Estrutura híbrida: lições de múltipla escolha ensinam conceitos; flashcards gerados automaticamente a partir dos erros reforçam a memorização via repetição espaçada.

---

## Arquitetura

### Estrutura de arquivos

```
CFA.DUO/
├── index.html       — Tela inicial, mapa de mundos, streak/XP, mascote
├── lesson.html      — Motor de lições (questões, animações, feedback)
├── review.html      — Modo flashcard com repetição espaçada (SM-2)
├── data-vol1.js     — Questões: Quant Methods + Economics (vols 1–2)
├── data-vol2.js     — Questões: Corporate + FSA + Equity (vols 3–5)
└── data-vol3.js     — Questões: Fixed Income + Derivatives + Alts + Portfolio + Ethics (vols 6–10)
```

### Comunicação via localStorage

| Chave | Conteúdo |
|---|---|
| `cfa_progress` | % completo por volume, IDs de lições concluídas |
| `cfa_streak` | data da última sessão + contagem de dias consecutivos |
| `cfa_xp` | XP total + nível atual |
| `cfa_flashcards` | fila de flashcards pendentes com metadados SM-2 |
| `cfa_session` | objeto JSON com lição ativa (volume, lição, questões) |

### Fluxo de navegação

```
index.html
  → usuário seleciona lição
  → grava cfa_session no localStorage
  → abre lesson.html
    → ao terminar, grava resultado (XP, flashcards, progresso)
    → retorna para index.html
  → botão "Revisar" abre review.html
    → ao terminar, retorna para index.html
```

### Plano de construção (5 sessões)

| Sessão | Arquivo(s) | Conteúdo |
|---|---|---|
| 1 | `index.html` | Visual completo, mascote Finley, mapa de mundos, streak/XP |
| 2 | `lesson.html` | Motor de questões, animações, gerador de flashcards |
| 3 | `review.html` | Modo flashcard, algoritmo SM-2 |
| 4 | `data-vol1.js` + `data-vol2.js` | ~200 questões (vols 1–5) |
| 5 | `data-vol3.js` | ~150 questões (vols 6–10) |

---

## Visual e Identidade

### Paleta de cores

| Variável | Valor | Uso |
|---|---|---|
| Fundo | `#0f0f1a` | Background principal |
| Card | `#1a1a2e` | Superfícies e cards |
| Dourado | `#f0a500` | Acento primário, XP, estrelas |
| Azul | `#4a9eff` | Acento secundário, links |
| Verde | `#00d97e` | Acerto |
| Vermelho | `#ff4757` | Erro |
| Texto | `#e8e8f0` | Texto principal |

### Mascote — Finley

Touro cartoon 2D em SVG inline (símbolo de bull market). Estados:
- **Idle:** sorrindo, olhos abertos (tela inicial)
- **Correto:** pulando com braços levantados + partículas douradas
- **Errado:** mãos cobrindo o rosto + tela treme (CSS shake)
- **Completo:** dançando (loop de animação CSS)
- **Level up:** rodeado de fogo dourado

### Animações

- Acerto: Finley pula + partículas douradas + card fica verde
- Erro: Finley cobre rosto + shake na tela + card fica vermelho
- Lição completa: tela de resultado com XP ganho + Finley dançando
- Level up: animação de fogo dourado ao redor da tela
- Desbloqueio de mundo: cadeado quebra + confete

---

## Gamificação

### Sistema de XP

| Evento | XP |
|---|---|
| Acerto simples | +10 |
| Acerto na primeira tentativa | +15 |
| Lição completa (bônus) | +50 |
| Multiplicador de streak diário | ×1.5 |

### Níveis

| Nível | Nome | XP mínimo |
|---|---|---|
| 1 | Analyst Trainee | 0 |
| 2 | Junior Analyst | 500 |
| 3 | Research Associate | 1.500 |
| 4 | Portfolio Analyst | 3.500 |
| 5 | CFA Candidate | 7.000 |
| 6 | Charter Holder | 15.000 |

### Streak

Registrado por data (`YYYY-MM-DD`). Se o usuário completa pelo menos 1 lição por dia, o streak incrementa. Se pula um dia, zera. Exibido com ícone de chama na tela inicial.

### Mapa de mundos

10 mundos em lista vertical (scroll), um por volume do CFA, na ordem dos volumes. Cada mundo tem 5 lições de 10 questões. Mundo seguinte destravado ao completar ≥80% do anterior. Mundos bloqueados exibem cadeado cinza.

---

## Motor de Lições (lesson.html)

### Estrutura de uma lição

10 questões em sequência sem possibilidade de voltar. Barra de progresso com 10 bolhas no topo. Ao responder:
1. Alternativa selecionada fica verde ou vermelha imediatamente
2. Explicação aparece abaixo da questão
3. Botão "Continuar" avança para a próxima

### Tipos de questão

- **70%** Múltipla escolha clássica (4 alternativas)
- **20%** Complete a fórmula (campo em branco a preencher)
- **10%** Ordene os passos (toque para selecionar + toque para posicionar — sem drag, compatível com mobile)

### Tela de resultado

Exibe: pontuação (X/10), XP ganho, Finley animado, número de flashcards gerados. Botões: "Revisar Flashcards" (se houver erros) e "Próxima Lição" ou "Voltar ao Mapa".

### Geração de flashcards

Toda questão respondida incorretamente gera automaticamente um flashcard com:
- **Frente:** enunciado da questão
- **Verso:** resposta correta + explicação
- **Metadados SM-2:** intervalo inicial = 1 dia, fator de facilidade = 2.5

---

## Modo Flashcard (review.html)

Sessões de até 20 cartões pendentes de revisão. Fluxo por cartão:
1. Exibe frente (pergunta/conceito)
2. Usuário clica "Revelar"
3. Exibe verso (resposta + explicação)
4. Usuário avalia: **Difícil** / **Ok** / **Fácil**

### Algoritmo SM-2 simplificado

| Avaliação | Próxima revisão |
|---|---|
| Difícil | 1 dia |
| Ok | 4 dias |
| Fácil | 7 dias (depois escala: ×2 cada revisão seguinte) |

Cartões com data de revisão ≤ hoje aparecem na fila. Barra de progresso mostra quantos restam na sessão.

---

## Estrutura dos dados de questão

Cada arquivo `data-volX.js` registra seus dados num objeto global:

```js
window.CFA_DATA = window.CFA_DATA || {};
window.CFA_DATA["vol1"] = {
  title: "Quantitative Methods",
  icon: "📊",
  lessons: [
    {
      id: "vol1-l1",
      title: "Time Value of Money",
      questions: [
        {
          id: "q001",
          type: "mcq", // "mcq" | "fill" | "order"
          text: "An investor deposits R$1.000 at 10% annual interest compounded annually. What is the value after 3 years?",
          options: ["R$1.100", "R$1.210", "R$1.331", "R$1.300"],
          correct: 2, // índice 0-based
          explanation: "FV = PV × (1+r)^n = 1000 × 1.1³ = 1.331",
          flashcard: {
            front: "Formula for Future Value (compound interest)",
            back: "FV = PV × (1 + r)^n\nWhere r = taxa por período, n = número de períodos"
          }
        }
      ]
    }
  ]
};
```

---

## Restrições técnicas

- Funciona via `file://` (sem servidor local necessário)
- Sem dependências externas — CSS e JS inline em cada arquivo
- Os arquivos `data-volX.js` são carregados via `<script src="...">` no `lesson.html`
- Todo estado persiste em `localStorage` — progresso não se perde ao fechar o browser
- Compatível com "Adicionar à tela inicial" no iOS Safari e Android Chrome

