(function () {
  "use strict";

  const SAMPLES = window.INITO_SAMPLES || [];
  const { interpret } = window.InitoEngine;

  const $ = (id) => document.getElementById(id);
  const elSample = $("sampleSelect");
  const elAge = $("ageInput");
  const elCycleLen = $("cycleLenInput");
  const elTtc = $("ttcSelect");
  const elTsh = $("tshInput");
  const elMeds = $("medsInput");
  const elChart = $("chartSlot");
  const elReport = $("reportRoot");

  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function renderChart(days) {
    const W = 820, H = 170, padL = 36, padR = 16, padT = 14, padB = 26;
    const minCd = days[0].cd, maxCd = days[days.length - 1].cd;
    const xOf = (cd) => padL + ((cd - minCd) / Math.max(1, maxCd - minCd)) * (W - padL - padR);
    const yNorm = (val, maxVal) => H - padB - (Math.min(val, maxVal) / maxVal) * (H - padT - padB);

    const poly = (key, maxVal, color) => {
      const pts = days.map((d) => `${xOf(d.cd).toFixed(1)},${yNorm(d[key], maxVal).toFixed(1)}`).join(" ");
      const dots = days.map((d) => `<circle cx="${xOf(d.cd).toFixed(1)}" cy="${yNorm(d[key], maxVal).toFixed(1)}" r="3.5" fill="${color}"><title>CD${d.cd}: ${key.toUpperCase()} ${d[key]}</title></circle>`).join("");
      return `<polyline fill="none" stroke="${color}" stroke-width="2.2" points="${pts}" />${dots}`;
    };

    const labels = days
      .map((d) => `<text x="${xOf(d.cd).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="#64748b">CD${d.cd}</text>`)
      .join("");

    // PdG confirmation reference line (5 ug/mL on 0..20 scale)
    const pdgLineY = yNorm(5, 20).toFixed(1);

    elChart.innerHTML = `
      <div class="chart-head">
        <strong>Urine Hormone Metabolite Trend (Normalized Visual Scale)</strong>
        <div class="legend">
          <span><span class="lg-dot" style="background:#0ea5e9"></span>E3G (ng/mL)</span>
          <span><span class="lg-dot" style="background:#9333ea"></span>Beta-LH (mIU/mL)</span>
          <span><span class="lg-dot" style="background:#10b981"></span>PdG (ug/mL · dashed = 5 ug/mL)</span>
        </div>
      </div>
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
        <line x1="${padL}" y1="${pdgLineY}" x2="${W - padR}" y2="${pdgLineY}" stroke="#10b981" stroke-dasharray="4 4" stroke-opacity="0.55" />
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#cbd5e1" />
        ${poly("e3g", 350, "#0ea5e9")}
        ${poly("lh", 30, "#9333ea")}
        ${poly("pdg", 20, "#10b981")}
        ${labels}
      </svg>`;
  }

  function loadSample(id) {
    const s = SAMPLES.find((x) => x.id === id) || SAMPLES[0];
    elAge.value = s.intake.age;
    elCycleLen.value = s.intake.cycleLength;
    elTtc.value = s.intake.ttcDuration;
    elTsh.value = s.intake.labTSH ?? "";
    elMeds.value = s.intake.medications || "";
    document.querySelectorAll(".cond-chk").forEach((c) => (c.checked = (s.intake.conditions || []).includes(c.value)));
    run();
  }

  function run() {
    const s = SAMPLES.find((x) => x.id === elSample.value) || SAMPLES[0];
    renderChart(s.days);

    const intake = {
      age: elAge.value,
      cycleLength: elCycleLen.value,
      ttcDuration: elTtc.value,
      labTSH: elTsh.value,
      medications: elMeds.value,
      conditions: [...document.querySelectorAll(".cond-chk:checked")].map((c) => c.value),
    };
    const res = interpret(s.days, intake);
    if (res.error) {
      elReport.innerHTML = `<div class="banner banner-red"><div class="banner-title">Validation Guardrail Blocked Run</div><div class="banner-sub">${esc(res.error)}</div></div>`;
      return;
    }

    const r = res.report;
    const bCls = res.pattern === "OVULATORY_CONFIRMED" ? "banner-green" : res.pattern === "MULTI_PEAK_ANOVULATORY" ? "banner-red" : "banner-amber";

    elReport.innerHTML = `
      <div class="banner ${bCls}">
        <div class="banner-title">${esc(res.pattern.replace(/_/g, " "))}</div>
        <div class="banner-sub">${esc(r.chartSummary)}</div>
      </div>

      <div class="grid2">
        <div class="card"><h3>Hormone Breakdown</h3><p>${esc(r.hormoneBreakdown)}</p></div>
        <div class="card"><h3>Ovulation Assessment</h3><p>${esc(r.ovulationAssessment)}</p></div>
        <div class="card"><h3>Fertility Window</h3><p>${esc(r.fertilityWindow)}</p></div>
        <div class="card"><h3>Personalized Clinical Insights</h3><ul>${r.personalizedInsights.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="card"><h3>When to See a Doctor</h3><ul>${r.whenToSeeDoctor.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="card"><h3>Pharmacist Notes (Scope: Meds, Timing &amp; OTCs)</h3><ul>${r.pharmacistNotes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      </div>

      <div class="card muted">
        <h3>Mandatory Inito Limitations (Always Displayed)</h3>
        <ul>${r.initoLimitations.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>`;
  }

  elSample.innerHTML = SAMPLES.map((s) => `<option value="${esc(s.id)}">${esc(s.title)}</option>`).join("");
  elSample.addEventListener("change", () => loadSample(elSample.value));
  [elAge, elCycleLen, elTsh, elMeds].forEach((el) => el.addEventListener("input", run));
  elTtc.addEventListener("change", run);
  document.querySelectorAll(".cond-chk").forEach((c) => c.addEventListener("change", run));
  $("printBtn").addEventListener("click", () => window.print());

  loadSample(SAMPLES[0].id);
})();
