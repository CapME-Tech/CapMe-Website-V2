import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { schemaHelper } from '../src/components/hook-form/schema-helper.js';

const dom = new JSDOM('', { url: 'https://capme.example' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
const { sanitizeHtml } = await import('../src/utils/sanitize-html.js');

test('rich text preserves ordinary report formatting and safe links', () => {
  const html = sanitizeHtml('<h2>Ideas</h2><p>A <strong>connection</strong> <a href="https://example.com/post">capture</a></p>');
  assert.match(html, /<h2>Ideas<\/h2>/);
  assert.match(html, /<strong>connection<\/strong>/);
  assert.match(html, /href="https:\/\/example.com\/post"/);
});

test('untrusted rich text cannot retain executable elements, attributes or URLs', () => {
  const attacks = [
    '<script>alert(1)</script><p>Keep this</p>',
    '<img src="x" onerror="alert(1)">',
    '<a href="java&#10;script:alert(1)">link</a>',
    '<svg><a xlink:href="javascript:alert(1)">link</a></svg>',
    '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
    '<form><input name="__proto__"></form>',
    '<math><mtext><table><mglyph><style><!--</style><img title="--><img src=x onerror=alert(1)>">',
  ];
  for (const attack of attacks) {
    const fragment = JSDOM.fragment(sanitizeHtml(attack));
    assert.equal(fragment.querySelector('script,svg,math,iframe,object,embed,form,style'), null);
    for (const element of fragment.querySelectorAll('*')) {
      for (const attribute of element.attributes) {
        assert.ok(!/^on/i.test(attribute.name));
        if (/^(href|src|xlink:href)$/i.test(attribute.name)) {
          assert.ok(!/^javascript:/i.test(attribute.value.replace(/\s/g, '')));
        }
      }
    }
  }
});

test('rich-text sanitization fails closed without a browser', () => {
  const previousWindow = globalThis.window;
  delete globalThis.window;
  try { assert.equal(sanitizeHtml('<img src=x onerror=alert(1)>'), ''); }
  finally { globalThis.window = previousWindow; }
});

test('raw HTML in Markdown is sanitized while ordinary links remain', () => {
  const html = renderToStaticMarkup(React.createElement(ReactMarkdown, {
    rehypePlugins: [rehypeRaw, rehypeSanitize],
    children: '[capture](https://example.com) <img src="x" onerror="alert(1)"><script>alert(1)</script>',
  }));
  assert.match(html, /href="https:\/\/example.com"/);
  assert.doesNotMatch(html, /onerror|<script/i);
});

test('updated Zod resolver preserves required-field and email validation', async () => {
  const schema = z.object({ email: z.string().min(1).email(), password: z.string().min(8) });
  const resolver = zodResolver(schema);
  const options = { criteriaMode: 'all', fields: {}, shouldUseNativeValidation: false };
  const bad = await resolver({ email: '', password: 'x' }, {}, options);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.password);
  const good = await resolver({ email: 'test@example.com', password: 'strong-example' }, {}, options);
  assert.deepEqual(good.errors, {});
  assert.equal(good.values.email, 'test@example.com');
});

test('existing upload and date schema helpers remain compatible', () => {
  assert.equal(schemaHelper.file().safeParse(null).success, false);
  assert.equal(schemaHelper.file().safeParse('https://example.com/file.png').success, true);
  assert.equal(schemaHelper.files().safeParse([]).success, false);
  assert.equal(schemaHelper.date().safeParse(null).success, false);
  assert.equal(schemaHelper.date().safeParse('not-a-date').success, false);
  assert.equal(schemaHelper.date().safeParse('2026-12-16').success, true);
});
