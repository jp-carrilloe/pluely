import { fetch as tauriFetch } from "@tauri-apps/plugin-http";
import curl2Json from "@bany/curl-to-json";

export interface ModelOption {
  label: string;
  value: string;
  description?: string;
  isLive?: boolean;
}

// Fallback curated model definitions for cloud providers
const FALLBACK_MODELS: Record<string, ModelOption[]> = {
  openai: [
    { label: "gpt-4o", value: "gpt-4o", description: "Flagship omni model" },
    { label: "gpt-4o-mini", value: "gpt-4o-mini", description: "Fast, affordable intelligence" },
    { label: "o3-mini", value: "o3-mini", description: "High-reasoning small model" },
    { label: "o1", value: "o1", description: "Full reasoning model" },
    { label: "o1-mini", value: "o1-mini", description: "Fast reasoning model" },
    { label: "gpt-4-turbo", value: "gpt-4-turbo", description: "GPT-4 Turbo with Vision" },
    { label: "gpt-3.5-turbo", value: "gpt-3.5-turbo", description: "Legacy fast model" },
  ],
  claude: [
    { label: "claude-3-7-sonnet-20250219", value: "claude-3-7-sonnet-20250219", description: "Most intelligent Claude model" },
    { label: "claude-3-5-sonnet-20241022", value: "claude-3-5-sonnet-20241022", description: "High performance & intelligence" },
    { label: "claude-3-5-haiku-20241022", value: "claude-3-5-haiku-20241022", description: "Fastest Claude model" },
    { label: "claude-3-opus-20240229", value: "claude-3-opus-20240229", description: "Complex reasoning & deep tasks" },
  ],
  groq: [
    { label: "llama-3.3-70b-versatile", value: "llama-3.3-70b-versatile", description: "Meta Llama 3.3 70B (Recommended)" },
    { label: "llama-3.1-8b-instant", value: "llama-3.1-8b-instant", description: "Meta Llama 3.1 8B (Ultra-fast)" },
    { label: "llama-3.2-11b-vision-preview", value: "llama-3.2-11b-vision-preview", description: "Meta Llama 3.2 11B Vision" },
    { label: "llama-3.2-90b-vision-preview", value: "llama-3.2-90b-vision-preview", description: "Meta Llama 3.2 90B Vision" },
    { label: "llama-3.2-3b-preview", value: "llama-3.2-3b-preview", description: "Meta Llama 3.2 3B Lightweight" },
    { label: "llama-3.2-1b-preview", value: "llama-3.2-1b-preview", description: "Meta Llama 3.2 1B Ultra-light" },
    { label: "deepseek-r1-distill-llama-70b", value: "deepseek-r1-distill-llama-70b", description: "DeepSeek R1 Reasoning on Groq" },
    { label: "qwen-2.5-32b", value: "qwen-2.5-32b", description: "Qwen 2.5 32B on Groq" },
    { label: "mixtral-8x7b-32768", value: "mixtral-8x7b-32768", description: "Mistral MoE with 32k context" },
    { label: "gemma2-9b-it", value: "gemma2-9b-it", description: "Google Gemma 2 9B on Groq" },
  ],
  gemini: [
    { label: "gemini-2.0-flash", value: "gemini-2.0-flash", description: "Next-gen multimodal speed & intelligence" },
    { label: "gemini-2.0-flash-lite", value: "gemini-2.0-flash-lite", description: "Ultra-fast & cost-efficient" },
    { label: "gemini-1.5-pro", value: "gemini-1.5-pro", description: "Complex reasoning with 2M context" },
    { label: "gemini-1.5-flash", value: "gemini-1.5-flash", description: "Fast, versatile workhorse" },
  ],
  mistral: [
    { label: "mistral-large-latest", value: "mistral-large-latest", description: "Mistral's top tier reasoning" },
    { label: "pixtral-large-latest", value: "pixtral-large-latest", description: "Multimodal frontier model" },
    { label: "codestral-latest", value: "codestral-latest", description: "Specialized in code generation" },
    { label: "ministral-8b-latest", value: "ministral-8b-latest", description: "Edge / fast assistant" },
    { label: "mistral-small-latest", value: "mistral-small-latest", description: "Lightweight & responsive" },
  ],
  grok: [
    { label: "grok-2-latest", value: "grok-2-latest", description: "xAI state-of-the-art model" },
    { label: "grok-2-vision-1212", value: "grok-2-vision-1212", description: "Grok 2 with image understanding" },
    { label: "grok-beta", value: "grok-beta", description: "xAI Groq preview" },
  ],
  perplexity: [
    { label: "sonar", value: "sonar", description: "Perplexity search model" },
    { label: "sonar-pro", value: "sonar-pro", description: "Advanced search & analysis" },
    { label: "sonar-reasoning", value: "sonar-reasoning", description: "Reasoning with real-time search" },
    { label: "sonar-reasoning-pro", value: "sonar-reasoning-pro", description: "Deep research & reasoning" },
  ],
  openrouter: [
    { label: "anthropic/claude-3.7-sonnet", value: "anthropic/claude-3.7-sonnet", description: "Claude 3.7 Sonnet via OpenRouter" },
    { label: "anthropic/claude-3.5-sonnet", value: "anthropic/claude-3.5-sonnet", description: "Claude 3.5 Sonnet via OpenRouter" },
    { label: "openai/gpt-4o", value: "openai/gpt-4o", description: "OpenAI GPT-4o" },
    { label: "openai/gpt-4o-mini", value: "openai/gpt-4o-mini", description: "OpenAI GPT-4o Mini" },
    { label: "deepseek/deepseek-r1", value: "deepseek/deepseek-r1", description: "DeepSeek R1 reasoning" },
    { label: "deepseek/deepseek-chat", value: "deepseek/deepseek-chat", description: "DeepSeek V3" },
    { label: "google/gemini-2.0-flash-001", value: "google/gemini-2.0-flash-001", description: "Gemini 2.0 Flash" },
    { label: "meta-llama/llama-3.3-70b-instruct", value: "meta-llama/llama-3.3-70b-instruct", description: "Meta Llama 3.3 70B" },
  ],
  cohere: [
    { label: "command-r-plus", value: "command-r-plus", description: "Cohere enterprise model" },
    { label: "command-r", value: "command-r", description: "Optimized for conversational reasoning" },
    { label: "command-light", value: "command-light", description: "Lightweight fast model" },
  ],
};

async function safeFetch(url: string, options: any = {}): Promise<any> {
  const fetchFn = typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__ ? tauriFetch : fetch;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetchFn(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    clearTimeout(timeoutId);
    return null;
  }
}

/**
 * Fetch available models dynamically from provider APIs or local daemons (Ollama, LM Studio, etc.)
 */
export async function fetchProviderModels(
  providerId: string,
  apiKey?: string,
  customCurl?: string
): Promise<{ models: ModelOption[]; isLive: boolean }> {
  const normalizedId = providerId?.toLowerCase()?.trim() || "";

  // 1. Ollama (Local Daemon)
  if (normalizedId === "ollama") {
    // Try both /api/tags and /v1/models endpoints
    const endpoints = [
      "http://localhost:11434/api/tags",
      "http://127.0.0.1:11434/api/tags",
      "http://localhost:11434/v1/models",
    ];

    for (const ep of endpoints) {
      const data = await safeFetch(ep);
      if (data) {
        // Handle /api/tags format: { models: [{ name: "llama3.2:3b", details: { parameter_size: "3B" } }] }
        if (Array.isArray(data.models) && data.models.length > 0) {
          const liveModels: ModelOption[] = data.models.map((m: any) => ({
            label: m.name || m.model,
            value: m.name || m.model,
            description: m.details?.parameter_size ? `${m.details.parameter_size} • ${m.details.family || "ollama"}` : "Local Ollama model",
            isLive: true,
          }));
          return { models: liveModels, isLive: true };
        }
        // Handle /v1/models format: { data: [{ id: "llama3.2:3b" }] }
        if (Array.isArray(data.data) && data.data.length > 0) {
          const liveModels: ModelOption[] = data.data.map((m: any) => ({
            label: m.id,
            value: m.id,
            description: "Local Ollama model",
            isLive: true,
          }));
          return { models: liveModels, isLive: true };
        }
      }
    }

    return {
      models: [],
      isLive: false,
    };
  }

  // Local Daemons: LM Studio, LocalAI, vLLM, Llama.cpp (Only show downloaded/loaded models)
  if (["lmstudio", "localai", "vllm", "llama.cpp"].includes(normalizedId)) {
    const localEndpoints = [
      "http://localhost:1234/v1/models",
      "http://127.0.0.1:1234/v1/models",
      "http://localhost:8080/v1/models",
      "http://127.0.0.1:8080/v1/models",
      "http://localhost:8000/v1/models",
      "http://127.0.0.1:8000/v1/models",
    ];

    for (const ep of localEndpoints) {
      const data = await safeFetch(ep);
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        const liveModels: ModelOption[] = data.data.map((m: any) => ({
          label: m.id,
          value: m.id,
          description: "Local downloaded model",
          isLive: true,
        }));
        return { models: liveModels, isLive: true };
      }
    }

    return {
      models: [],
      isLive: false,
    };
  }

  // 2. OpenAI
  if (normalizedId === "openai") {
    if (apiKey?.trim()) {
      const data = await safeFetch("https://api.openai.com/v1/models", {
        headers: { Authorization: `Bearer ${apiKey.trim()}` },
      });
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        // Filter for chat completion models
        const chatModels = data.data
          .map((m: any) => m.id)
          .filter((id: string) =>
            id.startsWith("gpt-") || id.startsWith("o1") || id.startsWith("o3") || id.startsWith("chatgpt")
          )
          .sort((a: string, b: string) => {
            // Put gpt-4o and o1 / o3 first
            if (a.includes("gpt-4o") && !b.includes("gpt-4o")) return -1;
            if (!a.includes("gpt-4o") && b.includes("gpt-4o")) return 1;
            return a.localeCompare(b);
          });

        if (chatModels.length > 0) {
          const models: ModelOption[] = chatModels.map((id: string) => ({
            label: id,
            value: id,
            description: "OpenAI Model",
            isLive: true,
          }));
          return { models, isLive: true };
        }
      }
    }
    return { models: FALLBACK_MODELS.openai || [], isLive: false };
  }

  // 3. Anthropic (Claude)
  if (normalizedId === "claude") {
    if (apiKey?.trim()) {
      const data = await safeFetch("https://api.anthropic.com/v1/models", {
        headers: {
          "x-api-key": apiKey.trim(),
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
      });
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        const liveModels: ModelOption[] = data.data.map((m: any) => ({
          label: m.display_name || m.id,
          value: m.id,
          description: "Anthropic Claude Model",
          isLive: true,
        }));
        return { models: liveModels, isLive: true };
      }
    }
    return { models: FALLBACK_MODELS.claude || [], isLive: false };
  }

  // 4. Groq
  if (normalizedId === "groq") {
    let liveModels: ModelOption[] = [];
    let isLive = false;

    if (apiKey?.trim()) {
      try {
        const data = await safeFetch("https://api.groq.com/openai/v1/models", {
          headers: { Authorization: `Bearer ${apiKey.trim()}` },
        });

        console.log("[Groq API Discovery Response]:", data);

        if (data && Array.isArray(data.data) && data.data.length > 0) {
          liveModels = data.data.map((m: any) => ({
            label: m.id,
            value: m.id,
            description: m.owned_by ? `Groq • ${m.owned_by}` : "Groq Ultra-Fast Model",
            isLive: true,
          }));
          isLive = true;
        }
      } catch (err) {
        console.error("Groq models live fetch error:", err);
      }
    }

    // Merge live discovered models with curated Groq models to guarantee zero missing options
    const combined = [
      ...liveModels,
      ...(FALLBACK_MODELS.groq || []),
    ];

    const uniqueMap = new Map<string, ModelOption>();
    for (const m of combined) {
      const key = m.value.toLowerCase();
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, m);
      }
    }

    // Sort with Llama 3.3, 3.1, 3.2 Vision, DeepSeek, Qwen at the top
    const priorityPatterns = [
      "llama-3.3",
      "llama-3.1-8b",
      "llama-3.2-11b",
      "llama-3.2-90b",
      "deepseek-r1",
      "llama-3.2-3b",
      "llama-3.2-1b",
      "qwen",
      "gemma2",
      "mixtral",
    ];

    const sortedModels = Array.from(uniqueMap.values()).sort((a, b) => {
      const aId = a.value.toLowerCase();
      const bId = b.value.toLowerCase();
      const aIndex = priorityPatterns.findIndex((p) => aId.includes(p));
      const bIndex = priorityPatterns.findIndex((p) => bId.includes(p));
      if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
      if (aIndex !== -1) return -1;
      if (bIndex !== -1) return 1;
      return a.value.localeCompare(b.value);
    });

    return { models: sortedModels, isLive };
  }

  // 5. OpenRouter
  if (normalizedId === "openrouter") {
    const data = await safeFetch("https://openrouter.ai/api/v1/models");
    if (data && Array.isArray(data.data) && data.data.length > 0) {
      const liveModels: ModelOption[] = data.data.slice(0, 50).map((m: any) => ({
        label: m.name || m.id,
        value: m.id,
        description: m.description ? m.description.slice(0, 60) + "..." : "OpenRouter Model",
        isLive: true,
      }));
      return { models: liveModels, isLive: true };
    }
    return { models: FALLBACK_MODELS.openrouter || [], isLive: false };
  }

  // 6. Google Gemini
  if (normalizedId === "gemini") {
    if (apiKey?.trim()) {
      const data = await safeFetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey.trim()}`
      );
      if (data && Array.isArray(data.models) && data.models.length > 0) {
        const liveModels: ModelOption[] = data.models
          .filter((m: any) =>
            m.supportedGenerationMethods?.includes("generateContent")
          )
          .map((m: any) => {
            const cleanId = m.name?.replace("models/", "") || m.name;
            return {
              label: m.displayName || cleanId,
              value: cleanId,
              description: m.description ? m.description.slice(0, 60) + "..." : "Google Gemini Model",
              isLive: true,
            };
          });
        if (liveModels.length > 0) {
          return { models: liveModels, isLive: true };
        }
      }
    }
    return { models: FALLBACK_MODELS.gemini || [], isLive: false };
  }

  // 7. Mistral
  if (normalizedId === "mistral") {
    if (apiKey?.trim()) {
      const data = await safeFetch("https://api.mistral.ai/v1/models", {
        headers: { Authorization: `Bearer ${apiKey.trim()}` },
      });
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        const liveModels: ModelOption[] = data.data.map((m: any) => ({
          label: m.id,
          value: m.id,
          description: "Mistral AI Model",
          isLive: true,
        }));
        return { models: liveModels, isLive: true };
      }
    }
    return { models: FALLBACK_MODELS.mistral || [], isLive: false };
  }

  // 8. Grok (xAI)
  if (normalizedId === "grok") {
    if (apiKey?.trim()) {
      const data = await safeFetch("https://api.x.ai/v1/models", {
        headers: { Authorization: `Bearer ${apiKey.trim()}` },
      });
      if (data && Array.isArray(data.data) && data.data.length > 0) {
        const liveModels: ModelOption[] = data.data.map((m: any) => ({
          label: m.id,
          value: m.id,
          description: "xAI Grok Model",
          isLive: true,
        }));
        return { models: liveModels, isLive: true };
      }
    }
    return { models: FALLBACK_MODELS.grok || [], isLive: false };
  }

  // Custom provider or other known defaults
  if (FALLBACK_MODELS[normalizedId]) {
    return { models: FALLBACK_MODELS[normalizedId], isLive: false };
  }

  // If custom provider curl is present, try finding models endpoint
  if (customCurl) {
    try {
      const parsed = curl2Json(customCurl) as any;
      if (parsed?.url) {
        const urlObj = new URL(parsed.url);
        const baseUrl = `${urlObj.protocol}//${urlObj.host}`;
        const headers: Record<string, string> = {};
        if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;

        // Try /v1/models and /models
        for (const path of ["/v1/models", "/models", "/api/tags"]) {
          const testUrl = `${baseUrl}${path}`;
          const res = await safeFetch(testUrl, { headers });
          if (res) {
            if (Array.isArray(res.data) && res.data.length > 0) {
              const liveModels = res.data.map((m: any) => ({
                label: m.id || m.name,
                value: m.id || m.name,
                description: `Custom model from ${baseUrl}`,
                isLive: true,
              }));
              return { models: liveModels, isLive: true };
            }
            if (Array.isArray(res.models) && res.models.length > 0) {
              const liveModels = res.models.map((m: any) => ({
                label: m.name || m.model,
                value: m.name || m.model,
                description: `Custom model from ${baseUrl}`,
                isLive: true,
              }));
              return { models: liveModels, isLive: true };
            }
          }
        }
      }
    } catch {
      // Ignore parsing errors for custom curl
    }
  }

  return { models: [], isLive: false };
}
