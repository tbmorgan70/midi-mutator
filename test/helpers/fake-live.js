"use strict";
// Test utility: an in-memory stand-in for Max's LiveAPI covering the one
// Session track the v1 adapter works on. Like the real LiveAPI, get() returns
// arrays and get_notes_extended returns a JSON string. Any path or call the
// adapter isn't expected to make throws, so behaviour changes fail loudly.

function createFakeLive({ trackIndex, sourceSlot, slotCount, filledSlots, clip, rootNote, scaleName }) {
  const trackPath = `live_set tracks ${trackIndex}`;
  const slots = new Map();
  slots.set(sourceSlot, { length: clip.length, name: clip.name, notes: clip.notes.map((n) => ({ ...n })) });
  for (const s of filledSlots) slots.set(s, { length: 4, name: "Existing", notes: [] });
  const createdOrder = [];

  const slotIndex = (path, suffix) => {
    const m = path.match(new RegExp(`^${trackPath} clip_slots (\\d+)${suffix}$`));
    return m ? Number(m[1]) : null;
  };
  const clipAt = (path) => {
    const i = slotIndex(path, " clip");
    if (i === null || !slots.has(i)) throw new Error(`FakeLive: no clip at "${path}"`);
    return slots.get(i);
  };
  const unexpected = (what) => {
    throw new Error(`FakeLive: unexpected ${what}`);
  };

  class LiveAPI {
    constructor(path) {
      this.path = path === "live_set view detail_clip" ? `${trackPath} clip_slots ${sourceSlot} clip` : path;
    }
    get id() {
      return 1;
    }
    get unquotedpath() {
      return this.path;
    }
    get(prop) {
      if (this.path === "live_set") {
        if (prop === "root_note") return [rootNote];
        if (prop === "scale_name") return [scaleName];
      }
      const slot = slotIndex(this.path, "");
      if (slot !== null && prop === "has_clip") return [slots.has(slot) ? 1 : 0];
      if (slotIndex(this.path, " clip") !== null) {
        const c = clipAt(this.path);
        if (prop === "length") return [c.length];
        if (prop === "name") return [c.name];
      }
      return unexpected(`get("${prop}") on "${this.path}"`);
    }
    getcount(prop) {
      if (this.path === trackPath && prop === "clip_slots") return slotCount;
      return unexpected(`getcount("${prop}") on "${this.path}"`);
    }
    call(fn, ...args) {
      const slot = slotIndex(this.path, "");
      if (slot !== null && fn === "create_clip") {
        if (slots.has(slot)) throw new Error(`FakeLive: slot ${slot} already has a clip`);
        slots.set(slot, { length: args[0], name: "", notes: [] });
        createdOrder.push(slot);
        return undefined;
      }
      if (slotIndex(this.path, " clip") !== null) {
        const c = clipAt(this.path);
        if (fn === "get_notes_extended") {
          const [fromPitch, pitchSpan, fromTime, timeSpan] = args;
          const notes = c.notes.filter(
            (n) =>
              n.pitch >= fromPitch &&
              n.pitch < fromPitch + pitchSpan &&
              n.start_time >= fromTime &&
              n.start_time < fromTime + timeSpan,
          );
          return JSON.stringify({ notes });
        }
        if (fn === "add_new_notes") {
          const payload = typeof args[0] === "string" ? JSON.parse(args[0]) : args[0];
          c.notes.push(...JSON.parse(JSON.stringify(payload.notes)));
          return undefined;
        }
      }
      return unexpected(`call("${fn}") on "${this.path}"`);
    }
    set(prop, value) {
      if (prop === "name" && slotIndex(this.path, " clip") !== null) {
        clipAt(this.path).name = value;
        return;
      }
      unexpected(`set("${prop}") on "${this.path}"`);
    }
  }

  // The clips the adapter created, in creation order, as plain JSON.
  const created = () => createdOrder.map((slot) => ({ slot, ...JSON.parse(JSON.stringify(slots.get(slot))) }));

  return { LiveAPI, created };
}

module.exports = { createFakeLive };
