// The finished Ledgerline app the course builds, all sample data. One document with hash views,
// because the preview renders a single HTML file. The intro switches views by posting
// `{ __introView }`; the learner can also click through it.

import { LEDGERLINE_TARGETS } from './ledgerlineTargets';

/** How the app behaves, in the words the coach reads, kept beside the code it describes. Overdue is fixed in
 *  the sample data rather than worked out from a date, so "today" here is the date that data agrees with. */
export const LEDGERLINE_RULES = [
  'Today, in the sample, is 10 Mar.',
  "A line's amount is hours times the rate. The subtotal adds the lines, GST (0%, 5% or 18%) is that percent of the subtotal, and the total due is the subtotal plus GST.",
  'Sent means waiting for payment, overdue means unpaid after the due date, paid means the money came in. Outstanding is everything not paid, overdue included.',
  'Create invoice needs a client and at least one line with a description, hours and a rate. The new invoice starts as sent, due 30 Mar. Mark as paid makes an invoice paid, and the dashboard totals move with it.',
  'Add client needs a name and an email like name@company.com.',
];

/** The sample clients, also named to the coach so a demo can choose one exactly as the app lists it. */
export const LEDGERLINE_CLIENTS = [
  { name: 'Sharma Logistics', email: 'accounts@sharmalogistics.example' },
  { name: 'Bright Smile Dental', email: 'office@brightsmile.example' },
  { name: 'Vedant Capital', email: 'ap@vedantcapital.example' },
  { name: 'Urban Print & Pack', email: 'finance@urbanprint.example' },
];

const HTML = `<!DOCTYPE html>
<html>
  <head>
    <title>Ledgerline</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <div class="shell">
      <aside class="side" id="nav">
        <a class="brand" href="#dashboard"><span class="mark">L</span>Ledgerline</a>
        <nav>
          <a href="#dashboard" data-nav="dashboard">Dashboard</a>
          <a href="#invoices" data-nav="invoices">Invoices</a>
          <a href="#clients" data-nav="clients">Clients</a>
        </nav>
        <a class="btn" href="#editor">New invoice</a>
      </aside>

      <main>
        <section class="view" id="view-dashboard">
          <h1>Dashboard</h1>
          <p class="sub">Mehta Studio · all amounts in rupees (₹)</p>
          <div class="cards" id="cards">
            <div class="stat"><span>Outstanding</span><b id="outstanding"></b><small>Everything not paid yet</small></div>
            <div class="stat stat--bad"><span>Overdue</span><b id="overdueTotal"></b><small>Part of outstanding, past the due date</small></div>
            <div class="stat"><span>Paid</span><b id="paidTotal"></b><small>Money you have received</small></div>
            <div class="stat"><span>Invoices</span><b id="invoiceCount"></b><small>Bills created so far</small></div>
          </div>
          <h2>Recent invoices</h2>
          <table id="recent">
            <thead><tr><th>Invoice</th><th>Client</th><th>Status</th><th class="num">Total</th></tr></thead>
            <tbody id="recentRows"></tbody>
          </table>
          <p class="more"><a class="link" href="#invoices">See all invoices →</a></p>
        </section>

        <section class="view" id="view-invoices">
          <h1>Invoices</h1>
          <p class="sub">An invoice is a bill you send to a client. Click any row to open it.</p>
          <div class="filters" id="filters">
            <button data-filter="all">All</button>
            <button data-filter="sent">Sent</button>
            <button data-filter="paid">Paid</button>
            <button data-filter="overdue">Overdue</button>
          </div>
          <p class="hint">Sent: waiting for payment · Paid: money received · Overdue: payment is late</p>
          <table id="invoiceTable">
            <thead><tr><th>Invoice</th><th>Client</th><th>Due</th><th>Status</th><th class="num">Total</th></tr></thead>
            <tbody id="invoiceRows"></tbody>
          </table>
        </section>

        <section class="view" id="view-editor">
          <h1>New invoice</h1>
          <p class="sub">Three quick steps: pick the client, add your work, check the total.</p>

          <h2 class="step"><span>1</span>Who is this bill for?</h2>
          <label class="field">Client
            <select id="client"></select>
          </label>
          <p class="hint">Client not in the list? <a class="link" href="#clients">Add the client first</a>.</p>

          <h2 class="step"><span>2</span>What work did you do?</h2>
          <table id="lineItems">
            <thead><tr><th>Description</th><th class="num">Hours</th><th class="num">Rate per hour (₹)</th><th class="num">Amount</th><th></th></tr></thead>
            <tbody id="lineRows"></tbody>
          </table>
          <button class="btn btn--ghost" id="addLine" type="button">Add line</button>

          <h2 class="step"><span>3</span>Check the total</h2>
          <label class="field field--short">GST rate
            <select id="taxSelect"><option value="0">None</option><option value="5">5%</option><option value="18" selected>18%</option></select>
          </label>
          <div class="totals">
            <div class="row"><span>Subtotal</span><span id="editorSubtotal"></span></div>
            <div class="row"><span id="editorTaxLabel">GST</span><span id="editorTax"></span></div>
            <div class="row row--total"><span>Total due</span><span id="editorTotal"></span></div>
          </div>
          <p class="error" id="editorError" hidden></p>
          <button class="btn" id="createBtn" type="button">Create invoice</button>
          <a class="btn btn--ghost" href="#invoices">Cancel</a>
        </section>

        <section class="view" id="view-invoice">
          <a class="back" href="#invoices">← Back to invoices</a>
          <div class="doc" id="invoiceDoc">
            <div class="doc__head">
              <div>
                <p class="studio">MEHTA STUDIO</p>
                <h1 id="docTitle"></h1>
                <p class="sub" id="docClient"></p>
              </div>
              <span class="pill" id="statusPill"></span>
            </div>
            <table>
              <thead><tr><th>Description</th><th class="num">Hours</th><th class="num">Rate per hour</th><th class="num">Amount</th></tr></thead>
              <tbody id="docRows"></tbody>
            </table>
            <div class="row"><span>Subtotal</span><span id="docSubtotal"></span></div>
            <div class="row"><span id="docTaxLabel">GST</span><span id="docTax"></span></div>
            <div class="row row--total"><span>Total due</span><span id="docTotal"></span></div>
          </div>
          <button class="btn" id="markPaid" type="button">Mark as paid</button>
        </section>

        <section class="view" id="view-clients">
          <h1>Clients</h1>
          <p class="sub">Clients are the people or companies you send invoices to.</p>
          <table id="clientList">
            <thead><tr><th>Client</th><th>Email</th><th class="num">Invoices</th><th class="num">Total billed</th><th></th></tr></thead>
            <tbody id="clientRows"></tbody>
          </table>
          <h2>Add a client</h2>
          <form id="clientForm" novalidate>
            <label class="field">Name <input id="clientName" required /></label>
            <label class="field">Email <input id="clientEmail" type="email" required /></label>
            <p class="error" id="clientError" hidden></p>
            <p class="ok" id="clientOk" hidden></p>
            <button class="btn" id="addClient" type="submit">Add client</button>
          </form>
        </section>
      </main>
    </div>

    <script src="script.js"></script>
  </body>
</html>
`;

const CSS = `:root { --ink: #0f172a; --muted: #64748b; --line: #e2e8f0; --accent: #0f766e; --bg: #f8fafc; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 13px/1.45 system-ui, -apple-system, sans-serif; font-variant-numeric: tabular-nums; }
a { color: inherit; text-decoration: none; }
.shell { display: grid; grid-template-columns: 188px 1fr; min-height: 100vh; }
.side { background: #0f172a; color: #cbd5e1; padding: 18px 14px; display: flex; flex-direction: column; gap: 18px; position: sticky; top: 0; height: 100vh; }
.brand { display: flex; align-items: center; gap: 9px; color: #fff; font-weight: 700; font-size: 15px; }
.mark { display: inline-flex; width: 24px; height: 24px; align-items: center; justify-content: center; border-radius: 5px; background: var(--accent); font-size: 13px; }
.side nav { display: flex; flex-direction: column; gap: 2px; }
.side nav a { padding: 7px 9px; border-radius: 5px; }
.side nav a:hover, .side nav a[aria-current] { background: #1e293b; color: #fff; }
main { padding: 22px 26px 40px; min-width: 0; }
.view { display: none; }
.view.on { display: block; }
h1 { margin: 0 0 4px; font-size: 20px; letter-spacing: -.01em; }
h2 { margin: 22px 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); }
.sub { margin: 0 0 16px; color: var(--muted); }
.hint { margin: 6px 0 12px; color: var(--muted); font-size: 12px; }
.more { margin: 10px 0 0; }
.link { color: var(--accent); font-weight: 600; }
.link:hover { text-decoration: underline; }
.back { display: inline-block; margin-bottom: 10px; color: var(--muted); }
.back:hover { color: var(--ink); }
.cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.stat { background: #fff; border: 1px solid var(--line); border-radius: 6px; padding: 12px; }
.stat span { display: block; color: var(--muted); font-size: 12px; }
.stat b { display: block; margin-top: 4px; font-size: 18px; }
.stat small { display: block; margin-top: 3px; color: var(--muted); font-size: 11px; }
.stat--bad b { color: #b91c1c; }
table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; }
th { text-align: left; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); background: #f8fafc; }
th, td { padding: 9px 10px; border-bottom: 1px solid var(--line); }
tbody tr:last-child td { border-bottom: 0; }
tbody tr[data-id] { cursor: pointer; transition: background .12s; }
tbody tr[data-id]:hover { background: #f1f5f9; }
td.empty { padding: 18px 10px; text-align: center; color: var(--muted); }
.num { text-align: right; }
.pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; }
.pill--paid { background: #dcfce7; color: #166534; }
.pill--sent { background: #e0e7ff; color: #3730a3; }
.pill--overdue { background: #fee2e2; color: #991b1b; }
.filters { display: flex; gap: 6px; margin: 10px 0 0; }
.filters button { padding: 5px 12px; border: 1px solid var(--line); border-radius: 999px; background: #fff; font: inherit; cursor: pointer; transition: border-color .12s, background .12s; }
.filters button:hover { border-color: #94a3b8; }
.filters button.on { background: var(--ink); border-color: var(--ink); color: #fff; }
.btn { display: inline-block; margin-top: 14px; padding: 8px 14px; border: 0; border-radius: 6px; background: var(--accent); color: #fff; font: 600 13px system-ui, sans-serif; cursor: pointer; }
.btn:hover { filter: brightness(1.08); }
.btn:disabled { opacity: .45; cursor: default; }
.btn--ghost { background: #fff; color: var(--ink); border: 1px solid var(--line); }
.btn--small { margin-top: 0; padding: 4px 10px; font-size: 12px; }
td .btn { margin-top: 0; }
.side .btn { margin-top: auto; text-align: center; }
.step { display: flex; align-items: center; gap: 8px; margin: 24px 0 4px; font-size: 14px; text-transform: none; letter-spacing: 0; color: var(--ink); }
.step span { display: inline-flex; width: 20px; height: 20px; align-items: center; justify-content: center; border-radius: 50%; background: var(--accent); color: #fff; font-size: 11px; font-weight: 700; }
.field { display: block; margin: 12px 0 0; color: var(--muted); font-size: 12px; }
.field--short { max-width: 140px; }
.field input, .field select, td input { display: block; width: 100%; margin-top: 4px; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 5px; font: inherit; color: var(--ink); background: #fff; }
.field input:focus, .field select:focus, td input:focus { outline: 2px solid var(--accent); outline-offset: -1px; border-color: transparent; }
td input { margin: 0; }
td input.n { text-align: right; max-width: 78px; margin-left: auto; }
.totals { margin-top: 14px; max-width: 300px; margin-left: auto; }
.row { display: flex; justify-content: space-between; padding: 7px 0; border-top: 1px solid var(--line); }
.row span:first-child { color: var(--muted); }
.row--total { font-weight: 700; font-size: 15px; border-top: 2px solid var(--ink); }
.row--total span:first-child { color: var(--ink); }
.error { margin: 10px 0 0; color: #b91c1c; font-weight: 500; }
.ok { margin: 10px 0 0; color: #166534; font-weight: 500; }
.doc { background: #fff; border: 1px solid var(--line); border-radius: 6px; padding: 22px; margin-bottom: 4px; }
.doc__head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
.studio { margin: 0 0 4px; font-size: 11px; font-weight: 700; letter-spacing: .14em; color: var(--accent); }
.doc table { border: 0; margin-bottom: 10px; }
@media (max-width: 760px) {
  .shell { grid-template-columns: 1fr; align-content: start; }
  .side { position: static; height: auto; flex-direction: row; align-items: center; flex-wrap: wrap; gap: 8px 14px; }
  .side nav { flex-direction: row; }
  .side .btn { margin: 0 0 0 auto; }
  .cards { grid-template-columns: repeat(2, 1fr); }
  main { padding: 16px; }
}
@media (max-width: 460px) { .cards { grid-template-columns: 1fr; } }
`;

const JS = `const money = (n) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const line = (desc, hours, rate) => ({ desc, hours, rate });

const seed = () => ({
  clients: ${JSON.stringify(LEDGERLINE_CLIENTS)},
  invoices: [
    { id: "INV-1042", client: "Sharma Logistics", due: "26 Feb", status: "overdue", tax: 18, lines: [line("Brand identity design", 18, 1500)] },
    { id: "INV-1041", client: "Bright Smile Dental", due: "14 Feb", status: "paid", tax: 18, lines: [line("Website redesign", 24, 1800)] },
    { id: "INV-1040", client: "Vedant Capital", due: "20 Mar", status: "sent", tax: 18, lines: [line("Annual report layout", 30, 2000)] },
    { id: "INV-1039", client: "Urban Print & Pack", due: "02 Feb", status: "paid", tax: 18, lines: [line("Packaging illustrations", 12, 1400)] },
    { id: "INV-1038", client: "Sharma Logistics", due: "20 Jan", status: "paid", tax: 18, lines: [line("Logo refinement", 8, 1500)] },
    { id: "INV-1037", client: "Vedant Capital", due: "08 Feb", status: "overdue", tax: 18, lines: [line("Pitch deck", 10, 2000)] },
  ],
});
const freshDraft = () => ({ client: "", tax: 18, lines: [line("", 1, 0)] });

let { clients, invoices } = seed();
let current = invoices[0];
let filter = "all";
let draft = freshDraft();

const $ = (id) => document.getElementById(id);
const sub = (inv) => inv.lines.reduce((sum, l) => sum + l.hours * l.rate, 0);
const tax = (inv) => Math.round(sub(inv) * inv.tax) / 100;
const total = (inv) => sub(inv) + tax(inv);
const pill = (status) => '<span class="pill pill--' + status + '">' + status[0].toUpperCase() + status.slice(1) + "</span>";

const drawDashboard = () => {
  const owed = invoices.filter((i) => i.status !== "paid");
  $("outstanding").textContent = money(owed.reduce((s, i) => s + total(i), 0));
  $("overdueTotal").textContent = money(invoices.filter((i) => i.status === "overdue").reduce((s, i) => s + total(i), 0));
  $("paidTotal").textContent = money(invoices.filter((i) => i.status === "paid").reduce((s, i) => s + total(i), 0));
  $("invoiceCount").textContent = invoices.length;
  $("recentRows").innerHTML = invoices.slice(0, 4).map((i) =>
    '<tr data-id="' + i.id + '"><td>' + i.id + "</td><td>" + i.client + "</td><td>" + pill(i.status) + '</td><td class="num">' + money(total(i)) + "</td></tr>").join("");
};

const drawInvoices = () => {
  document.querySelectorAll("#filters button").forEach((b) => b.classList.toggle("on", b.dataset.filter === filter));
  const shown = invoices.filter((i) => filter === "all" || i.status === filter);
  $("invoiceRows").innerHTML = shown.length
    ? shown.map((i) =>
        '<tr data-id="' + i.id + '"><td>' + i.id + "</td><td>" + i.client + "</td><td>" + i.due + "</td><td>" + pill(i.status) + '</td><td class="num">' + money(total(i)) + "</td></tr>").join("")
    : '<tr><td colspan="5" class="empty">No invoices with this status yet.</td></tr>';
};

const drawTotals = () => {
  const d = { lines: draft.lines, tax: draft.tax };
  $("editorSubtotal").textContent = money(sub(d));
  $("editorTaxLabel").textContent = "GST (" + draft.tax + "%)";
  $("editorTax").textContent = money(tax(d));
  $("editorTotal").textContent = money(total(d));
};

const drawEditor = () => {
  $("client").innerHTML = '<option value="">Choose a client</option>' + clients.map((c) => "<option>" + c.name + "</option>").join("");
  $("client").value = draft.client;
  $("taxSelect").value = String(draft.tax);
  $("lineRows").innerHTML = draft.lines.map((l, i) =>
    '<tr data-line="' + i + '"><td><input data-f="desc" value="' + l.desc + '" placeholder="What did you work on?" /></td>' +
    '<td><input class="n" data-f="hours" type="number" min="0" value="' + l.hours + '" /></td>' +
    '<td><input class="n" data-f="rate" type="number" min="0" value="' + l.rate + '" /></td>' +
    '<td class="num amt">' + money(l.hours * l.rate) + "</td>" +
    '<td><button class="btn btn--ghost" data-remove="' + i + '" type="button">Remove</button></td></tr>').join("");
  $("editorError").hidden = true;
  drawTotals();
};

const drawInvoice = () => {
  $("docTitle").textContent = "Invoice " + current.id;
  $("docClient").textContent = "Billed to " + current.client + " · due " + current.due;
  $("statusPill").className = "pill pill--" + current.status;
  $("statusPill").textContent = current.status[0].toUpperCase() + current.status.slice(1);
  $("docRows").innerHTML = current.lines.map((l) =>
    "<tr><td>" + l.desc + '</td><td class="num">' + l.hours + '</td><td class="num">' + money(l.rate) + '</td><td class="num">' + money(l.hours * l.rate) + "</td></tr>").join("");
  $("docSubtotal").textContent = money(sub(current));
  $("docTaxLabel").textContent = "GST (" + current.tax + "%)";
  $("docTax").textContent = money(tax(current));
  $("docTotal").textContent = money(total(current));
  $("markPaid").disabled = current.status === "paid";
};

const drawClients = () => {
  $("clientRows").innerHTML = clients.map((c) => {
    const theirs = invoices.filter((i) => i.client === c.name);
    return "<tr><td>" + c.name + "</td><td>" + c.email + '</td><td class="num">' + theirs.length + '</td><td class="num">' +
      money(theirs.reduce((s, i) => s + total(i), 0)) +
      '</td><td class="num"><button class="btn btn--ghost btn--small" data-bill="' + c.name + '" type="button">New invoice</button></td></tr>';
  }).join("");
};

const draw = { dashboard: drawDashboard, invoices: drawInvoices, editor: drawEditor, invoice: drawInvoice, clients: drawClients };
const group = { dashboard: "dashboard", invoices: "invoices", editor: "invoices", invoice: "invoices", clients: "clients" };

const route = () => {
  const view = draw[location.hash.slice(1)] ? location.hash.slice(1) : "dashboard";
  draw[view]();
  document.querySelectorAll(".view").forEach((el) => el.classList.toggle("on", el.id === "view-" + view));
  document.querySelectorAll("[data-nav]").forEach((a) => (group[view] === a.dataset.nav ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
};

const open = (id) => { current = invoices.find((i) => i.id === id); location.hash = "invoice"; };

// In a srcdoc frame a bare "#view" link resolves against the host page and would load it inside the frame, so links are handled here.
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href^='#']");
  if (link) { e.preventDefault(); location.hash = link.getAttribute("href").slice(1); }
  const row = e.target.closest("tr[data-id]");
  if (row) open(row.dataset.id);
  const f = e.target.closest("[data-filter]");
  if (f) { filter = f.dataset.filter; drawInvoices(); }
  const rm = e.target.closest("[data-remove]");
  if (rm && draft.lines.length > 1) { draft.lines.splice(Number(rm.dataset.remove), 1); drawEditor(); }
  const bill = e.target.closest("[data-bill]");
  if (bill) { draft.client = bill.dataset.bill; location.hash = "editor"; }
});

$("addLine").addEventListener("click", () => { draft.lines.push(line("", 1, 0)); drawEditor(); });
$("lineRows").addEventListener("input", (e) => {
  const tr = e.target.closest("tr");
  const l = draft.lines[Number(tr.dataset.line)];
  l[e.target.dataset.f] = e.target.dataset.f === "desc" ? e.target.value : Number(e.target.value) || 0;
  tr.querySelector(".amt").textContent = money(l.hours * l.rate);
  drawTotals();
});
$("taxSelect").addEventListener("change", (e) => { draft.tax = Number(e.target.value); drawTotals(); });
$("client").addEventListener("change", (e) => { draft.client = e.target.value; });

$("createBtn").addEventListener("click", () => {
  const filled = draft.lines.filter((l) => l.desc.trim() && l.hours > 0 && l.rate > 0);
  const err = !draft.client ? "Choose a client." : !filled.length ? "Add at least one line with a description, hours and a rate." : "";
  $("editorError").hidden = !err;
  $("editorError").textContent = err;
  if (err) return;
  const id = "INV-" + (1043 + invoices.length - 6);
  invoices.unshift({ id, client: draft.client, due: "30 Mar", status: "sent", tax: draft.tax, lines: filled });
  draft = freshDraft();
  open(id);
});

$("markPaid").addEventListener("click", () => { current.status = "paid"; drawInvoice(); });

$("clientForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("clientName").value.trim();
  const email = $("clientEmail").value.trim();
  const err = !name ? "Enter the client's name." : !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email) ? "Enter a valid email, like name@company.com." : "";
  $("clientError").hidden = !err;
  $("clientError").textContent = err;
  $("clientOk").hidden = true;
  if (err) return;
  clients.push({ name, email });
  $("clientForm").reset();
  drawClients();
  $("clientOk").hidden = false;
  $("clientOk").textContent = name + " added. You can now send them an invoice.";
});

window.addEventListener("hashchange", route);
route();

// ── The instructor ──
// The course intro drives this app from outside: it resets the sample data, shows a screen, and runs a list of
// actions with a visible cursor. A real click by the viewer is reported so the intro can step aside.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// The coach's own styles live here, not in styles.css, so they stay when the coach switches the app's CSS off.
const coachStyle = document.createElement("style");
coachStyle.textContent = [
  '#__cursor { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none; opacity: 0; margin: -2px 0 0 -3px; transition: transform .55s cubic-bezier(.4, 0, .2, 1), opacity .2s; filter: drop-shadow(0 2px 3px rgba(32,32,32,.35)); }',
  '#__cursor::before { content: ""; position: absolute; left: -13px; top: -13px; width: 28px; height: 28px; border-radius: 50%; background: rgba(214,173,69,.35); animation: __halo 1.6s ease-in-out infinite; }',
  '@keyframes __halo { 50% { transform: scale(1.6); opacity: .15; } }',
  '.__ripple { position: fixed; z-index: 2147483646; width: 28px; height: 28px; margin: -14px 0 0 -14px; border: 2px solid #d6ad45; border-radius: 50%; pointer-events: none; animation: __rip .5s ease-out forwards; }',
  '@keyframes __rip { from { transform: scale(.3); opacity: 1; } to { transform: scale(1.5); opacity: 0; } }',
  '.__active { outline: 2px solid #0f766e !important; outline-offset: -1px; }',
].join("\\n");
document.head.appendChild(coachStyle);
const appCss = () => document.querySelector('style[data-file="styles.css"]');
const setCss = (on) => { const el = appCss(); if (el && el.sheet) el.sheet.disabled = !on; };
const cursor = document.createElement("div");
cursor.id = "__cursor";
// The coach's hand, the same one that points in the editor, so it never reads as the viewer's own mouse.
cursor.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" style="position:relative"><path d="M3 2l7 19 2.6-7.4L20 11z" fill="#202020" stroke="#d6ad45" stroke-width="1.6" stroke-linejoin="round"/></svg>';
document.body.appendChild(cursor);
let runId = 0;
let at = { x: 40, y: 40 };
// On the viewer's turn: the element the coach is waiting for them to press.
let awaitSel = null;

const moveTo = async (selector, speed) => {
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  at = { x: r.left + Math.min(r.width / 2, 70), y: r.top + r.height / 2 };
  cursor.style.transitionDuration = 550 / speed + "ms";
  cursor.style.opacity = "1";
  cursor.style.transform = "translate(" + at.x + "px," + at.y + "px)";
  await sleep(620 / speed);
  return el;
};
const ripple = () => {
  const dot = document.createElement("i");
  dot.className = "__ripple";
  dot.style.left = at.x + "px";
  dot.style.top = at.y + "px";
  document.body.appendChild(dot);
  setTimeout(() => dot.remove(), 600);
};
const setValue = (el, value, type) => {
  el.value = value;
  el.dispatchEvent(new Event(type, { bubbles: true }));
};
// An element that isn't on the page is skipped, so the cursor never stalls on it.
const perform = async (a, speed, id) => {
  if (a.do === "wait") return sleep(a.ms / speed);
  const el = await moveTo(a.on || a.into, speed);
  if (!el || a.do === "hover") return;
  if (a.do === "click") { ripple(); await sleep(160 / speed); el.click(); await sleep(260 / speed); }
  if (a.do === "choose") { ripple(); await sleep(200 / speed); setValue(el, a.value, "change"); await sleep(400 / speed); }
  if (a.do === "type") {
    el.classList.add("__active");
    setValue(el, "", "input");
    for (const ch of a.text) {
      if (id !== runId) break;
      setValue(el, el.value + ch, "input");
      await sleep(65 / speed);
    }
    await sleep(250 / speed);
    el.classList.remove("__active");
  }
};

const reset = (view) => {
  runId++;
  setCss(true);
  cursor.style.opacity = "0";
  ({ clients, invoices } = seed());
  current = invoices[0];
  filter = "all";
  draft = freshDraft();
  $("clientForm").reset();
  $("clientError").hidden = true;
  $("clientOk").hidden = true;
  document.querySelectorAll(".__active").forEach((el) => el.classList.remove("__active"));
  location.hash = view;
  route();
};

window.addEventListener("message", async (e) => {
  const d = e.data;
  if (!d || !d.__intro) return;
  if (d.__intro === "reset") reset(d.view || "dashboard");
  if (d.__intro === "view") { location.hash = d.view; route(); }
  if (d.__intro === "stop") runId++;
  if (d.__intro === "hide") cursor.style.opacity = "0";
  if (d.__intro === "css") setCss(!!d.on);
  if (d.__intro === "await") awaitSel = d.selector || null;
  if (d.__intro === "run") {
    const id = ++runId;
    for (const a of d.actions) {
      if (id !== runId) return;
      await perform(a, d.speed || 1, id);
    }
    if (id === runId) parent.postMessage({ __intro: "done", key: d.key }, "*");
  }
  if (d.__intro === "snapshot") parent.postMessage({ __intro: "snapshot", id: d.id, state: snapshot(), reads: (d.selectors || []).map(read) }, "*");
});

// What the coach is told about the screen when it answers: the state behind it, not the pixels.
const shownText = (id) => ($(id).hidden ? null : $(id).textContent);
const snapshot = () => ({
  view: draw[location.hash.slice(1)] ? location.hash.slice(1) : "dashboard",
  filter,
  openInvoice: current.id,
  invoices: invoices.map((i) => ({
    id: i.id,
    client: i.client,
    due: i.due,
    status: i.status,
    work: i.lines.map((l) => (l.desc || "untitled") + ", " + l.hours + " h at " + money(l.rate)).join("; "),
    gst: i.tax,
    total: money(total(i)),
  })),
  clients: clients.map((c) => c.name),
  draft: { client: draft.client, lines: draft.lines.length, total: money(total({ lines: draft.lines, tax: draft.tax })) },
  editorError: shownText("editorError"),
  clientError: shownText("clientError"),
  clientOk: shownText("clientOk"),
});
const read = (selector) => {
  let el = null;
  try { el = document.querySelector(selector); } catch (e) {}
  if (!el) return { selector, visible: false, text: "" };
  const visible = el.getClientRects().length > 0 && !el.closest("[hidden]");
  return { selector, visible, text: (el.value !== undefined && el.tagName !== "BUTTON" ? el.value : el.textContent).trim().replace(/\\s+/g, " ") };
};
// The coach's names for things, so a press can be reported as the thing the learner pressed.
const TARGETS = Object.entries(${JSON.stringify(Object.fromEntries(Object.entries(LEDGERLINE_TARGETS).map(([id, t]) => [id, t.selector])))});
const named = (el) => {
  for (let n = el; n && n.matches; n = n.parentElement) {
    const hit = TARGETS.find(([, selector]) => n.matches(selector));
    if (hit) return hit[0];
  }
  return null;
};
const labelOf = (el) => {
  const n = el.closest("button, a, input, select, textarea, tr, .stat, li") || el;
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) return (n.getAttribute("placeholder") || n.name || n.id || n.tagName.toLowerCase()) + " field";
  return (n.innerText || n.textContent).trim().replace(/\\s+/g, " ");
};
// A real press (a scripted click never fires pointerdown) means the viewer took the mouse, or did what the coach asked.
document.addEventListener("pointerdown", (e) => {
  const el = e.target;
  if (!el || !el.closest) return;
  const asked = awaitSel && el.closest(awaitSel);
  parent.postMessage({ __intro: asked ? "tapped" : "touch", target: named(el), text: labelOf(el), view: location.hash.slice(1) }, "*");
}, true);
`;

export const LEDGERLINE_APP_FILES = [
  { name: 'index.html', language: 'html' as const, content: HTML },
  { name: 'styles.css', language: 'css' as const, content: CSS },
  { name: 'script.js', language: 'javascript' as const, content: JS },
];
