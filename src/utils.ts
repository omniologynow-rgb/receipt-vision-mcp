import { z } from 'zod';
import { DocumentInputSchema } from './schemas.js';

export async function getDocumentBuffer(params: z.infer<typeof DocumentInputSchema>): Promise<{ buffer: Buffer; mimeType: string }> {
  if (params.source === 'url') {
    if (!params.document_url) throw new Error('Missing document_url for url source');
    const response = await fetch(params.document_url);
    if (!response.ok) {
      throw new Error(`Failed to fetch document from URL: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const mimeType = response.headers.get('content-type') || 'application/octet-stream';
    return { buffer, mimeType };
  } else {
    if (!params.document_base64 || !params.mime_type) {
      throw new Error('Missing document_base64 or mime_type for base64 source');
    }
    const buffer = Buffer.from(params.document_base64, 'base64');
    return { buffer, mimeType: params.mime_type };
  }
}
