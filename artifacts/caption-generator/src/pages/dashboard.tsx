import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Sparkles, History as HistoryIcon, Loader2, ArrowRight } from "lucide-react";
import {
  useGenerateCaptions,
  useListCaptionHistory,
  getListCaptionHistoryQueryKey
} from "@workspace/api-client-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [description, setDescription] = useState("");
  type Mood = "energetic" | "professional" | "viral" | "funny" | "inspirational" | "chill";
  const [mood, setMood] = useState<Mood>("energetic");

  const generateCaptions = useGenerateCaptions({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Captions Generated!",
          description: "Your captions and hashtags are ready.",
        });
        queryClient.invalidateQueries({ queryKey: getListCaptionHistoryQueryKey() });
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Generation Failed",
          description: "Something went wrong. Please try again.",
        });
      }
    }
  });

  const { data: history, isLoading: isHistoryLoading } = useListCaptionHistory();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    
    generateCaptions.mutate({
      data: { description, mood }
    });
  };

  const isPending = generateCaptions.isPending;
  const currentResult = generateCaptions.data;

  return (
    <div className="min-h-[100dvh] bg-background text-foreground pb-20">
      <header className="border-b bg-card py-6 px-6 sm:px-12 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="bg-primary text-primary-foreground p-2 rounded-xl shadow-md rotate-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">CapGen</h1>
            <p className="text-sm text-muted-foreground font-medium">AI Caption & Hashtag Generator</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 sm:px-12 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <section className="lg:col-span-4 space-y-8">
          <div>
            <h2 className="text-4xl font-extrabold tracking-tighter mb-4 leading-tight">Create hype.<br />Faster.</h2>
            <p className="text-lg text-muted-foreground">Drop your video idea and let AI craft the perfect hook.</p>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6 bg-card p-6 rounded-3xl border shadow-lg relative overflow-hidden">
            <div className="space-y-3 relative z-10">
              <Label htmlFor="description" className="text-base font-semibold">Video Description</Label>
              <Textarea 
                id="description"
                placeholder="What happens in your video? Be descriptive!"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[120px] resize-none text-base border-2 focus-visible:ring-primary shadow-inner"
                data-testid="input-description"
              />
            </div>

            <div className="space-y-3 relative z-10">
              <Label htmlFor="mood" className="text-base font-semibold">Vibe</Label>
              <Select value={mood} onValueChange={(v) => setMood(v as Mood)}>
                <SelectTrigger className="border-2 shadow-inner" data-testid="select-mood">
                  <SelectValue placeholder="Select a mood" />
                </SelectTrigger>
                <SelectContent>
                  {(["energetic", "professional", "viral", "funny", "inspirational", "chill"] as Mood[]).map((m) => (
                    <SelectItem key={m} value={m} className="capitalize font-medium">
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 text-lg font-bold shadow-md hover:-translate-y-1 transition-transform" 
              disabled={isPending || !description.trim()}
              data-testid="button-generate"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  Generate Magic
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
            
            {/* Decorative background element */}
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          </form>
        </section>

        <section className="lg:col-span-8">
          <div className="bg-muted/30 rounded-3xl p-6 sm:p-10 min-h-[500px] border shadow-inner">
            {isPending && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-8">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-8 w-48" />
                </div>
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                  ))}
                </div>
                <div className="flex gap-2 pt-6">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Skeleton key={i} className="h-8 w-20 rounded-full" />
                  ))}
                </div>
              </div>
            )}

            {!isPending && !currentResult && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50 py-20">
                <Sparkles className="w-16 h-16 text-muted-foreground" />
                <h3 className="text-2xl font-bold">Awaiting your idea</h3>
                <p className="max-w-xs text-muted-foreground">Fill out the form and hit generate to see the magic happen.</p>
              </div>
            )}

            {!isPending && currentResult && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold tracking-tight">Your Results</h3>
                  <Badge variant="secondary" className="px-3 py-1 text-sm font-semibold capitalize bg-primary/10 text-primary border-primary/20">
                    {currentResult.mood} Vibe
                  </Badge>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-muted-foreground uppercase tracking-wider text-sm">Captions</h4>
                  {currentResult.captions.map((caption, idx) => (
                    <Card key={idx} className="overflow-hidden border-2 shadow-sm hover:shadow-md transition-shadow group animate-in fade-in slide-in-from-right-8" style={{ animationDelay: `${idx * 150}ms`, animationFillMode: 'both' }}>
                      <CardContent className="p-0 flex">
                        <div className="w-12 bg-primary/5 flex items-center justify-center border-r font-bold text-primary/50 group-hover:bg-primary/10 transition-colors">
                          0{idx + 1}
                        </div>
                        <div className="p-5 flex-1 text-lg font-medium leading-relaxed">
                          {caption}
                        </div>
                        <div className="p-4 flex items-center justify-center border-l bg-muted/20">
                          <CopyButton value={caption} />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="space-y-4 pt-4">
                  <h4 className="font-semibold text-muted-foreground uppercase tracking-wider text-sm">Trending Hashtags</h4>
                  <div className="flex flex-wrap gap-3">
                    {currentResult.hashtags.map((tag, idx) => (
                      <div 
                        key={idx} 
                        className="group flex items-center bg-card border-2 rounded-full pl-4 pr-1 py-1 shadow-sm hover:border-primary transition-colors animate-in fade-in zoom-in"
                        style={{ animationDelay: `${(idx * 100) + 400}ms`, animationFillMode: 'both' }}
                      >
                        <span className="font-bold text-primary mr-2">#</span>
                        <span className="font-medium mr-3">{tag.replace(/^#/, '')}</span>
                        <CopyButton value={tag} size="sm" className="h-8 w-8 rounded-full" />
                      </div>
                    ))}
                  </div>
                  <div className="pt-2">
                    <Button variant="outline" className="text-sm font-bold shadow-sm" onClick={() => {
                      navigator.clipboard.writeText(currentResult.hashtags.join(' '));
                      toast({ title: "Copied all hashtags!" });
                    }}>
                      Copy All Hashtags
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <section className="max-w-6xl mx-auto px-6 sm:px-12 mt-24">
        <div className="flex items-center gap-3 mb-8">
          <HistoryIcon className="w-6 h-6 text-muted-foreground" />
          <h2 className="text-2xl font-bold tracking-tight">Recent Magic</h2>
        </div>

        {isHistoryLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
          </div>
        ) : history && history.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {history.map((item) => (
              <Card key={item.id} className="flex flex-col hover:shadow-lg transition-shadow border shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start gap-4">
                    <CardTitle className="text-base font-bold line-clamp-2 leading-snug">{item.description}</CardTitle>
                    <Badge variant="outline" className="capitalize shrink-0">{item.mood}</Badge>
                  </div>
                  <CardDescription className="text-xs font-medium">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="bg-muted p-4 rounded-xl text-sm font-medium line-clamp-3 text-muted-foreground">
                    {item.captions[0]}
                  </div>
                </CardContent>
                <CardFooter className="pt-0 border-t mt-4 pt-4 flex justify-between">
                  <span className="text-xs font-bold text-muted-foreground">{item.hashtags.length} hashtags</span>
                  <Button variant="ghost" size="sm" className="font-bold text-primary hover:bg-primary/10" onClick={() => {
                    setDescription(item.description);
                    setMood(item.mood as Mood);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}>
                    Reuse Idea
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="bg-card border-2 border-dashed rounded-3xl p-12 text-center text-muted-foreground">
            <p className="font-medium text-lg">No history yet.</p>
            <p className="text-sm mt-1">Your generated ideas will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
