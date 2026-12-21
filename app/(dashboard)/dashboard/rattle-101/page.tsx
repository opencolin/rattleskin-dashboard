import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Rattle 101" };

const upstream = "https://github.com/anthropics/rattle/blob/main";
const upstreamTree = "https://github.com/anthropics/rattle/tree/main";
const guide = `${upstream}/rattle/docs/GUIDE.md`;

const outline = [
  ["quickstart", "00", "Quickstart"],
  ["mental-model", "01", "Rust + AnTT"],
  ["dialects", "02", "Dialects & operators"],
  ["contracts", "03", "Contracts"],
  ["proofs", "04", "Proof goals"],
  ["invariants", "05", "Invariants & models"],
  ["workflow", "06", "Loops & workflow"],
  ["exercises", "07", "Exercises"],
  ["next-reads", "08", "Next reads"],
] as const;

const contracts = [
  [
    "requires { P }",
    "Each verified caller must establish P. No runtime check is inserted.",
  ],
  [
    "ensures { Q }",
    "The callee must establish Q if it returns. Refer to the returned value as result.",
  ],
  [
    "#[never_panics]",
    "The function cannot panic, but it may fail to terminate.",
  ],
  [
    "#[total]",
    "The function cannot panic and must terminate if no thread is starved. It cannot do I/O.",
  ],
  [
    "#[unconfined]",
    "The function may exit the process and perform arbitrary I/O, such as printing.",
  ],
] as const;

const readings = [
  {
    description:
      "The source for this course, with more examples of dialects, contracts, and proofs.",
    href: guide,
    title: "Rattle Language Guide",
  },
  {
    description:
      "Look up precise contract rules, supported operators, and worked loop proofs.",
    href: `${upstream}/rattle/docs/REFERENCE.md`,
    title: "Rattle Reference",
  },
  {
    description:
      "Learn how to read goals, construct proofs, and use tactics in AnTT.",
    href: `${upstream}/antt/docs/primer.md`,
    title: "AnTT Primer",
  },
  {
    description:
      "Understand the trusted components, limits, and assumptions behind a verdict.",
    href: `${upstream}/rattle/docs/THREAT_MODEL.md`,
    title: "Rattle Threat Model",
  },
] as const;

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted px-1 py-0.5 text-foreground">
      {children}
    </code>
  );
}

function CodeBlock({ label, children }: { label: string; children: string }) {
  return (
    <div className="min-w-0 rounded-lg border bg-muted/30">
      <p className="border-b px-3 py-2 font-mono text-muted-foreground text-xs">
        {label}
      </p>
      <pre className="overflow-x-auto p-3 font-mono text-foreground text-xs leading-relaxed sm:p-4 sm:text-sm">
        <code>{children}</code>
      </pre>
    </div>
  );
}

function CourseSection({
  entry,
  title,
  children,
}: {
  entry: (typeof outline)[number];
  title: string;
  children: ReactNode;
}) {
  const [id, number] = entry;
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="scroll-mt-6 border-t pt-7"
      id={id}
    >
      <h2
        className="flex items-baseline gap-3 font-semibold text-xl tracking-tight sm:text-2xl"
        id={`${id}-title`}
      >
        <span
          aria-hidden="true"
          className="font-mono text-muted-foreground text-xs"
        >
          {number}
        </span>
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-muted-foreground text-sm leading-relaxed sm:text-base">
        {children}
      </div>
    </section>
  );
}

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
      href={href}
    >
      {children}
    </Link>
  );
}

function Exercise({
  number,
  title,
  children,
  hint,
}: {
  number: string;
  title: string;
  children: ReactNode;
  hint: ReactNode;
}) {
  return (
    <div className="space-y-3 py-4 first:pt-0 last:pb-0">
      <h3 className="flex items-baseline gap-3 font-semibold text-base text-foreground">
        <span
          aria-hidden="true"
          className="font-mono text-muted-foreground text-xs"
        >
          {number}
        </span>
        {title}
      </h3>
      {children}
      <details className="group rounded-lg border bg-muted/30">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-3 py-2 font-medium text-foreground text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          Show hint{" "}
          <ChevronDown
            aria-hidden="true"
            className="size-4 group-open:rotate-180 motion-safe:transition-transform"
          />
        </summary>
        <div className="border-t px-3 py-2 text-sm">{hint}</div>
      </details>
    </div>
  );
}

export default function Rattle101Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="space-y-4 pb-1">
        <p className="font-mono text-muted-foreground text-xs uppercase tracking-widest">
          Course / Foundations
        </p>
        <h1 className="font-normal font-serif text-4xl tracking-tight sm:text-5xl">
          Rattle 101
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground leading-relaxed sm:text-lg">
          Write Rust-like code, give it a contract, and prove it in AnTT. Start
          by running a small program, then learn to turn a compiler goal into a
          proof.
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button asChild variant="outline">
            <Link href="#quickstart">
              Start the quickstart{" "}
              <ArrowDown aria-hidden="true" className="size-4" />
            </Link>
          </Button>
          <p className="font-mono text-muted-foreground text-xs">
            6 modules · 4 exercises
          </p>
        </div>
      </header>

      <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-12">
        <nav
          aria-labelledby="course-outline"
          className="self-start rounded-lg border bg-muted/30 p-3 xl:sticky xl:top-6 xl:col-start-2 xl:row-start-1"
        >
          <h2
            className="px-2 py-1 font-mono text-muted-foreground text-xs uppercase tracking-widest"
            id="course-outline"
          >
            On this page
          </h2>
          <ol className="mt-1 grid grid-cols-2 gap-0.5 xl:grid-cols-1">
            {outline.map(([id, number, title]) => (
              <li key={id}>
                <Link
                  className="flex items-baseline gap-2 rounded-md px-2 py-2 text-foreground text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                  href={`#${id}`}
                >
                  <span
                    aria-hidden="true"
                    className="font-mono text-muted-foreground text-xs"
                  >
                    {number}
                  </span>
                  {title}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <article className="min-w-0 space-y-8 xl:col-start-1 xl:row-start-1">
          <CourseSection entry={outline[0]} title="5-minute quickstart">
            <p>
              Budget five minutes for a first run{" "}
              <strong className="font-medium text-foreground">
                once your toolchain is installed
              </strong>
              . You only need basic familiarity with Rust syntax and a terminal.
              Use trusted code: Rattle is an unaudited research preview, not a
              production verifier.
            </p>
            <div className="grid min-w-0 gap-4 lg:grid-cols-2">
              <div className="min-w-0 space-y-3">
                <h3 className="font-semibold text-base text-foreground">
                  Apple Silicon macOS
                </h3>
                <p className="text-sm">
                  With Homebrew and Xcode Command Line Tools, install the
                  community{" "}
                  <SourceLink href="https://github.com/saadfikri/rattle-mac">
                    rattle-mac
                  </SourceLink>{" "}
                  port and run its bundled example.
                </p>
                <CodeBlock label="macOS terminal">{`brew install saadfikri/tap/rattle-mac
rattle-mac doctor
rattle-mac run "$HOME/.rattle-mac/examples/hello.rt"`}</CodeBlock>
                <p className="text-sm">
                  This runs a native ARM64 build, not a formally verified build.
                  Use x86-64 Linux for the proof exercises.
                </p>
              </div>
              <div className="min-w-0 space-y-3">
                <h3 className="font-semibold text-base text-foreground">
                  Docker or x86-64 Linux
                </h3>
                <p className="text-sm">
                  Follow the community{" "}
                  <SourceLink href="https://github.com/burkestar/rattle-docker#before-you-start">
                    Docker setup
                  </SourceLink>{" "}
                  for a prebuilt toolchain and open <Code>rattlec shell</Code>,
                  or follow the{" "}
                  <SourceLink
                    href={`${upstream}/rattle/README.md#building-from-source`}
                  >
                    upstream build instructions
                  </SourceLink>{" "}
                  on Linux.
                </p>
                <CodeBlock label="Inside rattlec shell, or native Linux">{`cd ~/rattle/rattle  # or your checkout's rattle/ directory
echo hello | bazel run //tests/programs/cat`}</CodeBlock>
                <p className="text-sm">
                  Bazel verifies and runs the upstream example. Its output
                  echoes <Code>hello</Code>. The first build or Docker download
                  can take longer than five minutes.
                </p>
              </div>
            </div>
          </CourseSection>

          <CourseSection
            entry={outline[1]}
            title="The mental model: Rust + AnTT"
          >
            <p>
              Rattle keeps familiar Rust ownership, borrowing, traits, and
              pattern matching. Where the type checker cannot establish that an
              operation is safe, Rattle generates a proof goal. You can use the
              same mechanism to prove that code meets a specification. AnTT is
              the language and proof checker used to express and check those
              claims.
            </p>
            <CodeBlock label="A typical Rattle crate">{`BUILD.bazel         # rattle_binary or rattle_library
src/main.rt         # executable and its contracts (or src/lib.rt)
specs/Lib.antt      # mathematical definitions used in contracts
proofs/Lib.antt     # proofs and, optionally, a default tactic
proofs/Invariants.antt  # loop invariants and termination measures`}</CodeBlock>
            <p>
              To find out what a crate promises, read the contracts in{" "}
              <Code>src/</Code>, their definitions in <Code>specs/</Code>, and
              the rules in <Code>BUILD.bazel</Code>. Proofs explain why those
              promises hold; they don&apos;t run in the executable.
            </p>
          </CourseSection>

          <CourseSection
            entry={outline[2]}
            title="Two dialects and operator proof obligations"
          >
            <p>
              The{" "}
              <strong className="font-medium text-foreground">
                Rust dialect
              </strong>{" "}
              (<Code>#![dialect(Rust)]</Code> or a <Code>.rs</Code> file) uses
              panicking checks for overflow and out-of-bounds indexing. You can
              start without explicit contracts, but safety alone does not imply
              correct output, termination, or freedom from panics.
            </p>
            <p>
              In{" "}
              <strong className="font-medium text-foreground">
                plain Rattle
              </strong>
              , ordinary operators generate proof obligations instead of relying
              on those runtime checks. The two dialects can call one another.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <Code>a + b</Code> requires the sum to fit; use{" "}
                <Code>wrapping_add</Code> if wraparound is intentional.
              </li>
              <li>
                <Code>a / b</Code> requires a nonzero divisor and a quotient
                that fits.
              </li>
              <li>
                <Code>items[i]</Code> requires an in-bounds index. Shifts need a
                valid shift count, and numeric casts require the result to fit.
              </li>
            </ul>
          </CourseSection>

          <CourseSection
            entry={outline[3]}
            title="Contracts: what callers owe and what callees promise"
          >
            <dl className="divide-y rounded-lg border">
              {contracts.map(([syntax, meaning]) => (
                <div
                  className="grid gap-1 px-3 py-3 sm:grid-cols-[10rem_1fr] sm:gap-3"
                  key={syntax}
                >
                  <dt>
                    <Code>{syntax}</Code>
                  </dt>
                  <dd>{meaning}</dd>
                </div>
              ))}
            </dl>
            <p>
              Contracts use mathematical values: a <Code>u8</Code> is a natural
              number (<Code>ℕ</Code>) and a slice is seen as a list. Read{" "}
              <Code>≡</Code> as equals, <Code>×</Code> as and, <Code>⊎</Code> as
              or, and <Code>→</Code> as implication between propositions (or a
              function arrow between types).
            </p>
            <p>
              A shared reference <Code>x: &amp;T</Code> exposes{" "}
              <Code>x.now</Code>. A mutable reference <Code>x: &amp;mut T</Code>{" "}
              exposes <Code>x.old</Code> before the call and <Code>x.new</Code>{" "}
              when the borrow ends. For example, a vector append can promise{" "}
              <Code>self.new ≡ self.old ++ [ value ]</Code>.
            </p>
            <CodeBlock label="src/lib.rt · max from the upstream guide">{`#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}`}</CodeBlock>
            <CodeBlock label="specs/Lib.antt · a mathematical definition">{`from Prim.Native.Nat use ℕ
from native.Bool use ltb
from std.Bool use cond

abbrev pub larger : ℕ → ℕ → ℕ
larger x y = cond (ltb x y) y x`}</CodeBlock>
          </CourseSection>

          <CourseSection
            entry={outline[4]}
            title="Discharging proof goals in AnTT"
          >
            <p>
              The compiler generates a <Code>needs</Code> record for a function:
              one field per proof goal. Each goal comes with the facts available
              at that program point. For <Code>max</Code>,<Code>elim</Code>{" "}
              splits on the known branch, and <Code>grind_qf</Code> tries to
              prove the equality from branch facts and arithmetic.
            </p>
            <CodeBlock label="proofs/Lib.antt · the upstream max proof (crate a)">{`from RattleGenerated.Prelude use ThisTarget
mod proofs ⦃this_target : ThisTarget⦄ where

use Rattle.a.crate.needs as needs
from std.Logic use inl, inr

pub max {𝓁} : needs.max-needs {𝓁}
max = record {
  returns = λ known. elim known.if-x-y.branch [
    inl way ↦ grind_qf | inr way ↦ grind_qf
  ];
}`}</CodeBlock>
            <p>
              Use <Code>?</Code> in an unfinished AnTT proof to inspect the
              expected type and hypotheses. Try the library&apos;s{" "}
              <Code>default_tactic</Code> for routine goals. If several goals
              share an intermediate fact, add <Code>prove!</Code> in the Rattle
              body: it introduces a proof goal and makes that fact available to
              later goals without doing any runtime work.
            </p>
            <CodeBlock label="proofs/Lib.antt · default tactic export">
              {
                "pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic"
              }
            </CodeBlock>
            <CodeBlock label="Inside a Rattle function with a: u8 and b: u8">{`let (left, right) = (a / 2, b / 2);
prove! { left + right < 256 };
left + right`}</CodeBlock>
            <p>
              This makes the bound available for the final addition. The proof
              of the bound is still required.
            </p>
          </CourseSection>

          <CourseSection
            entry={outline[5]}
            title="Type invariants and mathematical models"
          >
            <p>
              An invariant is a fact that verified code must preserve when it
              constructs or updates a value. Declare it in a <Code>ghost</Code>{" "}
              field, which only exists in proofs. A <Code>Model</Code> describes
              how contracts see the value. It can expose a simple number instead
              of a struct&apos;s runtime representation.
            </p>
            <CodeBlock label="src/lib.rt · Even from the upstream guide">{`use std::marker::Model;

#[derive(Drop)]
pub struct Even {
    n: u8,
    ghost even: { n % 2 ≡ 0 },
}

impl Model for Even {
    ghost Value = { ℕ };
    ghost Even = { λ n. n };
}

impl Even {
    #[total]
    pub fn new() -> Even
        ensures { result ≡ 0 }
    {
        Even { n: 0 }
    }
}`}</CodeBlock>
            <p>
              The constructor must prove that <Code>0</Code> is even. Its
              postcondition can compare <Code>result</Code> directly with{" "}
              <Code>0</Code> because the model maps <Code>Even</Code> to a
              natural number.
            </p>
          </CourseSection>

          <CourseSection
            entry={outline[6]}
            title="Loops, axioms, and the verification workflow"
          >
            <p>
              Put loop invariants in <Code>proofs/Invariants.antt</Code>. For a
              counting loop, describe how the count so far and the elements left
              to process add up to the final answer. When termination needs a
              proof, give it a nonnegative measure that strictly decreases, such
              as the number of elements left.
            </p>
            <p>
              An axiom is an assumption, not a proven lemma. None are allowed by
              default. If a crate opts into an axiom in Bazel (for example,
              excluded middle), its dependents must explicitly allow it too. The
              verification verdict lists the axioms used. A build with proofs
              disabled is not a verification result.
            </p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                Write the contract first and use{" "}
                <Code>{"bazel run //PACKAGE:NAME.dev"}</Code> to surface open
                goals. Add <Code>-- --only PREFIX</Code> to focus on one
                function.
              </li>
              <li>
                Give your coding agent the upstream{" "}
                <SourceLink href={`${upstreamTree}/skills`}>
                  Rattle and AnTT skills
                </SourceLink>
                , the intended contract, and the exact goal and hypotheses from
                the compiler.
              </li>
              <li>
                Ask for the smallest change that proves the original claim.
                Improve an invariant or prove a lemma instead of hiding a hole,
                weakening the postcondition, or adding assumptions.
              </li>
              <li>
                Finish with a normal <Code>{"bazel build //PACKAGE:NAME"}</Code>{" "}
                and check which assumptions are reported. The <Code>.dev</Code>{" "}
                target is for feedback, not the final verdict.
              </li>
            </ol>
          </CourseSection>

          <CourseSection entry={outline[7]} title="Hands-on exercises">
            <p>
              Work through these on the proof-capable toolchain. Use the{" "}
              <SourceLink href={`${upstreamTree}/rattle/tests/outside`}>
                upstream standalone crate example
              </SourceLink>{" "}
              for the Bazel setup. For the first three exercises, finish with a
              regular proved build.
            </p>
            <div className="divide-y">
              <Exercise
                hint={
                  <>
                    Split each input into its half and its remainder. Add the
                    halves, then add half the sum of the remainders. Prove that
                    each intermediate sum fits a <Code>u8</Code>.
                  </>
                }
                number="01"
                title="Safe Average: midpoint"
              >
                <p>
                  Implement <Code>midpoint(a: u8, b: u8) -&gt; u8</Code> so it
                  returns the floor of the mathematical average for every pair.
                  Start with this version and inspect the open overflow goal:
                </p>
                <CodeBlock label="src/lib.rt · intentionally unproved starter">{`#[total]
pub fn midpoint(a: u8, b: u8) -> u8
    ensures { result ≡ (a + b) / 2 }
{
    (a + b) / 2
}`}</CodeBlock>
                <p>
                  Check that <Code>midpoint(255, 255)</Code> gives{" "}
                  <Code>255</Code> and <Code>midpoint(1, 2)</Code> gives{" "}
                  <Code>1</Code>.
                </p>
              </Exercise>
              <Exercise
                hint={
                  <>
                    Use <Code>requires {"{ 0 < length items.now }"}</Code>. If
                    callers cannot establish it, return an <Code>Option</Code>{" "}
                    from a separate function that checks for an empty slice.
                  </>
                }
                number="02"
                title="Non-Empty Slice: first"
              >
                <p>
                  Write <Code>first(items: &amp;[u8]) -&gt; u8</Code> with a
                  body of <Code>items[0]</Code>. Add a precondition that lets
                  the compiler prove indexing is safe. Try calling it with a
                  known nonempty slice and then with an empty one: the latter
                  should fail at the verified call site.
                </p>
              </Exercise>
              <Exercise
                hint={
                  <>
                    Adapt <Code>Even</Code> from module 5. Keep the stored field
                    private, turn the bound into a <Code>ghost</Code> field, and
                    use <Code>ghost Value = {"{ ℕ }"}</Code> to expose a number
                    in contracts.
                  </>
                }
                number="03"
                title="Bounded Percent: ghost invariant and Model"
              >
                <p>
                  Define a <Code>Percent</Code> with a private <Code>u8</Code>{" "}
                  field and an invariant that it is at most <Code>100</Code>.
                  Give it a model and a total constructor that requires the
                  bound and ensures that the modeled result equals the input.
                  Check that verified callers can construct <Code>100</Code>,
                  but not <Code>101</Code>.
                </p>
              </Exercise>
              <Exercise
                hint={
                  <>
                    In rounding, start with the specification and then locate
                    the code for values near a tie. In chunks, find where the
                    postcondition for each worker is carried through the join:
                    the example verifies results, not termination.
                  </>
                }
                number="04"
                title="Read two verified examples"
              >
                <p>
                  Pick one floating-point function from{" "}
                  <SourceLink
                    href={`${upstream}/rattle/examples/rounding/README.md`}
                  >
                    rounding
                  </SourceLink>{" "}
                  and trace its nearest-value guarantee from <Code>specs/</Code>{" "}
                  to <Code>proofs/</Code>. Then read{" "}
                  <SourceLink
                    href={`${upstream}/rattle/examples/chunks/README.md`}
                  >
                    chunks
                  </SourceLink>{" "}
                  and explain how <Code>number_rows</Code> proves what each
                  pixel becomes across worker threads. Write down one guarantee
                  and one limit from each example.
                </p>
              </Exercise>
            </div>
          </CourseSection>

          <CourseSection entry={outline[8]} title="Recommended next reads">
            <ul className="divide-y rounded-lg border">
              {readings.map(({ title, href, description }) => (
                <li key={title}>
                  <Link
                    className="flex items-start justify-between gap-3 rounded-md px-4 py-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                    href={href}
                  >
                    <span>
                      <span className="block font-medium text-foreground">
                        {title}
                      </span>
                      <span className="block text-sm">{description}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </CourseSection>
        </article>
      </div>
    </div>
  );
}
