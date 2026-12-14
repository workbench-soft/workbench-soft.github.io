# How to choose a component, a token and a size

Every agent MUST walk this guide when it builds or reviews a user interface. [DESIGN.md](../../DESIGN.md) sets the rules; this guide MUST answer "which one, and why" for each choice. The [token guide](tokens.md) MUST give the role, the value and the reason for every token.

## Where the system lives

The editable sources MUST stay in `agent-skills-private`, and a consumer repo MUST only hold a read-only snapshot of them.

| What                         | Where                                                              |
| ---------------------------- | ------------------------------------------------------------------ |
| Rules                        | [DESIGN.md](../../DESIGN.md)                                       |
| Token values, the one source | [design/tokens.json](../tokens.json), DTCG 2025.10                 |
| Which token and why          | [design/guide/tokens.md](tokens.md)                                |
| Which component and why      | This page                                                          |
| Platform outputs             | `design/generate.mjs`, run by `design/sync.mjs`                    |
| Stacks, adapters, agents     | [design/architecture.md](../architecture.md)                       |
| Rollout and per-repo state   | [the adoption register](../../specs/design-foundation-adoption.md) |
| A consumer's copy            | `design/vendor/wbs/` in that repo, checked by `verify.mjs`         |

## The decision flow

Each UI change MUST follow this flow from top to bottom. A step MUST NOT be skipped because legacy code skips it.

```mermaid
flowchart TD
  A[What does the person need here?] --> B{Does a shared component do it?}
  B -- yes --> C[Use it with a named variant]
  B -- no --> D{Will a second screen or app need it?}
  D -- yes --> E[Add it to the shared system first]
  D -- no --> F[Compose shared primitives in a product pattern]
  C --> G{Which token?}
  E --> G
  F --> G
  G --> H[Component token if one exists]
  H --> I[Else semantic token: layout, color, type, size]
  I --> J[Primitive spacing scale only for a gap no role covers]
  J --> K[Raw value: forbidden, except domain art and simulation]
  K --> L[Check rendered gaps, targets, contrast, text scale]
```

The token order MUST hold. The reason: a component token changes in one place for every app, a semantic token keeps meaning across themes, and a primitive or raw value freezes one screen's guess.

## Which container

A container MUST be the lightest one that does the job. The lighter the container, the less it hides the work the person came for.

| The person needs to                           | Use                          | Why                                                          |
| --------------------------------------------- | ---------------------------- | ------------------------------------------------------------ |
| Change a value in place                       | Inline control               | No context switch; the result shows where the eye already is |
| Pick from a short list tied to one control    | Anchored popover or menu     | Keeps the trigger and the canvas in view                     |
| Browse parts or tools on a phone              | Bottom sheet, max 40% height | The canvas stays usable and selection returns to placement   |
| Read help or goals while working              | Collapsible header or chip   | Reachable without covering the work                          |
| See a secondary view beside the main one      | Side panel with close        | Wide screens have room; narrow ones MUST collapse it         |
| Confirm a destructive or blocking decision    | Modal dialog                 | Only here is stopping the person the right outcome           |
| Do a focused multi-step task, such as sign-in | Full screen                  | Nothing else on screen matters until it ends                 |

## Which action style

Each screen MUST have at most one primary action per region. Two primary buttons make the person choose between equals, which slows every visit.

| Action                | Style                  | Why                                                           |
| --------------------- | ---------------------- | ------------------------------------------------------------- |
| The main next step    | Accent fill            | The eye finds it first                                        |
| Other useful steps    | Outline or tonal       | Visible, but they do not compete                              |
| Rare or reversible    | Text or icon with name | Saves space; an accessible name MUST stay                     |
| Deletes or loses data | Danger, with confirm   | Color alone MUST NOT carry the warning; the label MUST say it |

## Which size

A size MUST come from the person's context, not from the space left over.

| Context                | Control height              | Body text   | Why                                             |
| ---------------------- | --------------------------- | ----------- | ----------------------------------------------- |
| Phone or tablet touch  | 48 on Android, 44 elsewhere | body 16     | A finger needs about 9 mm; smaller misses       |
| Desktop with a pointer | 44 minimum                  | body 16     | Same target keeps one component for both inputs |
| TV, viewed from a sofa | Scale the stage, keep roles | heading 24+ | Distance shrinks text; roles keep the hierarchy |
| Dense data table       | 44 rows, label 14           | label 14    | Density comes from fewer columns, not tiny rows |

## Before merge

Each UI PR MUST state the components, variants and token roles it used, and MUST show the rendered result at a narrow and a wide size. A choice outside this guide MUST name its reason in the PR, and a reusable one MUST come back here as a new row.
