import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const build = read('iphone-build.mjs');
const html = read('music.html');
const callback = 'bm.spotify.callback';
const pending = 'bodymode.spotify.oauth';

// Exercise the real HTML rewrite on a clean fixture, without relying on a local build.
const start = build.indexOf('const gate =');
const end = build.indexOf("await write('iphone.html', page)", start);
assert.ok(start >= 0 && end > start);
const pages = new Map([['music.html', html], ['index.html', '<!doctype html>']]);
await runInNewContext('(async()=>{' + build.slice(start, end) + '})()', {
  out: '.', readdir: async () => [...pages.keys()],
  read: async name => pages.get(name), write: async (name, source) => pages.set(name, source)
});

function visit(search, native = true, stored = JSON.stringify({state:'test'})) {
  const events = [];
  const store = new Map([[callback, 'stale'], [pending, stored]]);
  const context = {
    navigator: {userAgent: native ? 'Safari BodyModeIOS/1.0' : 'Safari'},
    location: {search, hash: '#private', replace: url => events.push([url, store.get(callback)])},
    URLSearchParams,
    sessionStorage: {
      getItem: key => store.get(key), removeItem: key => store.delete(key),
      setItem: (key, value) => store.set(key, value)
    }
  };
  for (const [, source] of pages.get('music.html').matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    runInNewContext(source, context);
  }
  return events;
}

test('native gate routes normal pages but leaves Spotify in charge of its own callback', () => {
  assert.match(pages.get('index.html'), /BodyModeIOS/);
  assert.equal(pages.get('music.html'), html);
  assert.deepEqual(visit('?state=test&code=a%2Bb&next=untrusted'), [['/iphone.html#music','state=test&code=a%2Bb']]);
});

test('web callback preserves provider denial without leaking OAuth parameters into navigation', () => {
  assert.deepEqual(visit('?error=access_denied&state=test', false), [['/#music','state=test&error=access_denied']]);
});

test('invalid returns clear stale codes and never forward unverified credentials', () => {
  for (const search of ['','?code=a','?state=wrong&code=a','?state=test&code=a&code=b',
    '?state=test&state=test&code=a','?state=test&code=a&error=b','?state=test&code=']) {
    assert.deepEqual(visit(search), [['/iphone.html#music', undefined]]);
  }
  for (const pendingValue of [null, 'bad JSON']) {
    assert.deepEqual(visit('?state=test&code=a', true, pendingValue), [['/iphone.html#music', undefined]]);
  }
});
