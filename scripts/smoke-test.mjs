// End-to-end smoke test for the ReceiptVision MCP stdio server.
// Spawns dist/server.js as a child, drives it via MCP protocol, and verifies
// real Anthropic-vision-extracted data comes back.

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const serverEntry = resolve(__dirname, '..', 'dist', 'server.js');

const EXPECTED_TOOLS = ['extract_receipt', 'extract_invoice', 'extract_contract_terms'];
const RECEIPT_URL = 'https://upload.wikimedia.org/wikipedia/commons/0/0b/ReceiptSwiss.jpg';
const REQUIRED_KEYS = ['merchant_name', 'total_amount', 'transaction_date', 'line_items'];

function fail(msg) {
  console.error(`SMOKE TEST FAILED: ${msg}`);
  process.exit(1);
}

// Filter undefined values out of process.env — StdioClientTransport expects Record<string, string>.
const childEnv = Object.fromEntries(
  Object.entries(process.env).filter(([, v]) => typeof v === 'string')
);

if (!childEnv.ANTHROPIC_API_KEY) {
  fail('ANTHROPIC_API_KEY is not set in the environment.');
}

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [serverEntry],
  env: childEnv,
  stderr: 'inherit',
});

const client = new Client({ name: 'receipt-vision-smoke-test', version: '0.1.0' });

let exitCode = 0;
try {
  console.log('→ Connecting to server...');
  await client.connect(transport);
  console.log('  connected.');

  console.log('→ listTools()');
  const listed = await client.listTools();
  const names = listed.tools.map((t) => t.name).sort();
  const expected = [...EXPECTED_TOOLS].sort();
  if (names.length !== expected.length || !expected.every((n, i) => n === names[i])) {
    fail(`Tool list mismatch. Expected ${JSON.stringify(expected)}, got ${JSON.stringify(names)}`);
  }
  console.log(`  tools: ${names.join(', ')}`);

  console.log('→ callTool(extract_receipt) — this calls the Anthropic API, may take a few seconds...');
  const result = await client.callTool({
    name: 'extract_receipt',
    arguments: { source: 'url', document_url: RECEIPT_URL },
  });

  if (result.isError) {
    fail(`Tool call returned isError=true: ${JSON.stringify(result.content)}`);
  }
  if (!Array.isArray(result.content) || result.content.length === 0) {
    fail(`Tool call returned no content: ${JSON.stringify(result)}`);
  }
  const textBlock = result.content.find((b) => b.type === 'text');
  if (!textBlock || typeof textBlock.text !== 'string') {
    fail(`No text block in response: ${JSON.stringify(result.content)}`);
  }

  console.log('  raw response text:');
  console.log(`  ${textBlock.text}`);

  let parsed;
  try {
    parsed = JSON.parse(textBlock.text);
  } catch (e) {
    fail(`Response is not parseable JSON: ${e.message}`);
  }

  const missing = REQUIRED_KEYS.filter((k) => !(k in parsed));
  if (missing.length > 0) {
    fail(`Response missing required keys: ${missing.join(', ')}. Got keys: ${Object.keys(parsed).join(', ')}`);
  }
  if (!Array.isArray(parsed.line_items)) {
    fail(`line_items is not an array: ${typeof parsed.line_items}`);
  }

  console.log('');
  console.log('✓ SMOKE TEST PASSED');
  console.log(`  merchant_name:    ${parsed.merchant_name}`);
  console.log(`  total_amount:     ${parsed.total_amount}`);
  console.log(`  transaction_date: ${parsed.transaction_date}`);
  console.log(`  line_items:       ${parsed.line_items.length} item(s)`);
} catch (err) {
  console.error('Unexpected error:', err);
  exitCode = 1;
} finally {
  try {
    await client.close();
  } catch {
    // ignore
  }
  process.exit(exitCode);
}
