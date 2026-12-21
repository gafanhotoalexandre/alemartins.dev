import test from "node:test";
import assert from "node:assert/strict";
import {
  response,
  canStop,
  cropBounds,
  differences,
} from "../../src/demos/model.ts";
test("a janela começa no primeiro POST e termina no limite exato", () => {
  assert.equal(response(1, 5, 1, 0).detail, "Retry-After: 5 s.");
  assert.equal(response(1, 5, 2, 4999).detail, "Retry-After: 1 s.");
  assert.equal(response(1, 5, 3, 5000).code, 200);
  assert.deepEqual(
    [1, 2, 3].map((i) => response(0, 2, i, 0).code),
    [503, 503, 200],
  );
});
test("processo ausente, inelegível ou com identidade alterada impede a ação", () => {
  const a = {
    pid: 8,
    start: "08:00",
    port: "42",
    process: "node",
    eligible: true,
  };
  assert.ok(canStop(a, { ...a }));
  assert.ok(!canStop(a));
  for (const change of [
    { pid: 9 },
    { start: "09:00" },
    { port: "12" },
    { eligible: false },
    { process: "dotnet" },
  ])
    assert.ok(!canStop(a, { ...a, ...change }));
});
test("o exemplo separa mudança de tipo e valor", () => {
  const old = { id: 42, a: false, b: "A" },
    value = { id: 42, a: "false", b: "B" };
  assert.deepEqual(
    differences(old, value).map((d) => [d.key, d.structural]),
    [
      ["a", true],
      ["b", false],
    ],
  );
});
test("a foto sempre cobre a moldura, inclusive sem zoom", () => {
  for (const [w, h] of [
    [99, 198],
    [396, 198],
    [198, 198],
  ])
    for (const z of [1, 1.15, 2.2]) {
      const { size, x, y } = cropBounds(w, h, z);
      assert.ok(x >= 0 && y >= 0);
      assert.equal(size - 2 * x, w);
      assert.equal(size - 2 * y, h);
    }
});
