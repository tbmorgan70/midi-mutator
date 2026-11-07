"use strict";
// Test utility: runs one v1 case through a v1 adapter script against FakeLive
// and returns the clips it created.

const { createFakeLive } = require("./fake-live");
const { loadMaxScript } = require("./max-sandbox");

function runV1Case(source, dir, fixture, testCase) {
  const live = createFakeLive({
    ...fixture.live,
    clip: fixture.clip,
    rootNote: testCase.rootNote,
    scaleName: testCase.scaleName,
  });
  const { ctx } = loadMaxScript(source, { dir, globals: { LiveAPI: live.LiveAPI } });
  for (const [name, value] of Object.entries(testCase.params)) ctx[name](value);
  ctx.mutate();
  return live.created();
}

module.exports = { runV1Case };
