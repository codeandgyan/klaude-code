import { COLORS } from "../theme.js";

const c = `{${COLORS.instructions}-fg}`;
const close = "{/}";

export function createInstructions() {
  return [
    `${c}Tips for getting started:${close}`,
    "",
    `${c}  1. Ask Klaude to create a new app or clone a repository${close}`,
    `${c}  2. Use Klaude to help with file analysis, editing, bash commands and git${close}`,
    `${c}  3. Be as specific as you would with another engineer for the best results${close}`,
    "",
    `${c}  Tip: Start with small features or bug fixes, tell Klaude to propose a plan, and verify its suggested edits${close}`,
  ].join("\n");
}
