import Anthropic from '@anthropic-ai/sdk';
import { z, ZodType } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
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
    toolName: string,
    toolDescription: string,
    outputSchema: T
  ): Promise<z.infer<T>> {
    logger.info(`Starting extraction with tool: ${toolName}`);

    const jsonSchema = zodToJsonSchema(outputSchema, { target: 'jsonSchema7' }) as Record<string, unknown>;
    delete jsonSchema.$schema;
    if (jsonSchema.type !== 'object') {
      throw new Error(`Output schema must convert to a JSON Schema object, got: ${String(jsonSchema.type)}`);
    }

    const response = await this.anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      tools: [
        {
          name: toolName,
          description: toolDescription,
          input_schema: jsonSchema as { type: 'object'; [k: string]: unknown },
        },
      ],
      tool_choice: { type: 'tool', name: toolName },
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
              text: 'Extract the requested information from this document.',
            },
          ],
        },
      ],
    });

    const toolUseBlock = response.content.find((b) => b.type === 'tool_use');
    if (!toolUseBlock || toolUseBlock.type !== 'tool_use') {
      const types = response.content.map((b) => b.type).join(', ');
      throw new Error(`Expected tool_use block in response, got: ${types}`);
    }
    if (toolUseBlock.name !== toolName) {
      throw new Error(`Expected tool_use for ${toolName}, got ${toolUseBlock.name}`);
    }

    logger.info(`Received tool_use response for ${toolUseBlock.name}`);
    return outputSchema.parse(toolUseBlock.input);
  }
}
