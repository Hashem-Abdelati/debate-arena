"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Trophy, Swords, Plus, Check, X } from "lucide-react";
import { ALL_AFFILIATIONS, AFFILIATIONS } from "@/lib/debate-config";
import { formatDistanceToNow } from "date-fns";
import { Loader2 } from "lucide-react";

interface UserProfile {
  id: string;
  username: string;
  affiliations: string[];
  createdAt: string;
  stats: { totalDebates: number; wins: number; losses: number; debatesCreated: number };
  createdRooms: Array<{ id: string; claim: string; status: string; createdAt: string }>;
  participants: Array<{ side: "PRO" | "CON"; room: { id: string; claim: string; status: string; createdAt: string } }>;
}

function AffiliationTag({ label }: { label: string }) {
  const colors: Record<string, string> = {
    Democrat: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    Republican: "bg-red-500/15 text-red-400 border-red-500/30",
    Independent: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    Libertarian: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    Gryffindor: "bg-red-500/15 text-red-400 border-red-500/30",
    Slytherin: "bg-green-500/15 text-green-400 border-green-500/30",
    Ravenclaw: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    Hufflepuff: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    "Pineapple Pizza": "bg-orange-500/15 text-orange-400 border-orange-500/30",
    "No Pineapple": "bg-gray-500/15 text-gray-400 border-gray-500/30",
    "Cereal First": "bg-amber-500/15 text-amber-400 border-amber-500/30",
    "Milk First": "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  };
  const cls = colors[label] || "bg-muted text-muted-foreground border-border";
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full border text-sm font-medium ${cls}`}>
      {label}
    </span>
  );
}

export default function ProfilePage() {
  const params = useParams();
  const { data: session } = useSession();
  const username = params.username as string;

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [selectedAffiliations, setSelectedAffiliations] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const isOwnProfile = session?.user.username === username;

  useEffect(() => {
    fetch(`/api/users/${username}`)
      .then((r) => r.json())
      .then((data) => {
        setProfile(data);
        setSelectedAffiliations(data.affiliations || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [username]);

  function toggleAffiliation(aff: string) {
    setSelectedAffiliations((prev) =>
      prev.includes(aff)
        ? prev.filter((a) => a !== aff)
        : prev.length >= 3
        ? prev
        : [...prev, aff]
    );
  }

  async function saveAffiliations() {
    setSaving(true);
    const res = await fetch(`/api/users/${username}/affiliations`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ affiliations: selectedAffiliations }),
    });
    if (res.ok) {
      setProfile((prev) => prev ? { ...prev, affiliations: selectedAffiliations } : prev);
      setEditing(false);
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h1 className="font-display text-3xl font-bold mb-4">USER NOT FOUND</h1>
        <Link href="/feed"><Button variant="outline">Back to Arena</Button></Link>
      </div>
    );
  }

  const winRate = profile.stats.totalDebates > 0
    ? Math.round((profile.stats.wins / (profile.stats.wins + profile.stats.losses)) * 100)
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/feed" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Arena
      </Link>

      {/* Profile header */}
      <div className="arena-card p-6 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-5">
          <div>
            <h1 className="font-display text-4xl font-black tracking-wide mb-1">{profile.username}</h1>
            <p className="text-muted-foreground text-sm">
              Joined {formatDistanceToNow(new Date(profile.createdAt), { addSuffix: true })}
            </p>
          </div>
          {isOwnProfile && !editing && (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              Edit Affiliations
            </Button>
          )}
        </div>

        {/* Affiliations */}
        {!editing ? (
          <div className="flex flex-wrap gap-2">
            {profile.affiliations.length > 0 ? (
              profile.affiliations.map((a) => <AffiliationTag key={a} label={a} />)
            ) : (
              <span className="text-muted-foreground text-sm">No affiliations set</span>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Select up to 3 affiliations</p>
            {Object.entries(AFFILIATIONS).map(([group, tags]) => (
              <div key={group}>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-2">{group}</p>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => {
                    const selected = selectedAffiliations.includes(tag);
                    const disabled = !selected && selectedAffiliations.length >= 3;
                    return (
                      <button
                        key={tag}
                        onClick={() => toggleAffiliation(tag)}
                        disabled={disabled}
                        className={`flex items-center gap-1 px-3 py-1 rounded-full border text-sm font-medium transition-all ${
                          selected
                            ? "bg-primary/20 border-primary/50 text-primary"
                            : disabled
                            ? "opacity-30 cursor-not-allowed border-border text-muted-foreground"
                            : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <Button onClick={saveAffiliations} disabled={saving} size="sm">
                {saving ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                Save
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setEditing(false); setSelectedAffiliations(profile.affiliations); }}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Debates", value: profile.stats.totalDebates, icon: "⚔️" },
          { label: "Wins", value: profile.stats.wins, icon: "🏆", color: "text-green-400" },
          { label: "Losses", value: profile.stats.losses, icon: "💀", color: "text-red-400" },
          { label: "Created", value: profile.stats.debatesCreated, icon: "📋" },
        ].map((stat) => (
          <div key={stat.label} className="arena-card p-4 text-center">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className={`font-display text-3xl font-black ${stat.color || ""}`}>{stat.value}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent debates */}
      <div className="arena-card">
        <div className="p-4 border-b border-border/50">
          <h3 className="font-display text-xl font-bold tracking-wide">RECENT DEBATES</h3>
        </div>
        <div className="divide-y divide-border/30">
          {profile.participants.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground text-sm">
              No debates participated in yet
            </div>
          ) : (
            profile.participants.slice(0, 8).map((p, i) => (
              <Link href={`/debate/${p.room.id}`} key={i} className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors group">
                <span className={`text-xs font-bold px-2 py-1 rounded border ${
                  p.side === "PRO"
                    ? "text-cyan-400 border-cyan-500/30 bg-cyan-500/10"
                    : "text-orange-400 border-orange-500/30 bg-orange-500/10"
                }`}>
                  {p.side}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium group-hover:text-primary transition-colors truncate">
                    {p.room.claim}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDistanceToNow(new Date(p.room.createdAt), { addSuffix: true })}
                  </p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded ${
                  p.room.status === "LIVE" ? "text-red-400" : p.room.status === "WAITING" ? "text-yellow-400" : "text-gray-400"
                }`}>
                  {p.room.status}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
