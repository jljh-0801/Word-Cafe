import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Flame,
  RotateCcw,
  ShieldCheck,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AVATAR_OPTIONS,
  BARISTA_LEVELS,
  getLevelInfo,
} from '../data/progression';
import { CefrPreference, PlayerState } from '../types/game';

interface ProfileViewProps {
  state: PlayerState;
  todayKey: string;
  onUpdateProfile: (patch: {
    nickname?: string;
    avatarId?: string;
    cefrPreference?: CefrPreference;
    soundEnabled?: boolean;
  }) => void;
  onClaimDailyLogin: () => boolean;
  onImportProgress: (raw: string) => { ok: boolean; reason?: string };
  onResetAllProgress: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  todayKey,
  onUpdateProfile,
  onClaimDailyLogin,
  onImportProgress,
  onResetAllProgress,
}) => {
  const [nicknameInput, setNicknameInput] = useState(state.nickname);
  const [savedFlag, setSavedFlag] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedBackup, setCopiedBackup] = useState(false);
  const [showRawBackup, setShowRawBackup] = useState(false);
  const [restoreInput, setRestoreInput] = useState('');
  const [restoreStatus, setRestoreStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const levelInfo = getLevelInfo(state.xp);
  const dailyBonusAvailable = state.lastDailyRewardDate !== todayKey;

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nicknameInput.trim()) return;
    onUpdateProfile({ nickname: nicknameInput.trim() });
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 2000);
  };

  const backupJson = JSON.stringify(state);

  const handleCopyBackup = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(backupJson);
        setCopiedBackup(true);
        window.setTimeout(() => setCopiedBackup(false), 2400);
      } else {
        setShowRawBackup(true);
      }
    } catch {
      setShowRawBackup(true);
    }
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `word-cafe-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = onImportProgress(reader.result);
        if (res.ok) {
          setRestoreStatus({ ok: true, text: 'Progress restored from backup file!' });
          setRestoreInput('');
        } else {
          setRestoreStatus({ ok: false, text: res.reason || 'Could not read backup file.' });
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteRestore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreInput.trim()) return;
    const res = onImportProgress(restoreInput);
    if (res.ok) {
      try {
        const parsed = JSON.parse(restoreInput);
        if (typeof parsed.nickname === 'string' && parsed.nickname.trim()) {
          setNicknameInput(parsed.nickname.trim());
        }
      } catch {
        // Ignore; nickname already validated inside importProgressJson
      }
      setRestoreStatus({ ok: true, text: 'Progress restored! Coins, café decor & mastery loaded.' });
      setRestoreInput('');
    } else {
      setRestoreStatus({ ok: false, text: res.reason || 'Invalid backup code.' });
    }
  };

  // Build 30-day streak tracker slots
  const streakSlots = Array.from({ length: 30 }, (_, idx) => {
    const dayNum = idx + 1;
    const completed = dayNum <= state.streakDays;
    return { dayNum, completed };
  });

  return (
    <div className="space-y-6">
      {/* Identity & Avatar Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#7C5C46]">
              Player Profile · Stored Locally on This Browser
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#3D2C20]">
              Barista Settings & CEFR Focus
            </h1>
          </div>

          <form onSubmit={handleSaveNickname} className="space-y-2">
            <label
              htmlFor="nickname-input"
              className="block text-xs font-semibold text-[#6F5643]"
            >
              Leaderboard Nickname (Keep your real name private)
            </label>
            <div className="flex flex-wrap gap-2.5">
              <input
                id="nickname-input"
                type="text"
                maxLength={20}
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#DFD0BA] text-sm text-[#3D2C20] focus:outline-none focus:border-[#5A7A60]"
                placeholder="Enter a nickname..."
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {savedFlag && <Check className="w-4 h-4" />}
                <span>{savedFlag ? 'Saved' : 'Save Nickname'}</span>
              </button>
            </div>
          </form>

          <div>
            <p className="text-xs font-semibold text-[#6F5643] mb-3">
              Choose Barista Portrait
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {AVATAR_OPTIONS.map((av) => {
                const active = state.avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => onUpdateProfile({ avatarId: av.id })}
                    className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EDF2EC] border-[#5A7A60]'
                        : 'bg-[#FAF7F2] border-[#E5D8C5] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <img
                      src={av.image}
                      alt={av.label}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 mx-auto rounded-full object-cover border border-[#DFD0BA]"
                    />
                    <p className="mt-2 text-xs font-semibold text-[#3D2C20]">{av.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFE6D8] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#6F5643]">
                Target CEFR Level
              </p>
              <div className="flex items-center gap-3 text-xs">
                <a
                  href="https://www.cambridgeenglish.org/test-your-english/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#5A7A60] hover:underline font-medium"
                >
                  <span>Cambridge CEFR Test</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://www.efset.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#5A7A60] hover:underline font-medium"
                >
                  <span>EF SET 15-Min Test</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'adaptive', title: 'Adaptive', desc: 'Follows Café Level' },
                  { id: 'B2', title: 'CEFR B2', desc: 'MUET Band 4' },
                  { id: 'B2+', title: 'CEFR B2+', desc: 'MUET Band 4.5' },
                  { id: 'C1', title: 'CEFR C1', desc: 'MUET Band 5+' },
                ] as { id: CefrPreference; title: string; desc: string }[]
              ).map((lvl) => {
                const active = state.cefrPreference === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => onUpdateProfile({ cefrPreference: lvl.id })}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EDF2EC] border-[#5A7A60] text-[#2F4634]'
                        : 'bg-[#FAF7F2] border-[#E5D8C5] text-[#3D2C20] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <p className="text-xs font-semibold">{lvl.title}</p>
                    <p className="text-[11px] text-[#7C5C46] mt-0.5">{lvl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFE6D8] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onUpdateProfile({ soundEnabled: !state.soundEnabled })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F3EDE2] hover:bg-[#EAE0D0] text-xs font-semibold text-[#3D2C20] cursor-pointer"
            >
              {state.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-[#5A7A60]" />
                  <span>Café Sound Effects: On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-[#7C5C46]" />
                  <span>Café Sound Effects: Off</span>
                </>
              )}
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A4E37] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Local Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#9A4E37] font-medium">Are you sure?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAllProgress();
                    setNicknameInput('WarmBarista');
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#9A4E37] text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#F3EDE2] text-xs text-[#3D2C20] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Zero-Database Backup & Restore */}
          <div className="pt-5 border-t border-[#EFE6D8] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F4634]">
                  <ShieldCheck className="w-4 h-4 text-[#5A7A60]" />
                  <span>Progress Backup &amp; Transfer (No Database Needed)</span>
                </p>
                <p className="text-xs text-[#6F5643] mt-0.5 leading-relaxed">
                  Everything auto-saves on this browser. Save a Backup Code or file anytime to move
                  your café, coins, and mastered words to another device.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyBackup}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5A7A60] hover:bg-[#49664E] text-white text-xs font-semibold cursor-pointer"
              >
                {copiedBackup ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedBackup ? 'Backup Code Copied' : 'Copy Backup Code'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3EDE2] hover:bg-[#EAE0D0] border border-[#DFD0BA] text-xs font-semibold text-[#3D2C20] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .json</span>
              </button>

              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#DFD0BA] text-xs font-semibold text-[#3D2C20] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Load .json File</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() => setShowRawBackup((v) => !v)}
                className="text-xs font-medium text-[#5A7A60] hover:underline cursor-pointer"
              >
                {showRawBackup ? 'Hide Code' : 'View Code'}
              </button>
            </div>

            {showRawBackup && (
              <textarea
                readOnly
                value={backupJson}
                onFocus={(e) => e.currentTarget.select()}
                rows={3}
                className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-[#DFD0BA] font-mono-num text-[11px] text-[#5C4636]"
              />
            )}

            <form onSubmit={handlePasteRestore} className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <textarea
                  value={restoreInput}
                  onChange={(e) => {
                    setRestoreInput(e.target.value);
                    if (restoreStatus) setRestoreStatus(null);
                  }}
                  rows={2}
                  placeholder="Paste a saved Backup Code here to restore progress..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#DFD0BA] text-xs text-[#3D2C20] focus:outline-none focus:border-[#5A7A60]"
                />
                <button
                  type="submit"
                  disabled={!restoreInput.trim()}
                  className="px-4 py-2 rounded-xl bg-[#C88A4B] hover:bg-[#B4783A] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer self-start sm:self-stretch"
                >
                  Restore Progress
                </button>
              </div>
              {restoreStatus && (
                <p
                  className={`text-xs font-medium ${
                    restoreStatus.ok ? 'text-[#2F4634]' : 'text-[#9A4E37]'
                  }`}
                >
                  {restoreStatus.text}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Right Column: 30-Day Streak Tracker + Barista Tiers */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#3D2C20]">
                  30-Day Brew Streak
                </h2>
                <p className="text-xs text-[#7C5C46] mt-0.5">
                  Current streak: <strong className="text-[#3D2C20]">{state.streakDays}</strong>{' '}
                  / 30 days
                </p>
              </div>
              <Flame className="w-5 h-5 text-[#C88A4B]" />
            </div>

            <div className="mt-4 grid grid-cols-6 gap-2">
              {streakSlots.map((slot) => (
                <div
                  key={slot.dayNum}
                  className={`h-9 rounded-lg border flex items-center justify-center font-mono-num text-xs ${
                    slot.completed
                      ? 'bg-[#5A7A60] border-[#5A7A60] text-white font-semibold'
                      : 'bg-[#FAF7F2] border-[#E5D8C5] text-[#8D735D]'
                  }`}
                >
                  D{slot.dayNum}
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-[#EFE6D8] flex items-center justify-between gap-3">
              <span className="text-xs text-[#5C4636]">
                Reach Day 30 to earn the <strong className="text-[#3D2C20]">30-Day Brew Streak</strong>{' '}
                badge (+350 Coins).
              </span>
              {dailyBonusAvailable && (
                <button
                  type="button"
                  onClick={onClaimDailyLogin}
                  className="px-3.5 py-2 rounded-lg bg-[#C88A4B] hover:bg-[#B4783A] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Claim Today
                </button>
              )}
            </div>
          </div>

          <div className="bg-[#FFFDF9] border border-[#E5D8C5] rounded-2xl p-6">
            <h2 className="font-display text-xl font-semibold text-[#3D2C20]">
              Barista Progression Ladder
            </h2>
            <div className="mt-3 space-y-2.5">
              {BARISTA_LEVELS.map((tier) => {
                const reached = levelInfo.level >= tier.level;
                const isCurrent = levelInfo.level === tier.level;
                return (
                  <div
                    key={tier.level}
                    className={`p-3 rounded-xl border ${
                      isCurrent
                        ? 'bg-[#EDF2EC] border-[#5A7A60]'
                        : reached
                          ? 'bg-[#FAF7F2] border-[#DFD0BA]'
                          : 'bg-[#FAF7F2]/60 border-[#EFE6D8] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#3D2C20]">
                      <span>
                        Level {tier.level}: {tier.title}
                      </span>
                      <span className="font-mono-num text-[#7C5C46]">{tier.minXp} XP</span>
                    </div>
                    <p className="text-[11px] text-[#6F5643] mt-0.5">
                      {tier.tierLabel} · {tier.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
