# Logo CFA.DUO — Redesign (Design)

**Data:** 2026-06-09 · **Status:** aprovado pelo Digo

## Direção

Elegante e não-literal (descartados: Penny como logo, moeda, candlesticks, brasão — usuário pediu algo menos óbvio). Escolhido: **monograma C+D entrelaçado + wordmark tipográfico fino**, estética fintech premium.

## Componentes

- **Monograma**: arcos monoline (stroke 3.5, pontas arredondadas) — um "C" cujas extremidades cruzam a haste do "D", com quebras no traço da haste simulando entrelaçamento. Dourado (`var(--gold)` no app; `#f0a500` em arquivos standalone).
- **Wordmark**: `CFA · DUO`, peso 300, letter-spacing .22em, cor `var(--text)`, interpuncto dourado. Substitui o gradiente dourado→azul anterior.

## Aplicações

| Onde | O quê |
|---|---|
| `index.html` header | SVG inline do monograma (26px) + wordmark |
| 5 páginas HTML | favicon SVG via data URI (monograma sobre quadrado escuro arredondado) + `<link rel="apple-touch-icon" href="icon-180.png">` |
| `logo.svg` | monograma standalone (referência/reuso) |
| `icon-180.png` | ícone 180×180 para tela inicial iOS (gerado via cairosvg) |

## Notas

- O monograma usa geometria de círculos: C com centro (27,32) r15, abertura à direita cruzando a haste em x=37; bolha do D é semicírculo r18.
- Penny continua sendo o mascote do app; o logo é identidade separada e mais sóbria.
