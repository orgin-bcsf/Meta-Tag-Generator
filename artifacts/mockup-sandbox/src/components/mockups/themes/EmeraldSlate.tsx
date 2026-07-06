import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Mic, Play, ArrowRight, Zap, Copy, Hash, ChevronDown, Check } from 'lucide-react';
import './emerald-slate.css';

export default function EmeraldSlate() {
  const [vibe, setVibe] = useState('viral');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showResult, setShowResult] = useState(true);
  const [copied, setCopied] = useState<number | null>(null);

  const handleCopy = (idx: number) => {
    setCopied(idx);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setShowResult(true);
    }, 1500);
  };

  return (
    <div className="emerald-slate-theme font-sans selection:bg-[#10b981] selection:text-[#0f172a]">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass-card border-b-0 border-b border-[#334155]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#10b981] flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <Sparkles className="w-5 h-5 text-[#0f172a]" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-[#e2e8f0]">CapGen</span>
              <span className="text-[10px] uppercase tracking-wider text-[#94a3b8] ml-2 font-semibold">Caption Atelier</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button className="text-sm font-medium text-[#94a3b8] hover:text-[#e2e8f0] transition-colors">
              Sign in
            </button>
            <button className="text-sm font-medium bg-[#e2e8f0] text-[#0f172a] px-4 py-2 rounded-full hover:bg-white transition-colors">
              Get started free
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-24 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          
          {/* Hero Content */}
          <div className="lg:col-span-6 space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#10b981]/30 bg-[#10b981]/10 text-[#10b981] text-xs font-semibold uppercase tracking-wide">
              <Zap className="w-3.5 h-3.5" />
              No signup to try
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-extrabold text-[#e2e8f0] leading-[1.1] tracking-tight">
              Captions that <span className="text-[#10b981]">stop the scroll.</span>
            </h1>
            
            <p className="text-lg text-[#94a3b8] leading-relaxed max-w-lg">
              Drop your video idea and get 3 scroll-stopping captions plus trending hashtags in seconds. Try it right now — free, no account needed.
            </p>
            
            <div className="space-y-4 pt-4">
              {[
                "3 caption variants + 5 trending hashtags",
                "6 mood presets for any vibe",
                "AI thumbnails & voice-to-caption on Premium"
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#10b981]/20 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981]" />
                  </div>
                  <span className="text-[#e2e8f0] font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Generator Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#1e293b] border border-[#334155] rounded-2xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#10b981] to-transparent opacity-50"></div>
              
              <div className="p-8">
                <form onSubmit={handleGenerate} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-[#e2e8f0] mb-2">
                      What's your video about?
                    </label>
                    <textarea 
                      className="w-full bg-[#0f172a] border border-[#334155] rounded-xl p-4 text-[#e2e8f0] placeholder-[#94a3b8] focus:outline-none focus:border-[#10b981] focus:ring-1 focus:ring-[#10b981] transition-all resize-none"
                      rows={3}
                      placeholder="e.g. A 30-second recipe for spicy garlic noodles"
                      defaultValue="A 30-second recipe for spicy garlic noodles"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-[#e2e8f0] mb-2">
                      Vibe
                    </label>
                    <div className="relative">
                      <select 
                        value={vibe}
                        onChange={(e) => setVibe(e.target.value)}
                        className="w-full bg-[#0f172a] border border-[#334155] rounded-xl p-4 text-[#e2e8f0] appearance-none focus:outline-none focus:border-[#10b981] focus:ring-1 focus:ring-[#10b981] transition-all"
                      >
                        <option value="energetic">Energetic</option>
                        <option value="professional">Professional</option>
                        <option value="viral">Viral</option>
                        <option value="funny">Funny</option>
                        <option value="inspirational">Inspirational</option>
                        <option value="chill">Chill</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94a3b8] pointer-events-none" />
                    </div>
                  </div>
                  
                  <button 
                    type="submit"
                    className="w-full bg-[#10b981] text-[#0f172a] font-bold py-4 rounded-xl hover:bg-[#059669] transition-colors flex items-center justify-center gap-2"
                  >
                    {isGenerating ? 'Generating...' : 'Generate free caption'}
                    {!isGenerating && <ArrowRight className="w-5 h-5" />}
                  </button>
                  <p className="text-center text-xs text-[#94a3b8]">
                    One free preview — no account, no card.
                  </p>
                </form>

                {/* Results Section */}
                {showResult && (
                  <div className="mt-8 pt-8 border-t border-[#334155] space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div>
                      <h3 className="text-xs font-bold text-[#94a3b8] uppercase tracking-wider mb-4">Generated Captions</h3>
                      <div className="space-y-3">
                        {[
                          "POV: your kitchen just became the hottest spot in town 🔥",
                          "The garlic noodle recipe that broke my comment section",
                          "60 seconds. One pan. Zero regrets."
                        ].map((cap, i) => (
                          <div key={i} className="group relative bg-[#0f172a] border border-[#334155] rounded-xl p-4 pr-12 hover:border-[#475569] transition-colors">
                            <p className="text-[#e2e8f0] text-sm leading-relaxed">{cap}</p>
                            <button 
                              onClick={() => handleCopy(i)}
                              className="absolute right-3 top-3 p-2 text-[#94a3b8] hover:text-[#10b981] hover:bg-[#10b981]/10 rounded-lg transition-colors"
                            >
                              {copied === i ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-xs font-bold text-[#94a3b8] uppercase tracking-wider mb-3">Trending Hashtags</h3>
                      <div className="flex flex-wrap gap-2">
                        {['foodtok', 'recipe', 'garlicnoodles', 'easyrecipe', 'viral'].map(tag => (
                          <span key={tag} className="inline-flex items-center gap-1 px-3 py-1 bg-[#334155]/50 text-[#e2e8f0] text-sm rounded-lg border border-[#475569]/50">
                            <Hash className="w-3 h-3 text-[#10b981]" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Voice to Caption Highlight */}
      <section className="border-t border-[#334155] bg-[#1e293b]">
        <div className="max-w-4xl mx-auto px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#334155] border border-[#475569] text-[#e2e8f0] text-xs font-semibold uppercase tracking-wide mb-8">
            <Mic className="w-3.5 h-3.5 text-[#10b981]" />
            New — talk, don't type
          </div>
          <h2 className="text-4xl font-bold text-[#e2e8f0] mb-6">Brainstorm out loud.</h2>
          <p className="text-[#94a3b8] text-lg mb-10 max-w-2xl mx-auto">
            Premium users can simply tap the mic and ramble. Our AI extracts the core idea and formats it into perfectly structured captions instantly.
          </p>
          <div className="w-20 h-20 bg-[#10b981] rounded-full mx-auto flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.3)] cursor-pointer hover:scale-105 transition-transform">
            <Mic className="w-8 h-8 text-[#0f172a]" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <h2 className="text-4xl lg:text-5xl font-bold text-[#e2e8f0]">Ready to go viral?</h2>
          <p className="text-xl text-[#94a3b8]">Join thousands of creators saving hours every week.</p>
          <button className="bg-[#e2e8f0] text-[#0f172a] font-bold text-lg px-8 py-4 rounded-xl hover:bg-white hover:scale-105 transition-all shadow-xl">
            Create free account
          </button>
        </div>
      </section>

      <footer className="border-t border-[#334155] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#10b981]" />
            <span className="font-bold text-[#e2e8f0]">CapGen</span>
          </div>
          <p className="text-[#94a3b8] text-sm">© {new Date().getFullYear()} CapGen Atelier. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
