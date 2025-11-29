'use server';
/**
 * @fileOverview An AI agent that automatically detects and removes watermarks from images.
 *
 * - autoDetectAndRemoveWatermarks - A function that handles the watermark removal process.
 * - AutoDetectAndRemoveWatermarksInput - The input type for the autoDetectAndRemoveWatermarks function.
 * - AutoDetectAndRemoveWatermarksOutput - The return type for the autoDetectAndRemoveWatermarks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutoDetectAndRemoveWatermarksInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo with a watermark, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AutoDetectAndRemoveWatermarksInput = z.infer<typeof AutoDetectAndRemoveWatermarksInputSchema>;

const AutoDetectAndRemoveWatermarksOutputSchema = z.object({
  watermarkRemovedPhotoDataUri: z
    .string()
    .describe('The photo with the watermark removed, as a data URI.'),
});
export type AutoDetectAndRemoveWatermarksOutput = z.infer<typeof AutoDetectAndRemoveWatermarksOutputSchema>;

export async function autoDetectAndRemoveWatermarks(
  input: AutoDetectAndRemoveWatermarksInput
): Promise<AutoDetectAndRemoveWatermarksOutput> {
  try {
    return await autoDetectAndRemoveWatermarksFlow(input);
  } catch (error: any) {
    console.error('Error in autoDetectAndRemoveWatermarks flow:', error);
    // Re-throw the error with a more descriptive message
    throw new Error(`Failed in auto-detect flow: ${error.message || 'An unknown error occurred'}`);
  }
}

const autoDetectAndRemoveWatermarksPrompt = ai.definePrompt({
  name: 'autoDetectAndRemoveWatermarksPrompt',
  input: {schema: AutoDetectAndRemoveWatermarksInputSchema},
  output: {schema: AutoDetectAndRemoveWatermarksOutputSchema},
  prompt: `You are an AI that removes watermarks from images.

  Given the following image, remove the watermark and return the image as a data URI.

  Image: {{media url=photoDataUri}}
  `,
});

const autoDetectAndRemoveWatermarksFlow = ai.defineFlow(
  {
    name: 'autoDetectAndRemoveWatermarksFlow',
    inputSchema: AutoDetectAndRemoveWatermarksInputSchema,
    outputSchema: AutoDetectAndRemoveWatermarksOutputSchema,
  },
  async input => {
    const {output} = await autoDetectAndRemoveWatermarksPrompt(input);
    if (!output) {
      throw new Error('The AI model did not return any output for watermark removal.');
    }
    return output;
  }
);
