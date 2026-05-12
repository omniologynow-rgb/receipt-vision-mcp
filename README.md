# ReceiptVision MCP

Extract structured data from receipts, invoices, and contracts using AI vision.

## Tools

### extract_receipt
Extracts key information from a receipt image or PDF, such as the merchant name, total amount, transaction date, and line items.

### extract_invoice
Extracts key information from an invoice, including invoice number, issuer, recipient, line items, and totals.

### extract_contract_terms
Extracts key terms from a contract, such as the parties involved, term duration, key obligations, and termination clauses.

## Environment Variables
- `ANTHROPIC_API_KEY`: Your Anthropic API key is required to make calls to the Claude model.

## Local Development
1. Install dependencies: `npm install`
2. Compile the TypeScript code: `npm run build`
3. Run the server: `npm start`

## Pricing
All tools count equally toward your plan's monthly request quota. Pricing tiers are configured on MCPize.

## License
MIT
