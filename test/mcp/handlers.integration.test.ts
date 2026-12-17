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

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { toDocumentSchema } from '@adobe/da-sc-sdk';
import {
  handleCompileSchema,
  handleValidateDocument,
  handleSerializeDocument,
  handleDeserializeDocument,
} from '../../src/mcp/handlers';

function parseJsonContent(text: string) {
  return JSON.parse(text) as Record<string, unknown>;
}

describe('sc handlers integration (real sdk)', () => {
  it('compiles a document schema with no issues', async () => {
    const result = await handleCompileSchema({
      schema: JSON.stringify(toDocumentSchema({
        schema: {
          type: 'object',
          title: 'Person',
          properties: { name: { type: 'string', title: 'Name' } },
        },
      })),
    });

    expect(result.content[0].type).toBe('text');

    const payload = parseJsonContent(result.content[0].text);
    expect(payload.valid).toBe(true);
    expect(payload.schemaIssues).toEqual([]);
  });

  it('compiles a data schema as valid with only warnings', async () => {
    const result = await handleCompileSchema({
      schema: JSON.stringify({
        type: 'object',
        properties: { name: { type: 'string' } },
      }),
    });

    const payload = parseJsonContent(result.content[0].text);
    const issues = payload.schemaIssues as Array<{ reason: string; severity: string }>;
    expect(payload.valid).toBe(true);
    expect(issues.every((issue) => issue.severity === 'warning')).toBe(true);
    expect(issues.map((issue) => issue.reason)).toContain('missing-document-schema');
  });

  it('reports schema issues for unsupported composition keywords', async () => {
    const result = await handleCompileSchema({
      schema: JSON.stringify({
        oneOf: [
          {
            type: 'object',
            properties: {
              kind: { type: 'string' },
            },
          },
          {
            type: 'object',
            properties: {
              value: { type: 'number' },
            },
          },
        ],
      }),
    });

    expect(result.content[0].type).toBe('text');

    const payload = parseJsonContent(result.content[0].text);
    expect(payload.valid).toBe(false);
    expect(Array.isArray(payload.schemaIssues)).toBe(true);
    expect((payload.schemaIssues as unknown[]).length).toBeGreaterThan(0);

    // da-sc-sdk 0.3 shape: { reason, message, schemaPath, pointer, details }
    const [issue] = payload.schemaIssues as Array<Record<string, unknown>>;
    expect(typeof issue.reason).toBe('string');
    expect(typeof issue.message).toBe('string');
    expect(typeof issue.schemaPath).toBe('string');
    expect(typeof issue.pointer).toBe('string');
  });

  it('returns pointer-based errors from real data validation', async () => {
    const result = await handleValidateDocument({
      schema: JSON.stringify({
        type: 'object',
        properties: { name: { type: 'string' } },
        required: ['name'],
      }),
      data: JSON.stringify({}),
    });

    expect(result.content[0].type).toBe('text');

    const payload = parseJsonContent(result.content[0].text);
    expect(payload.errorsByPointer).toBeTypeOf('object');
    expect((payload.errorsByPointer as Record<string, string>)['/data/name']).toBeTypeOf('string');
  });

  it('validates the metadata and the data of a document against a document schema', async () => {
    const result = await handleValidateDocument({
      schema: JSON.stringify(toDocumentSchema({
        schema: {
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
        },
      })),
      data: JSON.stringify({ metadata: {}, data: {} }),
    });

    const payload = parseJsonContent(result.content[0].text);
    expect(Object.keys(payload.errorsByPointer as Record<string, string>))
      .toEqual(['/metadata/schemaName', '/data/name']);
  });

  it('returns multiple pointer errors for nested invalid data', async () => {
    const result = await handleValidateDocument({
      schema: JSON.stringify({
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 3 },
          profile: {
            type: 'object',
            properties: {
              age: { type: 'number', minimum: 18 },
              tags: {
                type: 'array',
                items: { type: 'string' },
                minItems: 1,
              },
            },
            required: ['age', 'tags'],
          },
        },
        required: ['name', 'profile'],
      }),
      data: JSON.stringify({
        name: 'Al',
        profile: {
          age: 15,
          tags: [],
        },
      }),
    });

    expect(result.content[0].type).toBe('text');

    const payload = parseJsonContent(result.content[0].text);
    const errorsByPointer = payload.errorsByPointer as Record<string, string>;
    const pointers = Object.keys(errorsByPointer);

    expect(pointers.length).toBeGreaterThanOrEqual(2);
    expect(errorsByPointer['/data/name']).toBeTypeOf('string');
    expect(pointers.some((pointer) => pointer.startsWith('/data/profile'))).toBe(true);
  });

  it('serializes a valid document into html', async () => {
    const result = await handleSerializeDocument({
      document: JSON.stringify({
        metadata: {
          schemaName: 'integration-schema',
          title: 'Integration Title',
        },
        data: {
          name: 'Ada',
        },
      }),
    });

    expect(result.isError).toBeUndefined();
    expect(result.content[0].type).toBe('text');
    expect(result.content[0].text).toContain('<body>');
    expect(result.content[0].text).toContain('integration-schema');
    expect(result.content[0].text).toContain('Integration Title');
    expect(result.content[0].text).toContain('Ada');
  });

  it('serializes a richer document payload into html', async () => {
    const result = await handleSerializeDocument({
      document: JSON.stringify({
        metadata: {
          schemaName: 'employee-profile',
          title: 'Advanced Integration Title',
          locale: 'en-US',
        },
        data: {
          name: 'Ada Lovelace',
          location: {
            city: 'London',
            country: 'UK',
          },
          skills: ['math', 'analysis'],
        },
      }),
    });

    expect(result.isError).toBeUndefined();
    expect(result.content[0].type).toBe('text');
    expect(result.content[0].text).toContain('<body>');
    expect(result.content[0].text).toContain('employee-profile');
    expect(result.content[0].text).toContain('Advanced Integration Title');
    expect(result.content[0].text).toContain('Ada Lovelace');
    expect(result.content[0].text).toContain('London');
  });

  describe('document schema', () => {
    // rich-text makes the model's effect visible as a self:// reference in the HTML.
    const schema = {
      type: 'object',
      properties: { body: { type: 'string', 'x-semantic-type': 'rich-text' } },
    };
    const document = (body: unknown) => JSON.stringify({
      metadata: { schemaName: 'article', title: 'Article' },
      data: { body },
    });

    it('serializes a rich-text value with the model built from the schema', async () => {
      const result = await handleSerializeDocument({
        document: document('<p>Hi</p>'),
        schema: JSON.stringify(schema),
      });

      expect(result.isError).toBeUndefined();
      const html = result.content[0].text;
      expect(html).toContain('<p>self://rich-text#body-1</p>');
      expect(html).toContain('<div class="body body-1"><div><div><p>Hi</p></div></div></div>');
    });

    it('serializes without a model when no schema is given', async () => {
      const result = await handleSerializeDocument({ document: document('<p>Hi</p>') });

      expect(result.isError).toBeUndefined();
      expect(result.content[0].text).not.toContain('self://');
    });

    it('returns the SDK error when the data does not fit the schema', async () => {
      const result = await handleSerializeDocument({
        document: document(42),
        schema: JSON.stringify(schema),
      });

      expect(result.isError).toBe(true);
      expect(parseJsonContent(result.content[0].text).error).toBeTypeOf('string');
    });
  });

  describe('handleDeserializeDocument', () => {
    // Published pages of https://main--frescopa--exp-workspace.aem.live/sitemap.xml.
    // The JSON is the response of the da-sc delivery worker for the same page.
    const fixture = (name: string) => readFileSync(
      new URL(`./fixtures/${name}`, import.meta.url),
      'utf8',
    );

    it.each([
      { metadata: { schemaName: 'simple', title: 'Simple' }, data: { name: 'x' } },
      {
        metadata: { schemaName: 'nested', title: 'Nested' },
        data: {
          title: 'T', count: 3, active: true, tags: ['a', 'b'], address: { city: 'Basel', zip: 'CH-4051' },
        },
      },
      {
        metadata: { schemaName: 'rich', title: 'Rich' },
        data: { items: [{ k: 'a' }, { k: 'b' }], note: 'A & B <x> "q" — é' },
      },
    ])('round-trips a serialized document ($metadata.schemaName)', async (doc) => {
      const serialized = await handleSerializeDocument({ document: JSON.stringify(doc) });
      const html = serialized.content[0].text;

      const result = await handleDeserializeDocument({ html });

      expect(result.isError).toBeUndefined();
      expect(parseJsonContent(result.content[0].text)).toEqual(doc);
    });

    it('reads a numeric-looking string as a number (SDK reads without a schema)', async () => {
      const doc = { metadata: { schemaName: 'zip', title: 'Zip' }, data: { zip: '4051' } };
      const serialized = await handleSerializeDocument({ document: JSON.stringify(doc) });

      const result = await handleDeserializeDocument({ html: serialized.content[0].text });

      expect(parseJsonContent(result.content[0].text).data).toEqual({ zip: 4051 });
    });

    // Snapshot of the delivery worker response for the same page, captured 2026-12-08.
    it('converts a published EDS page to the delivery worker JSON', async () => {
      const html = fixture('frescopa-coffee-product.html');
      const expected = JSON.parse(fixture('frescopa-coffee-product.json'));

      const result = await handleDeserializeDocument({ html });

      expect(result.isError).toBeUndefined();
      expect(parseJsonContent(result.content[0].text)).toEqual(expected);
    });

    it('deserializes HTML with consecutive unpaired low surrogates', async () => {
      const category = '\uDC00\uDC00';
      const html = fixture('frescopa-coffee-product.html').replace('Bagged Coffee', category);
      const expected = JSON.parse(fixture('frescopa-coffee-product.json'));
      expected.data.category = category;

      const result = await handleDeserializeDocument({ html });

      expect(result.isError).toBeUndefined();
      expect(parseJsonContent(result.content[0].text)).toEqual(expected);
    });

    it('returns the same JSON for the full page and for only <main>', async () => {
      const html = fixture('frescopa-coffee-product.html');
      const main = html.match(/<main[^>]*>[\s\S]*<\/main>/)?.[0];
      expect(main).toBeDefined();

      const full = await handleDeserializeDocument({ html });
      const onlyMain = await handleDeserializeDocument({ html: main as string });

      expect(full.isError).toBeUndefined();
      expect(onlyMain.content[0].text).toBe(full.content[0].text);
    });

    it.each([
      ['a published page that is not structured content', fixture('frescopa-about-us.html')],
      ['plain HTML', '<p>Hello</p>'],
      ['an empty string', ''],
    ])('returns an error for %s', async (_label, html) => {
      const result = await handleDeserializeDocument({ html });

      expect(result.isError).toBe(true);
      expect(parseJsonContent(result.content[0].text).error).toBe(
        'The HTML is not a structured content document.',
      );
    });
  });
});
