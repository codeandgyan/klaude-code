export const SCROLL_KEYS = [
  "up",
  "down",
  "pageup",
  "pagedown",
  "home",
  "end",
  "g",
  "S-g",
];

export function isAtBottom(log) {
  const perc = log.getScrollPerc(true);
  return perc < 0 || perc >= 99.5;
}

export function bindLogScroll(screen, log, { isTypingInInput } = {}) {
  const pageSize = () => Math.max(1, (log.height || 1) - 2);

  const syncStickToBottom = () => {
    if (isAtBottom(log)) {
      log._userScrolled = false;
    }
  };

  const scrollLog = (offset) => {
    if (offset !== 0) {
      log.scroll(offset);
      syncStickToBottom();
      screen.render();
    }
  };

  const scrollToBottom = () => {
    log.setScrollPerc(100);
    log._userScrolled = false;
    screen.render();
  };

  const scrollToTop = () => {
    log.scrollTo(0);
    log._userScrolled = true;
    screen.render();
  };

  const bindScrollKey = (keys, handler) => {
    screen.key(keys, handler);
  };

  bindScrollKey(["up"], () => scrollLog(-1));
  bindScrollKey(["down"], () => scrollLog(1));
  bindScrollKey(["pageup"], () => scrollLog(-pageSize()));
  bindScrollKey(["pagedown"], () => scrollLog(pageSize()));
  bindScrollKey(["home"], scrollToTop);
  bindScrollKey(["end"], scrollToBottom);
  bindScrollKey(["S-g"], scrollToBottom);
  bindScrollKey(["g"], () => {
    if (!isTypingInInput?.()) {
      scrollToBottom();
    }
  });

  log.on("scroll", syncStickToBottom);
  log.on("click", () => {
    log.focus();
  });

  return { syncStickToBottom, scrollToBottom };
}
