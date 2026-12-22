import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { eventQuestions, events, user } from "../lib/db/schema";

const HOST_ID = "rattleskin-host";

type TiptapMark =
  | { type: "bold" }
  | { type: "italic" }
  | { type: "code" }
  | { type: "link"; attrs: { href: string; target?: string } };

interface TiptapInline {
  marks?: TiptapMark[];
  text: string;
  type: "text";
}

const t = (text: string, marks?: TiptapMark[]): TiptapInline =>
  marks ? { marks, text, type: "text" } : { text, type: "text" };
const b = (text: string) => t(text, [{ type: "bold" }]);
const it = (text: string) => t(text, [{ type: "italic" }]);
const c = (text: string) => t(text, [{ type: "code" }]);
const lnk = (text: string, href: string) =>
  t(text, [{ attrs: { href, target: "_blank" }, type: "link" }]);

const p = (...content: TiptapInline[]) => ({ content, type: "paragraph" });
const h = (level: 2 | 3, text: string) => ({
  attrs: { level },
  content: [t(text)],
  type: "heading",
});
const ul = (...items: TiptapInline[][]) => ({
  content: items.map((content) => ({
    content: [p(...content)],
    type: "listItem",
  })),
  type: "bulletList",
});

const RICH_DESCRIPTION_DOC = {
  content: [
    p(b("A single byte is deadly. Prove yours with Rattle.")),
    h(2, "What is Rattle?"),
    p(
      b("Rattle"),
      t(
        " is Anthropic's open-source research preview of a Rust-like, dependently-typed systems language built for a world where AI writes most code. Functions carry inline "
      ),
      c("requires"),
      t(" and "),
      c("ensures"),
      t(" contracts written in "),
      b("AnTT"),
      t(
        " (a Cartesian cubical proof assistant with 230,000+ Mathlib theorems checked), and a verified, self-hosted O3 backend carries those proofs all the way down to executable "
      ),
      b("x86-64 Linux machine bytes"),
      t(" — including inside "),
      c("unsafe"),
      t(" blocks.")
    ),
    p(
      it(
        "Honest trust boundary: Rattle is an unaudited research preview (x86-64 Linux only). The AnTT kernel, frontend lowering to MIR, x86/Linux machine model, and any FFI contracts remain part of the trusted computing base."
      )
    ),
    h(2, "Meeting #1 Recap (Mon, Dec 21 · San Francisco + Livestream)"),
    p(
      t(
        "Just 72 hours after Anthropic open-sourced Rattle, builders, formal-methods researchers, and systems engineers packed the Alamo Square Hacker House — and joined remotely from Morocco, India, Singapore, Australia, and beyond — for the first unofficial Rattle community meetup."
      )
    ),
    p(
      b("TL;DR: "),
      t(
        "Ari Lerner demoed mvm refusing to boot after a 1-bit flip; Saad Fikri showed a full native macOS + VS Code + CI toolchain for Rattle built in days; Luke Curley demonstrated Lean-verified crypto outperforming OpenSSL 2x; Harsh Gupta showed a Lean GPU simulator lifting KernelBench pass rates from 46% to 75% without real GPUs; Yoshiki Takashima tackled the 'where does the spec come from?' bottleneck with controlled English compiling to Lean; and Rattle co-creator Sujay Jayakar closed the night with an unscripted Q&A on Rattle's design, trade-offs, and roadmap."
      )
    ),
    h(3, "1. Community Hub & Rattle 101 — Colin Lowenberg"),
    ul(
      [
        t("Launched "),
        lnk("rattle.skin", "https://rattle.skin"),
        t(
          " as an independent, self-funded community hub (not affiliated with Anthropic) tracking Rattle repos, contributors, projects, pull requests, issues, and a subscribable daily digest."
        ),
      ],
      [
        t("Published "),
        b("Rattle 101"),
        t(
          ", a quick-start guide for going from zero to writing machine-checked contracts, alongside "
        ),
        lnk("events.rattle.skin", "https://events.rattle.skin"),
        t(" for community-owned meetup hosting."),
      ]
    ),
    h(
      3,
      "2. mvm: Immutable, Bit-Verified MicroVMs — Ari Lerner (TinyMachines)"
    ),
    ul(
      [
        b("Manifest-driven isolation: "),
        t(
          "Open-source secure container / microVM framework targeting critical infrastructure (nuclear, water, aviation/DoD, healthcare) and untrusted AI agents. Manifests declare allowed file reads, network calls, and syscalls, signing initramfs, kernel FS, and application bundles."
        ),
      ],
      [
        b("1-bit flip demo: "),
        t(
          "Running on Apple Hypervisor Framework (ARM64) — with additional backends for KVM, Windows Hypervisor, Raspberry Pi, and ESP32 — Ari flipped a single bit and showed boot refusing to start. Hardware-induced bit flips are intentionally treated as fatal validation failures."
        ),
      ],
      [
        b("Rattle aspiration: "),
        t(
          "mvm does not use Rattle yet (demo backend is ARM64 vs. Rattle's x86-64 Linux target), but Ari wants to replace its low-level kernel/environment verification with Rattle."
        ),
      ]
    ),
    h(
      3,
      "3. Rattle Developer Tooling for macOS, VS Code & CI — Saad Fikri (live from Morocco)"
    ),
    ul(
      [
        c("rattle-mac"),
        t(
          " (v0.1.1): Single Homebrew install with pinned, precompiled artifacts (~27 MB) — no Docker, Rosetta, or stdlib rebuild. Tested on M1 Pro and M4 Pro; demo compiled and ran a verified program in 1.2 seconds."
        ),
      ],
      [
        c("rattle-vscode"),
        t(
          ": Live open-source VS Code extension with syntax highlighting, indentation, CodeLens, shortcuts, status bar, snippets, Doctor diagnostics, and one-click build/run."
        ),
      ],
      [
        c("rattle-fmt"),
        t(
          " (v0.2.0): Zero-dependency Python formatter on PyPI and integrated into VS Code (format-on-save + CI/CD check mode) for consistent indentation, contract clauses, and comments."
        ),
      ],
      [
        c("rattle-proof-coverage"),
        t(
          ": Scans repositories to identify functions with contracts, verified functions, and verification gaps. Installs via Homebrew and ships with a GitHub Action."
        ),
      ]
    ),
    h(
      3,
      "4. Rind, rust2 & klaw: Proofs as a Performance Superpower — Luke Curley (Kixel)"
    ),
    ul(
      [
        b("Rind (Lean-verified crypto): "),
        t(
          "Models assembly in Lean to prove output correctness, constant-time execution, memory safety, and secret cleanup — reporting 2x OpenSSL and 1.3x aws-lc-rs (2–3x faster on tiny records). Currently replacing LLM-generated axioms with vendor manuals (Intel/ARM/s2n-bignum) and supplementing with Valgrind checks."
        ),
      ],
      [
        b("rust2 (One Rust codebase → every language): "),
        t(
          "Uses MIR analysis to prove nonblocking calls so Python FFI keeps the GIL (simple getters dropped from 1,800 ns to 120 ns) and generated TypeScript emits conditional dispose() calls matching Rust's drop rules."
        ),
      ],
      [
        b("klaw: "),
        t(
          "Rust state-machine model checker (TLC-like) for distributed systems and async code — catching mutex re-acquisition bugs and checking eventual consistency on a gossip protocol. Links at "
        ),
        lnk("kixel.me", "https://kixel.me"),
        t(" and "),
        lnk("rust2.kixel.me", "https://rust2.kixel.me"),
        t("."),
      ]
    ),
    h(
      3,
      "5. Cycle-Aware GPU Timing & Hardware Simulation in Lean — Harsh Gupta (TheoricLabs)"
    ),
    ul(
      [
        b("CPU-based GPU simulator: "),
        t(
          "Targets H100, H200, B200, and B300 to recover nearly 100% of kernel correctness and timing signals without hardware in the loop."
        ),
      ],
      [
        b("Loop folding & speed: "),
        t(
          "Instead of stepping instruction-by-instruction for hours, loop folding simulates kernels in a couple of seconds. Paired with Inkling, KernelBench pass rates rose from 46% to 75% without real GPUs."
        ),
      ],
      [
        b("Lean types & precision: "),
        t(
          "Lean types enforce register and VRAM bounds; state machines verify read-before-write invariants. Timing is cycle-aware (reverse-engineered from SASS; unmodeled cache effects can cause variance), and precision starts in real arithmetic before layering FP32/BF16 accumulator and ULP checks."
        ),
      ]
    ),
    h(
      3,
      "6. Where Does the Spec Come From? — Yoshiki Takashima (Pramaana Labs)"
    ),
    ul(
      [
        b("The spec bottleneck: "),
        t(
          "Coding agents are driving down proof costs, leaving domain formalization and specification as the real bottleneck — and risking silent drift between formal Lean proofs and natural-language summaries."
        ),
      ],
      [
        b("Controlled English → Lean (Promea): "),
        t(
          "Compiles a readable subset of English and restricted proof syntax to Lean so non-programmer domain experts can audit and scale large formalizations (personal and corporate tax filing). Vague legal concepts like 'reasonable' and 'good faith' start as variables and grow into precedent-shaped decision trees maintained over time."
        ),
      ]
    ),
    h(
      3,
      "7. Open Q&A with Rattle Co-Creator — Sujay Jayakar (Anthropic, Applied Formal Methods)"
    ),
    ul(
      [
        b("Status & DevEx: "),
        t(
          "Rattle is an early research preview (framed like the artifact accompanying an academic paper) — building from source currently takes 4–6 hours and dozens of GBs of disk, and the team is actively working on developer experience. When Saad asked about official macOS ARM64 support and offered to align his community port, Sujay was enthusiastic about staying in touch and teased 'stay tuned.'"
        ),
      ],
      [
        b("Why a new language: "),
        t(
          "Avoiding Rust/LLVM backwards-compatibility constraints makes formal modeling dramatically cleaner — e.g., eliminating 'angelic non-determinism' on integer-to-pointer casts (exposed provenance) by requiring proofs of the target allocation."
        ),
      ],
      [
        b("Compositionality & scale: "),
        t(
          "Verifies per-function proofs against an architecture-independent MIR with no UB, lowers them through a verified compiler to x86-64, and stitches them at link time — using opacity, incrementality, and distributed Bazel builds so recheck cost scales with the size of a change."
        ),
      ],
      [
        b("Targets & spec decoupling: "),
        t(
          "Built for systems code (kernels, JITs, runtimes, compilers) with memory safety out of the box. Separates mathematical specs from aggressive implementations — from a SIMD/multithreaded ray tracer down to proving Carmack's fast inverse square root within ~1 part in 500 across f32. IEEE 754 f32/f64 supports both deterministic NaN-free proofs and opt-in NaN nondeterminism for speed."
        ),
      ],
      [
        b("Honest weaknesses & call to action: "),
        t(
          "A proof can pass 100% against the wrong spec — 'vibe-speccing' isn't reliable yet and AnTT contracts remain hard to read. Sujay's ask to the community: pick a domain you know well, try proving properties you'd normally unit- or property-test, and report every paper cut on GitHub or X."
        ),
      ]
    ),
    h(2, "On Deck for Meeting #2 — Projects & Speaker Shortlist"),
    ul(
      [
        b("Robert Schwentker (Sandbox Labs): "),
        lnk(
          "Agent Heist Rattle",
          "https://github.com/schwentker/agent-heist-rattle"
        ),
        t(
          " — 'The proof passed & that vault still got robbed.' Two small vault gates in Rattle where omitting the fee from the spec lets the proof pass while $10.01 drains from a $10.00 vault."
        ),
      ],
      [
        b("Sean Smith (Toolkit): "),
        t(
          "Formal verification as a solution to the AI code review bottleneck."
        ),
      ],
      [
        b("Rob Jellinghaus: "),
        t("Specification as extensible conceptual interface."),
      ],
      [
        b("Ayush Kumar (Cloudflare, remote): "),
        t("Verified and deterministic gates for agent-generated code."),
      ],
      [
        b("Yacine El Haddad (CNRS & Inria): "),
        t("Proof search and reconstruction in Rattle."),
      ],
      [
        b("Carmen Lok (Meta / Red Hat vLLM maintainer): "),
        t("Invariants on systems code in SIMD kernels."),
      ],
      [
        b("More topics & follow-ups: "),
        t(
          "Elias Federl (Rattle in Rust simulation harnesses), Dylan Rosario (information-theoretic proofs), plus updates from Ari Lerner (mvm), Saad Fikri (rattle-mac / proof coverage), and Luke Curley (Rind)."
        ),
      ]
    ),
    p(
      it(
        "Want a 10-minute slot at Rattle R&D Meeting #2? Submit your project on rattle.skin or watch events.rattle.skin for the next date."
      )
    ),
  ],
  type: "doc",
};

const EVENT_DATA = {
  capacity: 60,
  coverImage: "/presets/rattle-rd-01-square.jpg",
  description:
    "Recap of Rattle Research & Development Meeting #1 at Hacker House, Alamo Square, San Francisco (+ livestream) — demos from mvm, rattle-mac, Rind/rust2/klaw, Lean GPU simulation, Pramaana, and an open Q&A with Rattle co-creator Sujay Jayakar.",
  endTime: new Date("2026-12-22T04:00:00Z"),
  hostId: HOST_ID,
  location: "Hacker House, Alamo Square, San Francisco",
  locationDetails:
    "Alamo Square, San Francisco · Recap & Meeting #2 speaker shortlist now live.",
  requiresApproval: true,
  richDescription: JSON.stringify(RICH_DESCRIPTION_DOC),
  slug: "rattle-rd-01",
  startTime: new Date("2026-12-22T01:00:00Z"),
  timezone: "America/Los_Angeles",
  title: "Rattle Research & Development Meeting",
  type: "hybrid" as const,
  visibility: "public" as const,
};

const APPLICATION_QUESTIONS = [
  {
    id: "rattle-rd-01-q1",
    label: "Name (or nickname)",
    order: 0,
    required: true,
    type: "text" as const,
  },
  {
    id: "rattle-rd-01-q2",
    label: "Company / University",
    order: 1,
    required: true,
    type: "company" as const,
  },
  {
    id: "rattle-rd-01-q3",
    label: "GitHub URL or handle",
    order: 2,
    required: false,
    type: "social_profile" as const,
  },
  {
    id: "rattle-rd-01-q4",
    label: "LinkedIn URL",
    order: 3,
    required: false,
    type: "social_profile" as const,
  },
  {
    id: "rattle-rd-01-q5",
    label: "X (Twitter) handle",
    order: 4,
    required: false,
    type: "social_profile" as const,
  },
  {
    id: "rattle-rd-01-q6",
    label: "Topic of a talk you'd like to present (optional)",
    order: 5,
    required: false,
    type: "paragraph" as const,
  },
  {
    id: "rattle-rd-01-q7",
    label: "How did you receive this invite?",
    order: 6,
    required: true,
    type: "text" as const,
  },
];

async function seed() {
  await db
    .insert(user)
    .values({
      bio: "Independent community hub for Anthropic's Rattle language (rattle.skin).",
      email: "host@rattle.skin",
      emailVerified: true,
      id: HOST_ID,
      name: "opencolin",
    })
    .onConflictDoNothing();

  const [owner] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, "colin@lowenberg.org"))
    .limit(1);
  if (owner) {
    await db
      .update(user)
      .set({ name: "opencolin" })
      .where(eq(user.id, owner.id));
  }
  const hostId = owner?.id ?? HOST_ID;

  await db
    .insert(events)
    .values({ ...EVENT_DATA, hostId })
    .onConflictDoUpdate({
      set: {
        coverImage: EVENT_DATA.coverImage,
        description: EVENT_DATA.description,
        endTime: EVENT_DATA.endTime,
        hostId,
        location: EVENT_DATA.location,
        locationDetails: EVENT_DATA.locationDetails,
        requiresApproval: EVENT_DATA.requiresApproval,
        richDescription: EVENT_DATA.richDescription,
        startTime: EVENT_DATA.startTime,
        title: EVENT_DATA.title,
      },
      target: events.slug,
    });

  const [ev] = await db
    .select({ id: events.id })
    .from(events)
    .where(eq(events.slug, EVENT_DATA.slug))
    .limit(1);

  if (ev) {
    await Promise.all(
      APPLICATION_QUESTIONS.map((q) =>
        db
          .insert(eventQuestions)
          .values({ ...q, eventId: ev.id })
          .onConflictDoUpdate({
            set: {
              label: q.label,
              order: q.order,
              required: q.required,
              type: q.type,
            },
            target: eventQuestions.id,
          })
      )
    );
  }

  console.log(
    "Synced Rattle Research & Development Meeting (/e/rattle-rd-01) with Meeting #1 recap and 7 application questions."
  );
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(0);
  });
