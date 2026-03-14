import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Swords } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Swords className="h-16 w-16 text-zinc-700 mx-auto mb-4" />
        <h1 className="font-display text-6xl font-black text-zinc-700 mb-2">404</h1>
        <p className="text-zinc-500 mb-6">This debate doesn't exist.</p>
        <Link href="/feed"><Button>Back to Arena</Button></Link>
      </div>
    </div>
  );
}
