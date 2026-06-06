import fs from "fs/promises";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function listFiles() {
  return fs.readdir(process.cwd());
}

export async function readFile(filePath) {
  return fs.readFile(filePath, "utf8");
}

export async function writeFile(filePath, content) {
  await fs.writeFile(filePath, content);
  return "File written";
}

export async function runCommand(command) {
  const { stdout, stderr } = await execAsync(command, { cwd: process.cwd() });
  const output = [stdout, stderr].filter(Boolean).join("\n").trimEnd();
  return output || "(no output)";
}

export const OS = {
  platform: process.platform,
  isWindows: process.platform === "win32",
  label:
    { win32: "Windows", darwin: "macOS", linux: "Linux" }[process.platform] ??
    process.platform,
  shell:
    process.platform === "win32" ? process.env.ComSpec || "cmd.exe" : "/bin/sh",
};

export const TOOL_DEFINITIONS = [
  {
    type: "function",
    function: {
      name: "listFiles",
      description:
        "List file and directory names in the current working directory.",
      parameters: {
        type: "object",
        properties: {},
      },
    },
  },
  {
    type: "function",
    function: {
      name: "readFile",
      description: "Read a text file from the project.",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description:
              "Path to the file, relative to the project root or absolute.",
          },
        },
        required: ["path"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "writeFile",
      description: "Write text content to a file in the project.",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "Path to the file to write.",
          },
          content: {
            type: "string",
            description: "Full file contents to write.",
          },
        },
        required: ["path", "content"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "run_command",
      description: `Run a shell command in the project directory. Current OS: ${OS.label} (${OS.platform}). Use only commands valid on this OS.`,
      parameters: {
        type: "object",
        properties: {
          command: {
            type: "string",
            description: `Shell command for ${OS.label} (e.g. ${OS.isWindows ? "dir, type, del" : "ls, cat, rm"})`,
          },
        },
        required: ["command"],
      },
    },
  },
];

export async function executeTool(name, args = {}) {
  switch (name) {
    case "listFiles":
      return await listFiles();
    case "readFile": {
      const filePath = args.path ?? args.filePath;
      if (!filePath) {
        throw new Error("readFile requires a path argument");
      }
      return await readFile(path.resolve(process.cwd(), filePath));
    }
    case "writeFile": {
      const filePath = args.path ?? args.filePath;
      if (!filePath) {
        throw new Error("writeFile requires a path argument");
      }
      if (args.content == null) {
        throw new Error("writeFile requires a content argument");
      }
      return await writeFile(
        path.resolve(process.cwd(), filePath),
        args.content,
      );
    }
    case "run_command": {
      const command = args.command;
      if (!command) {
        throw new Error("run_command requires a command argument");
      }
      return await runCommand(command);
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
