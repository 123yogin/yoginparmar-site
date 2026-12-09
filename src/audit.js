// /audit form: posts straight to the Google Form (same method as the DailyBudget early-access form),
// fetch no-cors so the visitor stays on the page. Without JavaScript it's a normal POST in a new tab.
// Source note = where the visit came from: ?ref=, else utm_source/utm_campaign (e.g. utm=instagram/ukff), else referrer host.
const POST = 'https://docs.google.com/forms/d/e/1FAIpQLScRG467dAwCay93hVDXzpCV-02k4TQY8DrmAaoNpblvximcPQ/formResponse';
const form = document.getElementById('audit-form');
const note = form.querySelector('.form-note');
const $ = (id) => document.getElementById(id);

function source() {
  const u = new URL(location.href);
  const ref = u.searchParams.get('ref');
  const utm = u.searchParams.get('utm_source');
  const camp = u.searchParams.get('utm_campaign');
  const med = u.searchParams.get('utm_medium');
  let from = ref ? `ref=${ref}` : utm ? `utm=${utm}${camp ? '/' + camp : ''}${med ? ' (' + med + ')' : ''}` : '';
  if (!from && document.referrer) {
    try { const h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h && h !== u.hostname) from = `from ${h}`; } catch {}
  }
  return `[audit] ${from || 'direct'} · ${u.pathname}`.slice(0, 200);
}
$('f-src').value = source();

const looksLikeSite = (v) => /^(https?:\/\/)?[^\s/]+\.[^\s/]{2,}/i.test(v);
const looksLikeEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const url = $('f-url'), email = $('f-email');
  [url, email].forEach((f) => f.removeAttribute('aria-invalid'));
  note.classList.remove('err');
  let bad = null;
  if (!looksLikeSite(url.value.trim())) bad = [url, 'Add your website address, like your-business.co.uk.'];
  else if (!looksLikeEmail(email.value.trim())) bad = [email, 'Add the email the audit should go to.'];
  if (bad) { bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus(); note.classList.add('err'); note.textContent = bad[1]; return; }
  const ig = $('f-ig').value.trim();
  const body = new URLSearchParams();
  body.set('entry.45272332', url.value.trim());
  body.set('entry.968328460', $('f-prob').value.trim());
  body.set('entry.1766681166', email.value.trim());
  if (ig) body.set('entry.2066251321', ig.startsWith('@') ? ig : '@' + ig);
  body.set('entry.1877870692', $('f-src').value);
  const btn = form.querySelector('button'); btn.disabled = true; note.textContent = 'Sending…';
  try {
    await fetch(POST, { method: 'POST', mode: 'no-cors', body });
    const done = document.createElement('div');
    done.className = 'a-done'; done.setAttribute('role', 'status'); done.tabIndex = -1;
    done.innerHTML = '<h3>Got it. Thank you.</h3><p>Your audit video will reach your inbox within 48 hours. If it lands in spam, that is the one from Yogin Parmar.</p>';
    form.replaceWith(done); done.focus();
  } catch {
    btn.disabled = false; note.classList.add('err');
    note.textContent = 'That did not send. Check your connection and try again, or email yoginparmar.work@gmail.com.';
  }
});
