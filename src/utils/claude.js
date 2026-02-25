import Anthropic from '@anthropic-ai/sdk'
import { formatYearMonth } from './helpers'

function buildMonthlyLog(entries) {
  return entries
    .map((entry) => {
      const lines = [`## ${formatYearMonth(entry.yearMonth)}`]
      if (entry.prompts?.achievements)
        lines.push(`**Achievements & Wins:** ${entry.prompts.achievements}`)
      if (entry.prompts?.improvements)
        lines.push(`**Improvements & Growth:** ${entry.prompts.improvements}`)
      if (entry.prompts?.consultingMoments)
        lines.push(`**Consulting & Client Moments:** ${entry.prompts.consultingMoments}`)
      if (entry.prompts?.challengesAndAdaptability)
        lines.push(`**Challenges & Adaptability:** ${entry.prompts.challengesAndAdaptability}`)
      if (entry.prompts?.initiativeAndProactiveness)
        lines.push(`**Initiative & Proactiveness:** ${entry.prompts.initiativeAndProactiveness}`)
      if (entry.prompts?.communicationHighlights)
        lines.push(`**Communication Highlights:** ${entry.prompts.communicationHighlights}`)
      if (entry.freeformNotes)
        lines.push(`**Additional Notes:** ${entry.freeformNotes}`)
      return lines.join('\n')
    })
    .join('\n\n---\n\n')
}

export async function generateReview({ apiKey, leaderName, person, entries, onChunk }) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
  const year = entries[0].yearMonth.split('-')[0]
  const monthlyLog = buildMonthlyLog(entries)

  const prompt = `I am ${leaderName}, a manager completing an annual performance review for ${person.name}${person.role ? ` (${person.role})` : ''}.

Below are my monthly notes on ${person.name} from ${year}:

${monthlyLog}

---

Please draft text for each of the four open-feedback sections of our company performance review form. Be specific and cite actual examples from the monthly notes where possible. Write in a thoughtful first-person manager voice. Avoid vague praise — ground observations in concrete behaviors and outcomes. If you notice consistent themes (strengths, areas of growth, patterns) across the year, call them out explicitly.

Format your response with exactly these section headers on their own line:

[CONSULTING SKILLS]
Draft a paragraph about ${person.name}'s soft consulting skills — covering problem solving & decision making, client focus & relationship building, adaptability & flexibility, and initiative & proactiveness.

[HARD SKILLS]
Draft a paragraph about ${person.name}'s capability and hard skills — covering technical expertise & knowledge, time management & execution, analysis & interpretation, and strategic thinking & planning.

[COMMUNICATION SKILLS]
Draft a paragraph about ${person.name}'s communication — covering verbal communication & presentation, written communication & documentation, active listening & feedback, and collaboration & team communication.

[OVERALL FEEDBACK]
Draft a comprehensive paragraph with overall themes, a holistic assessment of the year, and any additional thoughts that don't fit neatly into the categories above.`

  const stream = client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  })

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      onChunk(event.delta.text)
    }
  }

  await stream.finalMessage()
}

export function parseSections(fullText) {
  const sections = { consulting: '', hardSkills: '', communication: '', overall: '' }

  const consultingMatch = fullText.match(/\[CONSULTING SKILLS\]([\s\S]*?)(?=\[HARD SKILLS\]|$)/)
  const hardSkillsMatch = fullText.match(/\[HARD SKILLS\]([\s\S]*?)(?=\[COMMUNICATION SKILLS\]|$)/)
  const communicationMatch = fullText.match(/\[COMMUNICATION SKILLS\]([\s\S]*?)(?=\[OVERALL FEEDBACK\]|$)/)
  const overallMatch = fullText.match(/\[OVERALL FEEDBACK\]([\s\S]*)$/)

  if (consultingMatch) sections.consulting = consultingMatch[1].trim()
  if (hardSkillsMatch) sections.hardSkills = hardSkillsMatch[1].trim()
  if (communicationMatch) sections.communication = communicationMatch[1].trim()
  if (overallMatch) sections.overall = overallMatch[1].trim()

  return sections
}
