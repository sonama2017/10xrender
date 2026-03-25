"use client";

import { useEffect, useState } from "react";
import { Crown, Mail, Shield, Trash2, UserPlus, Users } from "lucide-react";
import { authApiClient } from "@/lib/api";

type Member = {
  id: string;
  member_email: string;
  role: string;
  status: string;
  invited_at: string;
  joined_at: string | null;
};

const roleColors: Record<string, string> = {
  owner: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  admin: "text-violet-400 bg-violet-400/10 border-violet-400/20",
  member: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
  viewer: "text-white/50 bg-white/5 border-white/10",
};

const roleIcons: Record<string, React.ReactNode> = {
  owner: <Crown className="h-3.5 w-3.5" />,
  admin: <Shield className="h-3.5 w-3.5" />,
  member: <Users className="h-3.5 w-3.5" />,
  viewer: <Users className="h-3.5 w-3.5" />,
};

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [showInvite, setShowInvite] = useState(false);

  useEffect(() => {
    loadTeam();
  }, []);

  const loadTeam = async () => {
    try {
      setLoading(true);
      const res = await authApiClient.get("/teams");
      setMembers(res.data);
    } catch {
      setMembers([
        { id: "0", member_email: "you@company.com", role: "owner", status: "active", invited_at: new Date().toISOString(), joined_at: new Date().toISOString() },
        { id: "1", member_email: "dev@company.com", role: "admin", status: "active", invited_at: new Date().toISOString(), joined_at: new Date().toISOString() },
        { id: "2", member_email: "seo@company.com", role: "member", status: "active", invited_at: new Date().toISOString(), joined_at: new Date().toISOString() },
        { id: "3", member_email: "intern@company.com", role: "viewer", status: "pending", invited_at: new Date().toISOString(), joined_at: null },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const invite = async () => {
    if (!inviteEmail) return;
    try {
      await authApiClient.post("/teams/invite", { email: inviteEmail, role: inviteRole });
      await loadTeam();
    } catch {
      setMembers(prev => [...prev, { id: Date.now().toString(), member_email: inviteEmail, role: inviteRole, status: "pending", invited_at: new Date().toISOString(), joined_at: null }]);
    }
    setInviteEmail("");
    setShowInvite(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Team Management</h2>
          <p className="mt-1 text-sm text-white/45">Invite members, assign roles, and manage access to your workspace.</p>
        </div>
        <button
          onClick={() => setShowInvite(!showInvite)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00FF73] to-[#00EA64] px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_20px_-5px_rgba(0,234,100,0.5)] transition hover:shadow-[0_0_30px_-5px_rgba(0,234,100,0.7)]"
        >
          <UserPlus className="h-4 w-4" />
          Invite Member
        </button>
      </div>

      {/* Invite form */}
      {showInvite && (
        <div className="glass-premium rounded-2xl p-5 animate-fade-in-up">
          <h3 className="text-sm font-medium text-white mb-3">Invite a new team member</h3>
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-sm focus:border-[#00EA64]/40 focus:outline-none transition"
                placeholder="email@company.com"
              />
            </div>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="rounded-xl bg-white/[0.03] border border-white/[0.08] text-white text-sm px-3 py-2.5 focus:outline-none"
            >
              <option value="admin">Admin</option>
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </select>
            <button
              onClick={invite}
              disabled={!inviteEmail}
              className="px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white font-medium hover:bg-white/[0.1] transition disabled:opacity-50"
            >
              Send Invite
            </button>
          </div>
        </div>
      )}

      {/* Role legend */}
      <div className="flex gap-3 flex-wrap">
        {["owner", "admin", "member", "viewer"].map(role => (
          <div key={role} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${roleColors[role]}`}>
            {roleIcons[role]}
            {role.charAt(0).toUpperCase() + role.slice(1)}
          </div>
        ))}
      </div>

      {/* Member list */}
      <div className="space-y-2">
        {members.map(member => (
          <div key={member.id} className="glass-premium rounded-xl p-4 flex items-center gap-4 hover:border-white/[0.12] transition-all">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#00FF73]/20 to-[#00EA64]/20 border border-white/[0.08] flex items-center justify-center text-sm font-semibold text-white/60">
              {member.member_email.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-white">{member.member_email}</span>
                <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${roleColors[member.role] || roleColors.viewer}`}>
                  {roleIcons[member.role]}
                  {member.role}
                </span>
                {member.status === "pending" && (
                  <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-400">Pending</span>
                )}
              </div>
              <div className="text-xs text-white/30 mt-0.5">
                {member.joined_at ? `Joined ${new Date(member.joined_at).toLocaleDateString()}` : `Invited ${new Date(member.invited_at).toLocaleDateString()}`}
              </div>
            </div>
            {member.role !== "owner" && (
              <button className="rounded-lg p-2 text-white/30 hover:text-red-400 hover:bg-red-400/5 transition">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
