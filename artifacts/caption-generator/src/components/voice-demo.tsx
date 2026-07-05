import { useState } from "react";
import { AudioLines, Mic, ArrowRight, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceChatCore } from "@/components/voice-chat-core";

interface VoiceDemoProps {
  basePath: string;
  onSignUp: () => void;
}

export function VoiceDemo({ basePath, onSignUp }: VoiceDemoProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-3xl border-2 border-primary/15 bg-white p-6 shadow-xl shadow-primary/5 sm:p-8">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative">
          <div className="absolute inset-0 scale-150 rounded-full bg-primary/15 blur-2xl" />
          <div className="relative rounded-2xl border-2 border-primary/20 bg-primary/10 p-4">
            <AudioLines className="h-8 w-8 text-primary" />
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-display font-bold tracking-tight sm:text-3xl">
            Talk it out with the AI
          </h3>
          <p className="mx-auto max-w-md text-muted-foreground">
            Speak your video idea out loud and hear our AI partner brainstorm
            hooks and captions back — in real time. No account needed to try.
          </p>
        </div>
      </div>

      {open ? (
        <div className="mt-6 space-y-4">
          <VoiceChatCore
            endpoint={`${basePath}/api/openai/voice-chat/public`}
            workletPath={`${basePath}/audio-playback-worklet.js`}
          />
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-muted-foreground">
              Loving the conversation? Create a free account for unlimited voice
              brainstorming on Premium.
            </p>
            <Button
              className="font-bold"
              onClick={onSignUp}
              data-testid="button-voice-demo-signup"
            >
              <Crown className="mr-2 h-4 w-4" />
              Create free account
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex justify-center">
          <Button
            size="lg"
            className="h-14 px-8 text-lg font-bold shadow-lg shadow-primary/25 transition-transform hover:-translate-y-1"
            onClick={() => setOpen(true)}
            data-testid="button-voice-demo-start"
          >
            <Mic className="mr-2 h-5 w-5" />
            Try Free Demo
          </Button>
        </div>
      )}
    </div>
  );
}
