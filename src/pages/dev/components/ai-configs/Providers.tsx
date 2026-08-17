import { Button, Header, Input, Selection, TextInput } from "@/components";
import { UseSettingsReturn } from "@/types";
import curl2Json, { ResultJSON } from "@bany/curl-to-json";
import { KeyIcon, TrashIcon, LaptopIcon, CloudIcon, ShieldCheckIcon } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { ModelSelector } from "./ModelSelector";

const LOCAL_PROVIDER_IDS = ["ollama", "lmstudio", "localai", "vllm", "llama.cpp"];

export const Providers = ({
  allAiProviders,
  selectedAIProvider,
  onSetSelectedAIProvider,
  variables,
}: UseSettingsReturn) => {
  const [localSelectedProvider, setLocalSelectedProvider] =
    useState<ResultJSON | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<"all" | "local" | "cloud">("all");

  useEffect(() => {
    if (selectedAIProvider?.provider) {
      const provider = allAiProviders?.find(
        (p) => p?.id === selectedAIProvider?.provider
      );
      if (provider) {
        const json = curl2Json(provider?.curl);
        setLocalSelectedProvider(json as ResultJSON);
      }
    }
  }, [selectedAIProvider?.provider, allAiProviders]);

  const findKeyAndValue = (key: string) => {
    return variables?.find((v) => v?.key === key);
  };

  const getApiKeyValue = () => {
    const apiKeyVar = findKeyAndValue("api_key");
    if (!apiKeyVar || !selectedAIProvider?.variables) return "";
    return selectedAIProvider?.variables?.[apiKeyVar.key] || "";
  };

  const isApiKeyEmpty = () => {
    return !getApiKeyValue().trim();
  };

  const currentProviderObj = allAiProviders?.find(
    (p) => p?.id === selectedAIProvider?.provider
  );

  const isLocalProvider = (providerId?: string, curl?: string) => {
    if (!providerId) return false;
    const norm = providerId.toLowerCase();
    if (LOCAL_PROVIDER_IDS.includes(norm)) return true;
    if (curl && (curl.includes("localhost") || curl.includes("127.0.0.1") || curl.includes("0.0.0.0"))) {
      return true;
    }
    return false;
  };

  const currentIsLocal = isLocalProvider(selectedAIProvider?.provider, currentProviderObj?.curl);

  const filteredProviders = useMemo(() => {
    if (!allAiProviders) return [];
    if (categoryFilter === "all") return allAiProviders;
    if (categoryFilter === "local") {
      return allAiProviders.filter((p) => isLocalProvider(p.id, p.curl));
    }
    if (categoryFilter === "cloud") {
      return allAiProviders.filter((p) => !isLocalProvider(p.id, p.curl));
    }
    return allAiProviders;
  }, [allAiProviders, categoryFilter]);

  return (
    <div className="space-y-4">
      {/* Category Segmented Filter */}
      <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-lg border border-input/40 w-fit">
        <button
          type="button"
          onClick={() => setCategoryFilter("all")}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            categoryFilter === "all"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          All Providers
        </button>
        <button
          type="button"
          onClick={() => setCategoryFilter("local")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            categoryFilter === "local"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <LaptopIcon className="w-3.5 h-3.5 text-emerald-500" />
          Local Models
        </button>
        <button
          type="button"
          onClick={() => setCategoryFilter("cloud")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            categoryFilter === "cloud"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <CloudIcon className="w-3.5 h-3.5 text-blue-500" />
          External / Cloud
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Header
            title="AI Provider"
            description="Switch between local offline models and cloud AI providers. API keys and model settings are preserved automatically."
          />
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
              currentIsLocal
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
            }`}
          >
            {currentIsLocal ? (
              <>
                <LaptopIcon className="w-3 h-3" /> Local (Offline & Private)
              </>
            ) : (
              <>
                <CloudIcon className="w-3 h-3" /> External Cloud API
              </>
            )}
          </span>
        </div>

        <Selection
          selected={selectedAIProvider?.provider}
          options={filteredProviders?.map((provider) => {
            const json = curl2Json(provider?.curl);
            const isLocal = isLocalProvider(provider?.id, provider?.curl);
            return {
              label: provider?.isCustom
                ? `${json?.url || "Custom"} (${isLocal ? "Local" : "Custom"})`
                : `${provider?.id?.toUpperCase()} ${isLocal ? "💻" : "☁️"}`,
              value: provider?.id || "Custom Provider",
              isCustom: provider?.isCustom,
            };
          })}
          placeholder="Choose your AI provider"
          onChange={(value) => {
            onSetSelectedAIProvider({
              provider: value,
              variables: {},
            });
          }}
        />
      </div>

      {localSelectedProvider ? (
        <Header
          title={`Method: ${
            localSelectedProvider?.method || "Invalid"
          }, Endpoint: ${localSelectedProvider?.url || "Invalid"}`}
          description={`If you want to use different url or method, you can always create a custom provider.`}
        />
      ) : null}

      {findKeyAndValue("api_key") ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Header
              title="API Key"
              description={`Enter your ${
                currentProviderObj?.isCustom
                  ? "Custom Provider"
                  : selectedAIProvider?.provider
              } API key. Saved locally to your device.`}
            />
            {!isApiKeyEmpty() && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-medium">
                <ShieldCheckIcon className="w-3.5 h-3.5" />
                Saved in macOS Keychain
              </span>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                type="password"
                placeholder="sk-..."
                value={getApiKeyValue()}
                onChange={(value) => {
                  const apiKeyVar = findKeyAndValue("api_key");
                  if (!apiKeyVar || !selectedAIProvider) return;

                  onSetSelectedAIProvider({
                    ...selectedAIProvider,
                    variables: {
                      ...selectedAIProvider.variables,
                      [apiKeyVar.key]:
                        typeof value === "string" ? value : value.target.value,
                    },
                  });
                }}
                onKeyDown={(e) => {
                  const apiKeyVar = findKeyAndValue("api_key");
                  if (!apiKeyVar || !selectedAIProvider) return;

                  onSetSelectedAIProvider({
                    ...selectedAIProvider,
                    variables: {
                      ...selectedAIProvider.variables,
                      [apiKeyVar.key]: (e.target as HTMLInputElement).value,
                    },
                  });
                }}
                disabled={false}
                className="flex-1 h-11 border-1 border-input/50 focus:border-primary/50 transition-colors"
              />
              {isApiKeyEmpty() ? (
                <Button
                  onClick={() => {
                    const apiKeyVar = findKeyAndValue("api_key");
                    if (!apiKeyVar || !selectedAIProvider || isApiKeyEmpty())
                      return;

                    onSetSelectedAIProvider({
                      ...selectedAIProvider,
                      variables: {
                        ...selectedAIProvider.variables,
                        [apiKeyVar.key]: getApiKeyValue(),
                      },
                    });
                  }}
                  disabled={isApiKeyEmpty()}
                  size="icon"
                  className="shrink-0 h-11 w-11"
                  title="Submit API Key"
                >
                  <KeyIcon className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    const apiKeyVar = findKeyAndValue("api_key");
                    if (!apiKeyVar || !selectedAIProvider) return;

                    onSetSelectedAIProvider({
                      ...selectedAIProvider,
                      variables: {
                        ...selectedAIProvider.variables,
                        [apiKeyVar.key]: "",
                      },
                    });
                  }}
                  size="icon"
                  variant="destructive"
                  className="shrink-0 h-11 w-11"
                  title="Remove API Key"
                >
                  <TrashIcon className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <div className="space-y-4 mt-2">
        {variables
          .filter(
            (variable) => variable.key !== findKeyAndValue("api_key")?.key
          )
          .map((variable) => {
            const getVariableValue = () => {
              if (!variable?.key || !selectedAIProvider?.variables) return "";
              return selectedAIProvider.variables[variable.key] || "";
            };

            const isModelVar =
              variable.key?.toLowerCase() === "model" ||
              variable.key?.toLowerCase() === "model_name" ||
              variable.key?.toLowerCase().includes("model");

            if (isModelVar) {
              return (
                <ModelSelector
                  key={variable?.key}
                  providerId={selectedAIProvider?.provider || ""}
                  isCustom={currentProviderObj?.isCustom}
                  customCurl={currentProviderObj?.curl}
                  apiKey={getApiKeyValue()}
                  variableKey={variable.key}
                  variableTitle={variable?.value || "Model"}
                  currentValue={getVariableValue()}
                  onChange={(val) => {
                    if (!selectedAIProvider) return;
                    onSetSelectedAIProvider({
                      ...selectedAIProvider,
                      variables: {
                        ...selectedAIProvider.variables,
                        [variable.key]: val,
                      },
                    });
                  }}
                />
              );
            }

            return (
              <div className="space-y-1" key={variable?.key}>
                <Header
                  title={variable?.value || ""}
                  description={`add your preferred ${variable?.key?.replace(
                    /_/g,
                    " "
                  )} for ${
                    currentProviderObj?.isCustom
                      ? "Custom Provider"
                      : selectedAIProvider?.provider
                  }`}
                />
                <TextInput
                  placeholder={`Enter ${
                    currentProviderObj?.isCustom
                      ? "Custom Provider"
                      : selectedAIProvider?.provider
                  } ${variable?.key?.replace(/_/g, " ") || "value"}`}
                  value={getVariableValue()}
                  onChange={(value) => {
                    if (!variable?.key || !selectedAIProvider) return;

                    onSetSelectedAIProvider({
                      ...selectedAIProvider,
                      variables: {
                        ...selectedAIProvider.variables,
                        [variable.key]: value,
                      },
                    });
                  }}
                />
              </div>
            );
          })}
      </div>
    </div>
  );
};
