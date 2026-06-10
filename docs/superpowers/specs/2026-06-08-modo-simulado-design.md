# Modo Simulado — Design Spec
**Data:** 2026-06-08  
**Status:** Aprovado

---

## Resumo

Implementar o Modo Simulado (#10 do backlog): uma prova de 60 questões aleatórias com distribuição proporcional ao CFA Level 1 real, cronômetro crescente, breakdown de resultado por volume e integração com o sistema de XP/streak/heatmap existente.

---

## Arquivos afetados

| Arquivo | Mudança |
|---|---|
| `exam.html` | Criado do zero |
| `index.html` | Card "Modo Simulado" perde classe `locked`, ganha `onclick="location.href='exam.html'"` |

Nenhum arquivo de dados novo. `exam.html` importa `prefs.js` + `data-vol1.js` + `data-vol2.js` + `data-vol3.js`.

---

## Distribuição de questões (hardcoded)

```js
const EXAM_DIST = {
  vol1: 5,   // Quantitative Methods
  vol2: 5,   // Economics
  vol3: 7,   // Financial Statement Analysis
  vol4: 5,   // Corporate Issuers
  vol5: 7,   // Equity Investments
  vol6: 7,   // Fixed Income
  vol7: 4,   // Derivatives
  vol8: 5,   // Alternative Investments
  vol9: 6,   // Portfolio Management
  vol10: 9   // Ethics & Professional Standards
};
// Total: 60
```

Seleção: para cada volume, shuffle de todas as questões disponíveis → pega os N primeiros.

---

## Fluxo de telas

```
[Tela de início] → [Questão 1…60] → [Tela de resultado]
```

### Tela de início
- Título "Modo Simulado" + ícone ⏱️
- 3 chips: "60 questões", "Cronômetro", "XP conta"
- Botão [Começar Simulado]

### Tela de questão
**Header fixo:**
- Botão [×] com confirmação antes de sair ("Sair do simulado? Seu progresso será perdido.")
- Barra de progresso: 60 bolhas (verde = certo, vermelho = errado, dourado = atual)
- Contador "12/60"
- Timer MM:SS contando pra cima (inicia ao clicar em Começar)

**Corpo:**
- Texto da questão
- Tipos suportados: MCQ (opções), fill (input numérico), order (reordenar)
- Após responder: feedback de cor + parágrafo de explicação + botão [Próxima]

### Tela de resultado
- Score: "42/60" + percentual
- Estrelas: ≥80% → 3⭐ | ≥60% → 2⭐ | <60% → 1⭐
- Tempo total decorrido (ex: "1h 23min")
- XP ganho (+15 por questão certa, mesmo critério do lesson.html)
- Tabela de breakdown: uma linha por volume com "Fixed Income 6/7 ✓"
- Botão [Voltar ao início]

---

## Salvamento de progresso

Mesmo padrão do `lesson.html`:

| Chave localStorage | O que é atualizado |
|---|---|
| `cfa_state` | `streak`, `xp.total`, `progress[volX].correct` e `.answered` para cada volume |
| `cfa_log` | Entrada do dia com `xp`, `correct`, `total` (alimenta heatmap) |
| `cfa_flashcards` | Questões erradas adicionadas como cartões de revisão |

---

## Motor de questões

Duplicado de `lesson.html` (não estende). Renderiza os 3 tipos:
- **MCQ:** botões de opção, lock após seleção, coloração verde/vermelho
- **Fill:** input de texto, verificação case-insensitive/trim
- **Order:** grid 2×2 drag-to-reorder (ou tap-to-select em mobile)

---

## Cronômetro

```js
let seconds = 0;
const timer = setInterval(() => {
  seconds++;
  updateTimerDisplay(); // MM:SS até 59:59, depois H:MM:SS
}, 1000);
```

Para ao entrar na tela de resultado.

---

## Fora do escopo

- Pausar o simulado
- Configurar número de questões
- Filtrar por volume específico
- Revisão das respostas após o resultado
