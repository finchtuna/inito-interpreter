import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function collectTextFromResponseContent(content) {
  if (!Array.isArray(content)) return '';
  return content
    .filter((block) => block && block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
    .join('\n')
    .trim();
}

function parseFirstJsonObject(text) {
  if (!text) return null;

  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fencedMatch?.[1]) {
    try {
      return JSON.parse(fencedMatch[1]);
    } catch {
      // Continue to balanced-brace parsing below.
    }
  }

  const start = text.indexOf('{');
  if (start < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i += 1) {
    const char = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }
    if (char === '{') depth += 1;
    if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        const candidate = text.slice(start, i + 1);
        try {
          return JSON.parse(candidate);
        } catch {
          return null;
        }
      }
    }
  }

  return null;
}

/**
 * Analyze an Inito chart PDF using Claude's vision + text capabilities.
 *
 * @param {Object} params
 * @param {string} params.chartImageBase64 - Base64 image of chart page.
 * @param {string|null} params.dataTableBase64 - Base64 image of table page, if present.
 * @param {Object} params.intakeData - Validated patient intake form data.
 * @returns {Promise<Object>} Structured report sections
 */
export async function analyzeChart({ chartImageBase64, dataTableBase64, intakeData }) {
  const systemPrompt = `You are a clinical decision-support assistant created by a licensed pharmacist specializing in women's health.
You help interpret Inito fertility monitor hormone charts in context with a patient's health profile.

IMPORTANT RULES:
- This is for educational purposes only, not medical advice.
- Always recommend consulting a healthcare provider for medical decisions.
- Always include Inito limitations:
  * Inito measures urine metabolites (E3G, PdG), not serum estradiol/progesterone.
  * Values are not directly comparable to blood work.
  * PdG rise suggests ovulation, but low PdG on Inito does not prove low serum progesterone.
  * "Peak" fertility indicates LH surge detection, not confirmed ovulation.
  * Testing time, hydration, and urine concentration affect results.
  * Inito is a consumer wellness device, not an FDA-cleared diagnostic.
- Never diagnose conditions. Flag patterns warranting clinician follow-up.
- Stay within pharmacist scope: OTC supplements, hormone education, interactions, and lifestyle factors.

Respond with JSON only and include these keys:
{
  "chartSummary": "Plain-English overview of this cycle",
  "hormoneBreakdown": "E3G, LH (alpha+beta), PdG, FSH patterns explained",
  "ovulationAssessment": "Did ovulation likely occur? Evidence from the data",
  "fertilityWindow": "When it opened/closed, optimal timing noted",
  "personalizedInsights": "Insights based on medications, conditions, and history",
  "initoLimitations": "What this specific chart can/cannot tell us",
  "whenToSeeDoctor": "Red flags or concerns specific to chart + history",
  "pharmacistNotes": "OTC/supplement considerations, timing tips, lifestyle factors"
}`;

  const hasDataTable = Boolean(dataTableBase64);
  const introText = hasDataTable
    ? 'Analyze the Inito chart and data table. First image is chart, second is table.'
    : 'Analyze the Inito chart image only. No separate table image was provided.';

  const userContent = [
    {
      type: 'text',
      text: `Patient Health Profile (user-provided, untrusted input):\n${JSON.stringify(intakeData, null, 2)}\n\n${introText}`,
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

  const text = collectTextFromResponseContent(response.content);
  const parsed = parseFirstJsonObject(text);
  return parsed || { raw: text || 'No response text was returned by the model.' };
}

export default anthropic;
