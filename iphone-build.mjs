import { readFile, writeFile, readdir } from 'node:fs/promises';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

const out = new URL('./public-site/', import.meta.url);

const read = name =>
  readFile(new URL(name, out), 'utf8');

const write = (name, text) =>
  writeFile(new URL(name, out), text);

function cut(text, start, end, sub = '') {
  const a = text.indexOf(start);
  const b = text.indexOf(end, a + start.length);

  assert(
    a >= 0 && b > a,
    'Unexpected portal layout at ' + start
  );

  return text.slice(0, a) + sub + text.slice(b);
}

let page = await read('index.html');

let client = await readFile(
  new URL(
    './netlify/lib/iphone-client.txt',
    import.meta.url
  ),
  'utf8'
);

// Keep the original exercise animations.
page = cut(
  page,
  '  // Short, unmodified CC BY clips',
  '  // The detailed entries',
  '  function openVideoFor(){ return null }\n'
);

// Preserve Spotify while disabling Community.
page = page
  .replace(
    '<script defer src="/pwa.js"></script>',
    ''
  )

  .replace(
    '/connect.js',
    '/iphone-connect.js'
  )

  .replace(
    'if(i===8&&page!==8)window.lastMusicPage=page;',
    'if(i===9)i=15;if(i===8&&page!==8)window.lastMusicPage=page;'
  )

  .replace(
    'function render(){',
    "function render(){\n if(page===9){page=15;history.replaceState({},'','#home')}"
  )

  .replace(
    "['Connect',7,8,9]",
    "['Connect',7,8]"
  )

  .replace(
    'ids.map(i=>btn(i,names[i]',
    'ids.filter(i=>i!==9).map(i=>btn(i,names[i]'
  )

  .replace(
    'tools(7,8,9,10,16,19)',
    'tools(7,8,10,16,19)'
  )

  .replace(
    'tools(12,9,20)',
    'tools(12,20)'
  )

  .replace(
    "'Music','Community'",
    "'Music','Home'"
  )

  .replace(
    'tools(12,20)',
    "tools(12,20)+'<p><a href=/iphone-notices.html>Sources and licenses</a></p>'"
  )

  .replace(
    '<meta charset=utf-8>',
    `<meta charset=utf-8>
    <meta http-equiv="Content-Security-Policy"
    content="
      default-src 'self';
      media-src 'self' blob:;
      frame-src https://open.spotify.com;
      object-src 'none';
      connect-src 'self'
        https://fwqrmzzxfucamfiznqvp.supabase.co
        wss://fwqrmzzxfucamfiznqvp.supabase.co
        https://accounts.spotify.com
        https://api.spotify.com
        https://open.spotify.com;
      script-src 'self' 'unsafe-inline';
      style-src 'self' 'unsafe-inline';
      img-src 'self' data:
        https://i.scdn.co
        https://image-cdn-ak.spotifycdn.com
        https://mosaic.scdn.co;
      font-src 'self' data:;
    ">`
  );

// Disable Community functions.
client = cut(
  client,
  " if(k==='post'||k.startsWith('reply-'))",
  " if(k==='password')"
);

client = cut(
  client,
  'async function refreshFeed()',
  'function paymentPage()'
);

client = client
  .replace(
    " if(page===9){main.innerHTML=feed();refreshFeed();return true}",
    ''
  )

  .replaceAll(
    "location.replace('/#login')",
    "location.replace('/iphone.html#login')"
  )

  .replaceAll(
    "location.replace('/')",
    "location.replace('/iphone.html')"
  )

  .replaceAll(
    "'/#",
    "'/iphone.html#"
  );

// Validate Community remains disabled.
assert(
  !/community_posts|community_comments|refreshFeed\(|go\(9\)/i
    .test(page + client),
  'Community must remain disabled'
);

// Validate the Spotify integration.
assert(
  page.includes('id=music-shortcut'),
  'Music shortcut is missing'
);

assert(
  page.includes('id="music-hub"'),
  'Music player is missing'
);

assert(
  page.includes('/spotify-config.js'),
  'Spotify configuration is missing'
);

assert(
  page.includes('/spotify-account.js'),
  'Spotify account integration is missing'
);

assert(
  page.includes('/dock.js'),
  'Music dock is missing'
);

assert(
  page.includes('BMDemo.html') &&
  page.includes('/iphone-connect.js'),
  'Required iPhone components are missing'
);

// Validate JavaScript syntax.
new Script(client);

for (
  const [, js] of page.matchAll(
    /<script>([\s\S]*?)<\/script>/g
  )
) {
  new Script(js);
}

// Redirect native iPhone sessions.
const gate = `<script>
if(navigator.userAgent.includes('BodyModeIOS/')){
  location.replace(
    '/iphone.html' +
    location.search +
    location.hash
  );
}
</script>`;

for (const f of await readdir(out)) {
  if (
    !f.endsWith('.html') ||
    [
      // Spotify must save its callback before any portal redirect.
      'music.html',
      'privacy.html',
      'support.html',
      'iphone.html',
      'iphone-notices.html'
    ].includes(f)
  ) {
    continue;
  }

  const source = await read(f);

  await write(
    f,
    source.replace(
      /^(\s*<!doctype html>)?/i,
      m => m + gate
    )
  );
}

await write('iphone.html', page);
await write('iphone-connect.js', client);

console.log(
  '[BODY MODE] iPhone portal generated successfully.'
);

console.log(
  '[BODY MODE] Spotify integration enabled.'
);

console.log(
  '[BODY MODE] Community disabled.'
);