import blessed from "blessed";
import {
  COLORS,
  FOOTER_HEIGHT,
  PROMPT_LABEL_HEIGHT,
  STATUS_HEIGHT,
} from "../theme.js";
import {
  createProgress,
  formatElapsed,
  formatTokenCount,
  SPIN,
} from "./progress.js";

export function createStatus(screen) {
  const el = blessed.text({
    bottom: FOOTER_HEIGHT + PROMPT_LABEL_HEIGHT,
    left: 0,
    width: "100%",
    height: STATUS_HEIGHT,
    tags: true,
    padding: { left: 1 },
    content: "",
  });

  const paint = () => {
    const { phase, text, frame, t0, tokenCount } = progress.getState();

    let symbol;
    if (phase === "spin") {
      symbol = `{${COLORS.claude}-fg}${SPIN[frame % SPIN.length]}{/}`;
    } else if (phase === "success") {
      symbol = "{green-fg}✔{/}";
    } else if (phase === "fail") {
      symbol = "{red-fg}✖{/}";
    } else {
      symbol = `{${COLORS.instructions}-fg}⋆{/}`;
    }

    const elapsed = t0 ? formatElapsed(Date.now() - t0) : "0.0s";
    const tokens = formatTokenCount(tokenCount);

    el.setContent(
      `${symbol} {${COLORS.claude}-fg}{bold}${text}{/bold}{/} ` +
        `{${COLORS.instructions}-fg}(${elapsed} • ${tokens}){/}`,
    );
    screen.render();
  };

  const progress = createProgress({ onUpdate: paint });

  progress.stop();
  return { el, status: progress };
}
