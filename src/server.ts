import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { logger } from './config.js';
import { AnthropicExtractor } from './extractor.js';
import { extractContractTermsTool } from './tools/extract_contract_terms.js';
import { extractInvoiceTool } from './tools/extract_invoice.js';
import { extractReceiptTool } from './tools/extract_receipt.js';

const TOOL_INPUT_SCHEMA = {
  type: 'object' as const,
  properties: {
    source: { type: 'string', enum: ['url', 'base64'] },
    document_url: { type: 'string', format: 'uri' },
    document_base64: { type: 'string' },
    mime_type: { type: 'string' },
  },
  required: ['source'],
};

const main = async () => {
  logger.info('Starting ReceiptVision MCP Server');

  const server = new Server(
    { name: 'receipt-vision-mcp', version: '0.1.0' },
    { capabilities: { tools: {} } }
  );

  const extractor = new AnthropicExtractor();
  const tools = [
    extractReceiptTool(extractor),
    extractInvoiceTool(extractor),
    extractContractTermsTool(extractor),
  ];
  const toolMap = new Map(tools.map((t) => [t.name, t]));

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: tools.map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: TOOL_INPUT_SCHEMA,
    })),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const tool = toolMap.get(request.params.name);
    if (!tool) {
      throw new Error(`Unknown tool: ${request.params.name}`);
    }
    const params = tool.input.parse(request.params.arguments);
    const result = await tool.handler(params);
    return {
      content: [{ type: 'text', text: JSON.stringify(result) }],
    };
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info('Server is listening on stdio');
};

main().catch((err) => {
  logger.error('Fatal error during startup', err);
  process.exit(1);
});
