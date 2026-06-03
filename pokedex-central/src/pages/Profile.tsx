import { useAuth } from "@/lib/AuthContext";
import { teamsApi, pokedleApi, profileApi, type TeamResponse, type PokedleStatsResponse } from "@/lib/api";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/lib/i18n";
import { LogOut, Trash2, Swords, User as UserIcon, Flame, Trophy, Gamepad2, Pencil, Check, X, Upload, ImageOff } from "lucide-react";
import { toast } from "sonner";


const AVATAR_GRADIENTS = [
  { id: "blue-purple",   from: "#3b82f6", to: "#9333ea" },
  { id: "red-orange",    from: "#ef4444", to: "#f97316" },
  { id: "green-teal",    from: "#22c55e", to: "#14b8a6" },
  { id: "yellow-amber",  from: "#facc15", to: "#f97316" },
  { id: "pink-rose",     from: "#ec4899", to: "#f43f5e" },
  { id: "cyan-blue",     from: "#22d3ee", to: "#3b82f6" },
  { id: "indigo-violet", from: "#6366f1", to: "#7c3aed" },
  { id: "slate",         from: "#64748b", to: "#475569" },
];

interface ProfileCustom {
  gradientId: string;
  bio: string;
  avatarImg: string; // base64 or ""
}



function AvatarDisplay({ custom, size = "lg" }: { custom: ProfileCustom; size?: "lg" | "sm" }) {
  const gradient = AVATAR_GRADIENTS.find(g => g.id === custom.gradientId) ?? AVATAR_GRADIENTS[0];
  const dim = size === "lg" ? "w-24 h-24" : "w-16 h-16";
  const iconDim = size === "lg" ? "w-12 h-12" : "w-8 h-8";
  return (
    <div
      className={`${dim} rounded-2xl flex items-center justify-center shadow-lg shrink-0 overflow-hidden`}
      style={custom.avatarImg ? undefined : { background: `linear-gradient(135deg, ${gradient.from}, ${gradient.to})` }}
    >
      {custom.avatarImg
        ? <img src={custom.avatarImg} alt="avatar" className="w-full h-full object-cover" />
        : <UserIcon className={`${iconDim} text-white`} />
      }
    </div>
  );
}

const Profile = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [teams, setTeams] = useState<TeamResponse[]>([]);
  const [pokedleStats, setPokedleStats] = useState<PokedleStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [custom, setCustom] = useState<ProfileCustom>({ gradientId: "blue-purple", bio: "", avatarImg: "" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [draft, setDraft] = useState<ProfileCustom>(custom);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user || !token) { navigate("/"); return; }
    Promise.all([
      teamsApi(token).list().then(setTeams).catch(() => {}),
      pokedleApi(token).getStats().then(setPokedleStats).catch(() => {}),
      profileApi(token).get().then((data) => {
        setCustom(data);
        setDraft(data);
      }).catch(() => {})
    ]).finally(() => setLoading(false));
  }, [user, token, navigate]);

  const handleDeleteTeam = async (id: number) => {
    if (!token) return;
    try {
      await teamsApi(token).delete(id);
      setTeams((prev) => prev.filter((tm) => tm.id !== id));
      toast.success(t.profile.teamDeleted);
    } catch {
      toast.error(t.profile.teamDeleteError);
    }
  };

  const handleLogout = () => { logout(); navigate("/"); };

  const handleOpenCustomize = () => { setDraft(custom); setDialogOpen(true); };

  const handleSave = async () => {
    if (!user || !token) return;
    try {
      const saved = await profileApi(token).update(draft);
      setCustom(saved);
      setDialogOpen(false);
      toast.success(t.profile.saved);
    } catch {
      toast.error("Failed to save profile");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Max image size is 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setDraft(d => ({ ...d, avatarImg: ev.target?.result as string }));
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  if (!user) return null;

  const activeGradient = AVATAR_GRADIENTS.find(g => g.id === draft.gradientId) ?? AVATAR_GRADIENTS[0];

  return (
    <div className="container max-w-3xl py-12 space-y-8">

      {/* ── Header ── */}
      <div className="flex items-start gap-6">
        <AvatarDisplay custom={custom} size="lg" />

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-display font-black uppercase tracking-tight leading-none">
              {user.username}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-purple-500 border border-purple-500/30 rounded px-2 py-0.5">
            {user.role === "USER" ? (lang === "es" ? "Usuario" : lang === "fr" ? "Utilisateur" : "User") : user.role}
          </span>
          {custom.bio && (
            <p className="text-sm text-foreground/70 pt-1 italic">&ldquo;{custom.bio}&rdquo;</p>
          )}
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={handleOpenCustomize} className="gap-2">
            <Pencil className="w-3.5 h-3.5" /> {t.profile.customize}
          </Button>
          <Button
            variant="outline" size="sm" onClick={handleLogout}
            className="gap-2 text-red-500 border-red-500/30 hover:bg-red-500/10 hover:text-red-600"
          >
            <LogOut className="w-3.5 h-3.5" /> {t.profile.logout}
          </Button>
        </div>
      </div>

      <Separator />

      {/* ── Pokédle Stats ── */}
      {pokedleStats && (pokedleStats.totalGames > 0 || pokedleStats.bestStreak > 0) && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
            Pokédle
          </h2>
          <div className="grid grid-cols-4 gap-3">
            {[
              { icon: <Flame className="w-5 h-5 text-orange-400" />, value: pokedleStats.currentStreak, label: t.profile.streak, color: "text-orange-400" },
              { icon: <Trophy className="w-5 h-5 text-yellow-500" />, value: pokedleStats.bestStreak, label: t.profile.bestStreak, color: "text-yellow-500" },
              { icon: null, value: pokedleStats.totalWins, label: t.profile.wins, color: "text-green-500" },
              { icon: null, value: pokedleStats.totalGames, label: t.profile.games, color: "text-foreground" },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center gap-1 p-4 rounded-xl bg-card border border-border">
                {stat.icon}
                <span className={`text-2xl font-display font-black ${stat.color}`}>{stat.value}</span>
                <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider text-center">{stat.label}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Saved Teams ── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
            {t.profile.myTeams}
          </h2>
          <Button size="sm" onClick={() => navigate("/teams")}
            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white border-none text-xs h-8">
            {t.profile.newTeam}
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground" />
          </div>
        ) : teams.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-xl">
            <p className="font-medium">{t.profile.noTeams}</p>
            <p className="text-sm mt-1 opacity-70">{t.profile.noTeamsDesc}</p>
          </div>
        ) : (
          <div className="grid gap-2">
            {teams.map((team) => {
              let members: any[] = [];
              try { members = JSON.parse(team.membersJson); } catch {}
              return (
                <div key={team.id}
                  className="flex flex-col md:flex-row items-center justify-between py-3 px-4 rounded-xl bg-card border border-border hover:border-blue-500/40 transition-colors relative group gap-4">
                  
                  <div className="flex flex-col md:flex-row items-center gap-3 md:gap-6 w-full md:w-1/3">
                    <h3 className="font-semibold text-sm text-foreground text-center md:text-left truncate max-w-[180px]">
                      {team.name}
                    </h3>
                    {(team as any).format && (
                      <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded shrink-0">
                        {(t.team as any)?.formats?.[(team as any).format] || (team as any).format}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-1 flex-1">
                    {members.slice(0, 6).map((m: any, i: number) => (
                      <img key={i}
                        src={m.pokemon?.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${m.id || i + 1}.png`}
                        alt={m.name} className="w-10 h-10 md:w-12 md:h-12 object-contain drop-shadow-sm" />
                    ))}
                  </div>

                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-2 md:relative md:top-0 md:right-0 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/teams?load=${team.id}`)} className="hover:text-blue-500 h-7 w-7 bg-background shadow-sm border border-border">
                      <Swords className="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteTeam(team.id)} className="hover:text-red-500 h-7 w-7 bg-background shadow-sm border border-border">
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Customize Dialog ── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-display font-black uppercase tracking-tight">
              {t.profile.customizeTitle}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 pt-2">

            {/* Avatar preview + upload */}
            <div className="flex items-center gap-5">
              <div
                className="w-20 h-20 rounded-2xl shrink-0 overflow-hidden flex items-center justify-center shadow-md"
                style={draft.avatarImg ? undefined : { background: `linear-gradient(135deg, ${activeGradient.from}, ${activeGradient.to})` }}
              >
                {draft.avatarImg
                  ? <img src={draft.avatarImg} alt="preview" className="w-full h-full object-cover" />
                  : <UserIcon className="w-10 h-10 text-white" />
                }
              </div>
              <div className="flex flex-col gap-2">
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="gap-2 text-xs">
                  <Upload className="w-3.5 h-3.5" /> {t.profile.uploadImage}
                </Button>
                {draft.avatarImg && (
                  <Button variant="ghost" size="sm" onClick={() => setDraft(d => ({ ...d, avatarImg: "" }))}
                    className="gap-2 text-xs text-muted-foreground hover:text-red-500">
                    <ImageOff className="w-3.5 h-3.5" /> {t.profile.removeImage}
                  </Button>
                )}
                <p className="text-[11px] text-muted-foreground">JPG, PNG, WebP · Max 2MB</p>
              </div>
            </div>

            <Separator />

            {/* Avatar gradient (only visible when no image) */}
            {!draft.avatarImg && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t.profile.avatarColor}</p>
                <div className="flex gap-2.5 flex-wrap">
                  {AVATAR_GRADIENTS.map(g => (
                    <button key={g.id} title={g.id}
                      onClick={() => setDraft(d => ({ ...d, gradientId: g.id }))}
                      className={`w-8 h-8 rounded-lg transition-all duration-150
                        ${draft.gradientId === g.id ? "ring-2 ring-offset-2 ring-foreground scale-110" : "opacity-60 hover:opacity-100 hover:scale-105"}`}
                      style={{ background: `linear-gradient(135deg, ${g.from}, ${g.to})` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Bio */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t.profile.bio}</p>
              <textarea
                maxLength={120}
                rows={2}
                value={draft.bio}
                onChange={e => setDraft(d => ({ ...d, bio: e.target.value }))}
                placeholder={t.profile.bioPlaceholder}
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm resize-none focus:outline-none focus:ring-1 focus:ring-foreground/40 placeholder:text-muted-foreground/50"
              />
              <p className="text-[11px] text-muted-foreground text-right">{draft.bio.length}/120</p>
            </div>

            <Separator />

            {/* Actions */}
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={() => setDialogOpen(false)} className="gap-1.5 text-xs">
                <X className="w-3.5 h-3.5" /> {t.profile.cancel}
              </Button>
              <Button size="sm" onClick={handleSave}
                className="gap-1.5 text-xs bg-gradient-to-r from-blue-500 to-purple-500 text-white border-none hover:opacity-90">
                <Check className="w-3.5 h-3.5" /> {t.profile.save}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default Profile;
