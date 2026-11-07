"use strict";
// Test utility: runs a Max [v8] script inside a Node vm sandbox, standing in
// for the Max globals the script relies on (post, outlet_dictionary, require).
// Not shipped with the device; used only by the tests.

const vm = require("node:vm");
const path = require("node:path");

function loadMaxScript(source, { dir, globals = {} } = {}) {
  const posts = [];
  const outputs = [];
  const sandbox = {
    post: (...args) => posts.push(args.join(" ")),
    // Round-trip through JSON so captured output is a plain Node-realm object.
    outlet_dictionary: (index, dict) =>
      outputs.push({ index, dict: JSON.parse(JSON.stringify(dict)) }),
    // Max resolves require() through its search path; the scripts sit next to
    // the modules they load, so resolve relative to the script's directory.
    require: (name) => require(path.resolve(dir, name)),
    ...globals,
  };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  return { ctx: sandbox, posts, outputs };
}

module.exports = { loadMaxScript };
