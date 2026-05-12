import { z } from 'zod';

// Shared input schema for all tools
export const DocumentInputSchema = z.object({
  source: z.enum(['url', 'base64']),
  document_url: z.string().url().optional(),
  document_base64: z.string().optional(),
  mime_type: z.string().optional(),
}).refine(
  (data) => {
    if (data.source === 'url') {
      return !!data.document_url;
    }
    if (data.source === 'base64') {
      return !!data.document_base64 && !!data.mime_type;
    }
    return false;
  },
  {
    message: 'If source is "url", document_url is required. If source is "base64", document_base64 and mime_type are required.',
  }
);

// Output schema for extract_receipt
export const ReceiptSchema = z.object({
  merchant_name: z.string().describe('The name of the merchant.'),
  total_amount: z.number().describe('The total amount of the receipt.'),
  transaction_date: z.string().describe('The date of the transaction (YYYY-MM-DD).'),
  line_items: z.array(z.object({
    description: z.string(),
    amount: z.number(),
    quantity: z.number().optional(),
  })).describe('A list of items purchased.'),
});

// Output schema for extract_invoice
export const InvoiceSchema = z.object({
  invoice_number: z.string().describe('The invoice number.'),
  issuer_name: z.string().describe('The name of the company that issued the invoice.'),
  recipient_name: z.string().describe('The name of the recipient of the invoice.'),
  line_items: z.array(z.object({
    description: z.string(),
    unit_price: z.number(),
    quantity: z.number(),
    total_price: z.number(),
  })).describe('A list of items or services provided.'),
  totals: z.object({
    subtotal: z.number(),
    tax: z.number().optional(),
    total: z.number(),
  }).describe('The summary of all costs.'),
});

// Output schema for extract_contract_terms
export const ContractSchema = z.object({
  parties: z.array(z.string()).describe('The names of the parties involved in the contract.'),
  term_duration: z.string().describe('The length of the contract term (e.g., "12 months", "5 years").'),
  key_obligations: z.array(z.string()).describe('A summary of the key responsibilities for each party.'),
  termination_clauses: z.array(z.string()).describe('A summary of the conditions under which the contract can be terminated.'),
});
