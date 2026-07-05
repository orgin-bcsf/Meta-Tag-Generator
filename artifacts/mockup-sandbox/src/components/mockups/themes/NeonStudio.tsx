import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Zap, 
  Check, 
  ArrowRight, 
  Mic, 
  Lock, 
  Copy, 
  Hash, 
  Flame, 
  Activity, 
  Coffee, 
  Briefcase,
  Smile,
  Target,
  Play
} from "lucide-react";
import "./neon.css";

const MOODS = [
  { id: "energetic", label: "Energetic", icon: Activity },
  { id: "professional", label: "Professional", icon: Briefcase },
  { id: "viral", label: "Viral", icon: Flame },
  { id: "funny", label: "Funny", icon: Smile },
  { id: "inspirational", label: "Inspirational", icon: Target },
  { id: "chill", label: "Chill", icon: Coffee },
];

const SAMPLE_CAPTIONS = [
  "POV: your kitchen just became the hottest spot in town 🔥",
  "The garlic noodle recipe that broke my comment section",
  "60 seconds. One pan. Zero regrets."
];

const SAMPLE_HASHTAGS = ["#foodtok", "#recipe", "#garlicnoodles", "#easyrecipe", "#viral"];

export default function NeonStudio() {
  const [description, setDescription] = useState("");
  const [mood, setMood] = useState("viral");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setShowResult(true);
    }, 1800);
  };

  return (
    <div className="neon-theme relative">
      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 bg-grid-pattern opacity-40"></div>
      <div className="glow-orb orb-magenta w-[600px] h-[600px] top-[-200px] right-[-100px]"></div>
      <div className="glow-orb orb-cyan w-[500px] h-[500px] bottom-[-200px] left-[-200px] opacity-30"></div>
      <div className="glow-orb orb-purple w-[400px] h-[400px] top-[40%] left-[50%] -translate-x-1/2 opacity-20"></div>

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navigation */}
        <nav className="w-full border-b border-white/5 bg-[#030305]/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-[1280px] mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f40076] to-[#8b00ff] flex items-center justify-center neon-glow-magenta">
                <Zap className="text-white w-5 h-5" fill="currentColor" />
              </div>
              <div>
                <span className="font-display font-bold text-2xl tracking-wide text-white">CapGen</span>
                <span className="block text-[10px] font-mono tracking-[0.3em] text-[#00f0ff] uppercase mt-0.5">Caption Atelier</span>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <button className="text-sm font-medium text-white/70 hover:text-white transition-colors">
                Sign in
              </button>
              <button className="text-sm font-bold bg-white text-black px-6 py-2.5 rounded-full hover:bg-gray-200 transition-colors">
                Get started free
              </button>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <main className="flex-grow flex flex-col items-center justify-center px-6 py-20">
          <div className="max-w-[1280px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            
            {/* Left Column: Copy */}
            <div className="lg:col-span-6 space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#00f0ff]/30 bg-[#00f0ff]/10">
                <Sparkles className="w-4 h-4 text-[#00f0ff]" />
                <span className="text-xs font-mono font-medium text-[#00f0ff] uppercase tracking-wider">No signup to try</span>
              </div>

              <h1 className="font-display font-bold text-6xl md:text-7xl leading-[1.1] text-white">
                Captions that <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f40076] via-[#8b00ff] to-[#00f0ff] neon-text-glow">stop the scroll.</span>
              </h1>

              <p className="text-lg md:text-xl text-white/60 font-light max-w-lg leading-relaxed">
                Drop your video idea and get 3 scroll-stopping captions plus trending hashtags in seconds. 
                <span className="text-white font-medium"> Try it right now — free, no account needed.</span>
              </p>

              <div className="space-y-4 pt-4">
                {[
                  "3 caption variants + 5 trending hashtags",
                  "6 mood presets for any vibe",
                  "AI thumbnails & voice-to-caption on Premium"
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-6 h-6 rounded-full bg-[#f40076]/20 flex items-center justify-center border border-[#f40076]/30">
                      <Check className="w-3.5 h-3.5 text-[#f40076]" strokeWidth={3} />
                    </div>
                    <span className="font-medium text-white/80">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Interactive Generator */}
            <div className="lg:col-span-6">
              <div className={`transition-all duration-500 rounded-3xl overflow-hidden ${showResult ? 'glass-panel-active' : 'glass-panel'}`}>
                
                {/* Header of the card */}
                <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-black/20">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-[#f40076] animate-pulse-slow shadow-[0_0_10px_#f40076]"></div>
                    <span className="font-mono text-sm font-semibold tracking-wider uppercase text-white/80">Generator_Live</span>
                  </div>
                  {showResult && (
                    <span className="text-xs font-mono text-[#00f0ff]">Status: Complete</span>
                  )}
                </div>

                <div className="p-8">
                  {!showResult ? (
                    <form onSubmit={handleGenerate} className="space-y-8">
                      <div className="space-y-3">
                        <label className="block text-sm font-semibold text-white/90">What's your video about?</label>
                        <textarea 
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="e.g. A 30-second recipe for spicy garlic noodles"
                          className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-white placeholder:text-white/30 focus:outline-none focus:border-[#f40076]/50 focus:ring-1 focus:ring-[#f40076]/50 transition-all min-h-[140px] resize-none text-lg"
                        />
                      </div>

                      <div className="space-y-3">
                        <label className="block text-sm font-semibold text-white/90">Vibe</label>
                        <div className="grid grid-cols-3 gap-3">
                          {MOODS.map(m => {
                            const Icon = m.icon;
                            const isSelected = mood === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setMood(m.id)}
                                className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${
                                  isSelected 
                                    ? 'bg-[#f40076]/20 border-[#f40076] text-white neon-glow-magenta' 
                                    : 'bg-black/40 border-white/5 text-white/50 hover:bg-white/5 hover:text-white'
                                }`}
                              >
                                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#f40076]' : ''}`} />
                                <span className="text-sm font-medium">{m.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-4">
                        <button 
                          type="submit"
                          disabled={isGenerating || !description.trim()}
                          className="w-full h-16 rounded-2xl bg-gradient-to-r from-[#f40076] to-[#8b00ff] text-white font-bold text-lg flex items-center justify-center gap-3 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_30px_rgba(244,0,118,0.4)]"
                        >
                          {isGenerating ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              <span>Synthesizing...</span>
                            </>
                          ) : (
                            <>
                              <span>Generate free caption</span>
                              <ArrowRight className="w-5 h-5" />
                            </>
                          )}
                        </button>
                        <p className="text-center text-xs text-white/40 mt-4 font-mono">
                          One free preview — no account, no card.
                        </p>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-8 animate-in fade-in zoom-in duration-500">
                      <div className="space-y-4">
                        <h3 className="font-mono text-xs text-[#00f0ff] tracking-widest uppercase">Output Variants</h3>
                        <div className="space-y-3">
                          {SAMPLE_CAPTIONS.map((cap, i) => (
                            <div key={i} className="group flex gap-4 p-5 rounded-2xl bg-[#030305]/60 border border-white/5 hover:border-[#f40076]/30 transition-colors">
                              <span className="font-mono text-[#f40076] font-bold mt-0.5">0{i+1}</span>
                              <p className="flex-1 text-white/90 text-lg leading-snug">{cap}</p>
                              <button className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 group-hover:text-white transition-colors shrink-0">
                                <Copy className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h3 className="font-mono text-xs text-[#00f0ff] tracking-widest uppercase">Hashtags</h3>
                        <div className="flex flex-wrap gap-2">
                          {SAMPLE_HASHTAGS.map((tag, i) => (
                            <span key={i} className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-white/80 text-sm font-medium hover:border-[#00f0ff]/50 transition-colors cursor-pointer">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-white/5 to-transparent border border-[#8b00ff]/30 text-center space-y-4 relative overflow-hidden">
                        <div className="absolute inset-0 bg-[#8b00ff]/10 blur-xl"></div>
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#8b00ff]/20 text-[#8b00ff] mb-2">
                            <Lock className="w-4 h-4" />
                          </div>
                          <h4 className="font-bold text-white text-lg">That's your free preview</h4>
                          <p className="text-sm text-white/60 mb-6 max-w-xs mx-auto">
                            Create a free account to save your captions, generate more, and unlock thumbnails & voice input.
                          </p>
                          <button className="w-full bg-white text-black h-12 rounded-xl font-bold hover:bg-gray-200 transition-colors">
                            Create free account
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
          </div>
        </main>

        {/* Feature Highlight Section */}
        <section className="border-t border-white/5 bg-black/40 backdrop-blur-sm">
          <div className="max-w-[1280px] mx-auto px-6 py-24 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#f40076]/30 bg-[#f40076]/10 mb-8">
              <Mic className="w-4 h-4 text-[#f40076]" />
              <span className="text-xs font-mono font-medium text-[#f40076] uppercase tracking-wider">New — talk, don't type</span>
            </div>
            
            <h2 className="font-display font-bold text-4xl md:text-5xl text-white mb-6">
              Brainstorm out loud.
            </h2>
            <p className="text-lg text-white/60 max-w-2xl mx-auto mb-12">
              Premium tier includes our new voice-to-caption engine. Just ramble your unstructured thoughts, and CapGen synthesizes them into punchy, viral copy.
            </p>

            <div className="w-full max-w-3xl glass-panel rounded-3xl p-8 md:p-12 relative overflow-hidden border-[#8b00ff]/20">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[100px] bg-[#8b00ff] blur-[100px] opacity-30 rounded-full"></div>
              
              <div className="relative z-10 flex flex-col items-center gap-6">
                <button className="w-20 h-20 rounded-full bg-[#f40076] flex items-center justify-center neon-glow-magenta hover:scale-105 transition-transform">
                  <Mic className="w-8 h-8 text-white" />
                </button>
                <div className="flex gap-1.5 h-8 items-center justify-center">
                  {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((h, i) => (
                    <div key={i} className="w-1.5 bg-[#00f0ff] rounded-full animate-pulse-slow" style={{ height: `${h * 6}px`, animationDelay: `${i * 0.1}s` }}></div>
                  ))}
                </div>
                <p className="font-mono text-sm text-[#00f0ff]">Listening...</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Footer */}
        <footer className="border-t border-white/10 py-16 text-center space-y-8 relative overflow-hidden">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1000px] h-[300px] bg-[#00f0ff] blur-[200px] opacity-10 pointer-events-none"></div>
          <h2 className="font-display font-bold text-3xl md:text-4xl text-white">Ready to elevate your feed?</h2>
          <button className="bg-white text-black px-8 py-4 rounded-full font-bold text-lg hover:scale-105 transition-transform inline-flex items-center gap-2">
            Create free account <ArrowRight className="w-5 h-5" />
          </button>
          <div className="text-white/40 text-sm flex gap-6 justify-center pt-8 font-mono">
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </footer>
      </div>
    </div>
  );
}
