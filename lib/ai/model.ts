import { devToolsMiddleware } from "@ai-sdk/devtools";
import {
  createOpenAI,
  type OpenAILanguageModelResponsesOptions,
  openai,
} from "@ai-sdk/openai";
import { wrapLanguageModel } from "ai";

const useOpenRouter =
  !process.env.OPENAI_API_KEY && Boolean(process.env.OPENROUTER_API_KEY);

const base = useOpenRouter
  ? createOpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseURL: "https://openrouter.ai/api/v1",
      headers: {
        "HTTP-Referer": "https://events.rattle.skin",
        "X-Title": "Rattleskin",
      },
    }).chat(process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini")
  : openai(process.env.OPENAI_MODEL || "gpt-5-mini");

export const hasAiProviderKey = Boolean(
  process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY
);

export const model =
  process.env.NODE_ENV === "development"
    ? wrapLanguageModel({ middleware: devToolsMiddleware(), model: base })
    : base;

export const reasoningProviderOptions = useOpenRouter
  ? undefined
  : {
      openai: {
        reasoningEffort: "medium",
        reasoningSummary: "auto",
      } satisfies OpenAILanguageModelResponsesOptions,
    };
