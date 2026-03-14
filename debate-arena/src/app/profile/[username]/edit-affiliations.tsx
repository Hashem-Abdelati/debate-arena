"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AffiliationTag } from "@/components/affiliation-tag";
import { AFFILIATIONS } from "@/lib/constants";
import { Settings, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function EditAffiliationsClient({ username, currentAffiliations }: { username: string; currentAffiliations: string[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string[]>(currentAffiliations);
  const [saving, setSaving] = useState(false);

  const toggle = (tag: string) => {
    setSelected((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 3) return prev;
      return [...prev, tag];
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      await fetch(`/api/profile/${username}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ affiliations: selected }),
      });
      setEditing(false);
      router.refresh();
    } finally { setSaving(false); }
  };

  if (!editing) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setEditing(true)} className="gap-2 text-zinc-500 hover:text-white border border-white/5 hover:border-white/10">
        <Settings className="h-3.5 w-3.5" /> Edit Affiliations
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0F0F1A] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-white">Edit Affiliations</h3>
          <button onClick={() => setEditing(false)} className="text-zinc-500 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <p className="text-sm text-zinc-500">Pick up to 3 tags that represent you.</p>
        
        <div className="space-y-3">
          {AFFILIATIONS.map(({ group, items }) => (
            <div key={group}>
              <p className="text-xs font-display font-bold tracking-widest text-zinc-600 uppercase mb-2">{group}</p>
              <div className="flex flex-wrap gap-1.5">
                {items.map((item) => {
                  const isSelected = selected.includes(item);
                  const isDisabled = !isSelected && selected.length >= 3;
                  return (
                    <button
                      key={item}
                      onClick={() => toggle(item)}
                      disabled={isDisabled}
                      className={cn("transition-all", isDisabled && "opacity-30 cursor-not-allowed")}
                    >
                      <AffiliationTag
                        label={item}
                        className={cn("cursor-pointer transition-all", isSelected ? "ring-1 ring-white/30 scale-105" : "opacity-60 hover:opacity-100")}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setEditing(false)} className="flex-1 border border-white/10">Cancel</Button>
          <Button onClick={save} disabled={saving} className="flex-1 bg-pro text-black font-bold hover:bg-pro/90 gap-2">
            <Check className="h-4 w-4" /> {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}
