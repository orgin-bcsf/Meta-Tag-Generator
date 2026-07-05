import React, { useState } from "react";
import { ArrowRight, Mic, Play, Settings2, Hash, Check, Copy } from "lucide-react";
import "./MonoEditorial.css";

export default function MonoEditorial() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const sampleCaptions = [
    "POV: your kitchen just became the hottest spot in town 🔥",
    "The garlic noodle recipe that broke my comment section",
    "60 seconds. One pan. Zero regrets."
  ];

  const sampleHashtags = ["#foodtok", "#recipe", "#garlicnoodles", "#easyrecipe", "#viral"];

  return (
    <div className="theme-monoeditorial flex flex-col w-full overflow-x-hidden">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 border-b border-hairline sticky top-0 bg-[#fafafa]/90 backdrop-blur-sm z-50">
        <div className="flex items-baseline gap-4">
          <span className="font-serif text-2xl font-semibold tracking-tight">CapGen</span>
          <span className="text-xs uppercase tracking-widest text-[#6b6b6b] hidden sm:inline-block">Caption Atelier</span>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium">
          <button className="hover:text-accent transition-colors">Sign in</button>
          <button className="bg-[#0f0f0f] text-white px-5 py-2.5 hover:bg-accent transition-colors rounded-none">
            Get started free
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-8 pt-24 pb-16 md:pt-32 md:pb-24 max-w-7xl mx-auto w-full grid md:grid-cols-12 gap-16 items-start">
        <div className="md:col-span-6 space-y-8 animate-fade-in opacity-0">
          <div className="inline-flex items-center gap-2 border border-hairline px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#6b6b6b]">
            <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
            No signup to try
          </div>
          
          <h1 className="font-serif text-6xl md:text-7xl lg:text-8xl font-normal leading-[1.05] tracking-tight">
            Captions that <br />
            <span className="italic text-accent">stop the scroll.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-[#6b6b6b] leading-relaxed max-w-md font-light">
            Drop your video idea and get 3 scroll-stopping captions plus trending hashtags in seconds. Try it right now — free, no account needed.
          </p>

          <div className="pt-4 flex flex-col gap-4">
            <div className="flex items-start gap-4">
              <span className="text-accent mt-1"><Check size={16} strokeWidth={3} /></span>
              <span className="text-sm font-medium">3 caption variants + 5 trending hashtags</span>
            </div>
            <div className="flex items-start gap-4">
              <span className="text-accent mt-1"><Check size={16} strokeWidth={3} /></span>
              <span className="text-sm font-medium">6 mood presets for any vibe</span>
            </div>
            <div className="flex items-start gap-4">
              <span className="text-accent mt-1"><Check size={16} strokeWidth={3} /></span>
              <span className="text-sm font-medium">AI thumbnails & voice-to-caption on Premium</span>
            </div>
          </div>
        </div>

        {/* Generator Card */}
        <div className="md:col-span-6 relative animate-fade-in delay-100 opacity-0">
          <div className="bg-white border border-hairline p-8 shadow-2xl shadow-black/5 relative z-10">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-serif text-xl">The Atelier</h3>
              <span className="text-xs uppercase tracking-widest text-[#6b6b6b]">01 / Preview</span>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-xs uppercase tracking-widest font-semibold text-[#0f0f0f]">
                  What's your video about?
                </label>
                <textarea 
                  className="w-full border border-hairline bg-[#fafafa] p-4 text-sm resize-none focus:outline-none focus:border-accent transition-colors h-28"
                  placeholder="e.g. A 30-second recipe for spicy garlic noodles"
                  defaultValue="A 30-second recipe for spicy garlic noodles"
                />
              </div>

              <div className="space-y-3">
                <label className="text-xs uppercase tracking-widest font-semibold text-[#0f0f0f] flex items-center justify-between">
                  <span>Vibe</span>
                  <Settings2 size={14} className="text-[#6b6b6b]" />
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Energetic", "Professional", "Viral", "Funny", "Inspirational", "Chill"].map((vibe) => (
                    <button 
                      key={vibe}
                      className={`border border-hairline px-4 py-2 text-xs font-medium transition-colors ${vibe === 'Viral' ? 'bg-accent text-white border-accent' : 'hover:border-[#0f0f0f] bg-white'}`}
                    >
                      {vibe}
                    </button>
                  ))}
                </div>
              </div>

              <button className="w-full bg-[#0f0f0f] text-white py-4 font-medium text-sm flex items-center justify-center gap-2 hover:bg-accent transition-colors group">
                Generate free caption
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
              
              <p className="text-center text-xs text-[#6b6b6b]">
                One free preview — no account, no card.
              </p>
            </div>
          </div>
          
          {/* Decorative offset border */}
          <div className="absolute top-4 left-4 w-full h-full border border-hairline bg-[#fafafa] -z-10 pointer-events-none"></div>
        </div>
      </section>

      {/* Results Section */}
      <section className="border-t border-hairline bg-white">
        <div className="max-w-7xl mx-auto px-8 py-24 grid md:grid-cols-12 gap-16">
          <div className="md:col-span-4 animate-fade-in delay-200 opacity-0">
            <h2 className="font-serif text-4xl mb-6">The Result.</h2>
            <p className="text-[#6b6b6b] text-sm leading-relaxed mb-8">
              Three distinct angles, calibrated for algorithmic performance. Copy, paste, post.
            </p>
            
            <div className="space-y-4">
              <div className="text-xs uppercase tracking-widest font-semibold text-[#0f0f0f] flex items-center gap-2 border-b border-hairline pb-2">
                <Hash size={14} />
                Trending Tags
              </div>
              <div className="flex flex-wrap gap-2">
                {sampleHashtags.map((tag) => (
                  <span key={tag} className="text-xs border border-hairline px-2 py-1 text-[#6b6b6b] hover:text-accent hover:border-accent cursor-pointer transition-colors">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="md:col-span-8 flex flex-col gap-4 animate-fade-in delay-300 opacity-0">
            {sampleCaptions.map((caption, idx) => (
              <div 
                key={idx}
                className="group border border-hairline p-6 hover:border-accent transition-colors cursor-pointer flex gap-6 items-start bg-[#fafafa]"
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <span className="font-serif text-xl text-[#cfcfcf] group-hover:text-accent transition-colors">
                  0{idx + 1}
                </span>
                <p className="text-lg font-medium leading-snug flex-1">
                  {caption}
                </p>
                <button className="text-[#cfcfcf] group-hover:text-[#0f0f0f] transition-colors p-2 border border-transparent group-hover:border-hairline bg-white">
                  <Copy size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlight */}
      <section className="border-t border-hairline py-32 bg-[#fafafa]">
        <div className="max-w-4xl mx-auto px-8 text-center space-y-8">
          <div className="inline-flex items-center gap-2 border border-hairline bg-white px-3 py-1 text-xs font-semibold uppercase tracking-widest">
            <span className="text-accent"><Mic size={14} /></span>
            New — talk, don't type
          </div>
          
          <h2 className="font-serif text-5xl md:text-6xl max-w-2xl mx-auto leading-tight">
            Speak your mind.<br />We'll format it.
          </h2>
          
          <p className="text-[#6b6b6b] text-lg max-w-lg mx-auto">
            Available on Premium. Dictate your chaotic, unscripted video concept, and let CapGen structure it into high-converting copy.
          </p>
          
          <div className="pt-8 flex justify-center">
            <div className="w-24 h-24 rounded-full border border-hairline flex items-center justify-center bg-white group cursor-pointer hover:border-accent transition-colors relative overflow-hidden">
              <div className="absolute inset-0 bg-accent/5 scale-0 group-hover:scale-100 transition-transform rounded-full origin-center"></div>
              <Play size={24} className="text-[#0f0f0f] group-hover:text-accent transition-colors ml-1 z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA & Footer */}
      <section className="border-t border-hairline bg-white">
        <div className="max-w-7xl mx-auto px-8 py-24 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="space-y-4 text-center md:text-left">
            <h2 className="font-serif text-4xl">Ready to post?</h2>
            <p className="text-[#6b6b6b]">Create a free account to save your captions and unlock more.</p>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="px-6 py-3 border border-hairline font-medium text-sm hover:bg-[#fafafa] transition-colors">
              View Pricing
            </button>
            <button className="px-6 py-3 bg-[#0f0f0f] text-white font-medium text-sm hover:bg-accent transition-colors flex items-center gap-2">
              Create free account
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
        
        <footer className="border-t border-hairline py-8 px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium tracking-widest uppercase text-[#6b6b6b]">
          <div>© {new Date().getFullYear()} CapGen</div>
          <div className="flex gap-8">
            <a href="#" className="hover:text-[#0f0f0f] transition-colors">Terms</a>
            <a href="#" className="hover:text-[#0f0f0f] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[#0f0f0f] transition-colors">Twitter</a>
          </div>
        </footer>
      </section>
    </div>
  );
}
