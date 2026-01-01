'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a learning roadmap for a given subject.
 *
 * generateLearningRoadmap - A function that takes a subject as input and returns a learning roadmap.
 * GenerateLearningRoadmapInput - The input type for the generateLearningRoadmap function.
 * GenerateLearningRoadmapOutput - The return type for the generateLearningRoadmap function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLearningRoadmapInputSchema = z.object({
  subject: z.string().describe('The subject for which to generate a learning roadmap.'),
});
export type GenerateLearningRoadmapInput = z.infer<
  typeof GenerateLearningRoadmapInputSchema
>;

const GenerateLearningRoadmapOutputSchema = z.object({
  roadmap: z
    .string()
    .describe(
      'A structured learning roadmap outlining the topics and subtopics to learn in a logical sequence for the given subject.'
    ),
});
export type GenerateLearningRoadmapOutput = z.infer<
  typeof GenerateLearningRoadmapOutputSchema
>;

export async function generateLearningRoadmap(
  input: GenerateLearningRoadmapInput
): Promise<GenerateLearningRoadmapOutput> {
  return generateLearningRoadmapFlow(input);
}

const learningRoadmapPrompt = ai.definePrompt({
  name: 'learningRoadmapPrompt',
  input: {schema: GenerateLearningRoadmapInputSchema},
  output: {schema: GenerateLearningRoadmapOutputSchema},
  prompt: `You are an expert curriculum designer. Generate a comprehensive learning roadmap for the subject: {{{subject}}}. The roadmap should outline the topics and subtopics to learn in a logical sequence.`,
});

const generateLearningRoadmapFlow = ai.defineFlow(
  {
    name: 'generateLearningRoadmapFlow',
    inputSchema: GenerateLearningRoadmapInputSchema,
    outputSchema: GenerateLearningRoadmapOutputSchema,
  },
  async input => {
    const {output} = await learningRoadmapPrompt(input);
    return output!;
  }
);
