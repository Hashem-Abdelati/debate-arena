"use client";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { SendHorizonal } from "lucide-react";
import { cn } from "@/lib/utils";

export function ArgumentInput({
  side,
  charLimit,
  onSubmit,
  disabled,
}: {
  side: "PRO" | "CON";
  charLimit: number;
  onSubmit: (content: string) => Promise<void>;
  disabled: boolean;
}) {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const remaining = charLimit - content.length;
  const isOverLimit = remaining < 0;

  const handleSubmit = async () => {
    if (!content.trim() || isOverLimit || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(content.trim());
      setContent("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={cn("rounded-xl border p-4 space-y-3 transition-all",
      side === "PRO" ? "border-pro/20 bg-pro/5" : "border-con/20 bg-con/5"
    )}>
      <div className="flex items-center justify-between">
        <span className={cn("text-xs font-display font-bold tracking-widest uppercase",
          side === "PRO" ? "text-pro" : "text-con"
        )}>
          Your Argument — {side}
        </span>
        <span className={cn("text-xs font-mono",
          isOverLimit ? "text-red-400 font-bold" : remaining <= 30 ? "text-yellow-400" : "text-zinc-500"
        )}>
          {remaining} left
        </span>
      </div>
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={`Make your ${side === "PRO" ? "case for" : "case against"} the claim...`}
        className={cn("bg-transparent border-white/10 text-white placeholder:text-zinc-600 resize-none min-h-[100px]",
          isOverLimit && "border-red-500/30"
        )}
        disabled={disabled}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSubmit();
        }}
      />
      <div className="flex justify-end">
        <Button
          variant={side === "PRO" ? "pro" : "con"}
          size="sm"
          onClick={handleSubmit}
          disabled={disabled || !content.trim() || isOverLimit || submitting}
          className="gap-2"
        >
          <SendHorizonal className="h-4 w-4" />
          {submitting ? "Submitting..." : "Submit Argument"}
        </Button>
      </div>
      <p className="text-xs text-zinc-600">Press Ctrl+Enter to submit</p>
    </div>
  );
}
