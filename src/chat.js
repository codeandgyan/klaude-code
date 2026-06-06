import { getProjectContext } from "./context.js";
import { client, MODEL } from "./provider.js";
import { buildSystemPrompt } from "./systemPrompt.js";
import { TOOL_DEFINITIONS, executeTool } from "./tools.js";

function parseToolArgs(raw) {
  try {
    return JSON.parse(raw || "{}");
  } catch {
    return { _raw: raw };
  }
}

function formatToolResult(result) {
  if (typeof result === "string") {
    return result;
  }
  try {
    return JSON.stringify(result);
  } catch {
    return String(result);
  }
}

/**
 * @param {import("openai").OpenAI.ChatCompletionMessageParam[]} messages
 * @param {{
 *   onToken?: (token: string) => void;
 *   onStreamDelta?: (chunk: string) => void;
 *   onUsage?: (usage: import("openai").OpenAI.Completions.CompletionUsage) => void;
 *   onToolCall?: (name: string, args: unknown) => void;
 *   onToolResult?: (name: string, result: unknown, meta?: { error?: boolean }) => void;
 * }} [options]
 */
export async function chat(messages, options = {}) {
  let finalText = "";

  while (true) {
    const stream = await client.chat.completions.create({
      model: MODEL,
      messages,
      tools: TOOL_DEFINITIONS,
      stream: true,
      stream_options: { include_usage: true },
    });

    let turnText = "";
    const toolCalls = {};
    let streamUsage;

    for await (const chunk of stream) {
      const delta = chunk.choices?.[0]?.delta;

      if (delta?.content) {
        turnText += delta.content;
        options.onToken?.(delta.content);
      }
      if (delta && options.onStreamDelta) {
        if (delta.content) {
          options.onStreamDelta(delta.content);
        }
        const reasoning = delta.reasoning ?? delta.reasoning_content;
        if (reasoning) {
          options.onStreamDelta(reasoning);
        }
      }

      for (const toolDelta of delta?.tool_calls ?? []) {
        const index = toolDelta.index ?? 0;
        if (!toolCalls[index]) {
          toolCalls[index] = { id: "", name: "", arguments: "" };
        }
        if (toolDelta.id) {
          toolCalls[index].id = toolDelta.id;
        }
        if (toolDelta.function?.name) {
          toolCalls[index].name = toolDelta.function.name;
        }
        if (toolDelta.function?.arguments) {
          toolCalls[index].arguments += toolDelta.function.arguments;
          options.onStreamDelta?.(toolDelta.function.arguments);
        }
      }

      if (chunk.usage) {
        streamUsage = chunk.usage;
      }
    }

    if (streamUsage) {
      options.onUsage?.(streamUsage);
    }

    finalText += turnText;
    const calls = Object.keys(toolCalls)
      .sort((a, b) => Number(a) - Number(b))
      .map((key) => toolCalls[key])
      .filter((call) => call.id && call.name);

    if (calls.length === 0) {
      if (turnText) {
        messages.push({
          role: "assistant",
          content: turnText,
        });
      }
      return finalText;
    }

    messages.push({
      role: "assistant",
      content: turnText || null,
      tool_calls: calls.map((call) => ({
        id: call.id,
        type: "function",
        function: {
          name: call.name,
          arguments: call.arguments || "{}",
        },
      })),
    });

    for (const call of calls) {
      const args = parseToolArgs(call.arguments);
      options.onToolCall?.(call.name, args);

      let result;
      let error = false;
      try {
        result = await executeTool(call.name, args);
      } catch (err) {
        result = err instanceof Error ? err.message : String(err);
        error = true;
      }

      options.onToolResult?.(call.name, result, { error });

      messages.push({
        role: "tool",
        tool_call_id: call.id,
        content: formatToolResult(result),
      });
    }
  }
}
