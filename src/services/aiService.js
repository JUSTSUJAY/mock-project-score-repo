import OpenAI from 'openai';
import { z } from 'zod';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || 'missing-key' });
const BreakdownSchema = z.object({
  summary: z.string().min(10),
  subtasks: z.array(z.string().min(3)).min(3).max(7)
});

export async function generateTaskBreakdown({ title, description }) {
  const prompt = `Break this student task into practical subtasks. Return JSON only with summary and subtasks.\nTitle: ${title}\nDescription: ${description || 'No description provided'}`;

  try {
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You create concise, actionable task breakdowns. Do not claim you completed the work.' },
        { role: 'user', content: prompt }
      ]
    });

    const parsed = JSON.parse(response.choices[0].message.content);
    return BreakdownSchema.parse(parsed);
  } catch (error) {
    const publicError = new Error('AI breakdown service is temporarily unavailable');
    publicError.status = 502;
    publicError.publicMessage = 'Could not generate subtasks right now. Please try again later.';
    throw publicError;
  }
}
