import { esc } from "../escape.js";

const FENCE = "```";
const CODE_OPEN = "{gray-fg}{inverse}";
const CODE_CLOSE = "{/}{/}";

function fenceHoldback(text) {
  if (text.endsWith("``")) return 2;
  if (text.endsWith("`")) return 1;
  return 0;
}

export function createCodeBlockFormatter() {
  let inCodeBlock = false;
  let pending = "";

  function process(text, final) {
    const input = pending + String(text);
    pending = "";
    let output = "";
    let i = 0;

    while (i < input.length) {
      if (!inCodeBlock) {
        const fenceAt = input.indexOf(FENCE, i);
        if (fenceAt < 0) {
          const rest = input.slice(i);
          if (!final) {
            const hold = fenceHoldback(rest);
            if (hold > 0) {
              output += esc(rest.slice(0, rest.length - hold));
              pending = rest.slice(rest.length - hold);
              return output;
            }
          }
          output += esc(rest);
          return output;
        }

        output += esc(input.slice(i, fenceAt));
        const afterFence = fenceAt + FENCE.length;
        const nl = input.indexOf("\n", afterFence);
        if (nl < 0) {
          if (!final) {
            pending = input.slice(fenceAt);
            return output;
          }
          output += esc(input.slice(fenceAt));
          return output;
        }

        inCodeBlock = true;
        output += CODE_OPEN;
        i = nl + 1;
        continue;
      }

      const fenceAt = input.indexOf(FENCE, i);
      if (fenceAt < 0) {
        const rest = input.slice(i);
        if (!final) {
          const hold = fenceHoldback(rest);
          if (hold > 0) {
            output += esc(rest.slice(0, rest.length - hold));
            pending = rest.slice(rest.length - hold);
            return output;
          }
        }
        output += esc(rest);
        return output;
      }

      output += esc(input.slice(i, fenceAt));
      output += CODE_CLOSE;
      inCodeBlock = false;
      i = fenceAt + FENCE.length;
    }

    return output;
  }

  return {
    format(text) {
      return process(text, false);
    },

    flush() {
      const output = process("", true);
      if (inCodeBlock) {
        inCodeBlock = false;
        return output + CODE_CLOSE;
      }
      return output;
    },
  };
}
