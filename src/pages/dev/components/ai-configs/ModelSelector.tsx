import React, { useEffect, useState, useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Button,
  Header,
  TextInput,
} from "@/components";
import { fetchProviderModels, ModelOption } from "@/lib/functions/models.function";
import { RefreshCwIcon, Edit3Icon, CpuIcon } from "lucide-react";

interface ModelSelectorProps {
  providerId: string;
  isCustom?: boolean;
  customCurl?: string;
  apiKey?: string;
  variableKey?: string;
  variableTitle: string;
  currentValue: string;
  onChange: (value: string) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  providerId,
  isCustom = false,
  customCurl,
  apiKey,
  variableTitle,
  currentValue,
  onChange,
}) => {
  const [models, setModels] = useState<ModelOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [isManualMode, setIsManualMode] = useState<boolean>(false);

  const loadModels = useCallback(async () => {
    if (!providerId) return;
    setIsLoading(true);
    try {
      const result = await fetchProviderModels(providerId, apiKey, customCurl);
      setModels(result.models);
      setIsLive(result.isLive);

      // If user hasn't selected a model yet and models are available, auto-select the first one
      if (!currentValue && result.models.length > 0) {
        onChange(result.models[0].value);
      }
    } catch (err) {
      console.error("Failed to load models:", err);
    } finally {
      setIsLoading(false);
    }
  }, [providerId, apiKey, customCurl, currentValue, onChange]);

  useEffect(() => {
    loadModels();
  }, [providerId, apiKey]);

  // Check if current value exists in the models list
  const hasCurrentInList = models.some((m) => m.value === currentValue);

  const [searchQuery, setSearchQuery] = useState("");

  const filteredModels = React.useMemo(() => {
    if (!searchQuery.trim()) return models;
    const q = searchQuery.toLowerCase().trim();
    return models.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.value.toLowerCase().includes(q) ||
        (m.description && m.description.toLowerCase().includes(q))
    );
  }, [models, searchQuery]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Header
          title={variableTitle || "Model"}
          description={
            isLive
              ? `Live models detected from ${providerId}. Select or customize below.`
              : `Select an available model for ${isCustom ? "Custom Provider" : providerId}.`
          }
        />
        <div className="flex items-center gap-1.5">
          {isLive && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsManualMode(!isManualMode)}
            className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
            title={isManualMode ? "Switch to dropdown" : "Type custom model name"}
          >
            <Edit3Icon className="w-3.5 h-3.5 mr-1" />
            {isManualMode ? "Choose from list" : "Manual input"}
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={loadModels}
            disabled={isLoading}
            className="h-8 w-8 shrink-0"
            title="Refresh models list"
          >
            <RefreshCwIcon
              className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
      </div>

      {isManualMode ? (
        <div className="space-y-1">
          <TextInput
            placeholder={`e.g. ${models[0]?.value || "llama3.2:3b"}`}
            value={currentValue}
            onChange={(val) => onChange(val)}
          />
          <p className="text-[11px] text-muted-foreground">
            Type any custom model ID supported by your provider endpoint.
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          <Select
            value={currentValue || (models.length > 0 ? models[0].value : "")}
            onValueChange={(val) => onChange(val)}
          >
            <SelectTrigger className="w-full h-11 border-1 border-input/50 focus:border-primary/50 transition-colors">
              <div className="flex items-center gap-2 truncate">
                <CpuIcon className="w-4 h-4 text-primary shrink-0" />
                <span className="font-medium truncate">
                  {currentValue || (isLoading ? "Loading models..." : "Select a model")}
                </span>
                {currentValue && !hasCurrentInList && (
                  <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    Custom
                  </span>
                )}
              </div>
            </SelectTrigger>
            <SelectContent className="max-h-80">
              {models.length > 5 && (
                <div className="p-1.5 border-b border-input/40 sticky top-0 bg-popover z-10">
                  <input
                    type="text"
                    placeholder="Search models (e.g. llama, 3.3, qwen)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-muted/50 border border-input/50 focus:outline-none focus:border-primary/60 text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              )}

              {filteredModels.length === 0 && !isLoading && (
                <div className="p-3 text-center text-xs text-muted-foreground">
                  {searchQuery
                    ? `No models matching "${searchQuery}".`
                    : ["ollama", "lmstudio", "localai", "vllm", "llama.cpp"].includes(providerId?.toLowerCase())
                    ? "No downloaded local models detected. Make sure your local daemon is running and you have downloaded models (e.g. 'ollama pull llama3.2:3b')."
                    : "No models automatically discovered."}
                  <br />
                  <Button
                    variant="link"
                    size="sm"
                    className="text-xs p-0 h-auto mt-1 text-primary"
                    onClick={() => setIsManualMode(true)}
                  >
                    Type model name manually
                  </Button>
                </div>
              )}

              {/* If current value is custom/not in list, show it at the top */}
              {currentValue && !hasCurrentInList && !searchQuery && (
                <SelectItem value={currentValue}>
                  <div className="flex flex-col text-left">
                    <div className="font-medium flex items-center gap-1.5">
                      <span>{currentValue}</span>
                      <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.2 rounded">
                        Current
                      </span>
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      Custom configured model
                    </span>
                  </div>
                </SelectItem>
              )}

              {filteredModels.map((model) => (
                <SelectItem key={model.value} value={model.value}>
                  <div className="flex flex-col text-left py-0.5">
                    <div className="font-medium flex items-center gap-1.5">
                      <span>{model.label}</span>
                      {model.isLive && (
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded font-medium ${
                            ["ollama", "lmstudio", "localai", "vllm", "llama.cpp"].includes(
                              providerId?.toLowerCase()
                            ) || (customCurl && (customCurl.includes("localhost") || customCurl.includes("127.0.0.1")))
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          {["ollama", "lmstudio", "localai", "vllm", "llama.cpp"].includes(
                            providerId?.toLowerCase()
                          ) || (customCurl && (customCurl.includes("localhost") || customCurl.includes("127.0.0.1")))
                            ? "local"
                            : "cloud"}
                        </span>
                      )}
                    </div>
                    {model.description && (
                      <span className="text-[11px] text-muted-foreground line-clamp-1">
                        {model.description}
                      </span>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
};
