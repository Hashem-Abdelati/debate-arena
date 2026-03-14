"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Swords, Plus, LogOut, User } from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/feed" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-cyan-500 to-orange-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Swords className="w-4 h-4 text-white" />
            </div>
            <span className="font-display text-xl font-black tracking-wide">
              DEBATE<span className="text-cyan-400">ARENA</span>
            </span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {session ? (
              <>
                <Link href="/create">
                  <Button size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    New Debate
                  </Button>
                </Link>
                <Link href={`/profile/${session.user.username}`}>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <User className="w-4 h-4" />
                    <span className="hidden sm:inline">{session.user.username}</span>
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => signOut({ callbackUrl: "/feed" })}
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Sign up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
