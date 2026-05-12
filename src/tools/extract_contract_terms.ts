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
      'extract_contract_terms',
      'Extract key contract terms from a contract document. Identify the parties involved, term duration, key obligations for each party, and termination clauses.',
      ContractSchema
    );
  },
});
