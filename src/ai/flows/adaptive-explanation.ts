'use server';
/**
 * @fileOverview Provides adaptive explanations based on user requests for simplification, repetition, or deeper dives into a topic.
 *
 * - adaptiveExplanation - A function that takes a topic and a specific request (simplify, explain again, go deeper) and returns an adapted explanation.
 * - AdaptiveExplanationInput - The input type for the adaptiveExplanation function.
 * - AdaptiveExplanationOutput - The return type for the adaptiveExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdaptiveExplanationInputSchema = z.object({
  topic: z.string().describe('The topic to explain.'),
  requestType: z.enum(['simplify', 'explain again', 'go deeper']).describe('The type of adaptation requested by the user.'),
  currentExplanation: z.string().optional().describe('The current explanation of the topic, if any.'),
  userSkillLevel: z.string().optional().describe('The users skill level.'),
});
export type AdaptiveExplanationInput = z.infer<typeof AdaptiveExplanationInputSchema>;

const AdaptiveExplanationOutputSchema = z.object({
  explanation: z.string().describe('The adapted explanation of the topic.'),
});
export type AdaptiveExplanationOutput = z.infer<typeof AdaptiveExplanationOutputSchema>;

export async function adaptiveExplanation(input: AdaptiveExplanationInput): Promise<AdaptiveExplanationOutput> {
  return adaptiveExplanationFlow(input);
}

const adaptiveExplanationPrompt = ai.definePrompt({
  name: 'adaptiveExplanationPrompt',
  input: {schema: AdaptiveExplanationInputSchema},
  output: {schema: AdaptiveExplanationOutputSchema},
  prompt: `You are an expert tutor, skilled at explaining complex topics in simple terms. A student is learning about the topic "{{topic}}".

The student has requested the following adaptation: {{requestType}}.

{{#if currentExplanation}}
The current explanation is: {{currentExplanation}}
{{/if}}

{{#if userSkillLevel}}
The users skill level is: {{userSkillLevel}}
{{/if}}

Based on the request, please provide an appropriate explanation.

If the user asked to simplify, use simpler language and avoid jargon.
If the user asked to explain again, rephrase the explanation in a different way.
If the user asked to go deeper, provide more detailed information and explore related concepts.

Ensure the explanation is clear, concise, and easy to understand.
`,
});

const adaptiveExplanationFlow = ai.defineFlow(
  {
    name: 'adaptiveExplanationFlow',
    inputSchema: AdaptiveExplanationInputSchema,
    outputSchema: AdaptiveExplanationOutputSchema,
  },
  async input => {
    const {output} = await adaptiveExplanationPrompt(input);
    return output!;
  }
);
