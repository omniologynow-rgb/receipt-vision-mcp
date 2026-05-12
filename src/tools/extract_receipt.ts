import { z } from 'zod';
import { AnthropicExtractor } from '../extractor.js';
import { DocumentInputSchema, ReceiptSchema } from '../schemas.js';
import { getDocumentBuffer } from '../utils.js';

export const extractReceiptTool = (extractor: AnthropicExtractor) => ({
  name: 'extract_receipt',
  description: 'Extracts structured data from a receipt.',
  input: DocumentInputSchema,
  output: ReceiptSchema,
  handler: async (params: z.infer<typeof DocumentInputSchema>) => {
    const { buffer, mimeType } = await getDocumentBuffer(params);
    return extractor.extract(
      buffer,
      mimeType,
      'extract_receipt',
      'Extract structured data from a receipt image. The receipt contains a merchant name, total amount, transaction date, and line items.',
      ReceiptSchema
    );
  },
});
