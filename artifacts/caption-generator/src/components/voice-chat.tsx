import { AudioLines, Crown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceChatCore } from "@/components/voice-chat-core";

interface VoiceChatProps {
  isPremium: boolean | null;
  onUpgrade: () => void;
  basePath: string;
}

export function VoiceChat({ isPremium, onUpgrade, basePath }: VoiceChatProps) {
  if (isPremium !== true) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-16 px-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl scale-150" />
          <div className="relative bg-primary/10 rounded-3xl p-6 border-2 border-primary/20">
            <AudioLines className="w-12 h-12 text-primary" />
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-extrabold tracking-tight">
            Talk to your AI partner
          </h3>
          <p className="text-muted-foreground max-w-xs mx-auto">
            Brainstorm ideas out loud and hear the AI talk back in real time.
            Available on Premium — just $9/month.
          </p>
        </div>
        <Button
          size="lg"
          className="h-12 font-bold shadow-lg shadow-primary/25 hover:-translate-y-1 transition-transform"
          onClick={onUpgrade}
          data-testid="button-voice-upgrade"
        >
          <Crown className="mr-2 h-4 w-4" />
          Unlock Voice Chat
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <VoiceChatCore
      endpoint={`${basePath}/api/openai/voice-chat`}
      workletPath={`${basePath}/audio-playback-worklet.js`}
    />
  );
}
