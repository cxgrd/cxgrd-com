import Image from "next/image";
import { Footer } from "@/components/Footer";

import type { Metadata } from 'next';
import { SolutionsNav } from "@/components/solutionNav";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.cxgrd.com"),
  title: 'Changelog - CXGRD',
  description: 'Stay up to date with the latest changes and improvements to CXGRD.',
  alternates: {
    canonical: "/changelog",
  },
  openGraph: {
    url: "/changelog",
    title: 'Changelog - CXGRD',
    description: 'Stay up to date with the latest changes and improvements to CXGRD.',
    type: 'website',
    images: '/Homepage.png',
  },
};

function renderRichText(text: string) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}


const releases = [
  {
    version: "v1.3.1",
    date: "December 26, 2026",
    badge: "latest",
    badgeColor: "emerald",
    changes: [
      { type: "fixed", text: "Fixed blast radius analysis result for transitive dependencies" }
    ],
  },
  {
    version: "v1.3.0",
    date: "December 25, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "new", text: "Extended compiler check support to javascript and java " }
    ],
  },
  {
    version: "v1.2.2",
    date: "December 21, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "Another possible cannonical URL issue in schemas" },
      { type: "improved", text: "Replaced static dashboard with authenticated endpoint" },
      { type: "new", text: "Added setup callback to verify state and current membership" }
    ],
  },
  {
    version: "v1.2.1",
    date: "December 20, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "Only owner can assign roles now" },
      { type: "new", text: "Added CLI poll token for auth login flow" },
    ],
  },
  {
    version: "v1.2.0",
    date: "December 18, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "Made postCiCheckResult an awaited request with timeout and idempotency" },
      { type: "fixed", text: "made getMergePolicyByRepo obsolete and associated installationId and teamId"}
      
    ],
  },
  {
    version: "v1.1.9",
    date: "December 16, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "new", text: "Added json schemas for check, scan and input" },
    ],
  },
  {
    version: "v1.1.7",
    date: "December 15, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "new", text: "Added cli options base, head and changed for check command" },
      { type: "new", text: "Added merge base detection" },
      { type: "improved", text: "updated CI changed-file and git ref handling" },
    ],
  },
  {
    version: "v1.1.3",
    date: "November 14, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "walkDir catch block which returned success even after scanning 0 files" },
      { type: "improved", text: "Error handling in FileScanner" },
    ],
  },
  {
    version: "v1.1.1",
    date: "October 10, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "Modified openBrowser method to check url protocols" },
      { type: "improved", text: "Dependencies updated" },
    ],
  },
  {
    version: "v1.1.0",
    date: "October 4, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "new", text: "The prompt command now uses a custom deterministic prompt generation engine, which does not require any API key for a LLM" },
    ],
  },
  {
    version: "v1.0.0",
    date: "August 30, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "Whats_new", text: "**CXGRD Actions**: The action performs these steps in the repository workspace:\n- Installs the repository's dependencies.\n- Installs the CXGRD CLI globally.\n- Builds or refreshes the dependency graph with `cxgrd scan`.\n- Runs `cxgrd check --json`. \n- Creates or updates a pull request comment with the risk level and affected files." },
      { type: "Whats_stable", text: "**Core commands**: The four commands `scan`, `input`, `prompt` and `check`\n **`--json` flag**: `scan`, `input` and `check` support `--json` flag for Actions script\n **Policy Enforcement**: Merge policy enforcements and team dashboard have been improved with UI/UX fixed\n **CI Token**: CI tokens now stay valid for a month, reducing how often users need to revoke and reissue them"},
      { type: "bug_fix", text: "**GitHookManager**: The batScript and hookScript methods had wrong commands for retrieving git diffs, which are fixed now"}

    ],
  },
  {
    version: "v0.1.44",
    date: "August 19, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "fixed init-hooks echo command" }
    ],
  },
  {
    version: "v0.1.42",
    date: "August 15, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "improved", text: "improved error handling in commands' source files" },
      { type: "new" , text: "new --json flag for check , scan and input commands to output results in JSON format" },
      { type: "new", text: "switched to gpt-oss-120b because llama-3.3-70b-versatile is deprecated" }
    ],
  },
  {
    version: "v0.1.37",
    date: "August 2, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "improved", text: "removed broken files filter from getGitStatus" },
    ],
  },
  {
    version: "v0.1.36",
    date: "July 6, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "improved", text: "Added route to delete cookie when user logs out" },
      { type: "improved", text: "Github callback now sets cookie after CLI auth" },
      { type: "new", text: "Added FAQ page and Demo video" },
      { type: "new", text: "Added new docs page for Deterministic Analysis vs. AI Agents and merge policies" },
      { type: "new", text: "Added Solutions pages " },
    ],
  },
  {
    version: "v0.1.33",
    date: "July 2, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "Documentation updated with clearer examples and explanations for all tiers" },
      { type: "improved", text: "Landing page UI improved to give clear distinction between other AI tools and CXGRD" },
      { type: "fixed", text: "added guard for null values in team creation" },
    ],
  },
  {
    version: "v0.1.30",
    date: "June 29, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "improved", text: "`check --ci` command improved, pushes PR statuses to GitHub" },
      { type: "new", text: "github-installation route added to fetch github details for dashboard" },
      { type: "breaking", text: "docs need to be updated to reflect new changes in check command and github-installation route" },
    ],
  },
  {
    version: "v0.1.23",
    date: "June 28, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "improved", text: "config command now provides clearer feedback and options" },
      { type: "improved", text: "Documentation updated with clearer examples and explanations" },
      { type: "new", text: "added billing page "}
    ],
  },
  {
    version: "v0.1.22",
    date: "June 17, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "new", text: "--ci flag for check command" },
      { type: "new", text: "github webhook, ci-check and merge policies routes implemented" },
    ],
  },
  {
    version: "v0.1.21",
    date: "June 16, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "improved", text: "improved input command's results" },
      { type: "new", text: "team dashboard UI built and supabase realtime subscriptions implemented" },
    ],
  },
  {
    version: "v0.1.20",
    date: "June 15, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "improved", text: "scan command now posts health snapshots and audit events" },
      { type: "new", text: "team dashboard UI built" },
    ],
  },
  {
    version: "v0.1.19",
    date: "June 14, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "new", text: "shared dep graph sync (POST /teams/:id/graph/sync) route created" },
      { type: "new", text: "pushgraph(), pullgraph() and fetchOrgPolicy() functions implemented in CLI" },
    ],
  },
  {
    version: "v0.1.17",
    date: "June 13, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "new", text: "Started work on Team tier" },
      { type: "new", text: "team_member and role schemas , role based /check middleware and --team flag for scan command" },
    ],
  },
  {
    version: "v0.1.16",
    date: "June 7, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "improved", text: "Blast radius calculation now normalizes Python dot-notation imports (e.g. app.oauth) to file paths, fixing 0-affected-files false negatives" },
      { type: "improved", text: "Symbol extraction now catches class methods and async functions, not just top-level definitions" },
      { type: "improved", text: "Reverse dependency graph rebuilt to correctly traverse transitive impact chains" },
    ],
  },
  {
    version: "v0.1.14",
    date: "June 7, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "cxgrd input command fixed — symbol matching now uses whole-token matching instead of substring matching, eliminating false positives" },
      { type: "fixed", text: "Input command now searches symbols.json for function and class names mentioned in the change description" },
    ],
  },
  {
    version: "v0.1.12",
    date: "June 6, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "Authorization header now sent as x-cxgrd-token fallback to bypass reverse proxy stripping on cloud deployments" },
      { type: "fixed", text: "cxgrd prompt now correctly reaches the cloud API endpoint in production" },
    ],
  },
  {
    version: "v0.1.10",
    date: "June 6, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "Resolved 401 Unauthorized errors on cxgrd prompt — token verification now works correctly on the server" },
      { type: "improved", text: "Auth token TTL increased to 30 days — users no longer need to re-login frequently" },
    ],
  },
  {
    version: "v0.1.5",
    date: "June 5, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "LLM cloud API correctly configured — cxgrd prompt now calls Groq via server endpoint instead of requiring a local API key" },
      { type: "fixed", text: "CLI auth login polling fixed — session was not being registered before polling began, causing immediate timeout" },
    ],
  },
  {
    version: "v0.1.3",
    date: "June 5, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "GitHub OAuth redirect URI errors resolved — callback URL now correctly configured for production" },
      { type: "fixed", text: "cxgrd auth login flow stabilized end to end" },
    ],
  },
  {
    version: "v0.1.2",
    date: "June 4, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "Switched module system from ESM to CommonJS — resolved ERR_MODULE_NOT_FOUND errors after global install" },
      { type: "fixed", text: "import.meta.url removed from env.ts — incompatible with CommonJS target" },
    ],
  },
  {
    version: "v0.1.1",
    date: "June 4, 2026",
    badge: null,
    badgeColor: null,
    changes: [
      { type: "fixed", text: "First npm publish — dist/ folder now correctly included in the published package" },
      { type: "fixed", text: "prepublishOnly script added to auto-build before publish" },
    ],
  },
  {
    version: "v0.1.0",
    date: "June 3, 2026",
    badge: "initial release",
    badgeColor: "blue",
    changes: [
      { type: "new", text: "cxgrd scan — AST dependency graph written to .cg/ with symbols, arch layers, and repo memory" },
      { type: "new", text: "cxgrd input — blast radius analysis with affected file detection and risk scoring" },
      { type: "new", text: "cxgrd prompt — architecture-aware AI prompt generation via cloud API (Pro)" },
      { type: "new", text: "cxgrd check — compiler-backed diff verification for AI-generated code" },
      { type: "new", text: "cxgrd auth login — GitHub OAuth with JWT, plan gating, 30-day sessions" },
      { type: "new", text: "Free plan: 50 audits/month. Pro plan: unlimited audits + prompt enrichment" },
      { type: "new", text: "Dodo Payments integration for Pro upgrades with webhook-confirmed plan updates" },
      { type: "new", text: "Published to npm as cxgrd — install with npm install -g cxgrd" },
    ],
  },
];

const typeConfig = {
  new: { label: "New", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  improved: { label: "Improved", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  fixed: { label: "Fixed", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  breaking: { label: "Breaking", color: "text-red-400 bg-red-500/10 border-red-500/20" },
  // these three are for major releases
  Whats_new: { label: "What's new", color: "text-green-400 bg-white-500/10 border-white-500/20"},
  Whats_stable: { label: "What's stable", color: "text-green-400 bg-white-500/10 border-white-500/20"},
  bug_fix: { label: "Bug fixes", color: "text-green-400 bg-white-500/10 border-white-500/20"}
} as const;

export default function ChangelogPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#05070f] text-slate-100">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="aurora-orb aurora-orb--one"></div>
        <div className="aurora-orb aurora-orb--two"></div>
        <div className="grid-overlay"></div>
      </div>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#05070f]/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <a href="/" className="inline-flex items-center gap-3">
            <Image src="/cxgrdlogo.png" alt="cxgrd" width={36} height={36} className="rounded-lg" priority />
            <div className="flex flex-col leading-none">
              <span className="text-base font-semibold tracking-tight text-white">cxgrd</span>
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-blue-200/80">AI Context Guardrail</span>
            </div>
          </a>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="/#how-it-works" className="transition-colors hover:text-white">How it works</a>
            <a href="/pricing" className="font-medium transition-colors hover:text-white">Pricing</a>
            <a href="https://docs.cxgrd.com" className="transition-colors hover:text-white" target="_blank" rel="noopener noreferrer">
              Docs
            </a>
            <SolutionsNav />
            <a href="/faq" className="font-medium transition-colors hover:text-white">FAQs</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 pb-24 pt-14 sm:pt-20">
        <div className="mb-16 text-center">
          <h1 className="text-4xl font-semibold sm:text-6xl animated-gradient-text bg-gradient-to-r from-blue-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">Changelog</h1>
          <p className="mt-4 text-slate-400">Every release, every fix. The full history of cxgrd.</p>
        </div>

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-0 top-0 h-full w-px bg-gradient-to-b from-blue-500/40 via-slate-700/40 to-transparent" />

          <div className="space-y-12 pl-8">
            {releases.map((release, i) => (
              <article key={release.version} className="relative">
                {/* Timeline dot */}
                <div className={`absolute -left-[2.15rem] top-1.5 h-3 w-3 rounded-full border-2 ${i === 0 ? 'border-emerald-400 bg-emerald-400/30' : 'border-slate-600 bg-slate-800'}`} />

                <div className="glass-surface rounded-2xl p-6">
                  {/* Header */}
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <span className="font-mono text-lg font-semibold text-white">{release.version}</span>
                    {release.badge && (
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        release.badgeColor === 'emerald'
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                          : 'border-blue-500/30 bg-blue-500/10 text-blue-400'
                      }`}>
                        {release.badge}
                      </span>
                    )}
                    <span className="ml-auto text-xs text-slate-500">{release.date}</span>
                  </div>

                  {/* Changes */}
                  <ul className="space-y-3">
                    {release.changes.map((change, j) => {
                      const config = typeConfig[change.type as keyof typeof typeConfig];
                      return (
                        <li key={j} className="flex items-start gap-3">
                          <span className={`mt-0.5 shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${config.color}`}>
                            {config.label}
                          </span>
                          <span className="text-sm leading-relaxed text-slate-300 whitespace-pre-line">{renderRichText(change.text)}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-16 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-6 text-center">
          <p className="text-sm text-slate-300">
            Want to follow along?{" "}
            <a href="https://github.com/cxgrd/cli" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 transition-colors">
              Star the project on GitHub
            </a>{" "}
            for release updates.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
