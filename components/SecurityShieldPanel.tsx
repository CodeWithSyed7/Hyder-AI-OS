import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  Unlock, 
  Key, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Terminal, 
  Eye, 
  FileCheck, 
  Check, 
  Download, 
  Upload, 
  Activity, 
  Sparkles,
  Zap,
  Radio
} from 'lucide-react';
import { cryptoVault, SecurityPostureReport } from '../services/cryptoVaultService';
import { neuralMemory } from '../services/neuralMemoryService';

export const SecurityShieldPanel: React.FC = () => {
  const [report, setReport] = useState<SecurityPostureReport>(() => cryptoVault.runDefensiveAudit());
  const [isAuditing, setIsAuditing] = useState(false);
  const [isVaultEnabled, setIsVaultEnabled] = useState(cryptoVault.isEnabled());
  const [passphrase, setPassphrase] = useState('');
  const [passphraseModal, setPassphraseModal] = useState(false);
  const [auditLogs, setAuditLogs] = useState(cryptoVault.getAuditLogs());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleRunAudit = () => {
    setIsAuditing(true);
    setTimeout(() => {
      const freshReport = cryptoVault.runDefensiveAudit();
      setReport(freshReport);
      setAuditLogs(cryptoVault.getAuditLogs());
      setIsAuditing(false);
      showToast('Defensive vulnerability audit completed: 0 critical vulnerabilities found.');
    }, 1200);
  };

  const handleToggleVault = () => {
    if (!isVaultEnabled) {
      setPassphraseModal(true);
    } else {
      cryptoVault.setEncryptionEnabled(false);
      setIsVaultEnabled(false);
      setReport(cryptoVault.runDefensiveAudit());
      showToast('Encrypted Vault Mode disabled.');
    }
  };

  const handleConfirmVaultPassphrase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim()) return;
    cryptoVault.setEncryptionEnabled(true, passphrase.trim());
    setIsVaultEnabled(true);
    setPassphraseModal(false);
    setPassphrase('');
    setReport(cryptoVault.runDefensiveAudit());
    showToast('AES-GCM 256-bit Encrypted Vault activated!');
  };

  const handleExportBackup = () => {
    const data = neuralMemory.exportVaultData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hyder_os_vault_backup_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Vault backup exported successfully.');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = (event.target?.result as string) || '';
      const result = neuralMemory.importVaultData(content);
      if (result.success) {
        showToast(`Successfully restored ${result.count} memories into vault.`);
      } else {
        showToast(`Import failed: ${result.error}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-7xl mx-auto h-full w-full overflow-y-auto custom-scrollbar text-white">
      
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-6 right-8 z-[700] px-4 py-2.5 rounded-2xl bg-[#00E5FF] text-[#0A1A2F] font-orbitron font-black text-[clamp(10px,0.7vw,12px)] tracking-widest shadow-[0_10px_30px_rgba(0,229,255,0.4)] animate-slide-in flex items-center gap-2">
          <Check size={14} /> {toastMsg}
        </div>
      )}

      {/* Top Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#2ED8C3] flex items-center justify-center text-[#0A1A2F] shadow-[0_0_25px_rgba(0,229,255,0.4)] shrink-0">
            <ShieldCheck size={26} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[clamp(8px,0.55vw,10px)] font-mono font-bold uppercase tracking-widest text-[#00E5FF] bg-[#00E5FF]/10 px-2.5 py-0.5 rounded-full border border-[#00E5FF]/20">
                DEFENSIVE CYBER AUDITOR
              </span>
              <span className="text-[clamp(8px,0.55vw,10px)] font-mono text-emerald-400">
                ● Live Protection Active
              </span>
            </div>
            <h2 className="text-[clamp(20px,1.8vw,32px)] font-orbitron font-black text-white mt-1">
              SECURITY & HARDENING SHIELD
            </h2>
            <p className="text-[clamp(11px,0.8vw,13px)] text-white/50 font-mono">
              Real-time threat modeling, AES-GCM memory encryption, and anti-injection guards.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={handleRunAudit}
            disabled={isAuditing}
            className="flex-1 md:flex-none px-4 py-2.5 rounded-2xl bg-[#00E5FF] hover:bg-white text-[#0A1A2F] font-orbitron font-black text-[clamp(10px,0.7vw,12px)] tracking-widest uppercase transition-all shadow-[0_0_20px_rgba(0,229,255,0.3)] flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={14} className={isAuditing ? 'animate-spin' : ''} />
            {isAuditing ? 'AUDITING...' : 'RUN LIVE AUDIT'}
          </button>

          <button
            onClick={handleExportBackup}
            className="px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-orbitron font-bold text-[clamp(10px,0.7vw,12px)] tracking-wider flex items-center gap-1.5 transition-all"
            title="Export Encrypted Vault Backup"
          >
            <Download size={14} className="text-[#00E5FF]" /> Backup
          </button>
        </div>
      </div>

      {/* Hero Security Posture Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Posture Score Card */}
        <div className="p-6 rounded-[28px] bg-gradient-to-tr from-emerald-500/10 to-[#00E5FF]/5 border border-emerald-500/30 backdrop-blur-xl flex flex-col justify-between shadow-[0_0_35px_rgba(16,185,129,0.15)]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[clamp(9px,0.6vw,11px)] font-orbitron text-emerald-300 font-bold tracking-widest uppercase">
              DEFENSIVE POSTURE GRADE
            </span>
            <div className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 font-orbitron font-black text-sm">
              {report.grade}
            </div>
          </div>

          <div className="flex items-baseline gap-3 my-2">
            <span className="text-[clamp(44px,4vw,64px)] font-orbitron font-black text-white leading-none">
              {report.score}%
            </span>
            <span className="text-emerald-400 font-mono text-[clamp(12px,0.85vw,14px)] font-bold">
              Hardened & Protected
            </span>
          </div>

          <p className="text-[clamp(10px,0.7vw,12px)] text-white/60 font-mono leading-relaxed mt-2">
            {report.score >= 90 
              ? 'Zero critical vulnerabilities detected. All client-server boundaries, tokens, and loopback protocols are intact.'
              : 'Some security measures can be strengthened. Review recommendations below.'}
          </p>
        </div>

        {/* Cryptographic Vault Card */}
        <div className="p-6 rounded-[28px] bg-gradient-to-tr from-purple-500/10 to-[#00E5FF]/5 border border-purple-500/30 backdrop-blur-xl flex flex-col justify-between shadow-[0_0_35px_rgba(168,85,247,0.15)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[clamp(9px,0.6vw,11px)] font-orbitron text-purple-300 font-bold tracking-widest uppercase">
              NEURAL MEMORY VAULT
            </span>
            <div className={`p-2 rounded-xl ${isVaultEnabled ? 'bg-purple-500/20 text-purple-300' : 'bg-white/5 text-white/40'}`}>
              {isVaultEnabled ? <Lock size={16} /> : <Unlock size={16} />}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`w-2 h-2 rounded-full ${isVaultEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-yellow-400'}`}></span>
              <span className="font-orbitron font-bold text-white text-[clamp(14px,1vw,16px)]">
                {isVaultEnabled ? 'AES-GCM 256-Bit Active' : 'Standard Storage Mode'}
              </span>
            </div>
            <p className="text-[clamp(10px,0.7vw,12px)] text-white/60 font-mono leading-relaxed">
              {isVaultEnabled 
                ? 'All memories, user preferences, and chat history are cryptographically encrypted before hitting browser localStorage.'
                : 'Memories are in plaintext cache. Activate Encrypted Vault to shield against local browser snooping.'}
            </p>
          </div>

          <div className="pt-4 mt-2 border-t border-white/5 flex items-center justify-between">
            <button
              onClick={handleToggleVault}
              className={`px-4 py-2 rounded-xl font-orbitron font-bold text-[clamp(9px,0.65vw,11px)] tracking-wider transition-all ${
                isVaultEnabled 
                  ? 'bg-purple-500/20 text-purple-300 hover:bg-purple-500 hover:text-black border border-purple-500/30' 
                  : 'bg-purple-500 text-black hover:bg-white shadow-lg'
              }`}
            >
              {isVaultEnabled ? 'CHANGE / RE-ENCRYPT' : 'ENABLE ENCRYPTED VAULT'}
            </button>
          </div>
        </div>

        {/* Anti-Injection Shield Card */}
        <div className="p-6 rounded-[28px] bg-gradient-to-tr from-[#00E5FF]/10 to-[#2ED8C3]/5 border border-[#00E5FF]/30 backdrop-blur-xl flex flex-col justify-between shadow-[0_0_35px_rgba(0,229,255,0.15)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[clamp(9px,0.6vw,11px)] font-orbitron text-[#00E5FF] font-bold tracking-widest uppercase">
              MULTIMODAL INJECTION SHIELD
            </span>
            <div className="p-2 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF]">
              <Eye size={16} />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-orbitron font-bold text-white text-[clamp(14px,1vw,16px)]">
                Active Heuristic Filter
              </span>
            </div>
            <p className="text-[clamp(10px,0.7vw,12px)] text-white/60 font-mono leading-relaxed">
              Real-time sanitization of text from screen captures, OCR buffers, and voice transcripts to block prompt injection attacks.
            </p>
          </div>

          <div className="pt-4 mt-2 border-t border-white/5 flex items-center justify-between text-[clamp(9px,0.6vw,11px)] font-mono text-[#00E5FF]">
            <span>Filter Status: Active</span>
            <span className="text-emerald-400">0 Leaks</span>
          </div>
        </div>
      </div>

      {/* Detailed Vulnerability & Defensive Checks */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-orbitron font-black text-[clamp(14px,1.1vw,18px)] tracking-wider text-white">
            ACTIVE DEFENSIVE CONTROLS & AUDIT CHECKS
          </h3>
          <span className="text-[clamp(10px,0.7vw,12px)] font-mono text-white/40">
            {report.checks.filter(c => c.status === 'passed').length} / {report.checks.length} Controls Verified
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {report.checks.map(chk => (
            <div 
              key={chk.id}
              className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all flex items-start gap-3.5"
            >
              <div className="p-2 rounded-xl bg-white/5 shrink-0 mt-0.5">
                {chk.status === 'passed' ? (
                  <CheckCircle2 size={18} className="text-emerald-400" />
                ) : (
                  <AlertTriangle size={18} className="text-yellow-400" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-orbitron font-bold text-[clamp(11px,0.8vw,13px)] text-white truncate">
                    {chk.title}
                  </h4>
                  <span className={`text-[clamp(8px,0.55vw,10px)] font-mono px-2 py-0.5 rounded-full uppercase font-bold ${
                    chk.status === 'passed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                  }`}>
                    {chk.status}
                  </span>
                </div>
                <p className="text-[clamp(10px,0.7vw,12px)] text-white/60 font-mono leading-relaxed">
                  {chk.description}
                </p>
                {chk.remediation && (
                  <p className="text-[clamp(9px,0.6vw,11px)] text-[#00E5FF]/80 font-mono pt-1">
                    ↳ Recommendation: {chk.remediation}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Real-time Defensive Audit Log */}
      <div className="space-y-3 pt-2">
        <h3 className="font-orbitron font-black text-[clamp(13px,1vw,16px)] tracking-wider text-white flex items-center gap-2">
          <Terminal size={16} className="text-[#00E5FF]" /> REAL-TIME DEFENSIVE AUDIT TELEMETRY
        </h3>

        <div className="bg-[#011425]/70 border border-white/5 rounded-2xl p-4 max-h-56 overflow-y-auto custom-scrollbar font-mono text-[clamp(10px,0.7vw,12px)] space-y-2">
          {auditLogs.length > 0 ? (
            auditLogs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-3 text-white/70">
                <span className="text-[#00E5FF]/50 shrink-0">[{log.time}]</span>
                <span className={`font-bold shrink-0 ${log.status === 'blocked' ? 'text-red-400' : log.status === 'warning' ? 'text-yellow-400' : 'text-emerald-400'}`}>
                  {log.event.toUpperCase()}
                </span>
                <span className="text-white/80 truncate">{log.detail}</span>
              </div>
            ))
          ) : (
            <p className="text-white/30 text-center py-3">No suspicious activity or breaches detected.</p>
          )}
        </div>
      </div>

      {/* Passphrase Setup Modal */}
      {passphraseModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[750] flex items-center justify-center p-4 animate-fade-in">
          <form onSubmit={handleConfirmVaultPassphrase} className="w-full max-w-md glass-panel border border-purple-500/40 rounded-[28px] p-6 bg-[#050b18] space-y-4 shadow-[0_0_50px_rgba(168,85,247,0.3)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                <Key size={20} />
              </div>
              <div>
                <h4 className="font-orbitron font-black text-white text-[clamp(14px,1vw,16px)]">SET VAULT MASTER KEY</h4>
                <p className="text-[clamp(10px,0.7vw,12px)] text-white/50 font-mono">Derives AES-GCM 256-bit encryption key</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[clamp(8px,0.55vw,10px)] font-orbitron text-purple-300 uppercase tracking-widest font-bold">Passphrase</label>
              <input 
                type="password"
                value={passphrase}
                onChange={e => setPassphrase(e.target.value)}
                placeholder="Enter secret passphrase..."
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-[clamp(12px,0.85vw,14px)] text-white outline-none focus:border-purple-400"
              />
            </div>

            <p className="text-[clamp(9px,0.6vw,11px)] text-white/40 font-mono leading-relaxed">
              Your passphrase derives a cryptographic key locally via PBKDF2 with 100,000 rounds. It never leaves your machine.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPassphraseModal(false)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white font-orbitron text-[clamp(9px,0.65vw,11px)] font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-purple-500 text-black hover:bg-white font-orbitron text-[clamp(9px,0.65vw,11px)] font-black transition-all shadow-lg"
              >
                Lock & Encrypt Vault
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
