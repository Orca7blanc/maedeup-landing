import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/seed-scene-break-wrapper.js';

const legacy = 'https://maedeup-landing.orca7blanc.workers.dev';
const current = 'https://maedeupbook.pages.dev/';
const ad = '?utm_source=meta&utm_medium=paid_social&utm_campaign=maedeup_book1&utm_content=';

test('legacy homepage sends ad clicks and direct visits to the current site', async () => {
  for (const [method, path, query] of [
    ['GET', '/', ''],
    ['GET', '/', ad + 'C'],
    ['GET', '/', ad + 'D&fbclid=test%2Bvalue%3D&analytics=off'],
    ['HEAD', '/index.html', ad + 'A'],
    ['GET', '/index.html', '?utm_term=a+b&utm_term=c%20d&next=https%3A%2F%2Fexample.org']
  ]) {
    const res = await worker.fetch(new Request(legacy + path + query, {method}), {});
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), current + query);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.body, null);
  }
});

test('legacy reader, reviews and other hosts still reach their own handlers', async () => {
  const env = {ASSETS: {fetch: async req => new Response(req.url)}};
  for (const path of ['/preview?from=home', '/read', '/reviews/kkamangsae-book1-full.html',
                      '/reviews/nanan-book3-full.html', '/landing-media/example.jpg']) {
    const res = await worker.fetch(new Request(legacy + path), env);
    assert.equal(await res.text(), legacy + path);
  }
  for (const req of [new Request(current), new Request(legacy + '/', {method: 'POST'})]) {
    const res = await worker.fetch(req, env);
    assert.equal(await res.text(), req.url);
  }
});
