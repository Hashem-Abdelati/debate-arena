"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Swords } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Registration failed");
        return;
      }
      await signIn("credentials", { email: form.email, password: form.password, redirect: false });
      router.push("/feed");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-pro/20 to-con/20 border border-white/10 mb-4">
            <Swords className="h-8 w-8 text-pro" />
          </div>
          <h1 className="font-display text-4xl font-black text-white tracking-tight">DEBATE ARENA</h1>
          <p className="text-zinc-500 mt-2">Create your fighter profile</p>
        </div>

        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-8">
          <h2 className="font-display text-2xl font-bold text-white mb-6">Create Account</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" placeholder="your_handle" value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                required minLength={3} maxLength={20}
                className="bg-white/5 border-white/10 focus:border-pro/50"
              />
              <p className="text-xs text-zinc-600">3–20 chars, letters/numbers/underscores only</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required className="bg-white/5 border-white/10 focus:border-pro/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required minLength={8} className="bg-white/5 border-white/10 focus:border-pro/50"
              />
            </div>
            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
            )}
            <Button type="submit" className="w-full bg-gradient-to-r from-pro to-cyan-400 text-black font-bold text-base h-11 hover:opacity-90" disabled={loading}>
              {loading ? "Creating account..." : "Join the Arena"}
            </Button>
          </form>
          <p className="text-center text-sm text-zinc-500 mt-6">
            Already a member?{" "}
            <Link href="/login" className="text-pro hover:text-pro/80 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
