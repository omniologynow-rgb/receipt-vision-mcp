import { z } from 'zod';
import { AnthropicExtractor } from '../extractor.js';
import { DocumentInputSchema, ContractSchema } from '../schemas.js';
import { getDocumentBuffer } from '../utils.js';

export const extractContractTermsTool = (extractor: AnthropicExtractor) => ({
  name: 'extract_contract_terms',
  description: 'Extracts key terms from a contract.',
  input: DocumentInputSchema,
  output: ContractSchema,
  handler: async (params: z.infer<typeof DocumentInputSchema>) => {
    const { buffer, mimeType } = await getDocumentBuffer(params);
    return extractor.extract(
      buffer,
      mimeType,
      'The parties involved, the term duration, key obligations, and termination clauses.',
      ContractSchema
    );
  },
});
