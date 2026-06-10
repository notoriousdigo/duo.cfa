# Penny — Estados por Aba (Design)

**Data:** 2026-06-09 · **Escopo:** somente `index.html` · **Status:** aprovado pelo Digo

## Objetivo

Penny passa a aparecer nas 4 abas do app, cada uma com pose, animação e mensagens próprias. Hoje ele só aparece no Aprender (linha que aplica `.hide` quando `tab !== 'aprender'` será removida).

## Decisões tomadas

- Escopo restrito a estados por aba — animações em lesson/exam/review, expressões por streak e cor dinâmica ficam para fases futuras.
- Poses do backlog mantidas (ver abaixo).
- Comportamento totalmente temático: mensagens da bolha específicas por aba; animação de dinheiro (clique + automática a cada 8s) ativa em todas as abas.
- Abordagem escolhida: **objeto de poses em JS** (opção B), descartadas SVG em camadas (A) e só-CSS (C).

## Arquitetura

Tudo em `index.html` (sem arquivos novos):

1. **`PENNY_POSES`** — objeto keyed por aba (`aprender`, `praticar`, `progresso`, `perfil`). Cada entrada:
   - `parts`: string SVG dos elementos específicos da pose (adereços, braços, boca);
   - `anim`: nome da classe de animação aplicada ao `#mascotBody`;
   - `msgs`: array de ~6 mensagens temáticas (tom atual do Penny, emoji 🐷).
2. **`buildPennySVG(poseKey)`** — retorna o SVG completo: base comum (sombra, terno, camisa, gravata, lapelas, cabeça, orelhas, olhos com blink, focinho) + `parts` da pose. Nada de markup duplicado entre poses.
3. **`setPennyPose(tab)`** — chamada por `switchTab()` e no load (restauração de `cfa_tab`): injeta o SVG no `#mascotBody`, troca a classe de animação e aponta o array de mensagens ativo. Substitui o toggle de `.hide`.
4. **Bolha** (`toggleBubble`) sorteia do array da aba ativa. Saudação inicial permanece.

## As 4 poses

| Aba | Pose | Animação |
|---|---|---|
| Aprender | segurando livro dourado aberto à frente do terno | bob atual (2.8s) |
| Praticar | corpo inclinado, perninhas em passada, linhas de movimento | corrida: bob rápido + leve deslocamento horizontal |
| Progresso | braços pra cima, sorriso maior, confetes dourados caindo | pulinho |
| Perfil | mão ajustando a gravata, piscadela fixa (um olho fechado), postura ereta | bob suave |

## Posição e interação

Mesma posição atual (canto, acima da bottom nav) em todas as abas. Clique continua: bolha + dinheiro voando. Hover wiggle mantido.

## Tratamento de erros / cuidados

- `localStorage` já tem helpers com try/catch — sem mudança no modelo de dados (nenhuma chave nova).
- Cores via variáveis CSS (`var(--gold)` etc.), nunca hex fixo nos elementos novos que dependem de tema.
- Apostrofos escapados nas mensagens single-quoted.

## Validação

Extrair o JS inline de `index.html` e rodar `node --check` (convenção do projeto). Conferência visual das 4 abas (tema claro e escuro).
