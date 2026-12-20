/* Deterministic Inito Hormone Pattern & Pharmacist Guardrail Engine (Browser + Node UMD) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.InitoEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const INITO_LIMITATIONS = [
    "Inito measures urine metabolites (E3G, PdG), not serum estradiol or progesterone blood levels.",
    "Urine metabolite numbers are not directly interchangeable with serum lab reference ranges.",
    "Low urine PdG on Inito does NOT prove low serum progesterone; confirm with a 7-DPO serum progesterone lab if concerned.",
    "A 'Peak' reading detects an LH surge, not confirmed ovulation—ovulation is only suggested by a subsequent sustained PdG rise.",
    "First-morning urine timing, hydration status, and urine concentration can shift readings.",
    "Inito is a consumer wellness monitor, not an FDA-cleared diagnostic test. Educational guidance only—never a medical diagnosis.",
  ];

  function validateIntake(intake) {
    const errors = [];
    const age = Number(intake?.age);
    if (!Number.isFinite(age) || age < 14 || age > 60) errors.push("Age must be between 14 and 60.");
    if (intake?.cycleLength !== "" && intake?.cycleLength != null) {
      const cl = Number(intake.cycleLength);
      if (!Number.isFinite(cl) || cl < 15 || cl > 90) errors.push("Cycle length must be between 15 and 90 days.");
    }
    if (intake?.labTSH !== "" && intake?.labTSH != null) {
      const tsh = Number(intake.labTSH);
      if (!Number.isFinite(tsh) || tsh < 0 || tsh > 25) errors.push("TSH must be between 0 and 25 mIU/L.");
    }
    return errors;
  }

  function interpret(days, intake) {
    const validationErrors = validateIntake(intake);
    if (validationErrors.length) return { error: validationErrors.join(" "), validationErrors };
    if (!Array.isArray(days) || days.length < 3) return { error: "At least 3 cycle data points are required." };

    const age = Number(intake.age);
    const cycleLen = Number(intake.cycleLength) || 28;
    const tsh = intake.labTSH !== "" && intake.labTSH != null ? Number(intake.labTSH) : null;
    const meds = String(intake.medications || "").toLowerCase();
    const conds = (intake.conditions || []).map((c) => String(c).toLowerCase());
    const ttc = String(intake.ttcDuration || "");

    const peaks = days.filter((d) => d.lh >= 10 || d.status === "Peak");
    const firstPeak = peaks[0] || null;
    const highStart = days.find((d) => d.status === "High" || d.e3g >= 100) || null;
    const maxE3g = Math.max(...days.map((d) => d.e3g));
    const maxLh = Math.max(...days.map((d) => d.lh));
    const maxPdg = Math.max(...days.map((d) => d.pdg));

    const postPeakDays = firstPeak ? days.filter((d) => d.cd > firstPeak.cd) : [];
    const pdgConfirmedDays = postPeakDays.filter((d) => d.pdg >= 5 || d.status === "PdG Rise");
    const ovulationConfirmed = Boolean(firstPeak && pdgConfirmedDays.length >= 2);
    const estOvulationCd = firstPeak ? firstPeak.cd + 1 : null;
    const estLutealDays = estOvulationCd && cycleLen ? cycleLen - estOvulationCd : null;

    // Determine pattern classification
    let pattern = "INDETERMINATE";
    if (peaks.length >= 2 && !ovulationConfirmed) pattern = "MULTI_PEAK_ANOVULATORY";
    else if (ovulationConfirmed && estLutealDays !== null && estLutealDays < 10) pattern = "OVULATORY_SHORT_LUTEAL";
    else if (ovulationConfirmed) pattern = "OVULATORY_CONFIRMED";
    else if (firstPeak && !ovulationConfirmed) pattern = "LH_SURGE_UNCONFIRMED_PDG";

    // Pharmacist & clinical context insights
    const insights = [];
    const doctorFlags = [];
    const pharmNotes = [];

    if (/ibuprofen|naproxen|advil|motrin|aleve|meloxicam|celecoxib|diclofenac|nsaid/.test(meds)) {
      insights.push("Medication Interaction Flag: Regular NSAID use around the fertile window can inhibit prostaglandin-mediated follicular rupture (luteinized unruptured follicle syndrome), causing an LH surge without PdG rise.");
      pharmNotes.push("Discuss switching periovulatory pain relief from NSAIDs to acetaminophen or non-drug measures while trying to conceive.");
    }
    if (tsh !== null && tsh > 2.5) {
      insights.push(`Preconception Thyroid Check: Reported TSH is ${tsh} mIU/L. For patients on levothyroxine or actively TTC, many obstetric/endocrine guidelines target TSH < 2.5 mIU/L.`);
      doctorFlags.push(`Review TSH (${tsh} mIU/L) with your OB/GYN or endocrinologist for preconception levothyroxine dose optimization.`);
    }
    if (conds.includes("pcos") || pattern === "MULTI_PEAK_ANOVULATORY") {
      insights.push("PCOS / Multi-Peak LH Pattern: Elevated baseline LH or repeated LH surges without a sustained PdG rise are common in PCOS—a 'Peak' reading alone does not guarantee egg release.");
      pharmNotes.push("Ask your clinician whether tracked cycle monitoring, letrozole (first-line ovulation induction in PCOS), or myo-inositol is appropriate.");
    }
    if (pattern === "OVULATORY_SHORT_LUTEAL") {
      doctorFlags.push(`Estimated luteal phase is ~${estLutealDays} days (ovulation ~CD${estOvulationCd} in a ${cycleLen}-day cycle; <10 days warrants clinician review + 7-DPO serum progesterone).`);
    }
    if (!/folic|prenatal|folate/.test(meds)) {
      pharmNotes.push("Standard preconception care: verify daily prenatal vitamin containing 400–800 mcg folic acid started at least 1 month before conception.");
    } else {
      pharmNotes.push("Prenatal/folic acid supplementation is documented—continue daily throughout preconception.");
    }
    if (/levothyroxine|synthroid/.test(meds)) {
      pharmNotes.push("Administration timing: separate levothyroxine from prenatal iron/calcium by at least 4 hours to prevent absorption interference.");
    }

    // ASRM TTC referral criteria
    const ttc6Plus = ["7_12_months", "1_2_years", "2_plus_years"].includes(ttc);
    const ttc12Plus = ["1_2_years", "2_plus_years"].includes(ttc);
    if (age >= 35 && ttc6Plus) {
      doctorFlags.push(`ASRM Guideline Referral: Age ${age} (≥35) with ≥6 months TTC meets criteria for a fertility evaluation (don't wait a full year).`);
    } else if (age < 35 && ttc12Plus) {
      doctorFlags.push(`ASRM Guideline Referral: ≥12 months TTC meets criteria for an OB/GYN or reproductive endocrinology workup.`);
    }
    if (!ovulationConfirmed) {
      doctorFlags.push("No sustained urine PdG rise confirmed ovulation in this chart—if this repeats over 2–3 cycles, request a mid-luteal serum progesterone test.");
    }
    if (!doctorFlags.length) {
      doctorFlags.push("No urgent red flags identified in this cycle. Consult your OB/GYN if cycles become irregular or pregnancy does not occur within guideline timelines (12 mo if <35; 6 mo if ≥35).");
    }

    return {
      pattern,
      stats: { maxE3g, maxLh, maxPdg, peakCount: peaks.length, firstPeakCd: firstPeak?.cd || null, ovulationConfirmed, estLutealDays },
      report: {
        chartSummary:
          pattern === "OVULATORY_CONFIRMED"
            ? `Ovulatory-appearing cycle: E3G rose cleanly before a Beta-LH surge on CD${firstPeak.cd}, followed by a sustained PdG rise peaking at ${maxPdg} ug/mL.`
            : pattern === "OVULATORY_SHORT_LUTEAL"
            ? `Ovulation likely occurred around CD${estOvulationCd}, but the estimated luteal phase (~${estLutealDays} days) is shorter than typical (10–14 days).`
            : pattern === "MULTI_PEAK_ANOVULATORY"
            ? `Multiple LH peaks detected (${peaks.length} surges, max ${maxLh} mIU/mL) without a sustained PdG confirmation rise (max PdG ${maxPdg} ug/mL).`
            : `Single LH surge detected on CD${firstPeak?.cd || "?"} (max ${maxLh} mIU/mL), but urine PdG remained flat (max ${maxPdg} ug/mL) without confirming ovulation.`,
        hormoneBreakdown: `Peak E3G: ${maxE3g} ng/mL · Peak Beta-LH: ${maxLh} mIU/mL (${peaks.length} surge${peaks.length === 1 ? "" : "s"}) · Peak PdG: ${maxPdg} ug/mL.`,
        ovulationAssessment: ovulationConfirmed
          ? `Likely ovulated (~CD${estOvulationCd}): ${pdgConfirmedDays.length} post-peak readings showed sustained PdG elevation (≥5 ug/mL).`
          : `Ovulation NOT confirmed on urine PdG (max ${maxPdg} ug/mL after surge). Consider repeat cycle tracking or a 7-DPO serum progesterone lab.`,
        fertilityWindow:
          highStart && firstPeak
            ? `Fertile window opened around CD${highStart.cd} (E3G rise) and peaked on CD${firstPeak.cd} (LH surge). Highest conception probability is typically the 2–3 days leading up to and including Peak day.`
            : "No clear fertile window opening + single peak was established.",
        personalizedInsights: insights.length ? insights : ["No medication conflicts or abnormal intake labs flagged for this profile."],
        initoLimitations: INITO_LIMITATIONS,
        whenToSeeDoctor: doctorFlags,
        pharmacistNotes: pharmNotes,
      },
    };
  }

  return { interpret, validateIntake, INITO_LIMITATIONS };
});
