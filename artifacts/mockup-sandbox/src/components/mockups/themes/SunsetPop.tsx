import React, { useState } from "react";
import { Sparkles, ArrowRight, Check, Zap, Mic, Play, Smile, Hash, Copy, Lock, Crown } from "lucide-react";
import "./sunset-pop.css";

export default function SunsetPop() {
  const [description, setDescription] = useState("");
  const [mood, setMood] = useState("viral");
  const [isGenerated, setIsGenerated] = useState(false);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description) return;
    setIsGenerated(true);
  };

  return (
    <div className="theme-sunset-pop min-h-screen relative selection:bg-[var(--sunset-pink)] selection:text-white">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[var(--sunset-yellow)] rounded-full mix-blend-multiply blur-3xl opacity-50 pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[30%] h-[50%] bg-[var(--sunset-pink)] rounded-full mix-blend-multiply blur-3xl opacity-30 pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[20%] w-[50%] h-[40%] bg-[var(--sunset-cyan)] rounded-full mix-blend-multiply blur-3xl opacity-40 pointer-events-none" />

      {/* Navigation */}
      <nav className="sticky top-0 z-50 px-6 py-4 backdrop-blur-md bg-[var(--sunset-bg)]/80 border-b-[3px] border-[var(--sunset-text)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--sunset-orange)] rounded-full flex items-center justify-center brutal-border brutal-shadow-sm -rotate-6">
              <Sparkles className="w-5 h-5 text-white" strokeWidth={3} />
            </div>
            <div>
              <h1 className="text-2xl font-display font-black tracking-tight leading-none uppercase">CapGen</h1>
              <p className="text-[10px] font-bold tracking-widest uppercase text-[var(--sunset-pink)]">Caption Atelier</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="hidden sm:block text-sm font-bold uppercase tracking-wider hover:text-[var(--sunset-orange)] transition-colors">
              Sign In
            </button>
            <button className="bg-[var(--sunset-cyan)] px-6 py-2.5 rounded-full font-bold uppercase tracking-wider text-sm brutal-border brutal-shadow brutal-shadow-hover">
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-16 pb-24 overflow-hidden relative">
        {/* HERO SECTION */}
        <section className="grid lg:grid-cols-2 gap-16 items-center mb-32 relative">
          <div className="space-y-8 z-10">
            <div className="inline-flex items-center gap-2 bg-[var(--sunset-yellow)] px-4 py-2 rounded-full brutal-border brutal-shadow-sm rotate-2 animate-float">
              <Zap className="w-4 h-4 fill-[var(--sunset-text)]" />
              <span className="text-sm font-bold uppercase tracking-wider">No signup to try</span>
            </div>
            
            <h2 className="text-6xl sm:text-7xl lg:text-8xl font-display font-black leading-[0.9] tracking-tight uppercase">
              Captions<br/>that stop<br/>
              <span className="text-[var(--sunset-orange)] relative inline-block">
                the scroll.
                <svg className="absolute w-full h-4 -bottom-1 left-0 text-[var(--sunset-orange)]" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 25 10 50 5 T 100 5" stroke="currentColor" strokeWidth="4" fill="transparent" />
                </svg>
              </span>
            </h2>
            
            <p className="text-xl font-medium max-w-md leading-relaxed">
              Drop your video idea and get 3 scroll-stopping captions plus trending hashtags in seconds. <strong className="bg-[var(--sunset-pink)] text-white px-2 py-0.5 rounded italic">Try it right now</strong> — free, no account needed.
            </p>

            <div className="space-y-4 pt-4">
              {[
                { text: "3 caption variants + 5 trending hashtags", color: "var(--sunset-pink)" },
                { text: "6 mood presets for any vibe", color: "var(--sunset-cyan)" },
                { text: "AI thumbnails & voice-to-caption on Premium", color: "var(--sunset-yellow)" }
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center brutal-border brutal-shadow-sm" style={{ backgroundColor: feature.color }}>
                    <Check className="w-5 h-5 text-[var(--sunset-text)]" strokeWidth={4} />
                  </div>
                  <span className="text-lg font-bold">{feature.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* INTERACTIVE GENERATOR CARD */}
          <div className="relative z-10 w-full max-w-md mx-auto lg:max-w-none">
            {/* Decorative stickers around the card */}
            <div className="absolute -top-10 -right-8 w-24 h-24 bg-[var(--sunset-pink)] rounded-full flex items-center justify-center brutal-border brutal-shadow z-20 rotate-12 animate-float" style={{animationDelay: '1s'}}>
              <span className="font-display font-black text-white text-xl text-center leading-tight tracking-tighter">100%<br/>FIRE</span>
            </div>
            
            <div className="bg-white rounded-3xl p-8 brutal-border brutal-shadow relative">
              <div className="absolute top-0 left-0 w-full h-full bg-[var(--sunset-bg)] rounded-3xl brutal-border translate-x-2 translate-y-2 -z-10" />
              
              {!isGenerated ? (
                <form onSubmit={handleGenerate} className="space-y-6">
                  <div className="space-y-3">
                    <label className="block text-lg font-bold uppercase tracking-wider">What's your video about?</label>
                    <textarea 
                      placeholder="e.g. A 30-second recipe for spicy garlic noodles..."
                      className="w-full h-32 p-4 rounded-xl brutal-border bg-[var(--sunset-bg)] text-lg focus:outline-none focus:ring-4 focus:ring-[var(--sunset-cyan)] resize-none"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-lg font-bold uppercase tracking-wider">Choose your vibe</label>
                    <div className="flex flex-wrap gap-2">
                      {["viral", "funny", "energetic", "professional", "chill", "inspirational"].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMood(m)}
                          className={`px-4 py-2 rounded-full font-bold uppercase text-sm brutal-border transition-transform ${
                            mood === m 
                              ? "bg-[var(--sunset-pink)] text-white scale-105" 
                              : "bg-white hover:bg-[var(--sunset-yellow)]"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-[var(--sunset-orange)] text-white rounded-xl font-display font-black text-xl uppercase tracking-wider brutal-border brutal-shadow brutal-shadow-hover flex items-center justify-center gap-2 group"
                  >
                    Generate Free Caption
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
                  </button>
                  <p className="text-center text-sm font-bold text-gray-500">One free preview — no account, no card.</p>
                </form>
              ) : (
                <div className="space-y-6 animate-in fade-in zoom-in duration-300">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-black text-2xl uppercase">Your Results</h3>
                    <button onClick={() => setIsGenerated(false)} className="text-sm font-bold underline decoration-2">Reset</button>
                  </div>
                  
                  <div className="space-y-4">
                    {[
                      "POV: your kitchen just became the hottest spot in town 🔥",
                      "The garlic noodle recipe that broke my comment section 🍜",
                      "60 seconds. One pan. Zero regrets. 🧄"
                    ].map((caption, i) => (
                      <div key={i} className="bg-[var(--sunset-yellow)]/20 p-4 rounded-xl brutal-border relative group">
                        <div className="absolute -top-3 -left-3 w-8 h-8 bg-[var(--sunset-pink)] rounded-full flex items-center justify-center brutal-border text-white font-bold text-sm -rotate-12">
                          #{i + 1}
                        </div>
                        <p className="font-medium text-lg pr-8">{caption}</p>
                        <button className="absolute top-4 right-4 text-[var(--sunset-text)] hover:text-[var(--sunset-orange)]">
                          <Copy className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <h4 className="font-bold uppercase mb-2 flex items-center gap-2">
                      <Hash className="w-4 h-4" /> Trending Hashtags
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {["#foodtok", "#recipe", "#garlicnoodles", "#easyrecipe", "#viral"].map((tag) => (
                        <span key={tag} className="px-3 py-1 bg-[var(--sunset-cyan)] rounded-full text-sm font-bold brutal-border -rotate-2 hover:rotate-0 transition-transform cursor-default">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 p-5 bg-[var(--sunset-bg)] rounded-xl brutal-border border-dashed text-center">
                    <Lock className="w-6 h-6 mx-auto mb-2 text-gray-400" />
                    <p className="font-bold text-sm mb-3">That's your free preview! Create an account to save these and generate more.</p>
                    <button className="w-full py-3 bg-[var(--sunset-text)] text-white rounded-lg font-bold uppercase tracking-wider brutal-border brutal-shadow-sm hover:translate-y-1 hover:shadow-none transition-all">
                      Create Free Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* FEATURE HIGHLIGHT: TALK DON'T TYPE */}
        <section className="my-32 relative">
          <div className="bg-[var(--sunset-text)] rounded-[3rem] p-8 md:p-16 text-white brutal-border brutal-shadow relative overflow-hidden">
            {/* Shapes */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--sunset-purple)] rounded-full blur-3xl opacity-50" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--sunset-orange)] rounded-full blur-3xl opacity-50" />
            
            <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 bg-[var(--sunset-pink)] text-white px-4 py-2 rounded-full brutal-border border-white -rotate-2">
                  <Mic className="w-4 h-4" />
                  <span className="text-sm font-bold uppercase tracking-wider">New — talk, don't type</span>
                </div>
                <h2 className="text-5xl md:text-6xl font-display font-black leading-none uppercase text-stroke">
                  Voice to<br/>Caption.
                </h2>
                <p className="text-xl font-medium text-gray-300 max-w-md">
                  Too lazy to type out your entire video concept? Just hit record. Premium users can talk their ideas out and let CapGen do the heavy lifting.
                </p>
                <div className="flex gap-4 pt-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[var(--sunset-yellow)] brutal-border border-white animate-pulse">
                    <Mic className="w-5 h-5 text-black" />
                  </div>
                  <div className="flex-1 bg-white/10 rounded-full h-12 brutal-border border-white flex items-center px-4 overflow-hidden relative">
                    <div className="absolute inset-0 bg-white/20 w-1/2 animate-[slide_2s_infinite]" />
                    <div className="w-full flex items-center justify-between gap-1 opacity-50">
                      {[...Array(20)].map((_, i) => (
                        <div key={i} className="w-1 bg-white rounded-full" style={{ height: `${Math.random() * 20 + 8}px` }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="relative">
                <div className="bg-[var(--sunset-bg)] p-6 rounded-3xl brutal-border border-white text-[var(--sunset-text)] rotate-3 brutal-shadow border-2">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-bold bg-[var(--sunset-cyan)] px-3 py-1 rounded-full text-xs uppercase">Premium Feature</span>
                    <Crown className="w-5 h-5 text-[var(--sunset-yellow)]" fill="currentColor" />
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-full" />
                    <div className="h-4 bg-gray-200 rounded w-5/6" />
                  </div>
                  <div className="mt-6 flex gap-2">
                    <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold">#voicetotext</span>
                    <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold">#magic</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="text-center max-w-4xl mx-auto my-32">
          <h2 className="text-5xl md:text-7xl font-display font-black uppercase tracking-tight mb-8">
            Ready to <span className="text-[var(--sunset-pink)] underline decoration-wavy decoration-[var(--sunset-orange)] underline-offset-8">go viral?</span>
          </h2>
          <p className="text-xl font-medium mb-10">
            Join thousands of creators using CapGen to stop the scroll.
          </p>
          <button className="bg-[var(--sunset-pink)] text-white px-10 py-5 rounded-full font-display font-black text-2xl uppercase tracking-wider brutal-border brutal-shadow brutal-shadow-hover hover:rotate-2 transition-transform">
            Create Free Account Now
          </button>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t-[3px] border-[var(--sunset-text)] bg-[var(--sunset-yellow)] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[var(--sunset-orange)] rounded-full flex items-center justify-center brutal-border">
              <Sparkles className="w-4 h-4 text-white" strokeWidth={3} />
            </div>
            <span className="font-display font-black text-xl uppercase tracking-tight">CapGen</span>
          </div>
          <div className="flex gap-6 font-bold text-sm uppercase">
            <a href="#" className="hover:underline">Terms</a>
            <a href="#" className="hover:underline">Privacy</a>
            <a href="#" className="hover:underline">Twitter</a>
            <a href="#" className="hover:underline">TikTok</a>
          </div>
          <p className="font-bold text-sm">© {new Date().getFullYear()} CapGen. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
