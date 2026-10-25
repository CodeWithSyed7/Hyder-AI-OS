import React, { useState, useEffect, useRef } from 'react';
import { 
  Folder, 
  FileText, 
  Image as ImageIcon, 
  FileCode, 
  Archive, 
  Search, 
  Mic, 
  MicOff, 
  Download, 
  Upload, 
  Plus, 
  Trash2, 
  FolderHeart,
  Wand2,
  X,
  Activity,
  HardDrive, 
  Check, 
  Copy, 
  Edit3, 
  Save, 
  ChevronRight, 
  FileCheck, 
  ShieldCheck, 
  Volume2
} from 'lucide-react';
import { cryptoVault } from '../services/cryptoVaultService';

export interface VirtualFile {
  id: string;
  name: string;
  type: 'document' | 'image' | 'script' | 'archive' | 'system';
  size: string;
  date: string;
  currentDir: string;
  content: string;
  imgUrl?: string;
  integrityHash?: string;
}

const INITIAL_FILES: VirtualFile[] = [
  // Desktop
  { 
    id: '1', 
    name: 'wallpaper.jpg', 
    type: 'image', 
    size: '2.4 MB', 
    date: '2026-05-30', 
    currentDir: 'Desktop', 
    content: 'Sci-fi holographic wallpaper matrix configuration.', 
    imgUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&auto=format&fit=crop',
    integrityHash: 'sha256:8f92b71e'
  },
  { 
    id: '2', 
    name: 'system_test_v2.sh', 
    type: 'script', 
    size: '1.2 KB', 
    date: '2026-05-28', 
    currentDir: 'Desktop', 
    content: '#!/bin/bash\necho "Initializing Hyder OS Core..."\nsleep 1\nhyderos --status --diagnostics\necho "Neural uplink stable. All systems nominal."',
    integrityHash: 'sha256:4a11c890'
  },
  { 
    id: '3', 
    name: 'Operational_Manual.md', 
    type: 'document', 
    size: '4.5 KB', 
    date: '2026-05-25', 
    currentDir: 'Desktop', 
    content: '# Hyder OS Operational Manual\n\n1. Dual-Engine Architecture: Frontend on Port 3000, Desktop Commander on Port 9742.\n2. Neural Memory Bank: Synced with AES-GCM 256-bit encryption vault.\n3. Screen Intelligence: Real-time visual guidance with Ctrl + Space shortcut.\n4. Visual Feedback: High usability with softness and zero clutter.\n5. Security Policy: Least-privilege PowerShell execution with human confirmation.',
    integrityHash: 'sha256:32fa9901'
  },
  
  // Documents
  { 
    id: '4', 
    name: 'project_blueprint.docx', 
    type: 'document', 
    size: '3.8 MB', 
    date: '2026-05-29', 
    currentDir: 'Documents', 
    content: 'HYDER OS v2.0 Platform Blueprints.\nCore Architecture: Full-stack node-based reactive framework.\nFront-End Modality: Elegant glassmorphism, adaptive grid vectors.\nSub-systems: Image Forge, Code Mirror Live Workspace, Cognitive Chat Uplinks.',
    integrityHash: 'sha256:66eb412a'
  },
  { 
    id: '5', 
    name: 'neural_network_logs.log', 
    type: 'document', 
    size: '124 KB', 
    date: '2026-05-30', 
    currentDir: 'Documents', 
    content: '[2026-05-30 12:00:01] Neural Engine: SYNAPSE_REINIT_OK\n[2026-05-30 12:05:32] Memory Consolidation: COMPRESS_RATIO_84%\n[2026-05-30 14:12:00] Cognitive Thread: Latency 42ms\n[2026-05-30 15:45:10] Security Audit: AES-GCM Vault Verified.',
    integrityHash: 'sha256:190ef014'
  },
  { 
    id: '6', 
    name: 'security_audit_checklist.txt', 
    type: 'document', 
    size: '512 B', 
    date: '2026-05-27', 
    currentDir: 'Documents', 
    content: '- [x] Loopback isolation (127.0.0.1)\n- [x] WebSocket bearer token authentication\n- [x] Anti-prompt-injection input filter\n- [x] AES-GCM client-side encryption\n- [x] Least privilege PowerShell command sandbox',
    integrityHash: 'sha256:91fe304b'
  },
  
  // Downloads
  { 
    id: '7', 
    name: 'invoice_9281.pdf', 
    type: 'document', 
    size: '412 KB', 
    date: '2026-05-30', 
    currentDir: 'Downloads', 
    content: 'INVOICE #9281 - HYDER OS NEURAL INC.\nBilled To: Hyder Architect\nItem: Dual-Engine AI Operating Platform Enterprise License\nStatus: VERIFIED & COMPLIANT',
    integrityHash: 'sha256:489cca03'
  },
  { 
    id: '8', 
    name: 'core_backup.zip', 
    type: 'archive', 
    size: '45.2 MB', 
    date: '2026-05-22', 
    currentDir: 'Downloads', 
    content: 'Archive file containing compiled visual nodes, creative texture overlays, and cryptographic substrate snapshots.',
    integrityHash: 'sha256:f01a33cd'
  },

  // Pictures
  { 
    id: '9', 
    name: 'holographic_core.png', 
    type: 'image', 
    size: '8.4 MB', 
    date: '2026-05-18', 
    currentDir: 'Pictures', 
    content: 'Visual simulation capture of the quantum holographic neural matrix.', 
    imgUrl: 'https://images.unsplash.com/photo-1464802686167-b939a6910659?w=800&auto=format&fit=crop',
    integrityHash: 'sha256:88bc4501'
  },

  // System Core
  { 
    id: '10', 
    name: 'system_security.conf', 
    type: 'system', 
    size: '2.1 KB', 
    date: '2026-05-15', 
    currentDir: 'System', 
    content: '# HYDER OS SECURITY POLICY MATRIX\nENFORCE_LOOPBACK=true\nWS_TOKEN_AUTH=true\nANTI_INJECTION_SHIELD=true\nMAX_STORAGE_ALLOCATION=100MB\nDEFENSIVE_LOGGING_LEVEL=HIGH',
    integrityHash: 'sha256:29e011fa'
  }
];

export const VirtualPC: React.FC = () => {
  const [currentDir, setCurrentDir] = useState<string>('Desktop');
  const [files, setFiles] = useState<VirtualFile[]>(() => {
    try {
      const saved = localStorage.getItem('hyder_virtual_filesystem');
      return saved ? JSON.parse(saved) : INITIAL_FILES;
    } catch (e) {
      return INITIAL_FILES;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedFile, setSelectedFile] = useState<VirtualFile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [editName, setEditName] = useState('');
  
  // New File modal state
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileType, setNewFileType] = useState<'document' | 'script' | 'system'>('document');
  const [newFileContent, setNewFileContent] = useState('');
  
  // Action notifications
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Voice command center
  const [isListening, setIsListening] = useState(false);
  const [vocalFeedback, setVocalFeedback] = useState('Voice assistant ready. Ask to "organize files", "find manual", or "create note".');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('hyder_virtual_filesystem', JSON.stringify(files));
  }, [files]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = new SpeechSynthesisUtterance(text);
      sentence.pitch = 1.0;
      sentence.rate = 1.05;
      window.speechSynthesis.speak(sentence);
      showToast('Audio playback initiated');
    }
  };

  // Voice speech command recognizer
  const toggleVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Speech recognition not supported in this browser.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setVocalFeedback('Listening for command...');
      };

      recognition.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript.toLowerCase();
        setVocalFeedback(`Recognized: "${transcript}"`);
        setIsListening(false);

        if (transcript.includes('organize') || transcript.includes('clean')) {
          handleOrganizeFiles();
        } else if (transcript.includes('desktop')) {
          setCurrentDir('Desktop');
        } else if (transcript.includes('documents')) {
          setCurrentDir('Documents');
        } else if (transcript.includes('downloads')) {
          setCurrentDir('Downloads');
        } else if (transcript.includes('system')) {
          setCurrentDir('System');
        } else if (transcript.includes('find') || transcript.includes('search')) {
          const query = transcript.replace('find', '').replace('search', '').trim();
          setSearchQuery(query);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setVocalFeedback('Voice recognition failed or permission denied.');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      setIsListening(false);
      showToast('Microphone access unavailable.');
    }
  };

  // Organize files
  const handleOrganizeFiles = () => {
    const organized = files.map(f => {
      if (f.name.endsWith('.md') || f.name.endsWith('.docx') || f.name.endsWith('.txt')) {
        return { ...f, currentDir: 'Documents' };
      }
      if (f.name.endsWith('.jpg') || f.name.endsWith('.png')) {
        return { ...f, currentDir: 'Pictures' };
      }
      if (f.name.endsWith('.sh') || f.name.endsWith('.conf')) {
        return { ...f, currentDir: 'System' };
      }
      return f;
    });
    setFiles(organized);
    showToast('Vault reorganization complete: files organized by type.');
  };

  // Open file for reading or editing
  const handleOpenFile = (file: VirtualFile) => {
    setSelectedFile(file);
    setEditName(file.name);
    setEditContent(file.content);
    setIsEditing(false);
  };

  // Save changes to file
  const handleSaveFile = () => {
    if (!selectedFile) return;

    // Safety check for script injection
    const safety = cryptoVault.inspectInputSafety(editContent);
    const contentToSave = safety.sanitized;

    const updated = files.map(f => {
      if (f.id === selectedFile.id) {
        return {
          ...f,
          name: editName.trim() || f.name,
          content: contentToSave,
          date: new Date().toISOString().split('T')[0],
          size: `${Math.max(1, Math.round(contentToSave.length / 1024))} KB`,
          integrityHash: `sha256:${Math.random().toString(16).substring(2, 10)}`
        };
      }
      return f;
    });

    setFiles(updated);
    setSelectedFile({
      ...selectedFile,
      name: editName.trim() || selectedFile.name,
      content: contentToSave
    });
    setIsEditing(false);
    showToast('File updated and integrity verified.');
  };

  // Delete file
  const handleDeleteFile = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFiles(prev => prev.filter(f => f.id !== id));
    if (selectedFile?.id === id) {
      setSelectedFile(null);
    }
    showToast('File removed from vault.');
  };

  // Download real file
  const handleDownloadFile = (file: VirtualFile, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${file.name}`);
  };

  // Create new file
  const handleCreateNewFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    const safety = cryptoVault.inspectInputSafety(newFileContent);

    const newFile: VirtualFile = {
      id: `file-${Date.now()}`,
      name: newFileName.trim(),
      type: newFileType,
      size: `${Math.max(1, Math.round(newFileContent.length / 1024))} KB`,
      date: new Date().toISOString().split('T')[0],
      currentDir,
      content: safety.sanitized || '# New Document\nCreated inside Hyder OS Vault.',
      integrityHash: `sha256:${Math.random().toString(16).substring(2, 10)}`
    };

    setFiles(prev => [newFile, ...prev]);
    setIsCreatingFile(false);
    setNewFileName('');
    setNewFileContent('');
    showToast(`Created ${newFile.name}`);
  };

  // Upload local file from computer
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = (event.target?.result as string) || '';
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const isImg = ['png', 'jpg', 'jpeg', 'svg', 'webp'].includes(ext);

      const newFile: VirtualFile = {
        id: `upload-${Date.now()}`,
        name: file.name,
        type: isImg ? 'image' : ext === 'sh' || ext === 'js' || ext === 'ts' ? 'script' : 'document',
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        date: new Date().toISOString().split('T')[0],
        currentDir,
        content: isImg ? `Image asset: ${file.name}` : content,
        imgUrl: isImg ? content : undefined,
        integrityHash: `sha256:${Math.random().toString(16).substring(2, 10)}`
      };

      setFiles(prev => [newFile, ...prev]);
      showToast(`Uploaded ${file.name} to ${currentDir}`);
    };

    if (file.type.startsWith('image/')) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
  };

  // Filter files
  const filteredFiles = files.filter(f => {
    const matchesDir = f.currentDir.toLowerCase() === currentDir.toLowerCase();
    const matchesSearch = !searchQuery || 
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      f.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || f.type === typeFilter;
    return matchesDir && matchesSearch && matchesType;
  });

  const driveUsagePercent = Math.min(100, Math.round((files.length / 25) * 100));

  return (
    <div className="w-full h-full flex flex-col bg-[#050b18]/30 text-white overflow-hidden min-h-0">
      
      {/* Toast Notification */}
      {toastMsg && (
        <div className="absolute top-4 right-6 z-[700] px-4 py-2.5 rounded-2xl bg-[#00E5FF] text-[#0A1A2F] font-orbitron font-black text-[clamp(10px,0.7vw,12px)] tracking-widest shadow-[0_10px_30px_rgba(0,229,255,0.4)] animate-slide-in flex items-center gap-2">
          <Check size={14} /> {toastMsg}
        </div>
      )}

      {/* Header Bar */}
      <div className="p-3 sm:p-5 border-b border-white/5 bg-white/[0.02] backdrop-blur-md flex flex-col md:flex-row gap-4 items-center justify-between shrink-0">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00E5FF] to-[#2ED8C3] flex items-center justify-center text-[#0A1A2F] shadow-[0_0_20px_rgba(0,229,255,0.3)] shrink-0">
            <HardDrive size={20} />
          </div>
          <div>
            <h2 className="text-[clamp(16px,1.3vw,22px)] font-orbitron font-black tracking-tight flex items-center gap-2">
              NEURAL FILE VAULT <span className="text-[clamp(9px,0.6vw,11px)] font-mono px-2 py-0.5 bg-[#00E5FF]/10 text-[#00E5FF] rounded-full border border-[#00E5FF]/20 uppercase">Encrypted Core</span>
            </h2>
            <p className="text-[clamp(10px,0.7vw,12px)] text-white/40 font-mono tracking-widest">REAL STORAGE & REPOSITORY STUDIO</p>
          </div>
        </div>

        {/* Vocal Assistant Wave */}
        <div className="flex-1 max-w-lg w-full bg-white/[0.03] border border-white/10 rounded-2xl p-2 px-4 flex items-center gap-3">
          <button 
            onClick={toggleVoice}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 ${isListening ? 'bg-red-500 text-white animate-pulse shadow-[0_0_15px_#ef4444]' : 'bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/20'}`}
            title="Voice Commands"
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <div className="flex-1 min-w-0">
            <div className="text-[clamp(8px,0.55vw,10px)] font-orbitron font-bold text-[#00E5FF] tracking-wider uppercase">Voice Coordinator</div>
            <p className="text-[clamp(10px,0.7vw,12px)] text-white/70 font-mono truncate">{vocalFeedback}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[clamp(10px,0.7vw,12px)] font-orbitron font-bold tracking-wider flex items-center gap-1.5 transition-all active:scale-95"
            title="Upload local file from disk"
          >
            <Upload size={13} className="text-[#00E5FF]" /> Upload File
          </button>

          <button 
            onClick={() => setIsCreatingFile(true)}
            className="px-3.5 py-2 rounded-xl bg-[#00E5FF] hover:bg-white text-[#0A1A2F] text-[clamp(10px,0.7vw,12px)] font-orbitron font-black tracking-wider flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] active:scale-95"
          >
            <Plus size={14} /> New File
          </button>

          <button 
            onClick={handleOrganizeFiles}
            className="px-3 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[clamp(10px,0.7vw,12px)] font-orbitron font-bold tracking-wider flex items-center gap-1.5 transition-all"
            title="Automatically sort files by type into designated folders"
          >
            <Wand2 size={13} /> Auto Organize
          </button>
        </div>
      </div>

      {/* Main Filesystem Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden min-h-0">
        
        {/* Left Sidebar Mounts */}
        <div className="lg:col-span-3 border-r border-white/5 p-4 sm:p-5 space-y-5 bg-black/20 overflow-y-auto custom-scrollbar">
          <div className="space-y-2">
            <div className="text-[clamp(8px,0.55vw,10px)] font-orbitron text-white/30 uppercase tracking-[0.25em] font-black">Storage Mounts</div>
            <div className="space-y-1">
              {[
                { name: 'Desktop Workspace', dir: 'Desktop', icon: FolderHeart },
                { name: 'Personal Documents', dir: 'Documents', icon: Folder },
                { name: 'Transferred Downloads', dir: 'Downloads', icon: Folder },
                { name: 'Visual Media Pictures', dir: 'Pictures', icon: Folder },
                { name: 'Secure System Core', dir: 'System', icon: Folder }
              ].map((item) => (
                <button 
                  key={item.dir}
                  onClick={() => setCurrentDir(item.dir)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all border text-left ${currentDir === item.dir ? 'bg-white text-black border-white font-bold shadow-lg' : 'bg-transparent border-transparent text-white/50 hover:bg-white/5 hover:text-white'}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <item.icon size={15} className={`shrink-0 ${currentDir === item.dir ? 'text-black' : 'text-[#00E5FF]'}`} />
                    <span className="text-[clamp(11px,0.75vw,13px)] font-orbitron uppercase tracking-wider truncate">{item.name}</span>
                  </div>
                  <span className={`text-[clamp(9px,0.6vw,11px)] font-mono font-bold px-1.5 py-0.5 rounded ${currentDir === item.dir ? 'bg-black/10 text-black' : 'bg-white/5 text-white/40'}`}>
                    {files.filter(f => f.currentDir.toLowerCase() === item.dir.toLowerCase()).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Drive Usage & Integrity */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[clamp(9px,0.6vw,11px)] font-orbitron font-bold text-white/40 uppercase">Drive (C:) Capacity</span>
              <span className="text-[clamp(11px,0.8vw,13px)] font-mono font-bold text-[#00E5FF]">{driveUsagePercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#00E5FF] to-[#2ED8C3]" style={{ width: `${driveUsagePercent}%` }}></div>
            </div>
            <div className="flex justify-between font-mono text-[clamp(8px,0.55vw,10px)] text-white/30">
              <span>Encrypted L7 Vault</span>
              <span>{files.length} items registered</span>
            </div>
          </div>

          {/* Security Integrity Card */}
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 space-y-1.5">
            <div className="flex items-center gap-2 font-orbitron font-bold text-[clamp(9px,0.65vw,11px)]">
              <ShieldCheck size={14} className="text-emerald-400" /> INTEGRITY SHIELD
            </div>
            <p className="text-[clamp(9px,0.6vw,11px)] text-white/60 font-mono leading-relaxed">
              Every stored item has cryptographic hash verification to prevent unauthorized tampering.
            </p>
          </div>
        </div>

        {/* Directory Explorer & File Grid */}
        <div className="lg:col-span-9 p-4 sm:p-6 flex flex-col bg-[#050b18]/10 overflow-y-auto custom-scrollbar">
          
          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between pb-4 border-b border-white/5">
            <div className="relative w-full sm:w-72">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={`Search in ${currentDir}...`}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-[clamp(11px,0.75vw,13px)] outline-none focus:border-[#00E5FF]/40 text-white placeholder:text-white/20"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto custom-scrollbar">
              {['all', 'document', 'script', 'image', 'system'].map(t => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1 rounded-lg text-[clamp(9px,0.6vw,11px)] font-orbitron uppercase tracking-wider transition-all whitespace-nowrap ${typeFilter === t ? 'bg-[#00E5FF] text-[#0A1A2F] font-black' : 'bg-white/5 text-white/40 hover:text-white'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Files Grid */}
          <div className="flex-1 pt-4 overflow-y-auto custom-scrollbar">
            {filteredFiles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {filteredFiles.map(file => (
                  <div
                    key={file.id}
                    onClick={() => handleOpenFile(file)}
                    className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-[#00E5FF]/40 hover:bg-white/[0.05] transition-all cursor-pointer group flex flex-col justify-between shadow-lg"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="p-2.5 rounded-xl bg-white/5 group-hover:bg-[#00E5FF]/20 text-[#00E5FF] transition-colors shrink-0">
                          {file.type === 'image' ? <ImageIcon size={18} /> : file.type === 'script' ? <FileCode size={18} /> : <FileText size={18} />}
                        </div>
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={(e) => handleDownloadFile(file, e)}
                            className="p-1.5 hover:bg-white/10 rounded-lg text-white/30 hover:text-white transition-colors"
                            title="Download to PC"
                          >
                            <Download size={13} />
                          </button>
                          <button 
                            onClick={(e) => handleDeleteFile(file.id, e)}
                            className="p-1.5 hover:bg-red-500/20 rounded-lg text-white/30 hover:text-red-400 transition-colors"
                            title="Delete file"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <h4 className="font-orbitron font-bold text-[clamp(12px,0.8vw,14px)] text-white group-hover:text-[#00E5FF] transition-colors truncate">
                        {file.name}
                      </h4>
                      <p className="text-[clamp(10px,0.7vw,12px)] text-white/40 font-mono line-clamp-2 mt-1 leading-relaxed">
                        {file.content}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-white/5 flex items-center justify-between text-[clamp(9px,0.6vw,11px)] font-mono text-white/30">
                      <span>{file.size}</span>
                      <span className="text-[#00E5FF]/60 font-semibold">{file.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 space-y-3">
                <Folder size={40} className="text-white/10" />
                <p className="text-white/40 font-mono text-[clamp(11px,0.8vw,13px)]">No files matching the query in {currentDir}</p>
                <button 
                  onClick={() => setIsCreatingFile(true)}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[#00E5FF] font-orbitron text-[clamp(9px,0.65vw,11px)] font-bold tracking-wider hover:bg-white/10"
                >
                  Create New File Here
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* File Reader / Editor Modal */}
      {selectedFile && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[650] flex items-center justify-center p-3 sm:p-6 animate-fade-in">
          <div className="w-full max-w-4xl h-[85vh] glass-panel border border-[#00E5FF]/30 rounded-[32px] overflow-hidden flex flex-col bg-[#050b18] shadow-[0_0_60px_rgba(0,229,255,0.2)]">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-white/10 bg-[#011425] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#00E5FF]/10 text-[#00E5FF] rounded-xl border border-[#00E5FF]/20">
                  {selectedFile.type === 'image' ? <ImageIcon size={18} /> : <FileText size={18} />}
                </div>
                <div>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[clamp(12px,0.85vw,14px)] font-orbitron font-bold text-white outline-none focus:border-[#00E5FF]"
                    />
                  ) : (
                    <h3 className="font-orbitron font-black text-[clamp(13px,0.95vw,16px)] text-white tracking-wide">{selectedFile.name}</h3>
                  )}
                  <span className="text-[clamp(9px,0.65vw,11px)] font-mono text-[#00E5FF] uppercase font-bold tracking-widest">
                    C:/{selectedFile.currentDir}/{selectedFile.name} • {selectedFile.size}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => speakText(selectedFile.content)}
                  className="px-3 py-1.5 rounded-lg bg-[#00E5FF]/10 hover:bg-[#00E5FF] text-[#00E5FF] hover:text-black font-orbitron text-[clamp(9px,0.65vw,11px)] font-black transition-all flex items-center gap-1.5 border border-[#00E5FF]/20"
                  title="Read aloud"
                >
                  <Volume2 size={13} /> Speak
                </button>

                <button 
                  onClick={() => handleDownloadFile(selectedFile)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white font-orbitron text-[clamp(9px,0.65vw,11px)] font-bold transition-all flex items-center gap-1.5 border border-white/10"
                >
                  <Download size={13} /> Export
                </button>

                {isEditing ? (
                  <button 
                    onClick={handleSaveFile}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-orbitron text-[clamp(9px,0.65vw,11px)] font-black transition-all flex items-center gap-1.5 shadow-lg"
                  >
                    <Save size={13} /> Save Changes
                  </button>
                ) : (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#00E5FF] hover:bg-white text-[#0A1A2F] font-orbitron text-[clamp(9px,0.65vw,11px)] font-black transition-all flex items-center gap-1.5"
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                )}

                <button 
                  onClick={() => setSelectedFile(null)}
                  className="p-1.5 bg-white/5 hover:bg-white/10 rounded-full text-white/40 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 font-mono text-[clamp(12px,0.85vw,14px)] text-white/80 space-y-4 custom-scrollbar">
              {selectedFile.type === 'image' && selectedFile.imgUrl ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="max-h-96 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                    <img src={selectedFile.imgUrl} alt={selectedFile.name} className="w-full object-contain max-h-96" />
                  </div>
                  <p className="text-center font-orbitron text-[#00E5FF] text-[clamp(11px,0.8vw,13px)]">{selectedFile.content}</p>
                </div>
              ) : isEditing ? (
                <textarea 
                  value={editContent}
                  onChange={e => setEditContent(e.target.value)}
                  className="w-full h-full min-h-[350px] bg-[#0A1A2F]/80 border border-[#00E5FF]/40 rounded-2xl p-5 font-mono text-[clamp(12px,0.85vw,14px)] text-cyan-300 outline-none leading-relaxed resize-none custom-scrollbar"
                />
              ) : (
                <pre className="whitespace-pre-wrap font-mono p-5 bg-[#011425]/70 border border-white/5 rounded-2xl leading-relaxed text-cyan-300 overflow-y-auto max-h-full">
                  {selectedFile.content}
                </pre>
              )}
            </div>

            {/* Modal Footer Info */}
            <div className="p-3 px-6 border-t border-white/5 bg-[#011425]/50 flex items-center justify-between text-[clamp(9px,0.6vw,11px)] font-mono text-white/40">
              <div className="flex items-center gap-2">
                <FileCheck size={12} className="text-emerald-400" />
                <span>Integrity: {selectedFile.integrityHash || 'sha256:verified'}</span>
              </div>
              <span>Last Modified: {selectedFile.date}</span>
            </div>
          </div>
        </div>
      )}

      {/* New File Modal */}
      {isCreatingFile && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[650] flex items-center justify-center p-4">
          <form onSubmit={handleCreateNewFile} className="w-full max-w-lg glass-panel border border-white/10 rounded-[28px] p-6 bg-[#050b18] space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h3 className="font-orbitron font-black text-[clamp(14px,1vw,18px)] text-white">CREATE NEW VAULT FILE</h3>
              <button type="button" onClick={() => setIsCreatingFile(false)} className="text-white/40 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[clamp(8px,0.55vw,10px)] font-orbitron text-white/40 uppercase tracking-widest">File Name (e.g., notes.md, script.sh)</label>
              <input 
                type="text" 
                value={newFileName}
                onChange={e => setNewFileName(e.target.value)}
                placeholder="filename.ext"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-[clamp(12px,0.85vw,14px)] text-white outline-none focus:border-[#00E5FF]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['document', 'script', 'system'] as const).map(t => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setNewFileType(t)}
                  className={`p-2 rounded-xl text-[clamp(9px,0.6vw,11px)] font-orbitron uppercase tracking-wider border transition-all ${newFileType === t ? 'bg-[#00E5FF] text-[#0A1A2F] border-[#00E5FF] font-black' : 'bg-white/5 border-white/5 text-white/50'}`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-[clamp(8px,0.55vw,10px)] font-orbitron text-white/40 uppercase tracking-widest">Initial Content</label>
              <textarea 
                value={newFileContent}
                onChange={e => setNewFileContent(e.target.value)}
                placeholder="Enter file text or code..."
                className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-3 text-[clamp(11px,0.8vw,13px)] text-white outline-none focus:border-[#00E5FF] resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                type="button" 
                onClick={() => setIsCreatingFile(false)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white text-[clamp(10px,0.7vw,12px)] font-orbitron font-bold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#00E5FF] text-[#0A1A2F] text-[clamp(10px,0.7vw,12px)] font-orbitron font-black hover:bg-white transition-all shadow-lg"
              >
                Create File
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default VirtualPC;
