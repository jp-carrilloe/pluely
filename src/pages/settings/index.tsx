import {
  Theme,
  AlwaysOnTopToggle,
  AppIconToggle,
  AutostartToggle,
  DeleteChats,
} from "./components";
import { AIProviders, STTProviders } from "../dev/components";
import Contribute from "@/components/Contribute";
import { useSettings } from "@/hooks";
import { PageLayout } from "@/layouts";

const Settings = () => {
  const settings = useSettings();

  return (
    <PageLayout
      title="Settings"
      description="Manage your AI model providers, speech recognition, and application preferences"
    >
      {/* AI Providers (Ollama, OpenAI, Claude, Groq, etc.) */}
      <AIProviders {...settings} />

      {/* STT Providers (Speech-to-Text) */}
      <STTProviders {...settings} />

      {/* Theme */}
      <Theme />

      {/* Autostart Toggle */}
      <AutostartToggle />

      {/* App Icon Toggle */}
      <AppIconToggle />

      {/* Always On Top Toggle */}
      <AlwaysOnTopToggle />

      {/* Delete Chat History */}
      <DeleteChats {...settings} />

      {/* Contribute / Community */}
      <Contribute />
    </PageLayout>
  );
};

export default Settings;
