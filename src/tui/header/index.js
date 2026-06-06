import { createBanner } from "./banner.js";
import { createWelcomeCard } from "./welcomeCard.js";
import { createInstructions } from "./instructions.js";

export function createHeaderContent() {
  return `${createBanner()}\n\n${createWelcomeCard()}\n\n${createInstructions()}\n`;
}


console.log(createHeaderContent());
