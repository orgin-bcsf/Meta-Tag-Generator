import React, { useState, useEffect } from "react";
import { 
  Sun, Moon, Sparkles, Check, Zap, ArrowRight, Play, Copy, Hash, Mic, Video
} from "lucide-react";
import "./theme-toggle.css";

export default function ThemeToggleMockup() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [description, setDescription] = useState("");
  const [vibe, setVibe] = useState("viral");
  const [showResult, setShowResult] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const toggleTheme = () => {
    setTheme(prev => prev === "light" ? "dark" : "light");
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() && !showResult) {
      setDescription("A 30-second recipe for spicy garlic noodles");
    }
    setIsGenerating(true);
    setShowResult(false);
    setTimeout(() => {
      setIsGenerating(false);
      setShowResult(true);
    }, 1200);
  };

  const vibes = ["energetic", "professional", "viral", "funny", "inspirational", "chill"];

  return (
    <div className="ts-root" data-theme={theme}>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 backdrop-blur-md border-b border-[var(--border)] bg-[var(--bg)]/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shadow-lg shadow-[var(--primary-glow)] rotate-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="ts-heading font-bold text-2xl tracking-tight leading-none">CapGen</div>
              <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--primary)]">Caption Atelier</div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-full hover:bg-[var(--muted)] text-[var(--muted-text)] hover:text-[var(--text)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              aria-label="Switch Theme"
            >
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <div className="hidden sm:flex items-center gap-4 border-l border-[var(--border)] pl-6">
              <button className="text-[var(--text)] font-semibold hover:text-[var(--primary)]">Sign in</button>
              <button className="bg-[var(--primary)] text-white px-5 py-2.5 rounded-full font-bold shadow-lg shadow-[var(--primary-glow)] hover:opacity-90 transition-opacity">
                Get started free
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Column: Copy */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-[var(--muted)] border border-[var(--border)] text-[var(--text)] px-4 py-2 rounded-full text-sm font-bold shadow-sm">
              <Zap className="w-4 h-4 text-[var(--primary)]" />
              No signup to try
            </div>
            
            <h1 className="ts-heading text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight">
              Captions that <br/>
              <span className="text-[var(--primary)] relative">
                stop the scroll.
                <svg className="absolute -bottom-2 left-0 w-full h-3 text-[var(--primary)]/30" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="transparent"/>
                </svg>
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl text-[var(--muted-text)] leading-relaxed max-w-lg font-medium">
              Drop your video idea and get 3 scroll-stopping captions plus trending hashtags in seconds. Try it right now — free, no account needed.
            </p>
            
            <div className="space-y-4 pt-4">
              {[
                "3 caption variants + 5 trending hashtags",
                "6 mood presets for any vibe",
                "AI thumbnails & voice-to-caption on Premium"
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-[var(--primary-glow)] flex items-center justify-center flex-shrink-0">
                    <Check className="w-3.5 h-3.5 text-[var(--primary)] stroke-[3]" />
                  </div>
                  <span className="font-semibold text-[var(--text)]">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Generator Card */}
          <div className="relative">
            {/* Decorative background blobs */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[var(--primary-glow)] blur-[100px] rounded-full -z-10 pointer-events-none"></div>
            
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6 sm:p-8 shadow-2xl shadow-[var(--primary-glow)] relative z-10">
              
              {!showResult ? (
                <form onSubmit={handleGenerate} className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-[var(--text)]">What's your video about?</label>
                    <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="e.g. A 30-second recipe for spicy garlic noodles"
                      className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-[var(--text)] placeholder-[var(--muted-text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] resize-none h-32 transition-shadow"
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-[var(--text)]">Vibe</label>
                    <div className="flex flex-wrap gap-2">
                      {vibes.map(v => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setVibe(v)}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-colors ${
                            vibe === v 
                              ? 'bg-[var(--primary)] text-white' 
                              : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--muted-text)] hover:text-[var(--text)]'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button 
                      type="submit"
                      disabled={isGenerating}
                      className="w-full bg-[var(--primary)] text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-70 shadow-lg shadow-[var(--primary-glow)]"
                    >
                      {isGenerating ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Generating magic...
                        </>
                      ) : (
                        <>
                          Generate free caption
                          <ArrowRight className="w-5 h-5" />
                        </>
                      )}
                    </button>
                    <p className="text-center text-xs font-semibold text-[var(--muted-text)] mt-4">
                      One free preview — no account, no card.
                    </p>
                  </div>
                </form>
              ) : (
                <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
                  <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                    <h3 className="ts-heading font-bold text-xl text-[var(--text)]">Your Captions</h3>
                    <button onClick={() => setShowResult(false)} className="text-sm font-bold text-[var(--primary)] hover:underline">Start over</button>
                  </div>
                  
                  <div className="space-y-4">
                    {[
                      "POV: your kitchen just became the hottest spot in town 🔥",
                      "The garlic noodle recipe that broke my comment section",
                      "60 seconds. One pan. Zero regrets."
                    ].map((caption, i) => (
                      <div key={i} className="group relative bg-[var(--bg)] border border-[var(--border)] p-4 rounded-xl hover:border-[var(--primary)] transition-colors">
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 bg-[var(--card)] border border-[var(--border)] rounded-md text-[var(--muted-text)] hover:text-[var(--primary)] shadow-sm">
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                        <span className="inline-block px-2 py-1 bg-[var(--muted)] text-[var(--muted-text)] text-xs font-bold rounded mb-2">Option {i+1}</span>
                        <p className="text-[var(--text)] font-medium pr-10">{caption}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[var(--border)]">
                    <h4 className="text-xs font-bold text-[var(--muted-text)] uppercase tracking-wider mb-3">Trending Hashtags</h4>
                    <div className="flex flex-wrap gap-2">
                      {["foodtok", "recipe", "garlicnoodles", "easyrecipe", "viral"].map(tag => (
                        <div key={tag} className="flex items-center gap-1 bg-[var(--primary-glow)] text-[var(--primary)] px-3 py-1.5 rounded-lg text-sm font-bold">
                          <Hash className="w-3.5 h-3.5" />
                          {tag}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Feature Highlight Section */}
      <section className="border-y border-[var(--border)] bg-[var(--card)] py-20 mt-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-[var(--primary-glow)] text-[var(--primary)] px-4 py-1.5 rounded-full text-sm font-bold mb-6">
            <Mic className="w-4 h-4" />
            New — talk, don't type
          </div>
          <h2 className="ts-heading text-4xl font-bold mb-6 text-[var(--text)]">Voice-to-Caption is here.</h2>
          <p className="text-[var(--muted-text)] text-lg max-w-2xl mx-auto font-medium mb-10">
            Premium users can simply tap the mic and explain their video out loud. We transcribe, extract the core message, and generate perfect captions instantly.
          </p>
          <div className="relative max-w-3xl mx-auto border-[4px] border-[var(--border)] rounded-[2rem] overflow-hidden shadow-2xl bg-[var(--bg)] aspect-video flex items-center justify-center group cursor-pointer">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary-glow)] to-transparent opacity-50"></div>
            <div className="w-20 h-20 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shadow-[0_0_40px_var(--primary)] group-hover:scale-110 transition-transform">
              <Play className="w-8 h-8 ml-1" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer / CTA */}
      <footer className="bg-[var(--bg)] py-24 text-center">
        <div className="max-w-3xl mx-auto px-6">
          <div className="w-16 h-16 rounded-2xl bg-[var(--primary)] text-white mx-auto flex items-center justify-center shadow-lg shadow-[var(--primary-glow)] mb-8 rotate-3">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="ts-heading text-4xl sm:text-5xl font-extrabold text-[var(--text)] mb-6 tracking-tight">Ready to break the algorithm?</h2>
          <p className="text-[var(--muted-text)] text-lg font-medium mb-10">Join thousands of creators saving hours on social media copy.</p>
          <button className="bg-[var(--text)] text-[var(--bg)] px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:-translate-y-1 transition-transform">
            Create free account
          </button>
        </div>
      </footer>
    </div>
  );
}
