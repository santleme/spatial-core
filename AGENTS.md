# Agent Instructions

You are working on **spatial-core**, an open-source foundation for spatial interaction on the
web. Read this file before writing any code. It is not a style guide; it is the constitution.

## The Tao of Programming

The guiding style draws on *The Tao of Programming*, KISS, and YAGNI. The Tao teaches that the
most useful part of a program is often what is not there — the hollow of the vessel. Write the
hollow first: the interface, the contract, the invariant. Then write only the code the contract
requires.

> When the program is small, it is easy to write. When it is large, it is easy to break.
> Therefore the wise programmer writes small programs inside large ones.

## Every line earns its place

This is the first law. A line of code is a liability that must pay rent in behavior. Before
keeping any line, ask: what observable behavior dies if this line dies? If the answer is
nothing, the line dies instead.

- **No dead code.** No unused exports, no speculative parameters, no options without a caller,
  no abstractions waiting for a second use. When the second use arrives, the abstraction will be
  born knowing the truth; born earlier, it would have guessed.
- **No defensive noise.** Do not validate what the type system already forbids. Do not catch
  what you cannot meaningfully handle. Do not log what no one will read.
- **No code golf.** Compact means few concepts, not few characters. A short diff is good when
  it removes a concept from the reader's head. Collapsing branches or hiding control flow to
  look clever is a crime against the reader.
- **No comment noise.** Comments explain *why*, in inverse proportion to how well the code
  explains *what*. Constants with units and sources are welcome; narration is not.

## The two tiers — purity is enforced

- **Universal tier** (`types.ts`, `filters/`, `geometry/`, `intent/`, `ml/`, replay): pure
  TypeScript, zero dependencies, no DOM, no `import.meta` env access, no globals beyond ES2022.
  It must run identically in Node and in a browser. This is what makes the test suite
  deterministic.
- **Provider tier** (`providers/` workers and clients): the only place that may touch workers,
  WASM, WebGL, `getUserMedia`-adjacent objects. Browser reality lives here and nowhere else.

If you find yourself importing something browser-shaped in the universal tier, stop — the
boundary is in the wrong place, or your design is.

## Evidence is part of the product

This project exists because the rest of the field ships claims without measurements. Do not
become what you replaced.

- **Measured means measured.** Any performance or detection claim in code comments, docs, or
  release notes must carry its methodology: input, device, percentiles, date. If you did not
  measure it, write "estimated" or "unmeasured" — those words are honest features, not shame.
- **Benchmark before optimizing.** No performance PR without old and new numbers on a
  representative workload. Profile first; weigh the speedup against the reader's cost.
- **Negative controls matter.** A detector is only as good as what it rejects. When you change
  acceptance behavior, show what still does not pass.

## Determinism in tests

- **No timing races.** No `setTimeout` in assertions, no sleeps hoping a worker finishes.
  Control interleavings with resolvable promises and fake timers paused before the shared
  mutation.
- **Replay, don't record.** Behavior tests consume the versioned recording format through the
  replay provider. New detector behavior gets a deterministic fixture or a recording — never a
  live camera.
- **Every behavior change ships a test** that failed before and passes after. Refactors ship
  green tests before and after, unchanged.

## State and concurrency

Before changing worker↔main boundaries, write down — in the PR description, briefly — state
owner, readers and writers, object lifetime, invalidation epochs, commit points, and ordering
guarantees. Proportional to the change; the checklist is not a license to add tokens without
need.

- A stale-check at publication does not undo earlier mutations. Stop late work at the boundary.
- Transferables are neutered, not frozen. State whether frame buffers are copied, transferred,
  or promised immutable while in use.
- Every generation token needs a distinct invalidation meaning; do not add counters when an
  existing epoch already covers the change.

## Dependencies

The universal tier has **zero** and stays at zero. The package as a whole treats dependencies
as debt: each one must carry a justification a line of code would not survive. Prefer versions
published at least a week ago; pin exactly; never float `latest`.

## Language and voice

- All project text is **English**: code, comments, docs, commits, issues, diagnostics.
- API text is language-neutral; display text belongs to consumers, never to this package.
- Error messages state what happened and what is recoverable, without drama.

## Commits and PRs

Short imperative subjects, one logical change per commit. PRs state the problem, the evidence,
and the exact verification commands run — with their output summarized honestly, including
failures you decided were pre-existing. Do not claim green you did not run.

## What a contribution is judged by

Not cleverness. Not volume. A contribution is good when the next reader — human or agent —
understands the program faster because of it, and when the evidence for its behavior is easier
to check than the behavior itself.
