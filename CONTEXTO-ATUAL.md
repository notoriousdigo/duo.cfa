# CFA.DUO — Contexto Atual (atualizado em 2026-06-08)

> Cole este arquivo no início de uma nova conversa para retomar sem reler tudo.

---

## O que é

App mobile-first (HTML estático, sem servidor, offline, PWA) que gamifica o estudo do **CFA Level 1** no estilo Duolingo. Uso individual do Digo. Abre no browser do celular.

Pasta do projeto: `C:\Users\RFerr\Claude\Projects\CFA.DUO\`
Os 10 PDFs do CFA Program Curriculum 2025 Level I também estão nessa pasta.

---

## Estado atual — o que foi construído

### UX / Funcionalidades
1. **Navegação por 4 abas** — bottom nav fixa:
   - **Aprender**: mapa de mundos zigzag (10 volumes) + card de meta diária + banner de revisão + mascote Penny + **banner de countdown do exame** (novo)
   - **Praticar**: Revisar Flashcards, Decks, Lição Aleatória, **Modo Simulado** (desbloqueado), Praticar Tópico Fraco (Em breve)
   - **Progresso**: stats + heatmap + gráfico XP + precisão por tópico
   - **Perfil**: personalização, **campo de data do exame** (novo), conquistas, reset
2. **Progresso/Stats** — 6 cards, heatmap 17 semanas, gráfico XP, barras de precisão
3. **Personalização** — meta diária, tema Claro/Escuro, cor de destaque (5 cores), nome editável
4. **Conquistas** — 15 badges com barras de progresso e toast de comemoração
5. **Modo Simulado** (`exam.html`) — 60 questões proporcionais ao CFA real, cronômetro, XP/streak integrado, resultado com breakdown por volume
6. **Contador de dias para o exame** — banner no Aprender + campo de data no Perfil + meta diária sugerida automática (XP restante ÷ dias)

### Mascote — Penny 🐷
- **Redesenhado**: porquinho verde de terno preto, gravata vermelha, camisa branca, slot de moeda no topo
- **Animações**: bob com rotação suave, piscada automática (CSS `scaleY` a cada 4s), wiggle no hover
- **Dinheiro**: clique dispara 3–5 notas/moedas douradas voando; automático a cada 8s
- **Nome atualizado**: Finley → Penny; mensagens atualizadas no array MSGS

### Conteúdo
- **750 questões originais** — 10 volumes × 5 lições × **15 questões** cada (expandido de ~8 nesta sessão). Todos os arquivos validados com `node --check`.
- **150 flashcards curados** — 10 decks (vol1=28, vol2=18, vol3=14, vol4=16, vol5=12, vol6=14, vol7=12, vol8=12, vol9=12, vol10=12)
- Questões autorais (sem cópia dos PDFs). Tipos: `mcq`, `fill`, `order`.

---

## Arquitetura de arquivos

```
CFA.DUO/
├── index.html          ← App shell: 4 abas, mapa, progresso, perfil, Penny
├── lesson.html         ← Motor de lições (mcq/fill/order); XP, log, precisão
├── review.html         ← Revisão SM-2 dos flashcards
├── decks.html          ← Biblioteca de flashcards curados
├── exam.html           ← Modo Simulado (60q, cronômetro, resultado)
├── prefs.js            ← Preferências compartilhadas; incluído no <head>
├── flashcards-data.js  ← window.CFA_DECKS — 10 decks curados
├── data-vol1.js        ← vol1 (75q) + vol2 (75q)
├── data-vol2.js        ← vol3 (75q) + vol4 (75q) + vol5 (75q)
├── data-vol3.js        ← vol6–vol10 (75q cada)
├── docs/               ← Specs de design
├── CONTEXTO.md         ← Contexto original (histórico)
└── CONTEXTO-ATUAL.md   ← Este arquivo
```

---

## Modelo de dados (localStorage)

| Chave | Conteúdo |
|---|---|
| `cfa_state` | `{ streak:{count,lastDate,best}, xp:{total}, progress:{ volX:{completed:[], stars:{}, correct, answered} }, achv:[ids] }` |
| `cfa_flashcards` | Array de flashcards com metadados SM-2 |
| `cfa_log` | `{ 'YYYY-MM-DD': { xp, lessons, correct, total, reviews } }` |
| `cfa_prefs` | `{ name, dailyGoal, theme, accent, examDate }` ← examDate novo |
| `cfa_session` | Passagem index→lesson `{ volId, lessonIndex, lessonTitle, ts }` |
| `cfa_tab` | Última aba aberta |
| `cfa_welcomed` | Flag de boas-vindas |

---

## BACKLOG — Pendentes

### Prioritários
- **#11 Praticar Tópico Fraco** — sessão adaptativa focada no volume de menor precisão (`progress[vol].correct/answered`). Card "Em breve" já existe na aba Praticar.

### Mascote Penny — fases futuras
- **Estados por aba**: expressão diferente em cada aba (comemorando no Progresso, segurando livro no Aprender, de terno posando no Perfil, correndo no Praticar)
- **Animações em outras telas**: lesson.html (Penny aparece ao acertar/errar), exam.html (aparece no resultado), review.html (aparece ao concluir revisão)
- **Expressões dinâmicas**: sorriso maior quando streak alto, expressão triste quando streak zerado, dança ao completar volume
- **Cor dinâmica**: Penny muda de tom com a cor de destaque selecionada no Perfil

### Features de conteúdo
- **Resumos-relâmpago por lição** — card de 3–5 bullet points antes de iniciar a lição (conceitos-chave, fórmulas essenciais)
- **Calculadora financeira embutida** — acessível durante questões de cálculo (TVM, duration, WACC). Essencial para CFA.
- **Questões de cálculo harder** (`fill`) — Black-Scholes, duration/convexidade, FCFF/FCFE, YTM iterativa

### Features de gamificação
- **Boss Fight por volume** — ao completar as 5 lições de um volume, enfrenta "chefe" com 10 questões difíceis antes de desbloquear o próximo mundo
- **Dificuldade adaptativa** — dentro de cada lição, começa fácil e vai aumentando conforme acerto
- **Revisão de véspera** — modo especial de 30 questões das áreas com menor precisão + maior peso no exame (Ethics + Fixed Income). Ideal para última semana antes da prova.

### Ideias menores
- Notificações Web (push) para revisão diária
- Exportar flashcards para Anki (.apkg)

---

## Convenções e cuidados

- **Conteúdo autoral**: questões e flashcards escritos com palavras próprias (sem cópia dos PDFs).
- **Tema/cor**: usar `var(--gold)`, `var(--surface)`, etc. — nunca hex fixo.
- **localStorage**: sempre `try/catch` (Safari privado lança exceção). Helpers: `lsGet/lsSet/lsDel` em index; `ls.get/ls.set` em lesson/review.
- **Sintaxe JS**: validar com `sed 's/window\./global./g' file.js > /tmp/check.js && node --check /tmp/check.js`
- **Apostrofos em JS**: strings single-quoted com possessivos precisam escapar (`it\'s`, `manager\'s`).
- **Quirk do ambiente**: bash às vezes serve cache de arquivos. Validar conteúdo real via Read tool.

---

## Como retomar

> "Tenho o app CFA.DUO já construído. Segue o contexto: [cole este arquivo]. Quero continuar com [#11 Tópico Fraco / estados do Penny / Boss Fight / etc.]."
