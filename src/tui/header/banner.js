import cfonts from "cfonts";
import { COLORS } from "../theme.js";

export function createBanner() {
  const raw = cfonts
    .render("KLAUDE\nCODE\n", {
      font: "block",
      env: "node",
      rawMode: true,
      spaceless: true,
    })
    .string.replace(/\r/g, "")
    .trimEnd();

  const lines = raw.split("\n");
  const colored = lines
    .map((line) =>
      line.length ? `{${COLORS.claude}-fg}{bold}${line}{/}` : line,
    )
    .join("\n");

  return colored;
}
