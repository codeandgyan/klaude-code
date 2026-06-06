import fs from "fs";
import path from "path";

export function getProjectContext(dir = process.cwd()) {
  const files = [];

  function walk(current) {
    const entries = fs.readdirSync(current);

    for (const entry of entries) {
      if (entry === "node_modules" || entry.startsWith(".git")) {
        continue;
      }

      const full = path.join(current, entry);
      const stat = fs.statSync(full);

      if (stat.isDirectory()) {
        walk(full);
      } else {
        files.push(path.relative(dir, full));
      }
    }
  }

  walk(dir);
  return files.join("\n");
}
