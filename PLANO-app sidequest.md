# Plano: app "Grimório de Side Quests"

> Este plano é para o Claude Code. Junto com ele vão `quests.json` (o banco inicial com 58 quests) e `referencia-visual.png` (a tela de referência do estilo).
> **Como usar:** crie uma pasta vazia, coloque os 3 arquivos dentro, abra o Claude Code nela e cole o prompt da seção 10.

---

## 1. O que o app faz

O app sorteia **uma side quest por dia**. A pessoa aceita a quest, faz, registra como foi e vai juntando selos e uma sequência de dias ("noites de tinta"). A estética é a de um grimório: cada quest é uma **carta de tarô** em pergaminho sépia.

**Fluxo principal**
1. Abrir o app → a carta do dia aparece virada para baixo.
2. Ajustar os filtros rápidos do dia (opcional) → tocar em **"Sortear"** → a carta gira e vira.
3. Ler a ficha → **Aceitar** (ou usar o **único re-sorteio do dia**, o "pergaminho de troca").
4. Fazer a quest → **Concluir**, com nota, foto opcional e o modo usado (fácil, normal ou hard).
5. A quest vai para o Diário. A sequência e os selos são atualizados.

## 2. Stack (de graça, roda no celular)

- **Vite + React + TypeScript**, como **PWA** instalável no Android (vite-plugin-pwa), funcionando offline.
- **Dexie (IndexedDB)** para o banco local. O `quests.json` entra como seed na primeira abertura, com campo `versao` para migrações futuras.
- Fotos dos registros guardadas no IndexedDB como Blob, comprimidas no cliente (máx. 1600px, JPEG 0.8).
- **Deploy no GitHub Pages** via GitHub Actions. Sem backend e sem custo.
- Clima (opcional, fase 5): **Open-Meteo**, gratuito e sem chave, usando a geolocalização do navegador.
- Sem login. Backup por **Exportar/Importar JSON** nas configurações.

## 3. Modelo de dados

```ts
type Quest = {
  id: string; titulo: string; categoria: CategoriaId; descricao: string;
  custo: 1|2|3|4|5; social: 1|2|3|4|5; dificuldade: 1|2|3|4|5; // estrelas, como nos prints
  tempo_min: number; energia: "baixa"|"media"|"alta";
  lugar: "casa"|"rua"|"tanto-faz"|"qualquer"; companhia: "sozinha"|"acompanhada"|"tanto-faz";
  clima: "sol"|"chuva"|"qualquer";
  materiais: string[]; objetivo: string; passos: string[];
  modo_facil: string; modo_hard: string; registro: string; // pergunta de reflexão ao concluir
  tags: string[]; origem: "print"|"nova"|"minha";
  sub_quests: string[];  // campanhas (ex.: Desafio Musical, 9 cartas)
  skills: string[];      // quests de "projeto": o que se aprende
  ativa?: boolean;       // a pessoa pode desligar uma quest
};
type Sorteio = { data: string; questId: string; subIndex?: number; trocou: boolean; status: "sorteada"|"aceita"|"concluida"|"pulada" };
type Registro = { id: string; questId: string; subIndex?: number; data: string; modo: "facil"|"normal"|"hard"; nota: 1|2|3|4|5; texto: string; fotos: Blob[] };
type SeloGanho = { seloId: string; data: string };
```

`quests.json` também traz `categorias` (12, com nome de exibição) e `selos` (8, com regra em texto, que precisa virar função).

## 4. Algoritmo do sorteio

1. Partir das quests `ativa !== false`.
2. Aplicar os filtros do dia (todos opcionais):
   - tempo disponível (≤ 30 min, ≤ 2 h, o dia todo)
   - energia
   - custo máximo
   - casa ou rua
   - sozinha ou acompanhada
3. Se o clima estiver ligado e fizer chuva, excluir `clima: "sol"`.
4. Excluir as quests concluídas nos últimos 14 dias e as puladas nos últimos 3.
5. **Peso** de cada quest = 1
   - × 1.5 se a categoria não aparece nos últimos 5 sorteios (equilíbrio entre categorias)
   - × 1.3 se nunca foi feita
   - × 0.6 se `dificuldade ≥ 4` e a energia escolhida é "baixa"
6. Sorteio ponderado. Se cair uma quest com `sub_quests`, sortear também qual sub-quest ainda não foi feita (campanha).
7. Se nada sobrar depois dos filtros, avisar e afrouxar um filtro por vez (primeiro o tempo, depois o custo).
8. Um sorteio por dia e um re-sorteio. Os dois ficam salvos, então reabrir o app mostra a mesma carta.

## 5. Telas

1. **Início (Hoje)**
   - cabeçalho "GRIMÓRIO" e saudação conforme a hora
   - carta do dia (virada ou revelada) e o botão "Sortear" / "Aceitar"
   - filtros rápidos em chips de losango
   - sequência de dias em losangos preenchidos, igual à referência visual
2. **Ficha da Quest**, inspirada nos prints "Ficha Rápida":
   - topo: título grande e ilustração da categoria
   - linha de estrelas: Custo, Social, Dificuldade
   - Tempo estimado, Materiais, Objetivo
   - Passo a passo numerado
   - bloco **Modo Fácil × Modo Hard** em duas colunas
   - botões Aceitar, Trocar e Concluir
3. **Concluir**
   - modo usado e nota de 1 a 5
   - a pergunta de `registro` como prompt do texto
   - até 3 fotos
   - animação de selo carimbando
4. **Diário**: linha do tempo das quests feitas, em cartas pequenas com a foto, com filtro por categoria.
5. **Tomos (Biblioteca)**: todas as quests por categoria, com busca, ligar/desligar e o botão **"Nova quest"** (formulário com os mesmos campos, `origem: "minha"`).
6. **Selos**: grade de medalhões, os bloqueados em hachura.
7. **Configurações**: exportar/importar JSON, clima ligado/desligado, notificação diária (horário), resetar o dia.

Barra inferior: Início · Tomos · **[losango central = Sortear]** · Diário · Selos.

## 6. Design system: "Pergaminho de Tinta"

Use a skill `pergaminho-de-tinta` se ela estiver disponível. Em resumo:

- **Paleta**:
  - papel `#e3d0a2` (claro `#f3e4bb`, sombra `#d6bf8a`)
  - nanquim `#2b1d12`
  - painel escuro `#2f2216`
  - bronze `#a26a24`
  - verde-oliva `#6e7444`, com texto `#f1e5c4` em cima
- **Tipografia**:
  - títulos em serifada (Georgia ou *Cormorant Garamond*), versalete espaçado nos rótulos
  - corpo em serifada legível
  - japonês decorativo com *Noto Serif JP* (vertical, pequeno e original, ex.: 今日の冒険 "a aventura de hoje")
- **Elementos**:
  - moldura dupla (borda + outline com offset)
  - botões retangulares com sombra sólida deslocada (4px 4px 0)
  - estrelas de 8 e 4 pontas
  - losangos como indicadores
  - hachura SVG (pattern de linhas a 35°) para sombras
  - raios de sol finos atrás da carta revelada, que somem antes do texto
  - nuvens em conchas no rodapé das cartas
- **Textura global**: ruído `feTurbulence` em multiply + vinheta marrom, num overlay fixo com `pointer-events: none`.
- **Carta de tarô**: proporção 2:3, moldura ornamentada, arco no topo, numeral romano da categoria, ilustração da categoria em SVG de nanquim (um ícone por categoria: pão, pincel, sol, carta, lua, nota musical, cubo, duas mãos, claquete, folha, tsuru/letra, casinha) e a cartela de título embaixo.
- **Animações** (Framer Motion):
  - carta girando em Y ao sortear (~900 ms, com o verso hachurado)
  - raios girando devagar em loop atrás da carta revelada
  - carimbo do selo com leve "squash"
  - respeitar `prefers-reduced-motion`
- **Variação noturna** opcional (fundo `#0e0d0b`, tinta `#f2e7cf`, teal `#3e9e98`, dourado `#eab54d`), automática depois das 19h ou manual.
- **Regra**: nada de personagens ou elementos de obras existentes. Só ilustrações e ícones originais.

## 7. Selos e sequência

- A **sequência** conta os dias consecutivos com pelo menos uma quest concluída. Um dia sem quest quebra a sequência, mas mostrar uma mensagem gentil, nunca punitiva.
- Os selos estão em `quests.json → selos`. Implementar cada regra como função pura e testá-la.

## 8. Fases (cada uma termina com o app rodando)

| Fase | Entrega | Pronto quando |
|---|---|---|
| 0 | Projeto Vite+React+TS, PWA, deploy no GitHub Pages | URL pública abre e instala no Android |
| 1 | Dexie + seed do `quests.json` + tela Tomos (listar e buscar) | As 58 quests aparecem, agrupadas pelas 12 categorias |
| 2 | Sorteio (seção 4) + Início + carta girando | Sortear, trocar 1x e reabrir mostra a mesma carta; testes do algoritmo passando |
| 3 | Ficha completa + Concluir + Diário | Concluir com foto e ver no Diário |
| 4 | Sequência + Selos + Nova quest | Os 8 selos funcionam; quest própria entra no sorteio |
| 5 | Filtros do dia + clima (Open-Meteo) | Com chuva, quests de sol não saem |
| 6 | Notificação diária (Notification API + agendamento no service worker quando suportado), exportar/importar | Backup restaura tudo |
| 7 | Polimento visual: textura, ilustrações por categoria, modo noturno, reduced motion | Screenshots batendo com `referencia-visual.png` |

Ao fim de cada fase: rodar os testes (Vitest), abrir no navegador, tirar screenshot em 430×932 e corrigir sobreposições antes de seguir.

## 9. Ideias para depois

- Modo "campanha da semana": sorteia 7 quests de uma vez, uma por dia.
- Quest em dupla: gerar um link com a quest do dia para mandar a uma amiga.
- Gerar um card 4:5 da quest concluída para Instagram, no estilo dos prints.
- Sincronização opcional via Google Drive.

## 10. Prompt para colar no Claude Code

```
Leia PLANO.md inteiro, quests.json e referencia-visual.png. Construa o app
"Grimório de Side Quests" seguindo o plano, fase por fase (0 a 7). Antes de
cada fase, me diga em 3 linhas o que vai fazer; ao terminar, rode os testes,
abra no navegador, tire um screenshot e me mostre. Use quests.json como seed
sem alterar os textos. Se a skill pergaminho-de-tinta existir, use-a para o
visual. Hospedagem precisa ser gratuita (GitHub Pages).
```
