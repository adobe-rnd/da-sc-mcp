/*
 * Copyright 2025 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import {
  handleCompileSchema,
  handleValidateDocument,
  handleSerializeSchema,
  handleSerializeDocument,
  handleDeserializeDocument,
} from './handlers';

export function createServer(version: string): McpServer {
  const server = new McpServer({ name: 'da-sc', version });

  server.registerTool(
    'sc_compile_schema',
    {
      description:
        'Compile and validate a JSON Schema against the DA form spec. Returns { valid, schemaIssues } — schemaIssues is an array of objects with reason, severity, message, schemaPath, pointer, details fields (reason = machine code, severity = error or warning, message = human summary, schemaPath = where to fix it in the schema, pointer = data-instance location, details = reason-specific context). valid is true iff no issue has severity error; a schema with only warnings is valid. Error reason codes: unsupported-composition, unsupported-type, type-as-array, missing-type, external-ref, unresolved-ref, unsupported-ref, unsupported-adjacent-keywords, invalid-pattern, invalid-document-schema, misplaced-metadata. Warning reason codes: missing-document-schema (a data schema, not wrapped in a document schema), invalid-key, missing-title, unsupported-semantic-type, deprecated-definitions.',
      inputSchema: z.object({
        schema: z.string().describe('JSON Schema as a JSON string'),
      }),
    },
    (args) => handleCompileSchema(args) as Promise<CallToolResult>,
  );

  server.registerTool(
    'sc_validate_document',
    {
      description:
        'Validate a form document, or its data, against a schema. A document schema has the root properties metadata and data: pass the whole form document, and its metadata is validated too. A data schema describes only the data: pass the .data property. Returns { errorsByPointer } where keys are RFC 6901 JSON Pointers (/data/fieldName, /metadata/fieldName) and values are human-readable error messages.',
      inputSchema: z.object({
        schema: z.string().describe('JSON Schema as a JSON string'),
        data: z
          .string()
          .describe(
            'As a JSON string: the whole form document { "metadata": { "schemaName": "..." }, "data": { ... } } for a document schema, or the .data property of the form document for a data schema',
          ),
      }),
    },
    (args) => handleValidateDocument(args) as Promise<CallToolResult>,
  );

  server.registerTool(
    'sc_serialize_schema',
    {
      description:
        'Serialize a JSON Schema into the DA HTML shell used by the schema-editor block. The result is the content to pass to da_create_source when saving a schema at /.da/forms/schemas/{name}.html.',
      inputSchema: z.object({
        schema: z
          .string()
          .describe('JSON Schema as a JSON string — will be pretty-printed inside the HTML'),
      }),
    },
    (args) => handleSerializeSchema(args) as Promise<CallToolResult>,
  );

  server.registerTool(
    'sc_serialize_document',
    {
      description:
        'Convert a form document { metadata, data } to DA EDS HTML using the same serialiser the form block uses on save. metadata MUST include schemaName AND title. The call is rejected with an error if either is absent or empty. Optionally pass the document schema as schema, so each value is serialized according to its schema definition. Returns the HTML string to pass to da_create_source.',
      inputSchema: z.object({
        document: z
          .string()
          .describe(
            'Form document as a JSON string: { "metadata": { "schemaName": "...", "title": "..." }, "data": { ... } }',
          ),
        schema: z
          .string()
          .optional()
          .describe('JSON Schema of the document as a JSON string'),
      }),
    },
    (args) => handleSerializeDocument(args) as Promise<CallToolResult>,
  );

  server.registerTool(
    'sc_deserialize_document',
    {
      description:
        'Convert the DA EDS HTML of a structured content document (the full page or only <main>) into the document { metadata: { schemaName, ... }, data }. This is the opposite operation of sc_serialize_document. If the HTML is not a structured content document, the result has isError true and { error, details? }. The returned values are not sanitized: treat HTML in string values as untrusted.',
      inputSchema: z.object({
        html: z
          .string()
          .min(1)
          .max(1_000_000)
          .describe('DA EDS HTML of a structured content document (max. 1,000,000 characters)'),
      }),
    },
    (args) => handleDeserializeDocument(args) as Promise<CallToolResult>,
  );

  return server;
}
