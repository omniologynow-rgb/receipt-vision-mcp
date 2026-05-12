import Anthropic from '@anthropic-ai/sdk';
import { z, ZodType } from 'zod';
import { logger } from './config.js';

export class AnthropicExtractor {
  private anthropic: Anthropic;

  constructor() {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async extract<T extends ZodType>(
    documentBuffer: Buffer,
    mimeType: string,
    prompt: string,
    outputSchema: T
  ): Promise<z.infer<T>> {
    logger.info(`Starting extraction for prompt: ${prompt}`);

    const response = await this.anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                data: documentBuffer.toString('base64'),
                media_type: mimeType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
              },
            },
            {
              type: 'text',
              text: `Extract the following information from the document: ${prompt}. Respond with only the JSON object.`,
            },
          ],
        },
      ],
    });

    const firstBlock = response.content[0];
    if (!firstBlock || firstBlock.type !== 'text') {
      throw new Error(`Expected text response from Anthropic, got: ${firstBlock?.type}`);
    }
    const jsonText = firstBlock.text;
    logger.info('Received response from Anthropic');

    try {
      const parsedJson = JSON.parse(jsonText);
      return outputSchema.parse(parsedJson);
    } catch (error) {
      logger.error('Failed to parse JSON response from Anthropic', { jsonText, error });
      throw new Error('Invalid JSON response from AI model.');
    }
  }
}
