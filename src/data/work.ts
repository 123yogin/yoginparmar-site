// Every fact here was checked against GitHub (gh) or ~/portfolio-src/case-studies.md.
// Nothing marked [confirm] in the notes is used.

export type Case = {
  slug: string;
  name: string;
  kind: string; // short label on the slab
  proof: string; // one line written on the work itself
  title: string; // case page headline
  lede: string;
  year?: string;
  role: string;
  platform: string;
  stack: string[];
  links: { label: string; href: string }[];
  problem: string;
  did: string[];
  result: string[];
  facts: { k: string; v: string }[]; // big numbers, all real
  media?: { video: string; poster: string; w: number; h: number; caption: string };
};

export const cases: Case[] = [
  {
    slug: 'dailybudget',
    name: 'DailyBudget',
    kind: 'Android app + web',
    proof: 'Your bank SMS in, one number out: what you can spend today. No internet permission.',
    title: 'DailyBudget',
    lede: 'A budgeting app for Android that reads bank SMS on the phone and turns a salary into one number you can spend today, plus the website that explains it.',
    year: '2026',
    role: 'Product, design, Android, website, on-device AI',
    platform: 'Android 8+ and web',
    stack: ['Kotlin', 'Jetpack Compose', 'Room', 'WorkManager', 'llama.cpp (JNI)', 'Next.js (static)', 'Cloudflare Pages'],
    links: [{ label: 'Visit dailybudget.dpdns.org', href: 'https://dailybudget.dpdns.org' }],
    problem:
      'Budget apps ask for your bank login or send your spending to a server. People in India already get a text from the bank for every spend, so the data is on the phone. The hard part is trust: the app has to prove it never sends anything anywhere.',
    did: [
      'Built the Android app in Kotlin and Jetpack Compose: it parses bank SMS locally (Room for storage, WorkManager for background work) and shows one daily number.',
      'Shipped it with no INTERNET permission at all, so it physically cannot upload your messages.',
      'Added a small money advisor model that runs offline on the phone through llama.cpp; the app works out every number itself and the model only puts the answer into words.',
      'Designed and built the website: free calculators that run in the browser, plain-language FAQ, statically built and served from Cloudflare Pages.',
    ],
    result: [
      'Working prototype (v1.4) in early access as an APK.',
      'Supports HDFC Bank, SBI, ICICI Bank, Axis Bank, Kotak, PNB, Bank of Baroda, Canara Bank and FamPay today.',
      'The privacy promise is checkable: the permission list has no internet access.',
    ],
    facts: [
      { k: 'Internet permission', v: 'None' },
      { k: 'Banks supported', v: '9' },
      { k: 'Advisor model', v: 'On-device' },
    ],
  },
  {
    slug: 'clinic-platform',
    name: 'Clinic platform',
    kind: 'Web app + cloud',
    proof: '22 screens for doctors and pet owners. Hosting bill: $0 a month.',
    title: 'A clinic platform that costs nothing to host',
    lede: 'From an early appointment prototype to a complete platform for a clinic: records, treatment plans, billing and an owner portal, on Oracle Cloud Always Free.',
    role: 'Full-stack engineering, UI, cloud and DevOps',
    platform: 'Web (doctors + pet-owner portal)',
    stack: ['React 18', 'TypeScript', 'Vite', 'TanStack Query', 'Django REST', 'PostgreSQL', 'Caddy', 'Terraform', 'Oracle Cloud', 'Cloudflare Tunnel', 'GitHub Actions', 'Trivy'],
    links: [],
    problem:
      'The clinic ran on an early appointment prototype with no pet records, treatment history, billing or owner portal, and it had security problems such as unverified logins and exposed credentials. They needed a full platform with strict access control and predictable costs.',
    did: [
      'Built a React 18 + TypeScript app with 22 routes: 15 doctor screens and 4 pet-owner portal views, next to a prerendered marketing site.',
      'Built an API-first Django REST backend with JWT auth, bcrypt hashing and object-level ownership checks across 17 domain models.',
      'Provisioned Oracle Cloud with Terraform: private subnets, no public VM IPs, Bastion-only SSH, secrets in OCI Vault, traffic in through an outbound-only Cloudflare Tunnel.',
      'CI/CD on GitHub Actions: tests, amd64 + arm64 images, Trivy scans, digest-pinned releases; nightly backups with restore tests.',
    ],
    result: [
      '17 models, about 40 API endpoints and 22 web screens covering clinical work, scheduling, billing and the owner portal.',
      'Monthly cloud spend brought to zero on Always Free resources, with budget alarms.',
      'No inbound public ports on the application servers; backup restores verified across all 34 database tables.',
    ],
    facts: [
      { k: 'Web screens', v: '22' },
      { k: 'Hosting bill', v: '$0/mo' },
      { k: 'Open inbound ports', v: '0' },
    ],
  },
  {
    slug: 'oci-assume',
    name: 'oci-assume',
    kind: 'Open-source CLI',
    proof: 'Switch Oracle Cloud profiles and never refresh a session token by hand again.',
    title: 'oci-assume',
    lede: 'A Go command-line tool that switches Oracle Cloud CLI profiles and keeps session tokens fresh in the background, so long Terraform runs do not die mid-way.',
    year: '2026',
    role: 'Creator and maintainer',
    platform: 'macOS, Linux, Windows',
    stack: ['Go', 'GoReleaser', 'Homebrew', 'PowerShell installer', 'deb / rpm', 'GitHub Actions'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/123yogin/oci-assume' }],
    problem:
      'Engineers with several Oracle Cloud tenancies lose focus every time a short-lived CLI token expires: switch profile, log in through the browser again, re-run the command, and hope it is the right environment.',
    did: [
      'Wrote the tool in Go: pick a profile and region once, then plain `oci` commands just work.',
      'Background refresh keeps sessions alive; it warns you before a session reaches its maximum length.',
      'One-command setup on every OS (install script, PowerShell, Homebrew cask, deb/rpm, go install) with a safe, re-runnable `setup` and a `doctor` check.',
      'Releases are automated with GoReleaser: binaries, checksums and the Homebrew tap update on every tag.',
    ],
    result: [
      'Replaces the manual login-and-edit-config routine with one command.',
      'Used daily in real multi-tenancy Oracle Cloud work.',
      'Apache-2.0, CI on every push.',
    ],
    facts: [
      { k: 'Platforms', v: '3' },
      { k: 'Install', v: '1 cmd' },
      { k: 'Licence', v: 'Apache-2.0' },
    ],
    media: { video: '/media/oci-assume-demo.mp4', poster: '/media/oci-assume-demo.webp', w: 1100, h: 560, caption: 'The real demo from the repository: refresh without a browser, then pick a region.' },
  },
  {
    slug: 'pixel-pet',
    name: 'Pixel Pet',
    kind: 'macOS app',
    proof: 'A desktop pet with zero permissions and no network. Every sprite drawn in code.',
    title: 'Pixel Pet',
    lede: 'A tiny pixel-art companion for the Mac that wanders the desktop and perches on the top edge of your windows. Native Swift, no dependencies, no image files.',
    year: '2026',
    role: 'Design and engineering',
    platform: 'macOS 14+',
    stack: ['Swift 6', 'AppKit', 'Homebrew formula', 'GitHub Actions'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/123yogin/pixel-pet' }],
    problem:
      'Desktop toys are usually heavy, ask for permissions they do not need, or phone home. The goal was something delightful that is also provably polite to your machine.',
    did: [
      'Drew every sprite procedurally in code (a cat and an octopus), so the app ships no image files.',
      'Built it in native Swift and AppKit with no dependencies; pets walk, sit, groom and land on window title bars.',
      'Requests no macOS permissions, makes no network connections, has no analytics.',
      'The Homebrew formula builds from source on your Mac, so there is no Gatekeeper warning.',
    ],
    result: [
      '1.5 MB bundle, about 0.3% CPU while idle, 28 to 40 MB of memory.',
      '229 automated tests.',
      'Zero permissions requested.',
    ],
    facts: [
      { k: 'Bundle', v: '1.5 MB' },
      { k: 'Idle CPU', v: '~0.3%' },
      { k: 'Tests', v: '229' },
    ],
  },
  {
    slug: 'the-agency',
    name: 'The Agency',
    kind: 'AI tooling',
    proof: 'About 8,000 files reviewed. The best of each role kept and rewritten to one standard.',
    title: 'The Agency',
    lede: 'A curated set of Claude Code agents, skills, guard hooks and MCP servers, built by reviewing the most popular open-source collections and keeping only the best version of each role.',
    year: '2026',
    role: 'Curation, writing and engineering',
    platform: 'Claude Code plugins',
    stack: ['JavaScript', 'Claude Code plugins', 'MCP', 'Hooks'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/123yogin/the-agency' }],
    problem:
      'Public collections of AI agents overlap, contradict each other and vary wildly in quality. Installing several means hundreds of half-good files.',
    did: [
      'Reviewed about 8,000 files from a dozen popular collections and cut most of them.',
      'Rewrote everything that survived to one written standard.',
      'Added guard hooks that block risky commands (force-push to main, `rm -rf` outside the project, `DROP TABLE`).',
      'Built an HQ plugin with a 3D office view where you watch every agent work; it also works on a phone.',
    ],
    result: [
      '63 agents, 74 skills, 5 commands, 3 guard hooks and 42 MCP servers.',
      'Packaged as 17 independent plugins: install only what you need.',
    ],
    facts: [
      { k: 'Agents', v: '63' },
      { k: 'Skills', v: '74' },
      { k: 'Plugins', v: '17' },
    ],
  },
  {
    slug: 'blog',
    name: 'Blog platform',
    kind: 'Full-stack web app',
    proof: 'A full blog platform that runs on a local AWS emulator and moves to real AWS unchanged.',
    title: 'Blog platform',
    lede: 'A full-stack blog with a Markdown editor, SEO and RSS, using S3, SES, SNS and Redis, built to run on the Floci local emulator and stay portable to real AWS.',
    year: '2025 to 2026',
    role: 'Design and full-stack engineering',
    platform: 'Web',
    stack: ['React 18', 'Vite', 'TypeScript', 'Express', 'PostgreSQL', 'AWS SDK v3', 'Redis', 'Floci'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/123yogin/Blog_Website' }],
    problem:
      'Cloud features are expensive to develop against: every test hits real AWS. The aim was a complete, realistic blog that runs fully on a laptop and deploys to AWS without code changes.',
    did: [
      'Reader side: search, tags, pagination, syntax-highlighted code, auto table of contents, reading time, light and dark themes.',
      'Author side: JWT + bcrypt login, dashboard, Markdown editor with live preview, cover upload to object storage.',
      'SEO: OpenGraph and Twitter cards, JSON-LD, RSS feed, sitemap and robots.txt.',
      'Cloud: S3 for images, SES for email, SNS for comment alerts, Redis caching; one environment variable switches between emulator and AWS.',
    ],
    result: [
      'Every AWS client reads one endpoint setting: set means local emulator, unset means real AWS.',
      'Five AWS services wired in, all testable offline.',
    ],
    facts: [
      { k: 'AWS services', v: '5' },
      { k: 'Switch to real AWS', v: '1 env var' },
      { k: 'Themes', v: '2' },
    ],
  },
];

export const EMAIL = 'yoginparmar.work@gmail.com';
export const TEARDOWN_MAIL = `mailto:${EMAIL}?subject=${encodeURIComponent('Teardown request')}&body=${encodeURIComponent('Hi Yogin,\n\nMy website: \nWhat I want it to do better: \n\nThanks!')}`;
export const HELLO_MAIL = `mailto:${EMAIL}?subject=${encodeURIComponent('New website project')}`;
