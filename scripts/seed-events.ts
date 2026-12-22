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
const q = (...content: TiptapInline[]) => ({
  content: [p(...content)],
  type: "blockquote",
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
      lnk("Rattle", "https://github.com/anthropics/rattle"),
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
    h(2, "Meeting #1 Recap"),
    p(
      t(
        "Just 72 hours after Anthropic open-sourced Rattle, builders, formal-methods researchers, and systems engineers packed the Alamo Square Hacker House in San Francisco — and joined remotely from Morocco, India, Singapore, Australia, and beyond — for the first unofficial Rattle community meetup."
      )
    ),
    p(
      b("TL;DR: "),
      t(
        "Ari Lerner demoed mvm refusing to boot after a 1-bit flip; Saad Fikri showed a full native macOS + VS Code + CI toolchain for Rattle built in days; Luke Curley demonstrated Lean-verified crypto outperforming OpenSSL 2x; Harsh Gupta showed a Lean GPU simulator lifting KernelBench pass rates from 46% to 75% without real GPUs; Yoshiki Takashima tackled the 'where does the spec come from?' bottleneck with controlled English compiling to Lean; and Rattle co-creator Sujay Jayakar closed the night with an unscripted Q&A on Rattle's design, trade-offs, and roadmap."
      )
    ),
    h(3, "1. Community Hub & Rattle 101 — Colin Lowenberg"),
    p(
      b("Links: "),
      lnk("rattle.skin", "https://rattle.skin"),
      t(" · "),
      lnk("Rattle 101", "https://rattle.skin/learn"),
      t(" · "),
      lnk("events.rattle.skin", "https://events.rattle.skin"),
      t(" · "),
      lnk(
        "opencolin/rattleskin-site",
        "https://github.com/opencolin/rattleskin-site"
      )
    ),
    ul(
      [
        t(
          "Launched rattle.skin as an independent, self-funded community hub (not affiliated with Anthropic) tracking Rattle repositories, contributors, projects, pull requests, and issues, plus a subscribable daily digest."
        ),
      ],
      [
        t(
          "Published Rattle 101 (/learn) as a hands-on quick start for going from zero to writing machine-checked contracts, and deployed events.rattle.skin so the community can host meetups without handing attendee data to third-party platforms."
        ),
      ]
    ),
    h(3, "2. mvm: Bit-Verified MicroVMs — Ari Lerner (TinyMachines)"),
    p(
      b("Links: "),
      lnk("github.com/auser", "https://github.com/auser"),
      t(" · "),
      lnk("github.com/tinymachines", "https://github.com/tinymachines")
    ),
    q(
      t(
        "\"If any bit changes in a Docker image, it's still going to boot that Docker image... If an AI system running in a plane decides that breaking out of the execution environment is how it accomplishes its goal, we don't allow that. One bit changes — the boot doesn't launch.\""
      )
    ),
    ul(
      [
        b("Critical-systems threat model: "),
        t(
          "mvm targets nuclear power plants, water systems, aviation/DoD flight software, healthcare, and untrusted AI agents. A declarative manifest specifies every allowed file read, network call, and syscall, producing an immutable, replayable deployment bundle across layers 2–6 (with some layer-1 work)."
        ),
      ],
      [
        b("Three-layer signing & 1-bit flip demo: "),
        t(
          "mvm signs the initramfs, kernel filesystem, and application, checking integrity pre-boot, at launch, during execution, and at shutdown. Live on Apple Hypervisor Framework (HVF / ARM64) — with additional backends for KVM, Windows Hypervisor, Raspberry Pi, and ESP32 — Ari flipped a single bit and showed boot immediately refusing to launch. Even hardware-induced bit flips (e.g., radiation) are intentionally treated as fatal validation failures."
        ),
      ],
      [
        b("Rattle roadmap: "),
        t(
          "mvm does not use Rattle yet because its demo backend runs on ARM64 while Rattle currently targets x86-64 Linux, but Ari wants to eventually replace mvm's kernel and environment verification layer with a Rattle subsystem."
        ),
      ],
      [
        b("Q&A on formal verification vs. unit tests: "),
        t(
          "Contrasted writing exhaustive test scripts to guess every rare edge case (like embedded hardware near power lines) against proving an input/output invariant up front."
        ),
      ]
    ),
    h(3, "3. macOS, VS Code & CI Tooling — Saad Fikri (live from Morocco)"),
    p(
      b("Links: "),
      lnk("github.com/saadfikri", "https://github.com/saadfikri"),
      t(" · "),
      lnk("rattle-mac", "https://github.com/saadfikri/rattle-mac"),
      t(" · "),
      lnk("rattle-vscode", "https://github.com/saadfikri/rattle-vscode"),
      t(" · "),
      lnk("rattle-fmt", "https://github.com/saadfikri/rattle-fmt"),
      t(" · "),
      lnk(
        "rattle-proof-coverage",
        "https://github.com/saadfikri/rattle-proof-coverage"
      )
    ),
    q(
      t(
        '"Keeping formal contracts readable and consistently formatted is important for human developers — and for AI agents. Whether the code is written by a developer or generated by an agent, formatting and proof coverage tell you what\'s actually verified."'
      )
    ),
    ul(
      [
        lnk("rattle-mac (v0.1.1)", "https://github.com/saadfikri/rattle-mac"),
        t(
          ": Installs via a single Homebrew command using pinned, precompiled artifacts (~27 MB) — no Docker, no Rosetta, and no rebuilding the standard library. Tested on Apple M1 Pro and M4 Pro; live demo compiled and ran a verified program returning 30 from 10 + 20 in 1.2 seconds."
        ),
      ],
      [
        lnk("rattle-vscode", "https://github.com/saadfikri/rattle-vscode"),
        t(
          ": Live open-source VS Code extension with syntax highlighting, indentation, CodeLens, keyboard shortcuts, status bar, snippets, Doctor diagnostics, and one-click build and run."
        ),
      ],
      [
        lnk("rattle-fmt (v0.2.0)", "https://github.com/saadfikri/rattle-fmt"),
        t(
          ": Zero-dependency Python formatter distributed via PyPI and integrated directly into VS Code (format-on-save or command palette). Formats indentation, contract clauses, comments, and whitespace, and ships a CI/CD check mode that reports issues without mutating source files."
        ),
      ],
      [
        lnk(
          "rattle-proof-coverage",
          "https://github.com/saadfikri/rattle-proof-coverage"
        ),
        t(
          ": Scans repositories to report which functions carry formal contracts, which are verified, and where verification gaps remain — installable via Homebrew and now shipping as a GitHub Action."
        ),
      ]
    ),
    h(3, "4. Rind, rust2 & klaw — Luke Curley (Kixel)"),
    p(
      b("Links: "),
      lnk("github.com/kixelated", "https://github.com/kixelated"),
      t(" · "),
      lnk("kixel.me", "https://kixel.me"),
      t(" · "),
      lnk("rust2.kixel.me", "https://rust2.kixel.me"),
      t(" · "),
      lnk("moq.dev", "https://moq.dev")
    ),
    q(
      t(
        "\"The power of formal correctness is not just that it's correct — it's that it's correct, therefore it's fast. A test says A=6 and B=18 passes; fuzzing checks random values; a formal proof says for all possible A and all possible B, it passes.\""
      )
    ),
    ul(
      [
        b("Rind (Lean-verified cryptography): "),
        t(
          "Public drop-in cryptography library modeling assembly instructions in Lean (using Aeneas + assembly semantics) to prove output correctness, constant-time execution (zero secret-dependent branches), memory safety, panic freedom, and secret zeroing. Reported 2x faster than OpenSSL and 1.3x faster than aws-lc-rs — and 2–3x faster on tiny records via aggressive specialization. Currently replacing LLM-generated base axioms with vendor manuals (Intel, ARM, and AWS s2n-bignum) while keeping Valgrind constant-time checks as a Swiss-cheese backstop."
        ),
      ],
      [
        b("rust2 (One Rust codebase → every language): "),
        t(
          "Analyzes Rust MIR to prove functions never block, acquire a mutex, or make a syscall. For Python FFI, that lets calls keep the GIL instead of unlocking/relocking every call — dropping simple getters from 1,800 ns to 120 ns. For TypeScript, it translates Rust's MIR conditional drop rules into immediate dispose() calls instead of waiting for garbage collection."
        ),
      ],
      [
        b("klaw (Distributed-systems model checker): "),
        t(
          "A TLC-like state-machine explorer in Rust for async/networking code — catching edge cases like re-acquiring a held mutex and verifying eventual consistency for a gossip protocol. Trade-off: state explosion bounds depth, whereas Lean proofs quantify over all inputs."
        ),
      ]
    ),
    h(3, "5. GPU Timing in Lean — Harsh Gupta (TheoricLabs)"),
    p(
      b("Links: "),
      lnk("github.com/hargup", "https://github.com/hargup"),
      t(" · "),
      lnk("x.com/hargup13", "https://x.com/hargup13")
    ),
    q(
      t(
        '"The thesis is that almost 100% of the correctness and optimization signal you get from running on real GPUs, you can recover from a CPU-based simulation of the hardware in Lean — in a couple of seconds instead of hours."'
      )
    ),
    ul(
      [
        b("Hardware-free RL environments: "),
        t(
          "Models GPU assembly in Lean targeting H100, H200, B200, and B300 so ML models and inference optimizers can evaluate CUDA/PTX/Triton kernels without hardware in the loop."
        ),
      ],
      [
        b("From toy SIMT model to loop folding: "),
        t(
          "Walked through a 4-core SIMT model (64 FP32 registers of length 4, 1 MB RAM) running a 4x4 matmul at 1 cycle per instruction, then added a program counter and branching so a 10-line vector program executes 1,540 instructions. Rather than stepping cycle-by-cycle for hours like Accel-Sim or GPGPU-Sim, loop folding exploits program structure to run in a couple of seconds."
        ),
      ],
      [
        b("Benchmark lift & safety guarantees: "),
        t(
          "Paired with Inkling, KernelBench pass rates jumped from 46% to 75% without real GPUs. Lean types enforce register and VRAM bounds at compile time, while the state machine checks properties like read-before-write."
        ),
      ],
      [
        b("Precision, SASS & multi-warp contention: "),
        t(
          "Timing is cycle-aware rather than cycle-accurate (reverse-engineered from SASS; unmodeled cache effects explain remaining variance). Precision starts in real arithmetic before layering FP32/BF16 accumulator and ULP checks, and concurrent warp contention is modeled deterministically under explicit hardware assumptions."
        ),
      ]
    ),
    h(3, "6. Readable Formal Specs — Yoshiki Takashima (Pramaana Labs)"),
    p(
      b("Links: "),
      lnk("github.com/YoshikiTakashima", "https://github.com/YoshikiTakashima"),
      t(" · "),
      lnk("pramaanalabs.ai", "https://pramaanalabs.ai")
    ),
    q(
      t(
        '"Proofs are code, specs are code, and code is really cheap. What about confidence? We don\'t want two separate artifacts — an informal English summary and a formal Lean proof that silently diverge. We want them to be the same thing."'
      )
    ),
    ul(
      [
        b("The spec bottleneck: "),
        t(
          "Formalization has three phases: (1) domain formalization, (2) formal query/spec, and (3) proof. Coding agents are rapidly driving down phase 3, leaving phases 1 and 2 as the real slog — especially when LLMs formalize and informalize back with subtle drift."
        ),
      ],
      [
        b("Controlled English → Lean (Promea): "),
        t(
          "Pramaana's controlled-English language compiles directly to Lean (e.g., 'worker W is a high-wage earner if wage W > 50,000') alongside restricted proof syntax that non-programmers can audit. That lets domain experts divide-and-conquer large formalizations like personal and corporate tax filing."
        ),
      ],
      [
        b("Formalizing vague legal concepts: "),
        t(
          "Terms like 'reasonable' and 'good faith' start as variables and incrementally grow into precedent-shaped decision trees — treating formalizations as living code maintained over time rather than a one-shot artifact."
        ),
      ]
    ),
    h(3, "7. Open Q&A — Sujay Jayakar (Anthropic, Rattle Co-Creator)"),
    p(
      b("Links: "),
      lnk("anthropics/rattle", "https://github.com/anthropics/rattle"),
      t(" · "),
      lnk("github.com/sujayakar", "https://github.com/sujayakar")
    ),
    q(
      t(
        "\"Formal methods can prove that your code is 100% correct with respect to the wrong spec. Spend a lot of time reading the specs — 'vibe-speccing' is not a recipe for great results yet.\""
      )
    ),
    ul(
      [
        b("Status & DevEx: "),
        t(
          "Built by a 3-person team (Applied Formal Methods at Anthropic) and released early as a research preview — framed like the artifact accompanying an academic paper. Building from source currently takes 4–6 hours and dozens of GBs of disk, and DevEx is actively being worked on. When Saad asked about official macOS ARM64 support and offered to align his community port, Sujay was enthusiastic about staying in touch and teased 'stay tuned.'"
        ),
      ],
      [
        b("Why a new language instead of layering on Rust/LLVM: "),
        t(
          "Avoiding backwards-compatibility baggage makes formal modeling an order of magnitude cleaner. In C/Rust/LLVM, one-past-the-end pointers and exposed provenance force 'angelic non-determinism' when casting an integer back to a pointer; Rattle simply requires proving which allocation you're returning to."
        ),
      ],
      [
        b("Compositionality & scale: "),
        t(
          "Instead of grinding on a monolithic binary, Rattle verifies each function against an architecture-independent MIR with no UB, lowers per-function proofs through a verified compiler to x86-64, and stitches them together at link time. Opacity, incrementality, and distributed Bazel builds are designed so recheck cost scales with the size of a change, not the whole repo."
        ),
      ],
      [
        b("Targets & spec-to-implementation decoupling: "),
        t(
          "Targets systems code (kernels, JITs, language runtimes, verified compilers) with memory safety out of the box. Separates mathematical specs from optimized implementations — from a ray tracer refining the rendering equation down to SIMD/multithreaded floats, to proving Carmack's fast inverse square root bit-hack accurate within ~1 part in 500 across f32. IEEE 754 f32/f64 supports both deterministic NaN-free proofs and opt-in NaN nondeterminism for speed; inline assembly is available (some AVX-512 models missed the initial release)."
        ),
      ],
      [
        b("Honest weaknesses & community call to action: "),
        t(
          "Contract readability in AnTT remains tough for non-experts, and execution quality / industry-wide security impact by 2027 are the real bar (open-sourced chip semantics are meant to help Rust and other languages too). Sujay's challenge: pick a domain you know best, try proving properties you'd normally unit- or property-test, and report every paper cut on GitHub or X."
        ),
      ]
    ),
    h(2, "On Deck for Meeting #2 — Speaker Shortlist"),
    ul(
      [
        b("Robert Schwentker (Sandbox Labs): "),
        lnk(
          "Agent Heist Rattle",
          "https://github.com/schwentker/agent-heist-rattle"
        ),
        t(" ("),
        lnk("@schwentker", "https://github.com/schwentker"),
        t(
          ") — 'The proof passed & that vault still got robbed.' Two small vault gates in Rattle where omitting the fee from the spec lets the proof pass while $10.01 drains from a $10.00 vault — demoing the robbery, the fix, and lessons learned about writing specs."
        ),
      ],
      [
        b("Sean Smith (Toolkit): "),
        lnk("@seanwessmith", "https://github.com/seanwessmith"),
        t(
          " — Formal verification as a solution to the AI code review bottleneck."
        ),
      ],
      [
        b("Rob Jellinghaus: "),
        lnk("@RobJellinghaus", "https://github.com/RobJellinghaus"),
        t(" — Specification as extensible conceptual interface."),
      ],
      [
        b("Ayush Kumar (Cloudflare, remote): "),
        lnk("@COLONAYUSH", "https://github.com/COLONAYUSH"),
        t(" — Verified and deterministic gates for agent-generated code."),
      ],
      [
        b("Yacine El Haddad (CNRS & Inria): "),
        lnk("@elhaddadyacine", "https://github.com/elhaddadyacine"),
        t(" — Proof search and reconstruction in Rattle."),
      ],
      [
        b("Carmen Lok (Meta / Red Hat vLLM maintainer): "),
        lnk("@carmenlok", "https://github.com/carmenlok"),
        t(" — Invariants on systems code in SIMD kernels."),
      ],
      [
        b("More topics & follow-ups: "),
        t("Elias Federl (Rattle in Rust simulation harnesses), "),
        lnk("Dylan Rosario", "https://github.com/soltrinox"),
        t(
          " (information-theoretic proofs), plus updates from Ari Lerner (mvm), Saad Fikri (rattle-mac / proof coverage), and Luke Curley (Rind)."
        ),
      ]
    ),
    p(
      it(
        "Want a 10-minute slot at Rattle R&D Meeting #2? Submit your project on "
      ),
      lnk("rattle.skin", "https://rattle.skin"),
      it(" or watch "),
      lnk("events.rattle.skin", "https://events.rattle.skin"),
      it(" for the next date.")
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
      APPLICATION_QUESTIONS.map((question) =>
        db
          .insert(eventQuestions)
          .values({ ...question, eventId: ev.id })
          .onConflictDoUpdate({
            set: {
              label: question.label,
              order: question.order,
              required: question.required,
              type: question.type,
            },
            target: eventQuestions.id,
          })
      )
    );
  }

  console.log(
    "Synced Rattle Research & Development Meeting (/e/rattle-rd-01) with expanded recap, quotes, links, and Meeting #2 shortlist."
  );
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(0);
  });
