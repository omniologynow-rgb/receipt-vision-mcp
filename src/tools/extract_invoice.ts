import { z } from 'zod';
import { AnthropicExtractor } from '../extractor.js';
import { DocumentInputSchema, InvoiceSchema } from '../schemas.js';
import { getDocumentBuffer } from '../utils.js';

export const extractInvoiceTool = (extractor: AnthropicExtractor) => ({
  name: 'extract_invoice',
  description: 'Extracts structured data from an invoice.',
  input: DocumentInputSchema,
  output: InvoiceSchema,
  handler: async (params: z.infer<typeof DocumentInputSchema>) => {
    const { buffer, mimeType } = await getDocumentBuffer(params);
    return extractor.extract(
      buffer,
      mimeType,
      'extract_invoice',
      'Extract structured data from an invoice image. The invoice contains an invoice number, issuer name, recipient name, line items, and totals (subtotal, tax, total).',
      InvoiceSchema
    );
  },
});
