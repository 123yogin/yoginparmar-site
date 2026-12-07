// All words on the site live here. Plain HTML strings, no framework.
export const SITE = {
  url: "https://yoginparmar.pages.dev",
  name: "Yogin Parmar",
  email: "yoginparmar.work@gmail.com",
  github: "https://github.com/123yogin",
};

const mail = (subject) =>
  `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`;
export { mail };

export const OFFERS = [
  {
    id: "audit",
    name: "Infra &amp; cloud bill audit",
    price: "$600",
    unit: "fixed",
    meta: "One week · written report",
    short:
      "I go through your hosting, code delivery and cloud bill, and hand you a report in plain words: what could break, what you are paying for and not using, and what to fix first.",
    incl: [
      "Your cloud bill, line by line",
      "Exposed keys, open database rules, who has access",
      "Backups: do they exist, and do they restore",
      "How code gets to production, and how it rolls back",
      "Monitoring: would you know if the app went down",
      "A fix plan, ranked by impact and effort",
    ],
    cta: "Book the audit",
    subject: "Audit enquiry",
  },
  {
    id: "sprint",
    name: "Fix sprint",
    price: "from $2,000",
    unit: "fixed",
    meta: "Two weeks · the top problems fixed",
    short:
      "We take the top problems from the audit and fix them. The scope and the price are agreed before I start, so the number never moves.",
    incl: [
      "Lock down leaked keys and loose permissions",
      "Automatic backups, with a restore that is tested",
      "Deploys that run on their own and can roll back",
      "Cut the waste in your cloud bill",
      "Uptime checks and alerts that reach a person",
      "Move off an overpriced hosting platform",
    ],
    cta: "Ask about a sprint",
    subject: "Fix sprint enquiry",
  },
  {
    id: "care",
    name: "Care plan",
    price: "$900",
    unit: "per month",
    meta: "Ongoing · someone watching the machine",
    short:
      "Once things are stable, I keep them that way. You get monitoring, updates, backups that are checked, and a person to call when something breaks.",
    incl: [
      "Monitoring and alerts, watched by me",
      "Security and dependency updates",
      "Backups checked, restores practised",
      "On-call help when something breaks",
    ],
    cta: "Ask about care",
    subject: "Care plan enquiry",
  },
];

export const SYMPTOMS = [
  ["The cloud bill keeps going up. The traffic doesn't.", "Nobody can say what half the line items are for."],
  ["We built it fast with Lovable, Cursor or Replit, and now real people use it.", "Keys sit in the frontend, database rules are wide open, and every fix breaks something else."],
  ["Every release feels like a gamble.", "Someone logs into the server by hand, and a bad migration can take the site down."],
  ["Our customers tell us the site is down before we know.", "There are backups, probably. Nobody has tried to restore one."],
  ["The developer who set it all up has moved on.", "Everything was clicked together in a console, and staging no longer matches production."],
];

export const CASES = [
  {
    slug: "clinic-platform",
    title: "A clinic platform that costs nothing to host",
    short:
      "From a basic booking prototype to a full platform for doctors and pet owners, on Oracle Cloud's free tier, with no public ports open.",
    tag: "Full-stack · DevOps · Healthcare",
    facts: [
      ["Client", "Veterinary physiotherapy clinic network, India"],
      ["Work", "Full-stack build and cloud setup"],
      ["Cloud", "Oracle Cloud, Always Free tier"],
    ],
    lede:
      "The clinic ran on an early appointment prototype with security holes. They needed a real platform for doctors and pet owners, hosted in India, with tight access and a cloud bill they could predict.",
    problem: `<p>The prototype could book appointments, and not much else. There were no pet records, no treatment history, no billing and no portal for pet owners. Logins were not verified and some credentials were exposed. The clinic wanted everything in one place, hosted in India, with strict control over who can see what, and costs that would not creep up.</p>`,
    built: [
      "A Django REST API with token logins, hashed passwords and per-record ownership checks across 17 data models: pets, scheduling, diagnostic reports, treatment plans, progress notes, billing, packages, enquiries and messaging.",
      "A React and TypeScript clinic app with 22 screens, covering the doctor side and a pet-owner portal, served next to a fast pre-rendered marketing site through one Caddy proxy.",
      "Oracle Cloud set up with Terraform on the free tier: private app subnets, no public IPs on the servers, locked-down network rules, and admin access only through a bastion.",
      "Public traffic comes in through an outbound-only Cloudflare Tunnel. Secrets live in OCI Vault and are read at runtime, so they never sit on disk or in Terraform state.",
      "A GitHub Actions pipeline that runs the tests, builds images for two chip types, scans them with Trivy, and hands a pinned release to the private server, which checks for new releases every two minutes and deploys them.",
      "Nightly database backups to append-only storage with 30-day expiry, daily disk snapshots, health checks, log shipping, signed transactional email (DKIM and SPF), and a spend alert on the whole account.",
    ],
    arch: "Users → Cloudflare (DNS, TLS, WAF) → Cloudflare Tunnel → Caddy → Django API + React app → PostgreSQL + Object Storage",
    stats: [
      ["$0", "monthly cloud bill, on free-tier resources with budget alarms"],
      ["0", "inbound public ports on the app servers"],
      ["34 / 34", "database tables covered by automated restore tests"],
    ],
    results: [
      "Clinical records, scheduling, billing and the owner portal all live: 17 models, about 40 API endpoints and 22 screens.",
      "Backups are not just taken. Restores are tested automatically across every table.",
      "Deploys are repeatable and hands-off once the pipeline passes.",
    ],
    stack: ["Python", "Django", "Django REST Framework", "React", "TypeScript", "Vite", "TanStack Query", "PostgreSQL", "Docker", "Caddy", "Terraform", "Oracle Cloud", "Cloudflare Tunnel", "GitHub Actions", "Trivy"],
  },
  {
    slug: "cricket-saas",
    title: "A cricket SaaS, from an empty repository to launch",
    short:
      "One engineer for the whole thing: the app, the hosting, the database, the pipeline and the monitoring, so the founder did not have to manage several contractors.",
    tag: "Full-stack · DevOps · Sports SaaS",
    facts: [
      ["Client", "Early-stage sports technology business"],
      ["Work", "New product build and production DevOps"],
      ["Starting point", "An idea, no code, no hosting"],
    ],
    lede:
      "The founder had an idea for a cricket SaaS product and nothing else: no code, no hosting, no pipeline. They wanted one person to build it and run it, so they could launch without juggling contractors.",
    problem: `<p>There was no codebase, no hosting and no way to ship changes. The client needed the product built from scratch and everything around it set up for production: deploys, the database, backups and monitoring. All from one engineer, so there was one person to talk to and nothing fell between the cracks.</p>`,
    built: [
      "The full-stack application, built from zero: backend, frontend and the core cricket workflows.",
      "The production hosting environment, set up from scratch.",
      "The production database, with automated schema migrations and backup routines.",
      "CI/CD pipelines that run checks, build and deploy updates with no manual server steps.",
      "Monitoring, health checks and alerts, so errors and downtime show up quickly.",
      "TLS, a reverse proxy, proper handling of secrets, and firewall rules.",
    ],
    arch: null,
    stats: null,
    results: [
      "The product went from an empty repository to a live production launch.",
      "Build, test and release run automatically, so shipping a change is routine.",
    ],
    stack: ["Docker", "CI/CD", "Monitoring and alerting", "Reverse proxy and TLS"],
  },
  {
    slug: "oci-operations",
    title: "Calm, repeatable operations on Oracle Cloud",
    short:
      "Hand-built cloud setups replaced with version-controlled infrastructure, automated releases, backups, alerts and written runbooks, without hiring a platform team.",
    tag: "Cloud infrastructure · Operations · OCI",
    facts: [
      ["Client", "Technology company"],
      ["Work", "Cloud infrastructure, DevOps and operations"],
      ["Cloud", "Oracle Cloud (OCI)"],
    ],
    lede:
      "The team needed dependable infrastructure and day-to-day operations on Oracle Cloud, but not a full platform team. Manual setups were slowing them down and drifting apart.",
    problem: `<p>The cloud had been set up by hand, and each part was done a little differently. That made deploys slow, troubleshooting harder, and every change a small risk because nobody was sure what the real configuration was.</p>`,
    built: [
      "A planned OCI layout: separate compartments, least-privilege access policies and isolated network subnets.",
      "Cloud resources written as code, so network rules, servers, storage and access policies are version-controlled and can be rebuilt the same way every time.",
      "Private networking for the servers, secure admin access, and one central place for secrets.",
      "Automated delivery and release workflows that replace manual server changes.",
      "Monitoring, log collection, automated backups and alerts.",
      "Written runbooks for access, rolling back a deploy, and recovering from an incident.",
    ],
    arch: null,
    stats: null,
    results: [
      "Infrastructure that lives in version control instead of in someone's memory.",
      "Releases, backups and alerts that run on their own.",
      "Runbooks, so the next person on call knows exactly what to do.",
    ],
    stack: ["Oracle Cloud (OCI)", "Infrastructure as code", "VCN and IAM", "Linux", "Containers", "CI/CD", "Monitoring and logging", "Backup and recovery"],
  },
  {
    slug: "oci-assume",
    title: "An open-source fix for expiring cloud logins",
    short:
      "oci-assume: a small Go tool that switches Oracle Cloud profiles and refreshes session tokens on its own, so long jobs stop failing halfway.",
    tag: "Open source · Go · Developer tooling",
    facts: [
      ["Type", "My own open-source project"],
      ["Role", "Creator and maintainer"],
      ["Platforms", "macOS, Linux, Windows"],
    ],
    lede:
      "If you work across several Oracle Cloud accounts, your CLI login expires in the middle of things. I wrote a tool so that stops happening.",
    problem: `<p>Engineers who manage more than one Oracle Cloud account lose their flow every time a short-lived CLI token expires. Switching profiles by hand and logging in through the browser again breaks Terraform plans, deploy scripts and late-night debugging. It also makes it easier to run a command against the wrong environment.</p>`,
    built: [
      "Quick switching between profiles and accounts, with automatic token refresh in the background. AWS users will know the idea from Granted's <code>assume</code>.",
      "Expiry tracking and refresh logic in Go, working with the normal OCI CLI config and session files, so long terminal work does not break.",
      "A clear active-profile display, so you can see which account and region you are in before you run anything.",
      "One-command install: Homebrew on macOS, a PowerShell installer on Windows, and deb and rpm packages on Linux. A guided <code>oci-assume setup</code> asks before changing anything.",
      "Release automation with GoReleaser: binaries for every platform, checksums and package updates, built by CI.",
    ],
    arch: "Your terminal → oci-assume (switch profile, refresh session) → local OCI session cache → OCI CLI / Terraform",
    stats: null,
    results: [
      "Several manual login steps replaced by one command.",
      "I use it every day for my own multi-account Oracle Cloud work.",
      "Long Terraform and CLI runs no longer die when a session expires.",
    ],
    stack: ["Go", "OCI CLI", "Homebrew", "GoReleaser", "GitHub Actions"],
    link: ["See it on GitHub", "https://github.com/123yogin/oci-assume"],
  },
  {
    slug: "agent-platform",
    title: "Always-on AI agents, with alerts that tell you what broke",
    short:
      "A set of scheduled AI publishing agents on one free Oracle Cloud ARM server, with a cheap gate that skips empty runs and phone alerts that read the error out in one sentence.",
    tag: "Platform engineering · AI automation · On-call",
    facts: [
      ["Type", "My own production system"],
      ["Role", "Architecture, build and operations"],
      ["Server", "OCI ARM, 4 cores, 24 GB, free tier"],
    ],
    lede:
      "Scheduled AI jobs waste money when there is nothing new to do, and a phone full of raw logs at 3am helps nobody. I built a setup that avoids both.",
    problem: `<p>Automating regular posting across several platforms usually means paying for scheduling tools and burning AI tokens on runs that have nothing to say. Headless browser automation breaks often. And when it does, a raw log dump on your phone does not tell you whether to get up now or check it in the morning.</p>`,
    built: [
      "The whole agent system runs on a single free-tier Oracle Cloud ARM server (4 cores, 24 GB of memory), so compute costs nothing.",
      "Scheduled AI agents that publish to LinkedIn, X, Instagram and community channels through a headless browser.",
      "A cheap AI \"gate\" in front of each job. It checks whether there is anything new, and skips the expensive run if there is not.",
      "A watcher that checks every run and sends failures to Grafana IRM for tracking and escalation.",
      "An AI step that turns a raw error log into one short sentence, read aloud on the alert phone call, so the problem is clear before the laptop is open.",
      "Tiered alert routing: urgent failures phone me, \"needs you\" items send a text, and stale alerts clear on their own once fixed or expired.",
    ],
    arch: "Scheduler → cheap AI gate → (anything new?) → AI agents + headless browser → watcher → log-to-sentence → Grafana IRM (call, SMS, auto-clear)",
    stats: [
      ["$0", "monthly compute, on one free-tier ARM server"],
      ["3", "alert tiers: call, text, or clear on its own"],
      ["1", "sentence per incident, read out on the call"],
    ],
    results: [
      "Several AI agents and browser jobs run around the clock on one free server.",
      "Empty scheduled runs are skipped before they cost anything.",
      "Alerts are quieter and clearer: the right urgency, a one-line summary, and old alerts that clean themselves up.",
    ],
    stack: ["Oracle Cloud ARM", "Linux", "Headless browser", "AI agents", "Grafana IRM", "Voice and SMS alerts"],
  },
];

export const PROOF = [
  {
    name: "oci-assume",
    kind: "Go · open source",
    text: "Switches Oracle Cloud CLI profiles and refreshes session tokens on its own. One-command install on macOS, Linux and Windows.",
    link: ["Repository", "https://github.com/123yogin/oci-assume"],
  },
  {
    name: "Floci UI, SQS adapter",
    kind: "Contribution",
    text: "Proposed an AWS SQS queue adapter for Floci UI, an open-source local cloud console (PR #137). The maintainers are carrying the SQS work into their new multi-cloud messaging design.",
    link: ["Pull request", "https://github.com/floci-io/floci-ui/pull/137"],
  },
  {
    name: "The Agency",
    kind: "Claude Code · open source",
    text: "A curated set of Claude Code agents, skills and guard hooks: 63 agents and 74 skills, chosen from about 8,000 open-source files and rewritten to one standard.",
    link: ["Repository", "https://github.com/123yogin/the-agency"],
  },
  {
    name: "Pixel Pet",
    kind: "macOS · Swift",
    text: "A pixel-art desktop pet in native Swift. Asks for no permissions, makes no network calls, idles around 0.3% CPU, and draws every sprite in code. 229 tests.",
    link: ["Repository", "https://github.com/123yogin/pixel-pet"],
  },
  {
    name: "DailyBudget",
    kind: "Android",
    text: "An Android app that reads your bank SMS on the phone and turns your salary into one number: what you can spend today. No bank login.",
    link: ["dailybudget.dpdns.org", "https://dailybudget.dpdns.org"],
  },
  {
    name: "Sammati",
    kind: "Private · prototype",
    text: "A consent and data-rights platform for Indian clinics under the DPDP Act, with a tamper-evident, hash-chained consent ledger and notices in several Indian languages.",
    link: null,
  },
];

export const TIPS = [
  {
    h: "Turn your month into one daily number",
    p: "Take the money left after rent, bills and savings, and divide it by the days until your next payday. That is what you can spend today. Check it each morning instead of checking your balance.",
    eg: "Example: 1,800 left with 20 days to go means 90 a day, in any currency. Spend 60 today and tomorrow's number goes up a little.",
  },
  {
    h: "Save first, on payday",
    p: "Move your savings out the day your salary lands, before you spend anything. Whatever is left is the real budget. Saving \"what is left at the end of the month\" rarely leaves anything.",
  },
  {
    h: "Count the small payments",
    p: "UPI, card and phone taps of a few dollars or a couple of hundred rupees feel like nothing, so nobody adds them up. Add up one week of them. For most people that number is the surprise, not the big purchases.",
  },
  {
    h: "Wait a day before buying anything non-urgent",
    p: "For anything you did not plan to buy, wait 24 hours. If you still want it tomorrow, buy it. A lot of carts get quietly closed overnight.",
  },
  {
    h: "Give yearly costs a monthly line",
    p: "Insurance, school fees, festivals, birthdays and renewals come every year, but they still feel like a shock. Add them up, divide by 12, and set that amount aside each month.",
  },
  {
    h: "Clear out subscriptions once a month",
    p: "Pick one date and look at every auto-pay and subscription. Cancel the ones you did not use in the last 30 days. You can always sign up again.",
  },
  {
    h: "Build a small cushion before anything else",
    p: "Before investing or paying ahead on loans, keep one month of basic expenses somewhere easy to reach. Then grow it towards three to six months. It turns a bad week into an annoying one.",
  },
];
