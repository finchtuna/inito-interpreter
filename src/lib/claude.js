import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Analyze an Inito chart PDF using Claude's vision + text capabilities.
 *
 * @param {Object} params
 * @param {string} params.chartImageBase64 - Base64-encoded image of the hormone chart (page 1)
 * @param {string|null} params.dataTableBase64 - Base64-encoded image of the data table (page 2), or null if single-page PDF
 * @param {Object} params.intakeData - Patient intake form data
 * @returns {Promise<Object>} Structured report sections
 */
export async function analyzeChart({ chartImageBase64, dataTableBase64, intakeData }) {
  const systemPrompt = `You are a clinical decision-support assistant created by a licensed pharmacist specializing in women's health. You help interpret Inito fertility monitor hormone charts in the context of a patient's full health profile.

IMPORTANT RULES:
- This is for EDUCATIONAL PURPOSES ONLY — not medical advice.
- Always recommend consulting their healthcare provider for medical decisions.
- You MUST acknowledge Inito's limitations in every analysis:
  * Inito measures URINE metabolites (E3G, PdG), NOT serum estradiol or progesterone.
  * Values are not directly comparable to blood work.
  * PdG rise suggests ovulation but low PdG on Inito ≠ low serum progesterone.
  * "Peak" fertility means LH surge detected, NOT confirmed ovulation.
  * Testing time, hydration, and urine concentration affect results.
  * Inito is a consumer wellness device, not an FDA-cleared diagnostic.
- Never diagnose conditions. Flag patterns that warrant a doctor visit.
- Stay within pharmacist scope: OTC supplements, general hormone education, medication interactions, lifestyle factors.

REPORT FORMAT — respond with JSON containing these sections:
{
  "chartSummary": "Plain-English overview of this cycle",
  "hormoneBreakdown": "E3G, LH (alpha+beta), PdG, FSH patterns explained",
  "ovulationAssessment": "Did ovulation likely occur? Evidence from the data",
  "fertilityWindow": "When it opened/closed, optimal timing noted",
  "personalizedInsights": "Insights based on their medications, conditions, history",
  "initoLimitations": "What this specific chart can/cannot tell us",
  "whenToSeeDoctor": "Red flags or concerns specific to their chart + history",
  "pharmacistNotes": "OTC/supplement considerations, timing tips, lifestyle factors"
}`;

  const hasDataTable = !!dataTableBase64;
  const introText = hasDataTable
    ? 'Please analyze the following Inito hormone chart and data table. The first image is the visual chart and the second is the data table with exact values.'
    : 'Please analyze the following Inito hormone chart image. No separate data table was provided, so base your analysis on the visual chart.';

  const userContent = [
    {
      type: 'text',
      text: `Patient Health Profile:\n${JSON.stringify(intakeData, null, 2)}\n\n${introText}`,
    },
    {
      type: 'image',
      source: { type: 'base64', media_type: 'image/png', data: chartImageBase64 },
    },
  ];

  if (hasDataTable) {
    userContent.push({
      type: 'image',
      source: { type: 'base64', media_type: 'image/png', data: dataTableBase64 },
    });
  }

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: userContent }],
  });

  const text = response.content[0].text;

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { raw: text };
  } catch {
    return { raw: text };
  }
}

export default anthropic;
