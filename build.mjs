// Zero-dependency static build: node build.mjs -> dist/
import { mkdirSync, writeFileSync, rmSync, cpSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { SITE, OFFERS, SYMPTOMS, CASES, PROOF, TIPS, mail } from "./src/content.mjs";

const OUT = "dist";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync("src/assets", join(OUT, "assets"), { recursive: true });
cpSync("src/public", OUT, { recursive: true });

const FONTS =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..500;1,9..144,300..400&family=Instrument+Sans:wght@400;500;600&display=swap";
const CSS_V = Date.now().toString(36);

const sun = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;

function layout({ path, title, description, body, nav = "", jsonld = "", noindex = false }) {
  const canonical = SITE.url + path;
  const link = (href, label, key) =>
    `<a href="${href}"${nav === key ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${noindex ? "" : `<link rel="canonical" href="${canonical}">`}
${noindex ? '<meta name="robots" content="noindex">\n' : ""}<meta property="og:type" content="website">
<meta property="og:site_name" content="Yogin Parmar">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.url}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Yogin Parmar. I rescue fast-built and AI-built apps.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f4efe6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12110f" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="${FONTS}">
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="${FONTS}"></noscript>
<link rel="stylesheet" href="/assets/style.css?v=${CSS_V}">
<script>try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}</script>
${jsonld}
<!-- Cloudflare Web Analytics: snippet goes here (turned on separately) -->
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="mark" href="/">Yogin Parmar<span>.</span></a>
    <nav class="nav" aria-label="Main">
      ${link("/work/", "Work", "work")}
      ${link("/services/", "Services", "services")}
      ${link("/contact/", "Contact", "contact")}
      <button class="theme-btn" type="button" aria-label="Switch between light and dark mode">${sun}</button>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="mark" href="/">Yogin Parmar<span>.</span></a>
        <p>Independent DevOps, cloud and full-stack engineer.<br>Gandhinagar, India. Working with clients worldwide.</p>
      </div>
      <ul aria-label="Pages">
        <li><a href="/work/">Case studies</a></li>
        <li><a href="/services/">Services and prices</a></li>
        <li><a href="/tips/">Free budget tips</a></li>
        <li><a href="/contact/">Contact</a></li>
      </ul>
      <ul aria-label="Elsewhere">
        <li><a href="${mail("Hello")}">${SITE.email.replace("@", "<wbr>@")}</a></li>
        <li><a href="${SITE.github}" rel="me">GitHub</a></li>
      </ul>
    </div>
    <div class="foot-base">
      <span>© 2026 Yogin Parmar</span>
      <span>Fixed prices. Plain words. No hourly billing.</span>
    </div>
  </div>
</footer>
<script>
(function(){var b=document.querySelector(".theme-btn");if(!b)return;var r=document.documentElement;
function cur(){return r.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}
b.addEventListener("click",function(){var n=cur()==="dark"?"light":"dark";r.dataset.theme=n;try{localStorage.setItem("theme",n)}catch(e){}});})();
</script>
</body>
</html>
`;
}

function write(path, html) {
  const file = path.endsWith(".html") ? join(OUT, path) : join(OUT, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const caseRows = (list) =>
  `<ol class="rows">${list
    .map(
      (c, i) => `<li><a href="/work/${c.slug}/">
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <h3>${c.title}</h3>
      <span class="go" aria-hidden="true">→</span>
      <p>${c.short}</p>
      <span class="tag">${c.tag}</span>
    </a></li>`
    )
    .join("")}</ol>`;

const ledger = (detailed) =>
  `<ol class="ledger">${OFFERS.map(
    (o) => `<li id="${o.id}">
    <div class="ledger-line"><h3>${o.name}</h3><span class="dots" aria-hidden="true"></span><span class="price">${o.price}${
      o.unit === "per month" ? ` <small>/ month</small>` : ""
    }</span></div>
    <p class="meta">${o.meta}</p>
    <p>${o.short}</p>
    ${
      detailed
        ? `<ul class="incl" aria-label="${o.id === "sprint" ? "Typical fixes" : "What is included"}">${o.incl
            .map((x) => `<li>${x}</li>`)
            .join("")}</ul>
    <p style="margin-top:22px"><a class="link-arrow" href="${mail(o.subject)}">${o.cta} →</a></p>`
        : ""
    }
  </li>`
  ).join("")}</ol>`;

const steps = `<ol class="steps">
  <li><span class="num">i.</span><h3>Audit</h3><p class="when">Week one · $600</p><p>I look at everything and write down what is risky, what is wasting money and what to fix first. You keep the report either way.</p></li>
  <li><span class="num">ii.</span><h3>Sprint</h3><p class="when">Two weeks · from $2,000</p><p>The top problems get fixed, for a price we agree before I start.</p></li>
  <li><span class="num">iii.</span><h3>Care</h3><p class="when">Monthly · $900</p><p>I keep it stable: monitoring, updates, backups and help when something breaks.</p></li>
</ol>`;

/* ---------- Home ---------- */
const jsonld = `<script type="application/ld+json">${JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Yogin Parmar",
  url: SITE.url + "/",
  email: SITE.email,
  description: "Fixed-price rescue for fast-built and AI-built apps: cloud bill audits, fix sprints and monthly care.",
  areaServed: "Worldwide",
  address: { "@type": "PostalAddress", addressLocality: "Gandhinagar", addressCountry: "IN" },
  founder: { "@type": "Person", name: "Yogin Parmar", jobTitle: "DevOps, cloud and full-stack engineer", sameAs: [SITE.github] },
  makesOffer: OFFERS.map((o) => ({ "@type": "Offer", name: o.name.replace("&amp;", "&"), price: o.price.replace(/[^0-9]/g, ""), priceCurrency: "USD" })),
})}</script>`;

write(
  "/",
  layout({
    path: "/",
    title: "Yogin Parmar · I rescue fast-built and AI-built apps",
    description:
      "Your app was built fast. I make it stable, secure and cheap to run. Fixed-price cloud audits, fix sprints and monthly care from an independent DevOps engineer.",
    jsonld,
    body: `
<div class="notice"><div class="wrap">Looking for the free budget tips? <a href="/tips/">They are here →</a></div></div>

<section class="hero">
  <div class="wrap">
    <p class="kicker"><b>Yogin Parmar</b> · DevOps, cloud &amp; full-stack · Gandhinagar, India</p>
    <h1>I rescue <span class="nw">fast-built</span> and <span class="nw">AI-built</span> apps. <em>Stable, secure, cheap to run.</em></h1>
    <div class="hero-grid">
      <div>
        <p class="lede">You shipped quickly, maybe with Lovable, Cursor or a freelancer who has since moved on. Now real people use it, the cloud bill keeps growing, and every deploy makes you nervous. I find what is risky, cut what is wasted, and keep it running.</p>
        <div class="actions">
          <a class="btn" href="${mail("Audit enquiry")}">Start with a $600 audit</a>
          <a class="link-arrow" href="/work/">See the work →</a>
        </div>
      </div>
      <div class="aside-note">
        <p><strong>Fixed prices. No hourly billing.</strong></p>
        <p>You know the cost before I start, and every report is written in plain words, not jargon.</p>
      </div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="h-familiar">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">01</span> · The problem</p></div>
    <div>
      <h2 id="h-familiar">Does any of this <em>sound familiar?</em></h2>
      <ol class="symptoms">${SYMPTOMS.map(([q, s]) => `<li><div><q>${q}</q><span>${s}</span></div></li>`).join("")}</ol>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="h-offers">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">02</span> · Services</p></div>
    <div>
      <h2 id="h-offers">Three ways to work together, <em>each at a fixed price.</em></h2>
      ${ledger(false)}
      <p style="margin-top:32px"><a class="link-arrow" href="/services/">What each one includes →</a></p>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="h-how">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">03</span> · How it works</p></div>
    <div>
      <h2 id="h-how">Look first. <em>Then fix. Then keep it that way.</em></h2>
      ${steps}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="h-work">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">04</span> · Selected work</p></div>
    <div>
      <h2 id="h-work">Case studies. <em>Clients kept anonymous.</em></h2>
      ${caseRows(CASES)}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="h-proof">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">05</span> · Built in public</p></div>
    <div>
      <h2 id="h-proof">Things you can <em>check for yourself.</em></h2>
      <p class="intro">Client work is private. These are not. Read the code, open the issues, install the tools.</p>
      <dl class="proof">${PROOF.map(
        (p) => `<div><dt>${p.name}<small>${p.kind}</small></dt><dd>${p.text}${
          p.link ? `<br><a href="${p.link[1]}">${p.link[0]} →</a>` : ""
        }</dd></div>`
      ).join("")}</dl>
    </div>
  </div>
</section>

<section class="section" id="running" aria-labelledby="h-running">
  <div class="wrap">
    <div class="soon">
      <div>
        <span class="badge">Coming soon</span>
        <h2 id="h-running">See it running.</h2>
        <p>I am setting up a small live system you can watch: a real app with its deploys, monitoring, alerts and running costs in the open. It will appear here when it is ready.</p>
      </div>
      <ul aria-label="What the live showcase will show">
        <li><span>deploys</span><span>pending</span></li>
        <li><span>uptime and alerts</span><span>pending</span></li>
        <li><span>backups and restores</span><span>pending</span></li>
        <li><span>monthly cost</span><span>pending</span></li>
      </ul>
    </div>
  </div>
</section>

<section class="closing" aria-labelledby="h-close">
  <div class="wrap">
    <h2 id="h-close">Tell me what is <em>keeping you up.</em></h2>
    <p>Write a few lines about your app, where it runs and what is going wrong. I will reply with what I would look at first and whether the audit makes sense for you.</p>
    <div class="actions">
      <a class="btn" href="${mail("Hello from your site")}">Email me</a>
      <a class="link-arrow" href="/contact/">What to include in your email →</a>
    </div>
  </div>
</section>
`,
  })
);

/* ---------- Services ---------- */
write(
  "/services/",
  layout({
    path: "/services/",
    nav: "services",
    title: "Services and prices · Yogin Parmar",
    description:
      "Infra and cloud bill audit $600, fix sprint from $2,000, care plan $900 a month. Fixed prices for stabilising, securing and cutting the cost of fast-built apps.",
    body: `
<section class="page-head">
  <div class="wrap">
    <p class="kicker">Services · Fixed prices</p>
    <h1>Three steps. <em>Each one priced up front.</em></h1>
    <p class="lede">No hourly rates and no open-ended contracts. Start with the audit, and only go further if it makes sense for you.</p>
  </div>
</section>
<section class="section" aria-label="The three offers">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">01</span> · The offers</p></div>
    <div>${ledger(true)}</div>
  </div>
</section>
<section class="section" aria-labelledby="h-how">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">02</span> · How it works</p></div>
    <div>
      <h2 id="h-how">Audit, <em>then sprint, then care.</em></h2>
      ${steps}
    </div>
  </div>
</section>
<section class="section" aria-labelledby="h-faq">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">03</span> · Questions</p></div>
    <div class="faq">
      <h2 id="h-faq">Fair questions.</h2>
      <details><summary>Why fixed prices and not hourly?</summary><p>Because you should know the cost before you say yes. A fixed price also means I carry the risk if something takes longer than expected, not you.</p></details>
      <details><summary>Who is this for?</summary><p>Founders and small teams with an app that real people already use, often built quickly with AI tools or by a developer who has moved on, and nobody in-house who looks after the servers.</p></details>
      <details><summary>Which clouds and stacks do you work with?</summary><p>I work mostly with Oracle Cloud and AWS, plus Docker, Terraform, GitHub Actions and Cloudflare, and apps built in Django, React and TypeScript. If yours is different, email me and I will tell you honestly whether I am the right person.</p></details>
      <details><summary>Do I have to do all three steps?</summary><p>No. Each step stands on its own. Plenty of people only need the audit and fix things with their own team.</p></details>
      <details><summary>Where are you, and does that matter?</summary><p>I am in Gandhinagar, India, and work with clients anywhere.</p></details>
    </div>
  </div>
</section>
<section class="closing">
  <div class="wrap">
    <h2>Start with <em>the audit.</em></h2>
    <p>One week, $600, a report in plain words. Email me a few lines about your app to begin.</p>
    <a class="btn" href="${mail("Audit enquiry")}">Book the audit</a>
  </div>
</section>
`,
  })
);

/* ---------- Work index ---------- */
write(
  "/work/",
  layout({
    path: "/work/",
    nav: "work",
    title: "Case studies · Yogin Parmar",
    description:
      "Anonymous case studies: a clinic platform on a free cloud tier, a cricket SaaS launch, Oracle Cloud operations, an open-source CLI and always-on AI agents.",
    body: `
<section class="page-head">
  <div class="wrap">
    <p class="kicker">Work · Case studies</p>
    <h1>What I have built, <em>and what it fixed.</em></h1>
    <p class="lede">Client names are left out on purpose. Every number on these pages is real. Where I do not have a confirmed number yet, there is no number.</p>
  </div>
</section>
<section class="section" aria-label="Case studies">
  <div class="wrap">${caseRows(CASES)}</div>
</section>
<section class="section" aria-labelledby="h-proof">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker">Built in public</p></div>
    <div>
      <h2 id="h-proof">Open source <em>and side projects.</em></h2>
      <dl class="proof">${PROOF.map(
        (p) => `<div><dt>${p.name}<small>${p.kind}</small></dt><dd>${p.text}${
          p.link ? `<br><a href="${p.link[1]}">${p.link[0]} →</a>` : ""
        }</dd></div>`
      ).join("")}</dl>
    </div>
  </div>
</section>
`,
  })
);

/* ---------- Case pages ---------- */
CASES.forEach((c, i) => {
  const next = CASES[(i + 1) % CASES.length];
  write(
    `/work/${c.slug}/`,
    layout({
      path: `/work/${c.slug}/`,
      nav: "work",
      title: `${c.title} · Yogin Parmar`,
      description: c.short.replace(/"/g, "&quot;"),
      body: `
<section class="page-head">
  <div class="wrap">
    <p class="crumb"><a href="/work/">Case studies</a> / ${String(i + 1).padStart(2, "0")}</p>
    <h1>${c.title}</h1>
    <p class="lede">${c.lede}</p>
  </div>
</section>
<div class="wrap">
  <dl class="facts">${c.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
  ${c.stats ? `<div class="stats">${c.stats.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>` : ""}
  <article class="prose">
    <h2>The problem</h2>
    ${c.problem}
    <h2>What I did</h2>
    <ul>${c.built.map((x) => `<li>${x}</li>`).join("")}</ul>
    ${c.arch ? `<h2>The setup, in one line</h2><p class="arch">${c.arch.replace(/→/g, '<span aria-hidden="true">→</span>')}</p>` : ""}
    <h2>What changed</h2>
    <ul>${c.results.map((x) => `<li>${x}</li>`).join("")}</ul>
    <p class="tags">${c.stack.join(" · ")}</p>
    ${c.link ? `<p><a class="link-arrow" href="${c.link[1]}">${c.link[0]} →</a></p>` : ""}
  </article>
  <div class="next">
    <a class="link-arrow" href="/work/">← All case studies</a>
    <a class="link-arrow" href="/work/${next.slug}/">Next: ${next.title} →</a>
  </div>
</div>
<section class="closing" style="margin-top:72px">
  <div class="wrap">
    <h2>Got something <em>similar?</em></h2>
    <p>Tell me what you have and what is going wrong. The audit is a fixed $600 and takes one week.</p>
    <a class="btn" href="${mail("Audit enquiry")}">Email me</a>
  </div>
</section>
`,
    })
  );
});

/* ---------- Tips ---------- */
write(
  "/tips/",
  layout({
    path: "/tips/",
    title: "Free budget tips that actually stick · Yogin Parmar",
    description:
      "Simple, free money tips: a daily spending number, saving on payday, small payments, yearly costs and subscriptions. Budget templates coming soon.",
    body: `
<section class="page-head">
  <div class="wrap">
    <p class="kicker">Free · Money tips</p>
    <h1>Budget tips <em>that actually stick.</em></h1>
    <p class="lede">No spreadsheets with forty tabs. These are the few habits that make the biggest difference, written so you can start today.</p>
  </div>
</section>
<section class="section" aria-label="Tips">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">01</span> · The tips</p></div>
    <ol class="tips">${TIPS.map(
      (t) => `<li><div><h2>${t.h}</h2><p>${t.p}</p>${t.eg ? `<p class="eg">${t.eg}</p>` : ""}</div></li>`
    ).join("")}</ol>
  </div>
</section>
<section class="section" aria-labelledby="h-templates">
  <div class="wrap">
    <div class="soon">
      <div>
        <span class="badge">Coming soon</span>
        <h2 id="h-templates">Free templates.</h2>
        <p>Printable budget and planning templates are on the way: a monthly plan, a yearly-costs list and a subscription check. They will be free, and they will appear on this page.</p>
      </div>
      <div>
        <p><strong>Want the daily number done for you?</strong></p>
        <p style="margin-top:8px">DailyBudget is an Android app I built. It reads your bank SMS on your phone and shows one number: what you can spend today. No bank login.</p>
        <p style="margin-top:16px"><a class="link-arrow" href="https://dailybudget.dpdns.org">Visit DailyBudget →</a></p>
      </div>
    </div>
  </div>
</section>
<section class="section" aria-label="About this page">
  <div class="wrap">
    <p class="intro" style="color:var(--muted);max-width:40em">By day I fix and look after software for companies. This page is the free corner of my site. If you run an app and the servers are giving you trouble, <a href="/">that part is here</a>.</p>
  </div>
</section>
`,
  })
);

/* ---------- Contact ---------- */
write(
  "/contact/",
  layout({
    path: "/contact/",
    nav: "contact",
    title: "Contact · Yogin Parmar",
    description: "Email Yogin Parmar about an audit, a fix sprint or a care plan for your app. Fixed prices, plain words.",
    body: `
<section class="page-head">
  <div class="wrap">
    <p class="kicker">Contact</p>
    <h1>Write to me. <em>A few lines is enough.</em></h1>
    <p class="lede">Email is the best way to reach me. I read every message myself.</p>
  </div>
</section>
<section class="section" aria-label="Email">
  <div class="wrap section-grid">
    <div class="section-label"><p class="kicker"><span class="num">01</span> · Email</p></div>
    <div>
      <p><a class="big-mail" href="${mail("Hello from your site")}">${SITE.email.replace("@", "<wbr>@")}</a></p>
      <h2 style="margin-top:64px">It helps to know:</h2>
      <ol class="checklist">
        <li>What your app does, and roughly how many people use it.</li>
        <li>Where it runs: AWS, Oracle Cloud, Vercel, a VPS, or not sure.</li>
        <li>What is going wrong, or what worries you most.</li>
        <li>Your rough timeline.</li>
      </ol>
    </div>
  </div>
</section>
`,
  })
);

/* ---------- 404 ---------- */
write(
  "404.html",
  layout({
    path: "/404",
    noindex: true,
    title: "Page not found · Yogin Parmar",
    description: "This page does not exist.",
    body: `
<section class="lost">
  <div class="wrap">
    <p class="kicker">Error 404</p>
    <h1 style="font-family:var(--serif);font-weight:300;font-size:clamp(2.4rem,7vw,5rem);line-height:1.05;margin:0 0 24px">This page <em style="color:var(--accent)">went missing.</em></h1>
    <p class="lede">Unlike your backups, hopefully. Try one of these instead.</p>
    <div class="actions"><a class="btn" href="/">Home</a><a class="link-arrow" href="/work/">Case studies →</a><a class="link-arrow" href="/tips/">Budget tips →</a></div>
  </div>
</section>
`,
  })
);

/* ---------- sitemap + robots ---------- */
const paths = ["/", "/services/", "/work/", ...CASES.map((c) => `/work/${c.slug}/`), "/tips/", "/contact/"];
const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE.url}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`
);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
console.log(`built ${paths.length + 1} pages into ${OUT}/`);
