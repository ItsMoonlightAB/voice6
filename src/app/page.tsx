"use client";

import React, { useState, useEffect, useMemo } from "react";

interface DiscordUser {
  id: string;
  username: string;
  global_name?: string;
  avatar?: string;
  avatar_url?: string;
  status?: string;
}

interface DiscordStatus {
  indicator: string;
  description: string;
}

const OGS = [
  { id: "830457073338679367", username: "itsmoonlight_", match: "ItsMoonlight_" },
  { id: "784032833928036372", username: "cy4aneequwu", match: "cya" },
  { id: "849922750742528002", username: "reyteqq", match: "reyteqq" },
  { id: "894981658032349266", username: "king_ripfallen", match: "Γάμμα" },
  { id: "1320822745927254046", username: "akane_glazer", match: "Idk (#1 Akane glazer)" },
  { id: "1396857101690867734", username: "aquamarine_prime", match: "Aqua" },
  { id: "554636183947182100", username: "area.", match: "*ᵃʳᵉᵃ*" },
  { id: "1420908274391318682", username: "itskaide", match: "kaide" },
  { id: "1250293471487463425", username: "_zenitsu_agatsuma.", match: "𝙢𝙚𝙡𝙩." }
];

const MemberDisplay = React.memo(({ ogData, widgetUser, fallbackProfile }: { ogData?: any, widgetUser?: DiscordUser, fallbackProfile?: DiscordUser }) => {
  const user = widgetUser || fallbackProfile;

  if (!user) {
    if (ogData) return (
      <div className="pl-2 pr-4 py-2 rounded-md bg-[#232428]/40 border border-white/5 opacity-50 animate-pulse">
        <span className="text-xs font-mono">Connecting...</span>
      </div>
    );
    return null;
  }

  const displayName = widgetUser?.username || fallbackProfile?.global_name || fallbackProfile?.username || "Ghost";
  const avatarUrl = fallbackProfile?.avatar
    ? `https://cdn.discordapp.com/avatars/${fallbackProfile.id}/${fallbackProfile.avatar}.png?size=128`
    : widgetUser?.avatar_url || `https://cdn.discordapp.com/embed/avatars/0.png`;

  const status = widgetUser?.status || "offline";
  const statusColor =
    status === "online" ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]" :
      status === "idle" ? "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.6)]" :
        status === "dnd" ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]" :
          "border-2 border-gray-600 bg-transparent";

  return (
    <div className={`pl-2 pr-4 py-2 rounded-md text-gray-200 flex items-center gap-3 transition-all duration-300 border group ${ogData
      ? "bg-[#232428]/60 border-yellow-500/30 hover:border-yellow-500/60 hover:shadow-[0_0_15px_rgba(234,179,8,0.15)]"
      : "bg-[#1E1F22]/60 border-gray-800 hover:border-indigo-500/40 hover:shadow-[0_0_15px_rgba(99,102,241,0.15)]"
      } ${!widgetUser && ogData ? "opacity-60 grayscale-[0.5]" : ""}`}>
      <div className="relative">
        <img src={avatarUrl} alt="avatar" className="w-8 h-8 rounded-full border border-gray-700 object-cover group-hover:border-gray-500 transition-colors" />
        <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#1E1F22] ${statusColor}`}></div>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-semibold group-hover:text-white transition-colors">{displayName}</span>
        {ogData && (
          <span className="bg-yellow-500/10 text-yellow-500 text-[10px] font-bold px-1.5 py-0.5 rounded border border-yellow-500/20 uppercase tracking-wider drop-shadow-[0_0_5px_rgba(234,179,8,0.3)]">
            OG
          </span>
        )}
      </div>
    </div>
  );
});

MemberDisplay.displayName = "MemberDisplay";

export default function Home() {
  const [uptime, setUptime] = useState("0h 0m 0s");
  const [currentHours, setCurrentHours] = useState(0);
  const [daysElapsed, setDaysElapsed] = useState(0);
  const [voiceMembers, setVoiceMembers] = useState<DiscordUser[]>([]);
  const [ogFallbackProfiles, setOgFallbackProfiles] = useState<Record<string, DiscordUser>>({});
  const [mcStatus, setMcStatus] = useState({ online: false, players: 0 });
  const [discordWeather, setDiscordWeather] = useState<DiscordStatus>({ indicator: "none", description: "Operational" });
  const [progress, setProgress] = useState(0);

  const goal = 500;

  useEffect(() => {
    const fetchOgProfiles = async () => {
      const profiles: Record<string, DiscordUser> = {};
      await Promise.all(
        OGS.map(async (og) => {
          try {
            const res = await fetch(`/api/discord/${og.id}`);
            const data = await res.json();
            if (!data.error) profiles[og.id] = data;
          } catch (e) {
            console.error(`Failed to fetch OG ${og.id}`);
          }
        })
      );
      setOgFallbackProfiles(profiles);
    };
    fetchOgProfiles();
  }, []);

  useEffect(() => {
    const startDate = new Date("2026-03-19T16:17:23").getTime();

    const fetchAllData = async () => {
      try {
        const res = await fetch("/api/stats");
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        setVoiceMembers(data.voiceMembers);
        setMcStatus(data.mcStatus);
        setDiscordWeather(data.discordWeather);
      } catch (e) {
        console.error("Dashboard Sync Error:", e);
      }
    };

    const timer = setInterval(() => {
      const d = new Date().getTime() - startDate;
      const hours = d / 3600000;
      setCurrentHours(Math.floor(hours));
      setDaysElapsed(Math.floor(hours / 24));
      setUptime(`${Math.floor(hours)}h ${Math.floor((d % 3600000) / 60000)}m ${Math.floor((d % 60000) / 1000)}s`);
      setProgress(Math.min((hours / goal) * 100, 100));
    }, 1000);

    fetchAllData();
    const interval = setInterval(fetchAllData, 30000);
    return () => { clearInterval(timer); clearInterval(interval); };
  }, []);

  const { ogElements, guestElements } = useMemo(() => {
    const matched = new Set<DiscordUser>();

    const ogs = OGS.map(og => {
      const match = voiceMembers.find(m => {
        if (matched.has(m)) return false;
        if (m.id && m.id !== "0" && String(m.id) === String(og.id)) return true;
        if (m.username?.toLowerCase().includes(og.match.toLowerCase())) return true;
        return false;
      });
      if (match) matched.add(match);
      return <MemberDisplay key={og.id} ogData={og} widgetUser={match} fallbackProfile={ogFallbackProfiles[og.id]} />;
    });

    const guests = voiceMembers
      .filter(m => !matched.has(m))
      .map((m, idx) => <MemberDisplay key={m.id !== "0" ? m.id : `guest-${idx}`} widgetUser={m} />);

    return { ogElements: ogs, guestElements: guests };
  }, [voiceMembers, ogFallbackProfiles]);

  return (
    <main className="h-screen w-full p-8 flex flex-col items-center text-white selection:bg-indigo-500/30 overflow-hidden relative z-10 bg-transparent">
      <header className="text-center mb-12 relative z-10">
        <div className="relative inline-block group cursor-default">
          <h1 className="absolute -top-px -left-0.75 text-7xl font-black text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-blue-500 opacity-60 blur-[2px] animate-pulse transition-all duration-500 group-hover:opacity-100 group-hover:-left-1.25 group-hover:blur-xs">
            VOICE 6
          </h1>

          <h1 className="absolute top-px -right-0.75 text-7xl font-black text-transparent bg-clip-text bg-linear-to-r from-fuchsia-400 to-purple-500 opacity-60 blur-[2px] animate-pulse [animation-delay:0.3s] transition-all duration-500 group-hover:opacity-100 group-hover:-right-1.25 group-hover:blur-xs">
            VOICE 6
          </h1>

          <h1 className="relative text-7xl font-black text-transparent bg-clip-text bg-linear-to-r from-indigo-400 to-purple-400 drop-shadow-[0_0_25px_rgba(129,140,248,0.7)] mb-2">
            VOICE 6
          </h1>
        </div>

        <div className="flex items-center justify-center gap-4 text-gray-500 font-mono text-xs tracking-[0.3em] uppercase mt-2">
          <span className="drop-shadow-[0_0_8px_rgba(107,114,128,0.5)]">ONK Voice Marathon</span>
          <span className="w-1 h-1 bg-gray-700 rounded-full shadow-[0_0_5px_rgba(255,255,255,0.3)]" />
          <span className="drop-shadow-[0_0_8px_rgba(107,114,128,0.5)]">Day {daysElapsed} and counting</span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl mb-8">

        {/* PROGRESS CARD */}
        <div className="md:col-span-2 bg-[#111]/50 backdrop-blur-xl p-6 rounded-3xl border border-white/5 shadow-[0_0_30px_rgba(0,0,0,0.5)] transition-all hover:border-white/10 hover:shadow-[0_0_40px_rgba(99,102,241,0.1)] group">
          <div className="flex justify-between items-end mb-4">
            <div>
              <h2 className="text-gray-500 uppercase text-[10px] font-bold tracking-widest mb-1 group-hover:text-gray-400 transition-colors">Road to {goal} Hours</h2>
              <p className="text-2xl font-bold text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">{progress.toFixed(1)}% Complete</p>
            </div>
            <p className="text-gray-500 font-mono text-sm group-hover:text-indigo-400 transition-colors">{currentHours} / {goal}h</p>
          </div>
          <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5 shadow-inner">
            <div
              className="h-full bg-linear-to-r from-indigo-500 to-purple-500 shadow-[0_0_20px_rgba(129,140,248,0.8)] transition-all duration-1000 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* STAT CARDS */}
        <div className="bg-[#111]/50 backdrop-blur-xl p-8 rounded-3xl border border-white/5 shadow-[0_0_30px_rgba(0,0,0,0.5)] text-center transition-all hover:border-white/10 hover:shadow-[0_0_30px_rgba(74,222,128,0.05)]">
          <h2 className="text-gray-500 uppercase text-[10px] font-bold tracking-[0.2em] mb-4">VC Uptime</h2>
          <p className="text-5xl font-mono text-green-400 font-bold drop-shadow-[0_0_20px_rgba(74,222,128,0.5)]">{uptime}</p>
        </div>

        <div className="bg-[#111]/50 backdrop-blur-xl p-8 rounded-3xl border border-white/5 shadow-[0_0_30px_rgba(0,0,0,0.5)] text-center transition-all hover:border-white/10 hover:shadow-[0_0_30px_rgba(165,180,252,0.05)]">
          <h2 className="text-gray-500 uppercase text-[10px] font-bold tracking-[0.2em] mb-4">Minecraft Status</h2>
          <p className="text-2xl font-bold text-indigo-300 drop-shadow-[0_0_15px_rgba(165,180,252,0.4)]">voice6.aternos.me</p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <span className={`w-2 h-2 rounded-full ${mcStatus.online ? 'bg-green-500 animate-pulse shadow-[0_0_12px_rgba(34,197,94,0.8)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`} />
            <span className="text-sm font-medium text-gray-400">
              {mcStatus.online ? `${mcStatus.players} Players Online` : 'Server is Offline'}
            </span>
          </div>
        </div>

        {/* MEMBER LIST */}
        <div className="md:col-span-2 bg-[#111]/50 backdrop-blur-xl p-8 rounded-3xl border border-white/5 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-y-auto max-h-[42vh] transition-all hover:border-white/10">
          <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
            <span className="w-2 h-6 bg-indigo-500 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.6)]" /> Live in Voice 6
          </h2>
          <div className="flex flex-wrap gap-4 justify-center">
            {ogElements}
            {guestElements}
          </div>
        </div>
      </div>

      {/* PILLS */}
      <div className="fixed bottom-4 left-4 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2 opacity-60 hover:opacity-100 hover:border-indigo-500/30 hover:shadow-[0_0_15px_rgba(99,102,241,0.2)] transition-all z-100 cursor-default group">
        <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest group-hover:text-indigo-400 drop-shadow-md transition-colors">
          Made by ItsMoonlight_ for yall
        </span>
      </div>

      <div className="fixed bottom-4 right-4 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2 opacity-60 hover:opacity-100 hover:border-green-500/30 hover:shadow-[0_0_15px_rgba(34,197,94,0.2)] transition-all z-100 cursor-default group">
        <span className={`w-1.5 h-1.5 rounded-full ${discordWeather.indicator === 'none' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.8)]'}`} />
        <span className="text-[10px] font-mono text-gray-400 uppercase tracking-tighter group-hover:text-green-400 drop-shadow-md transition-colors">
          discordstatus.com: {discordWeather.description}
        </span>
      </div>
    </main>
  );
}
