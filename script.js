/* =========================================================
   BON DE SORTIE MAGASIN — app logic (vanilla JS, no backend)
   ========================================================= */

(function () {
  "use strict";

  /* ---------------------------------------------------------
     0. SAMPLE DATA
     --------------------------------------------------------- */
  const STATUS_LABELS = {
    brouillon: { text: "Brouillon", cls: "badge--draft" },
    attente: { text: "En attente", cls: "badge--wait" },
    valide: { text: "Validé — en magasin", cls: "badge--valid" },
    refuse: { text: "Refusé", cls: "badge--refused" },
    sortie: { text: "Sortie effectuée", cls: "badge--out" },
  };

  // mutable — this is the live list of bons the demo operates on.
  // responsable actions (Valider / Refuser) and magasinier actions
  // (Confirmer sortie) both mutate this array directly.
  let bons = [
    {
      num: "BS-2026-0041",
      date: "2026-08-11",
      site: "Tanger — Site industriel",
      demandeur: "Sara Benali",
      service: "Maintenance mécanique",
      articles: 3,
      statut: "attente",
    },
    {
      num: "BS-2026-0040",
      date: "2026-08-10",
      site: "Casablanca — Zone logistique",
      demandeur: "Youssef Amrani",
      service: "Production",
      articles: 5,
      statut: "valide",
    },
    {
      num: "BS-2026-0039",
      date: "2026-08-10",
      site: "Kénitra — Atelier central",
      demandeur: "Nadia Fassi",
      service: "Maintenance électrique",
      articles: 2,
      statut: "sortie",
    },
    {
      num: "BS-2026-0038",
      date: "2026-08-09",
      site: "Tanger — Site industriel",
      demandeur: "Omar Idrissi",
      service: "Qualité",
      articles: 1,
      statut: "refuse",
    },
    {
      num: "BS-2026-0037",
      date: "2026-08-08",
      site: "Tanger — Site industriel",
      demandeur: "Hind Zahiri",
      service: "Maintenance mécanique",
      articles: 4,
      statut: "valide",
    },
    {
      num: "BS-2026-0036",
      date: "2026-08-07",
      site: "Casablanca — Zone logistique",
      demandeur: "Sara Benali",
      service: "Production",
      articles: 2,
      statut: "sortie",
    },
    {
      num: "BS-2026-0035",
      date: "2026-08-06",
      site: "Kénitra — Atelier central",
      demandeur: "Karim El Amrani",
      service: "Maintenance électrique",
      articles: 6,
      statut: "valide",
    },
    {
      num: "BS-2026-0034",
      date: "2026-08-05",
      site: "Tanger — Site industriel",
      demandeur: "Youssef Amrani",
      service: "Maintenance mécanique",
      articles: 1,
      statut: "brouillon",
    },
    {
      num: "BS-2026-0033",
      date: "2026-08-04",
      site: "Casablanca — Zone logistique",
      demandeur: "Nadia Fassi",
      service: "Qualité",
      articles: 3,
      statut: "sortie",
    },
    {
      num: "BS-2026-0032",
      date: "2026-08-01",
      site: "Tanger — Site industriel",
      demandeur: "Omar Idrissi",
      service: "Production",
      articles: 2,
      statut: "valide",
    },
  ];

  const SAMPLE_PIECES = [
    {
      code: "P-001",
      designation: "Filtre à huile",
      stock: 84,
      unite: "unité",
      cc: "CC-001",
    },
    {
      code: "P-025",
      designation: "Courroie de distribution",
      stock: 12,
      unite: "unité",
      cc: "CC-001",
    },
    {
      code: "P-104",
      designation: "Roulement à billes 6204",
      stock: 230,
      unite: "unité",
      cc: "CC-002",
    },
    {
      code: "P-118",
      designation: "Joint torique 25mm",
      stock: 540,
      unite: "unité",
      cc: "CC-002",
    },
    {
      code: "P-092",
      designation: "Câble électrique 3G2.5",
      stock: 6,
      unite: "mètre",
      cc: "CC-003",
    },
    {
      code: "P-057",
      designation: "Bougie d'allumage",
      stock: 3,
      unite: "unité",
      cc: "CC-001",
    },
    {
      code: "P-071",
      designation: "Fusible 10A",
      stock: 320,
      unite: "unité",
      cc: "CC-003",
    },
    {
      code: "P-014",
      designation: "Graisse industrielle 5kg",
      stock: 18,
      unite: "bidon",
      cc: "CC-002",
    },
  ];

  // rows pre-filled for the new bon (from the original paper example)
  const INITIAL_PART_ROWS = [
    { code: "P-001", designation: "Filtre à huile", qty: 2, cc: "CC-001" },
    { code: "P-025", designation: "Courroie", qty: 1, cc: "CC-001" },
    { code: "P-104", designation: "Roulement", qty: 4, cc: "CC-002" },
  ];

  /* ---------------------------------------------------------
     1. NAVIGATION
     --------------------------------------------------------- */
  const navItems = document.querySelectorAll(".nav-item");
  const views = document.querySelectorAll(".view");
  const viewTitle = document.getElementById("viewTitle");
  const sidebar = document.querySelector(".sidebar");

  const VIEW_TITLES = {
    dashboard: "Tableau de bord",
    bons: "Bons de sortie",
    "new-bon": "Nouveau bon de sortie",
    historique: "Historique",
    pieces: "Pièces de rechange",
    parametres: "Paramètres",
  };

  function goToView(name) {
    views.forEach((v) =>
      v.classList.toggle("is-active", v.id === "view-" + name),
    );
    navItems.forEach((n) =>
      n.classList.toggle("is-active", n.dataset.view === name),
    );
    viewTitle.textContent = VIEW_TITLES[name] || "";
    sidebar.classList.remove("is-open");
    const viewArea = document.querySelector(".view-area");
    if (viewArea && typeof viewArea.scrollTo === "function") {
      viewArea.scrollTo({
        top: 0,
        behavior: "instant" in window ? "instant" : "auto",
      });
    }
  }

  navItems.forEach((btn) =>
    btn.addEventListener("click", () => goToView(btn.dataset.view)),
  );
  document
    .querySelectorAll("[data-goto]")
    .forEach((btn) =>
      btn.addEventListener("click", () => goToView(btn.dataset.goto)),
    );

  document.getElementById("burgerBtn").addEventListener("click", () => {
    sidebar.classList.toggle("is-open");
  });

  /* ---------------------------------------------------------
     2. TOASTS
     --------------------------------------------------------- */
  const toastStack = document.getElementById("toastStack");
  function showToast(message, type) {
    const toast = document.createElement("div");
    toast.className = "toast toast--" + (type || "info");
    toast.textContent = message;
    toastStack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(16px)";
      toast.style.transition = "opacity .18s ease, transform .18s ease";
      setTimeout(() => toast.remove(), 200);
    }, 3200);
  }

  /* ---------------------------------------------------------
     3. DASHBOARD — animated KPI counters + recent table
     --------------------------------------------------------- */
  function animateCounters() {
    document.querySelectorAll(".kpi-card__value").forEach((el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      let current = 0;
      const step = Math.max(1, Math.round(target / 30));
      const tick = () => {
        current = Math.min(target, current + step);
        el.textContent = current;
        if (current < target) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // nudge a KPI card up/down by a small delta (used when a responsable or
  // magasinier action changes a bon's status), so the dashboard feels alive.
  function bumpKpi(stat, delta) {
    const el = document.querySelector(`.kpi-card__value[data-stat="${stat}"]`);
    if (!el) return;
    const current = parseInt(el.textContent, 10) || 0;
    el.textContent = Math.max(0, current + delta);
  }

  // Row-level actions available depending on the bon's current status:
  //  - "attente"  -> the responsable can Valider or Refuser
  //  - "valide"   -> the demande is now at the magasin; the magasinier checks
  //                  stock and either confirms the sortie or reports a rupture
  //  - anything else is a final state, no further action
  function renderActionsCell(bon) {
    if (bon.statut === "attente") {
      return `<div class="row-actions">
        <button type="button" class="btn btn--primary btn--xs" data-action="valider" data-num="${bon.num}">Valider</button>
        <button type="button" class="btn btn--outline btn--xs" data-action="refuser" data-num="${bon.num}">Refuser</button>
      </div>`;
    }
    if (bon.statut === "valide") {
      return `<div class="row-actions">
        <button type="button" class="btn btn--outline btn--xs" data-action="sortie" data-num="${bon.num}">Confirmer sortie (stock OK)</button>
      </div>`;
    }
    return `<span class="row-actions__done">—</span>`;
  }

  function renderBonsRow(bon) {
    const status = STATUS_LABELS[bon.statut];
    return `<tr>
      <td class="mono">${bon.num}</td>
      <td>${formatDate(bon.date)}</td>
      <td>${bon.demandeur}</td>
      <td>${bon.service}</td>
      <td>${bon.articles} article${bon.articles > 1 ? "s" : ""}</td>
      <td><span class="badge ${status.cls}">${status.text}</span></td>
      <td>${renderActionsCell(bon)}</td>
    </tr>`;
  }

  function renderRecentTable() {
    const tbody = document.querySelector("#recentTable tbody");
    tbody.innerHTML = bons.slice(0, 6).map(renderBonsRow).join("");
  }

  function renderBonsTable() {
    const tbody = document.querySelector("#bonsTable tbody");
    tbody.innerHTML = bons.map(renderBonsRow).join("");
  }

  // responsable / magasinier actions triggered from the row buttons above.
  // Updates the bon's status, keeps the KPI cards in sync, re-renders every
  // table that could show this bon, and confirms the change with a toast.
  function setBonStatus(num, newStatus) {
    const bon = bons.find((b) => b.num === num);
    if (!bon) return;
    const oldStatus = bon.statut;
    if (oldStatus === newStatus) return;

    bon.statut = newStatus;

    const trackedStats = ["attente", "valide", "refuse", "sortie"];
    if (trackedStats.includes(oldStatus)) bumpKpi(oldStatus, -1);
    if (trackedStats.includes(newStatus)) bumpKpi(newStatus, 1);

    renderRecentTable();
    renderBonsTable();
    renderHistory();

    const messages = {
      valide: `Bon ${num} validé par le responsable — transmis au magasin pour vérification du stock.`,
      refuse: `Bon ${num} refusé par le responsable.`,
      sortie: `Bon ${num} — stock disponible, pièce remise par le magasinier.`,
    };
    showToast(
      messages[newStatus] || "Statut mis à jour.",
      newStatus === "refuse" ? "error" : "success",
    );
  }

  // event delegation on document: table bodies are re-rendered (innerHTML
  // replaced) on every status change, so listeners must live on a parent
  // that is never removed rather than on the buttons themselves.
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const num = btn.dataset.num;
    switch (btn.dataset.action) {
      case "valider":
        setBonStatus(num, "valide");
        break;
      case "refuser":
        setBonStatus(num, "refuse");
        break;
      case "sortie":
        setBonStatus(num, "sortie");
        break;
    }
  });

  function renderPiecesTable() {
    const tbody = document.querySelector("#piecesTable tbody");
    tbody.innerHTML = SAMPLE_PIECES.map(
      (p) => `<tr>
        <td class="mono">${p.code}</td>
        <td>${p.designation}</td>
        <td>${p.stock}${p.stock <= 10 ? ' <span class="badge badge--refused">Stock bas</span>' : ""}</td>
        <td>${p.unite}</td>
        <td class="mono">${p.cc}</td>
      </tr>`,
    ).join("");
  }

  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  /* ---------------------------------------------------------
     4. HISTORIQUE — filters
     --------------------------------------------------------- */
  function renderHistory() {
    const search = document
      .getElementById("filtSearch")
      .value.trim()
      .toLowerCase();
    const date = document.getElementById("filtDate").value;
    const site = document.getElementById("filtSite").value;
    const service = document.getElementById("filtService").value;
    const demandeur = document
      .getElementById("filtDemandeur")
      .value.trim()
      .toLowerCase();
    const statut = document.getElementById("filtStatut").value;

    // NOTE: this used to reference an undefined `SAMPLE_BONS` global and
    // would throw as soon as the historique view was rendered. It now
    // filters the live `bons` array so the history stays in sync with
    // every action taken elsewhere in the app.
    const rows = bons.filter((b) => {
      if (search && !b.num.toLowerCase().includes(search)) return false;
      if (date && b.date !== date) return false;
      if (site && b.site !== site) return false;
      if (service && b.service !== service) return false;
      if (demandeur && !b.demandeur.toLowerCase().includes(demandeur))
        return false;
      if (statut && b.statut !== statut) return false;
      return true;
    });

    const tbody = document.querySelector("#historyTable tbody");
    tbody.innerHTML = rows
      .map((bon) => {
        const status = STATUS_LABELS[bon.statut];
        return `<tr>
          <td class="mono">${bon.num}</td>
          <td>${formatDate(bon.date)}</td>
          <td>${bon.site}</td>
          <td>${bon.demandeur}</td>
          <td>${bon.service}</td>
          <td>${bon.articles} article${bon.articles > 1 ? "s" : ""}</td>
          <td><span class="badge ${status.cls}">${status.text}</span></td>
        </tr>`;
      })
      .join("");

    document.getElementById("historyEmpty").hidden = rows.length !== 0;
    document.querySelector("#historyTable").style.display =
      rows.length === 0 ? "none" : "";
  }

  ["filtSearch", "filtDate", "filtDemandeur"].forEach((id) =>
    document.getElementById(id).addEventListener("input", renderHistory),
  );
  ["filtSite", "filtService", "filtStatut"].forEach((id) =>
    document.getElementById(id).addEventListener("change", renderHistory),
  );
  document.getElementById("resetFiltersBtn").addEventListener("click", () => {
    document.getElementById("filtSearch").value = "";
    document.getElementById("filtDate").value = "";
    document.getElementById("filtSite").value = "";
    document.getElementById("filtService").value = "";
    document.getElementById("filtDemandeur").value = "";
    document.getElementById("filtStatut").value = "";
    renderHistory();
  });

  /* ---------------------------------------------------------
     5. NOUVEAU BON — bon number, parts table, preview sync
     --------------------------------------------------------- */
  const BON_NUMBER = "BS-2026-0042";
  document.getElementById("bonNumberDisplay").textContent = BON_NUMBER;
  document.getElementById("pvNum").textContent = BON_NUMBER;

  const partsBody = document.getElementById("partsTableBody");
  const partsEmpty = document.getElementById("partsEmpty");
  let rowSeq = 0;

  function makeRow(data) {
    rowSeq += 1;
    const id = "row-" + rowSeq;
    const tr = document.createElement("tr");
    tr.dataset.rowId = id;
    tr.innerHTML = `
      <td><input type="text" class="f-code" placeholder="P-000" value="${data && data.code ? data.code : ""}"></td>
      <td><input type="text" class="f-designation" placeholder="Désignation de la pièce" value="${data && data.designation ? data.designation : ""}"></td>
      <td><input type="number" class="f-qty" min="1" step="1" placeholder="0" value="${data && data.qty ? data.qty : ""}"></td>
      <td><input type="text" class="f-cc" placeholder="CC-000" value="${data && data.cc ? data.cc : ""}"></td>
      <td><button type="button" class="row-delete" aria-label="Supprimer la ligne" title="Supprimer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0 1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button></td>
    `;
    partsBody.appendChild(tr);

    tr.querySelectorAll("input").forEach((inp) =>
      inp.addEventListener("input", syncPreview),
    );
    tr.querySelector(".row-delete").addEventListener("click", () =>
      requestDeleteRow(id),
    );
    toggleEmptyState();
    syncPreview();
  }

  function toggleEmptyState() {
    partsEmpty.hidden = partsBody.children.length !== 0;
  }

  let pendingDeleteRowId = null;
  function requestDeleteRow(id) {
    pendingDeleteRowId = id;
    openModal("deleteRowModal");
  }
  document
    .getElementById("confirmDeleteRowBtn")
    .addEventListener("click", () => {
      if (pendingDeleteRowId) {
        const row = partsBody.querySelector(
          `[data-row-id="${pendingDeleteRowId}"]`,
        );
        if (row) row.remove();
        pendingDeleteRowId = null;
        toggleEmptyState();
        syncPreview();
      }
      closeModal("deleteRowModal");
      showToast("Pièce supprimée du bon.", "info");
    });

  document
    .getElementById("addRowBtn")
    .addEventListener("click", () => makeRow());

  /* ---- live preview sync (declared before makeRow() runs, since makeRow
     calls syncPreview() immediately for each initial row) ---- */
  const pv = {
    date: document.getElementById("pvDate"),
    site: document.getElementById("pvSite"),
    service: document.getElementById("pvService"),
    demandeur: document.getElementById("pvDemandeur"),
    body: document.getElementById("pvPartsBody"),
    stamp: document.querySelector(".paper__stamp"),
  };
  const ap = {
    demandeur: document.getElementById("apDemandeur"),
    date: document.getElementById("apDate"),
  };

  function syncPreview() {
    const dateVal = document.getElementById("fDate").value;
    const siteVal = document.getElementById("fSite").value;
    const serviceVal = document.getElementById("fService").value;
    const demandeurVal = document.getElementById("fDemandeur").value;

    pv.date.textContent = dateVal ? formatDate(dateVal) : "—";
    pv.site.textContent = siteVal || "—";
    pv.service.textContent = serviceVal || "—";
    pv.demandeur.textContent = demandeurVal || "—";
    ap.demandeur.textContent = demandeurVal || "—";
    ap.date.textContent = dateVal ? formatDate(dateVal) : "—";

    const rows = Array.from(partsBody.querySelectorAll("tr")).map((tr) => ({
      code: tr.querySelector(".f-code").value || "—",
      designation: tr.querySelector(".f-designation").value || "—",
      qty: tr.querySelector(".f-qty").value || "—",
      cc: tr.querySelector(".f-cc").value || "—",
    }));

    pv.body.innerHTML = rows.length
      ? rows
          .map(
            (r) => `<tr>
              <td class="mono">${r.code}</td>
              <td>${r.designation}</td>
              <td>${r.qty}</td>
              <td class="mono">${r.cc}</td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="4" style="color:var(--ink-500); padding:10px 0;">Aucune pièce ajoutée</td></tr>`;
  }

  ["fDate", "fSite", "fService", "fDemandeur"].forEach((id) =>
    document.getElementById(id).addEventListener("input", syncPreview),
  );

  // default date = today
  document.getElementById("fDate").value = new Date()
    .toISOString()
    .slice(0, 10);

  // now safe to populate the initial rows (syncPreview + pv/ap are ready)
  INITIAL_PART_ROWS.forEach(makeRow);
  syncPreview();

  /* ---------------------------------------------------------
     5b. DASHBOARD — interactive workflow ("circuit de traitement")
     Two decision points, matching the real business process:
       1. Responsable   -> Valider / Refuser
       2. Magasinier    -> Stock disponible / Rupture de stock
     --------------------------------------------------------- */
  (function initWorkflow() {
    const diagram = document.getElementById("wfDiagram");
    if (!diagram) return; // safety guard if markup isn't present

    const startBtn = document.getElementById("wfStartBtn");
    const resetBtn = document.getElementById("wfResetBtn");
    const decisionBox = document.getElementById("wfDecision");
    const refuseBtn = document.getElementById("wfRefuseBtn");
    const validateBtn = document.getElementById("wfValidateBtn");
    const stockDecisionBox = document.getElementById("wfStockDecision");
    const ruptureBtn = document.getElementById("wfRuptureBtn");
    const disponibleBtn = document.getElementById("wfDisponibleBtn");
    const statusEl = document.getElementById("wfStatus");

    const nodes = {};
    diagram
      .querySelectorAll(".wf-node")
      .forEach((n) => (nodes[n.dataset.node] = n));
    const arrows = {};
    diagram
      .querySelectorAll(".wf-arrow")
      .forEach((a) => (arrows[a.dataset.arrow] = a));

    const STEP_DELAY = 700;
    let running = false;
    let timeouts = [];

    function setStatus(text, mode) {
      statusEl.textContent = text;
      statusEl.className = "wf-status" + (mode ? " is-" + mode : "");
    }

    function clearAll() {
      Object.values(nodes).forEach((n) =>
        n.classList.remove("is-active", "is-done", "is-refused"),
      );
      Object.values(arrows).forEach((a) =>
        a.classList.remove("is-active", "is-done"),
      );
    }

    function markDone(nodeKey) {
      nodes[nodeKey].classList.remove("is-active");
      nodes[nodeKey].classList.add("is-done");
    }
    function markActive(nodeKey) {
      nodes[nodeKey].classList.add("is-active");
    }
    function arrowDone(key) {
      arrows[key].classList.remove("is-active");
      arrows[key].classList.add("is-done");
    }
    function arrowActive(key) {
      arrows[key].classList.add("is-active");
    }

    function wait(fn, delay) {
      const t = setTimeout(fn, delay);
      timeouts.push(t);
    }

    function resetWorkflow() {
      timeouts.forEach(clearTimeout);
      timeouts = [];
      running = false;
      clearAll();
      decisionBox.hidden = true;
      stockDecisionBox.hidden = true;
      startBtn.disabled = false;
      setStatus(
        "Cliquez sur « Lancer le test du circuit » pour simuler le parcours d'un bon, étape par étape.",
      );
    }

    function runWorkflow() {
      if (running) return;
      running = true;
      clearAll();
      decisionBox.hidden = true;
      stockDecisionBox.hidden = true;
      startBtn.disabled = true;

      setStatus(
        "Étape 1/6 — Le demandeur formule une demande de pièce.",
        "live",
      );
      markActive("demandeur");

      wait(() => {
        markDone("demandeur");
        arrowActive("a1");
        setStatus("Étape 2/6 — Un bon de sortie est créé et signé.", "live");
        wait(() => {
          arrowDone("a1");
          markActive("bon");
          wait(() => {
            markDone("bon");
            arrowActive("a2");
            setStatus(
              "Étape 3/6 — Le bon est envoyé au responsable pour approbation.",
              "live",
            );
            wait(() => {
              arrowDone("a2");
              markActive("responsable");
              setStatus(
                "Décision 1/2 — Le responsable approuve-t-il la demande ?",
                "live",
              );
              decisionBox.hidden = false;
            }, STEP_DELAY);
          }, STEP_DELAY);
        }, STEP_DELAY);
      }, STEP_DELAY);
    }

    function chooseRefuse() {
      decisionBox.hidden = true;
      markDone("responsable");
      arrowActive("aRefuse");
      setStatus("Le responsable refuse la demande.", "refused");
      wait(() => {
        arrowDone("aRefuse");
        nodes.refuse.classList.add("is-refused");
        setStatus(
          "Circuit terminé — bon refusé, la pièce ne sort pas du magasin.",
          "refused",
        );
        startBtn.disabled = false;
        running = false;
      }, STEP_DELAY);
    }

    function chooseValidate() {
      decisionBox.hidden = true;
      markDone("responsable");
      arrowActive("aValide");
      setStatus("Étape 4/6 — Le responsable valide la demande.", "live");
      wait(() => {
        arrowDone("aValide");
        markDone("valide");
        arrowActive("a3");
        setStatus("Étape 5/6 — Le bon est transmis au magasinier.", "live");
        wait(() => {
          arrowDone("a3");
          markActive("magasinier");
          setStatus(
            "Décision 2/2 — Le magasinier vérifie le stock physique. La pièce est-elle disponible ?",
            "live",
          );
          stockDecisionBox.hidden = false;
        }, STEP_DELAY);
      }, STEP_DELAY);
    }

    function chooseRupture() {
      stockDecisionBox.hidden = true;
      markDone("magasinier");
      arrowActive("aRupture");
      setStatus("Le magasinier constate une rupture de stock.", "refused");
      wait(() => {
        arrowDone("aRupture");
        nodes.rupture.classList.add("is-refused");
        setStatus(
          "Circuit en pause — rupture de stock, bon mis en attente de réapprovisionnement.",
          "refused",
        );
        startBtn.disabled = false;
        running = false;
      }, STEP_DELAY);
    }

    function chooseDisponible() {
      stockDecisionBox.hidden = true;
      markDone("magasinier");
      arrowActive("aDisponible");
      setStatus(
        "Étape 6/6 — Stock disponible : le magasinier prépare la pièce.",
        "live",
      );
      wait(() => {
        arrowDone("aDisponible");
        markDone("preparation");
        arrowActive("a4");
        wait(() => {
          arrowDone("a4");
          nodes.sortie.classList.add("is-done");
          setStatus(
            "Circuit terminé — la pièce a été remise et sortie du magasin.",
            "success",
          );
          startBtn.disabled = false;
          running = false;
        }, STEP_DELAY);
      }, STEP_DELAY);
    }

    startBtn.addEventListener("click", runWorkflow);
    resetBtn.addEventListener("click", resetWorkflow);
    refuseBtn.addEventListener("click", chooseRefuse);
    validateBtn.addEventListener("click", chooseValidate);
    ruptureBtn.addEventListener("click", chooseRupture);
    disponibleBtn.addEventListener("click", chooseDisponible);
  })();

  /* ---------------------------------------------------------
     6. FORM VALIDATION
     --------------------------------------------------------- */
  function validateForm() {
    let valid = true;

    // required top fields
    ["fDate", "fSite", "fService", "fDemandeur"].forEach((id) => {
      const input = document.getElementById(id);
      const field = input.closest(".field");
      const ok = input.value.trim() !== "";
      field.classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });

    // parts rows: must have at least one, code+designation required, qty > 0
    const rows = partsBody.querySelectorAll("tr");
    if (rows.length === 0) {
      valid = false;
      showToast("Ajoutez au moins une pièce au bon de sortie.", "error");
    }
    rows.forEach((tr) => {
      const code = tr.querySelector(".f-code");
      const designation = tr.querySelector(".f-designation");
      const qty = tr.querySelector(".f-qty");
      const cc = tr.querySelector(".f-cc");

      [code, designation, cc].forEach((inp) => {
        const ok = inp.value.trim() !== "";
        inp.classList.toggle("is-invalid", !ok);
        if (!ok) valid = false;
      });

      const qtyOk = parseInt(qty.value, 10) > 0;
      qty.classList.toggle("is-invalid", !qtyOk);
      if (!qtyOk) valid = false;
    });

    return valid;
  }

  /* ---------------------------------------------------------
     7. MODALS
     --------------------------------------------------------- */
  function openModal(id) {
    document.getElementById(id).classList.add("is-open");
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove("is-open");
  }
  document
    .querySelectorAll("[data-close-modal]")
    .forEach((btn) =>
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal)),
    );
  document.querySelectorAll(".modal-overlay").forEach((overlay) =>
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.remove("is-open");
    }),
  );

  /* ---------------------------------------------------------
     8. FORM ACTIONS
     --------------------------------------------------------- */
  document.getElementById("draftBtn").addEventListener("click", () => {
    showToast(
      "Bon de sortie " + BON_NUMBER + " enregistré comme brouillon.",
      "success",
    );
  });

  document.getElementById("cancelBtn").addEventListener("click", () => {
    goToView("bons");
  });

  document.getElementById("sendBtn").addEventListener("click", () => {
    if (!validateForm()) {
      showToast("Veuillez corriger les champs en surbrillance.", "error");
      const firstInvalid = document.querySelector(
        ".field.is-invalid, .is-invalid",
      );
      if (firstInvalid)
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    openModal("sendModal");
  });

  document.getElementById("confirmSendBtn").addEventListener("click", () => {
    closeModal("sendModal");
    showToast("Bon " + BON_NUMBER + " envoyé pour validation.", "success");
    setTimeout(() => goToView("bons"), 550);
  });

  /* ---------------------------------------------------------
     9. PRINT / PDF (demo)
     --------------------------------------------------------- */
  document.getElementById("printBtn").addEventListener("click", () => {
    window.print();
  });
  document.getElementById("pdfBtn").addEventListener("click", () => {
    showToast("Génération du PDF — fonctionnalité de démonstration.", "info");
  });

  /* ---------------------------------------------------------
     10. INIT
     --------------------------------------------------------- */
  renderRecentTable();
  renderBonsTable();
  renderPiecesTable();
  renderHistory();
  animateCounters();
  goToView("dashboard");
})();
