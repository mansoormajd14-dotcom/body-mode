import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import vm from "node:vm";
const source = readFileSync(
  new URL("../supabase/functions/food-estimate/index.ts", import.meta.url),
  "utf8",
);
test("food lookup requires auth, photo consent and validated results", async () => {
  let handler,
    calls = 0;
  vm.runInNewContext(stripTypeScriptTypes(source.replace(/^import .*$/m, "")), {
    Response,
    AbortSignal,
    TextDecoder,
    createClient: () => ({
      auth: { getUser: async () => ({ data: { user: { id: "test" } } }) },
    }),
    Deno: { env: { get: () => "mock" }, serve: (f) => (handler = f) },
    fetch: async (url, opts) => {
      calls++;
      if (url.includes("openfoodfacts"))
        return Response.json({
          product: {
            product_name: "Beans",
            nutriments: { proteins_100g: 8, fat_100g: -1 },
          },
        });
      assert.equal(JSON.parse(opts.body).store, false);
      if (JSON.parse(opts.body).messages[0].content.includes("chronological"))
        return Response.json({
          choices: [{ message: { content: '{"reply":"Uncertain movement"}' } }],
        });
      return Response.json({
        choices: [
          {
            message: {
              content: '{"name":"Rice","calories":300,"protein":"oops"}',
            },
          },
        ],
      });
    },
  });
  const post = (body, authorized = true) =>
    handler(
      new Request("https://example.test", {
        method: "POST",
        headers: authorized ? { authorization: "Bearer test" } : {},
        body: JSON.stringify(body),
      }),
    );
  const image = "data:image/jpeg;base64,/9j/AA==";
  assert.equal((await post({}, false)).status, 401);
  assert.equal((await post({ image })).status, 400);
  assert.equal((await post({ code: "bad" })).status, 400);
  assert.equal(calls, 0);
  assert.deepEqual(await (await post({ image, consent: true })).json(), {
    name: "Rice",
    calories: 300,
  });
  assert.deepEqual(await (await post({ code: "12345678" })).json(), {
    name: "Beans",
    protein: 8,
  });
  assert.equal(
    (await post({ image, consent: true, task: "invalid" })).status,
    400,
  );
  assert.deepEqual(
    await (await post({ image, consent: true, task: "form" })).json(),
    { reply: "Uncertain movement" },
  );
  assert.equal((await post({ image, consent: true })).status, 429);
});
