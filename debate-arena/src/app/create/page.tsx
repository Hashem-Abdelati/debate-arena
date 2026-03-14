"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES } from "@/lib/constants";
import { Swords, ArrowLeft, Lightbulb } from "lucide-react";

const EXAMPLE_CLAIMS = [
  "Artificial intelligence will cause more harm than good",
  "Universal Basic Income should be implemented immediately",
  "Homework should be abolished in schools",
  "Space exploration is a waste of money",
  "Social media has made democracy worse",
  "Capitalism is the best economic system",
];

export default function CreatePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [claim, setClaim] = useState("");
  const [category, setCategory] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-400 mb-4">You need to be signed in to create a debate.</p>
          <Link href="/login"><Button>Sign In</Button></Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claim.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/debates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim: claim.trim(), category: category || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError("Failed to create debate room");
        return;
      }
      router.push(`/debate/${data.id}`);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen max-w-2xl mx-auto px-4 pt-24 pb-16">
      <Link href="/feed" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white transition-colors mb-8 text-sm">
        <ArrowLeft className="h-4 w-4" /> Back to Arena
      </Link>

      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-pro/20 bg-pro/5 text-pro text-xs font-display font-bold tracking-widest uppercase mb-3">
          <Swords className="h-3 w-3" /> New Debate
        </div>
        <h1 className="font-display text-4xl font-black text-white">CREATE A DEBATE</h1>
        <p className="text-zinc-500 mt-2">Set a claim. Wait for your opponent. Let the debate begin.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="claim" className="text-white font-medium">The Claim *</Label>
            <Textarea
              id="claim"
              placeholder="Enter a bold, debatable claim..."
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              required
              minLength={10}
              maxLength={300}
              className="bg-white/5 border-white/10 focus:border-pro/50 min-h-[100px] text-base"
            />
            <div className="flex justify-between text-xs text-zinc-600">
              <span>Be specific and controversial</span>
              <span className={claim.length > 270 ? "text-yellow-400" : ""}>{claim.length}/300</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category (optional)</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className="bg-[#1A1A2E] border-white/10">
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat} className="text-zinc-300 focus:bg-white/10 focus:text-white">{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Format info */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 space-y-3">
          <p className="text-xs font-display font-bold tracking-widest text-zinc-500 uppercase">Debate Format</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Opening", info: "300 chars · 90s", icon: "🎤" },
              { label: "Rebuttal", info: "300 chars · 90s", icon: "⚔️" },
              { label: "Closing", info: "200 chars · 60s", icon: "🏆" },
            ].map((r) => (
              <div key={r.label} className="text-center p-3 rounded-lg bg-white/[0.02] border border-white/5">
                <div className="text-2xl mb-1">{r.icon}</div>
                <p className="font-display font-bold text-white text-sm">{r.label}</p>
                <p className="text-xs text-zinc-500">{r.info}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-zinc-600">1v1 format · Each round alternates PRO then CON · Spectators vote after</p>
        </div>

        {/* Example claims */}
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
            <Lightbulb className="h-3.5 w-3.5" /> Need inspiration?
          </p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_CLAIMS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setClaim(c)}
                className="text-xs px-3 py-1.5 rounded-full border border-white/5 bg-white/[0.02] text-zinc-500 hover:text-zinc-300 hover:border-white/10 transition-all"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-pro to-cyan-400 text-black font-bold text-base h-12 hover:opacity-90 shadow-[0_0_30px_rgba(0,212,255,0.3)]"
          disabled={loading || !claim.trim()}
        >
          <Swords className="h-5 w-5 mr-2" />
          {loading ? "Creating room..." : "Open the Arena"}
        </Button>
      </form>
    </div>
  );
}
