import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  PhoneOff, 
  Activity, 
  Zap, 
  Mic, 
  MicOff, 
  Speaker, 
  Cpu, 
  ShieldCheck, 
  MessageSquare, 
  ImageIcon, 
  Code, 
  FolderOpen, 
  Sparkles, 
  Send, 
  Volume2, 
  VolumeX,
  CheckCircle2,
  Terminal,
  Radio,
  Search,
  Laptop,
  Globe,
  RefreshCw,
  Eye,
  Bookmark
} from 'lucide-react';
import { Persona, OSMode } from '../types';
import NeuralOrb, { HaiderVoiceState } from './NeuralOrb';
import { voiceConversationWithGemini } from '../services/geminiService';
import { neuralMemory } from '../services/neuralMemoryService';

interface LiveVoiceProps {
  persona: Persona;
  onNavigate?: (mode: OSMode) => void;
  onCommand?: (cmd: string) => void;
  onClose?: () => void;
}

interface VoiceTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  time: string;
  actionDesc?: string;
}

type SupportedLanguage = 'ur-PK' | 'en-US' | 'hi-IN';

const LiveVoice: React.FC<LiveVoiceProps> = ({ persona, onNavigate, onCommand, onClose }) => {
  const [status, setStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking' | 'error'>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isContinuous, setIsContinuous] = useState(true);
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>(() => {
    return (localStorage.getItem('hyder_voice_lang') as SupportedLanguage) || 'ur-PK';
  });

  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState<string>(
    selectedLang === 'ur-PK' 
      ? 'Awaaz uplink tayyar hai. Kahiye, main sun raha hoon...' 
      : 'Voice uplink online. Speak any question or command...'
  );
  const [isSpeakingOut, setIsSpeakingOut] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [frequencyBars, setFrequencyBars] = useState<number[]>(new Array(16).fill(15));
  const [orbSize, setOrbSize] = useState<number>(230);
  const [dialogueHistory, setDialogueHistory] = useState<VoiceTurn[]>([
    {
      id: 'init-1',
      role: 'assistant',
      text: selectedLang === 'ur-PK' 
        ? 'Assalam-o-Alaikum Architect! Hyder OS voice assistant hazir hai.' 
        : 'Neural Voice Uplink active. Standing by for directives.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);

  // Refs for audio and recognition lifecycle without React re-render thrashing
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef<boolean>(false);
  const shouldRestartRef = useRef<boolean>(true);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastAudioUpdateRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);
  const isProcessingUtteranceRef = useRef<boolean>(false);

  // Resize handler for responsive orb
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w < 640) setOrbSize(Math.min(180, w * 0.44));
      else if (h < 750) setOrbSize(200);
      else setOrbSize(230);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Compute voice state for Haider face orb
  const haiderVoiceState: HaiderVoiceState = React.useMemo(() => {
    if (status === 'error') return 'error';
    if (isMuted) return 'idle';
    if (status === 'thinking') return 'thinking';
    if (status === 'speaking' || isSpeakingOut) return 'speaking';
    if (status === 'listening') return 'listening';
    return 'idle';
  }, [status, isMuted, isSpeakingOut]);

  // Save selected language
  const handleLanguageChange = (lang: SupportedLanguage) => {
    setSelectedLang(lang);
    localStorage.setItem('hyder_voice_lang', lang);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = lang;
        // restart recognition with new language
        restartRecognition();
      } catch (e) {}
    }
  };

  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Preload and cache speech synthesis voices across browser engines
  const refreshVoices = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const v = window.speechSynthesis.getVoices();
    if (v && v.length > 0) {
      setAvailableVoices(v);
      voicesRef.current = v;
    }
  }, []);

  useEffect(() => {
    refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
      // Periodic fallback for Chrome which sometimes delays onvoiceschanged
      const t = setTimeout(refreshVoices, 800);
      return () => {
        clearTimeout(t);
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, [refreshVoices]);

  // High-performance, cross-platform Text to Speech with Roman Urdu and script detection
  const speakVerbal = useCallback((textToSpeak: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn('SpeechSynthesis API not supported in this environment');
      return;
    }

    // Temporarily pause speech recognition while assistant speaks to prevent mic feedback loops
    if (recognitionRef.current && isListeningRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
    }

    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (e) {}

    setIsSpeakingOut(true);
    setStatus('speaking');

    const cleanText = textToSpeak
      .replace(/[*#_`~>]/g, '')
      .replace(/https?:\/\/\S+/g, 'link')
      .replace(/[\{\}\[\]\(\)]/g, ' ')
      .trim();

    if (!cleanText) {
      setIsSpeakingOut(false);
      setStatus('listening');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.02;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const voices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
    const hasUrduArabicScript = /[\u0600-\u06FF]/.test(cleanText);

    let chosenVoice: SpeechSynthesisVoice | undefined;

    if (hasUrduArabicScript) {
      // Urdu / Arabic unicode script text
      chosenVoice = 
        voices.find(v => v.lang.startsWith('ur')) ||
        voices.find(v => v.lang.startsWith('ar')) ||
        voices.find(v => v.lang.startsWith('hi')) ||
        voices[0];
      utterance.lang = chosenVoice ? chosenVoice.lang : 'ur-PK';
    } else {
      // Roman Urdu (written in Latin alphabet) or English
      // Natural Indo-Aryan English voices (en-IN) pronounce Roman Urdu phonetics exceptionally well!
      chosenVoice = 
        voices.find(v => v.lang.includes('IN') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Microsoft'))) ||
        voices.find(v => v.lang.includes('IN')) ||
        voices.find(v => (v.name.includes('Natural') || v.name.includes('Google')) && (v.lang.startsWith('en'))) ||
        voices.find(v => v.lang.startsWith('en')) ||
        voices[0];
      utterance.lang = chosenVoice ? chosenVoice.lang : 'en-US';
    }

    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.onstart = () => {
      if (isMountedRef.current) {
        setIsSpeakingOut(true);
        setStatus('speaking');
      }
    };

    utterance.onend = () => {
      if (isMountedRef.current) {
        setIsSpeakingOut(false);
        setStatus('listening');
        // Resume speech recognition automatically after speaking finishes
        if (shouldRestartRef.current && !isMuted && recognitionRef.current) {
          try {
            recognitionRef.current.start();
          } catch (e) {}
        }
      }
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis utterance event:', e);
      if (isMountedRef.current) {
        setIsSpeakingOut(false);
        setStatus('listening');
        if (shouldRestartRef.current && !isMuted && recognitionRef.current) {
          try {
            recognitionRef.current.start();
          } catch (e) {}
        }
      }
    };

    // Stagger slightly (35ms) to guarantee Chrome does not cancel the utterance synchronously
    setTimeout(() => {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.error('Speech synthesis speak execution failed:', err);
        setIsSpeakingOut(false);
        setStatus('listening');
      }
    }, 35);
  }, [isMuted]);

  // Execute or Converse with Gemini
  const handleUserSpeech = useCallback(async (spokenText: string) => {
    const clean = spokenText.trim();
    if (!clean || isProcessingUtteranceRef.current) return;

    isProcessingUtteranceRef.current = true;
    setStatus('thinking');
    setTranscript(clean);
    setInterimTranscript('');

    const lower = clean.toLowerCase();
    let navTarget: OSMode | null = null;
    let immediateFeedback = '';

    // Direct OS Navigation Routing
    if (lower.includes('commander') || lower.includes('desktop') || lower.includes('powershell') || lower.includes('vscode')) {
      navTarget = OSMode.DESKTOP_COMMANDER;
      immediateFeedback = selectedLang === 'ur-PK' 
        ? 'Desktop Commander local bridge open kar raha hoon.' 
        : 'Launching Desktop Commander local execution agent.';
    } else if (lower.includes('terminal') || lower.includes('chat')) {
      navTarget = OSMode.TERMINAL;
      immediateFeedback = selectedLang === 'ur-PK'
        ? 'Cognitive Terminal khol raha hoon.'
        : 'Opening Cognitive Neural Terminal.';
    } else if (lower.includes('screen') || lower.includes('camera') || lower.includes('vision') || lower.includes('guide me')) {
      navTarget = OSMode.SCREEN_INTELLIGENCE;
      immediateFeedback = selectedLang === 'ur-PK'
        ? 'Screen Intelligence & Visual Guidance active kar raha hoon.'
        : 'Accessing Screen Intelligence and Visual Perception.';
    } else if (lower.includes('security') || lower.includes('shield') || lower.includes('hacker') || lower.includes('audit')) {
      navTarget = OSMode.SECURITY_SHIELD;
      immediateFeedback = selectedLang === 'ur-PK'
        ? 'Security & Hardening Shield panel khol raha hoon.'
        : 'Opening Cyber Defense & Hardening Shield.';
    } else if (lower.includes('memory') || lower.includes('yaad') || lower.includes('reminder')) {
      navTarget = OSMode.NEURAL_MEMORY;
      immediateFeedback = selectedLang === 'ur-PK'
        ? 'Neural Memory Bank access kar raha hoon.'
        : 'Opening Neural Memory & Knowledge Vault.';
    } else if (lower.includes('skill') || lower.includes('research')) {
      navTarget = OSMode.SKILL_INTELLIGENCE;
      immediateFeedback = selectedLang === 'ur-PK'
        ? 'Skill Intelligence Registry open kar raha hoon.'
        : 'Opening Autonomous Skill Registry.';
    } else if (lower.includes('file') || lower.includes('folder') || lower.includes('drive')) {
      navTarget = OSMode.PC_FILES;
      immediateFeedback = selectedLang === 'ur-PK'
        ? 'Virtual PC Filesystem khol raha hoon.'
        : 'Opening Virtual PC Filesystem.';
    } else if (lower.includes('image') || lower.includes('forge') || lower.includes('art')) {
      navTarget = OSMode.IMAGE_FORGE;
      immediateFeedback = selectedLang === 'ur-PK'
        ? 'Neural Image Forge khol raha hoon.'
        : 'Opening Neural Image Studio.';
    } else if (lower.includes('code') || lower.includes('editor')) {
      navTarget = OSMode.CODE_MIRROR;
      immediateFeedback = selectedLang === 'ur-PK'
        ? 'Code Mirror Studio open kar raha hoon.'
        : 'Launching Synaptic Code Studio.';
    } else if (lower.includes('setting') || lower.includes('config')) {
      navTarget = OSMode.SETTINGS;
      immediateFeedback = selectedLang === 'ur-PK'
        ? 'System Settings khol raha hoon.'
        : 'Entering System Settings.';
    }

    // Add user turn to dialogue log
    const userTurn: VoiceTurn = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: clean,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setDialogueHistory(prev => [userTurn, ...prev.slice(0, 9)]);
    onCommand?.(clean);

    // If it's a navigational command, execute directly
    if (navTarget) {
      setAiResponse(immediateFeedback);
      speakVerbal(immediateFeedback);

      const aiTurn: VoiceTurn = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: immediateFeedback,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionDesc: `Navigated to ${navTarget}`
      };
      setDialogueHistory(prev => [aiTurn, ...prev.slice(0, 9)]);

      setTimeout(() => {
        if (onNavigate && navTarget) {
          onNavigate(navTarget);
        }
      }, 900);
      isProcessingUtteranceRef.current = false;
      return;
    }

    // Otherwise: Real Conversational Gemini Generation (Urdu/Roman Urdu/English)
    try {
      const historyContext = dialogueHistory.slice(0, 6).map(d => ({
        role: d.role,
        text: d.text
      }));

      const responseText = await voiceConversationWithGemini(
        clean,
        persona.systemInstruction,
        historyContext
      );

      setAiResponse(responseText);
      speakVerbal(responseText);

      const aiTurn: VoiceTurn = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: responseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setDialogueHistory(prev => [aiTurn, ...prev.slice(0, 9)]);
    } catch (err: any) {
      console.error('Voice conversation error:', err);
      const fallback = selectedLang === 'ur-PK'
        ? 'Aapki baat samajh gaya hoon. Kahiye agla directive kya hai?'
        : 'Acknowledged directive. What is the next task?';
      setAiResponse(fallback);
      speakVerbal(fallback);
    } finally {
      isProcessingUtteranceRef.current = false;
    }
  }, [dialogueHistory, onCommand, onNavigate, persona.systemInstruction, selectedLang, speakVerbal]);

  // Restart speech recognition safely
  const restartRecognition = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.abort();
    } catch (e) {}
    setTimeout(() => {
      if (shouldRestartRef.current && !isMuted && isMountedRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {}
      }
    }, 150);
  }, [isMuted]);

  // Initialize Speech Recognition
  const initSpeechRecognition = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('SpeechRecognition API not available in this browser');
      setStatus('idle');
      return;
    }

    try {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }

      const rec = new SpeechRecognition();
      rec.continuous = isContinuous;
      rec.interimResults = true;
      rec.lang = selectedLang;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        isListeningRef.current = true;
        if (status !== 'speaking' && status !== 'thinking') {
          setStatus('listening');
        }
      };

      rec.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            final += item[0].transcript;
          } else {
            interim += item[0].transcript;
          }
        }

        if (interim) {
          setInterimTranscript(interim);
        }

        if (final && final.trim()) {
          setInterimTranscript('');
          handleUserSpeech(final);
        }
      };

      rec.onerror = (e: any) => {
        console.warn('SpeechRecognition event status:', e.error);
        if (e.error === 'not-allowed') {
          setStatus('error');
          shouldRestartRef.current = false;
        } else if (e.error === 'no-speech') {
          // Normal silence, keep listening
        }
      };

      rec.onend = () => {
        isListeningRef.current = false;
        if (shouldRestartRef.current && !isMuted && isMountedRef.current && isContinuous) {
          setTimeout(() => {
            if (shouldRestartRef.current && !isMuted && isMountedRef.current && !isListeningRef.current) {
              try {
                rec.start();
              } catch (e) {}
            }
          }, 300);
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err) {
      console.warn('Web Speech initialization caught:', err);
    }
  }, [handleUserSpeech, isContinuous, isMuted, selectedLang, status]);

  // Audio Spectrum & Decibel Visualizer (Throttled for zero UI lag)
  const setupAudioAnalyzer = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateLoop = (timeNow: number) => {
        if (!isMountedRef.current) return;

        // THROTTLE: Update React state at max ~12fps (every 85ms) to prevent UI frame freezing
        if (timeNow - lastAudioUpdateRef.current > 85) {
          lastAudioUpdateRef.current = timeNow;
          analyser.getByteFrequencyData(dataArray);

          let sum = 0;
          const bars: number[] = [];
          const step = Math.max(1, Math.floor(bufferLength / 16));

          for (let i = 0; i < 16; i++) {
            const val = dataArray[i * step] || 0;
            bars.push(Math.max(10, Math.min(100, Math.round((val / 255) * 100))));
            sum += val;
          }

          const avg = Math.round((sum / bufferLength / 255) * 100);
          setAudioLevel(avg);
          setFrequencyBars(bars);
        }

        animFrameRef.current = requestAnimationFrame(updateLoop);
      };

      animFrameRef.current = requestAnimationFrame(updateLoop);
    } catch (e) {
      console.warn('Microphone stream analyzer notice:', e);
      // Gentle synthetic oscillation if mic is blocked or in sandbox
      const synthTimer = setInterval(() => {
        if (!isMountedRef.current) {
          clearInterval(synthTimer);
          return;
        }
        setFrequencyBars(prev => prev.map(() => Math.floor(12 + Math.random() * 30)));
      }, 150);
    }
  }, []);

  // Lifecycle Initialization
  useEffect(() => {
    isMountedRef.current = true;
    shouldRestartRef.current = true;

    setupAudioAnalyzer();
    initSpeechRecognition();

    return () => {
      isMountedRef.current = false;
      shouldRestartRef.current = false;

      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        try { audioContextRef.current.close(); } catch (e) {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [initSpeechRecognition, setupAudioAnalyzer]);

  // Toggle Mute
  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (nextMuted) {
      shouldRestartRef.current = false;
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setStatus('idle');
    } else {
      shouldRestartRef.current = true;
      initSpeechRecognition();
    }
  };

  // Manual Trigger to Speak
  const handlePushToTalk = () => {
    if (isMuted) {
      setIsMuted(false);
    }
    shouldRestartRef.current = true;
    initSpeechRecognition();
  };

  // Text Submission
  const handleTextSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!textInput.trim()) return;
    handleUserSpeech(textInput);
    setTextInput('');
  };

  // Conversational & Directive Prompts (Roman Urdu & English)
  const quickDirectives = [
    { label: 'Kaise ho yar?', cmd: 'Kaise ho yar? Haal chaal batao', desc: 'Friendly Chat', lang: 'ur' },
    { label: 'System status batao', cmd: 'System status aur health report batao', desc: 'Diagnostics', lang: 'ur' },
    { label: 'Desktop Commander', cmd: 'open desktop commander', desc: 'Windows Bridge', lang: 'en' },
    { label: 'Screen Intelligence', cmd: 'open screen intelligence', desc: 'Visual Vision', lang: 'en' },
    { label: 'Security Shield', cmd: 'open security shield and check posture', desc: 'Cyber Audit', lang: 'en' },
    { label: 'Ek dilchasp bat sunao', cmd: 'Ek bohot dilchasp technology fact sunao', desc: 'AI Fact', lang: 'ur' },
    { label: 'Terminal Uplink', cmd: 'open cognitive terminal', desc: 'Synaptic Chat', lang: 'en' },
    { label: 'Neural Memory', cmd: 'open neural memory vault', desc: 'Recall Bank', lang: 'en' },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between p-3 sm:p-5 lg:p-6 relative overflow-y-auto custom-scrollbar bg-black/60 min-h-0 select-none">
      {/* Background Matrix Pattern */}
      <div className="absolute inset-0 opacity-[0.03] bg-[size:32px_32px] bg-[linear-gradient(to_right,#00e5ff_1px,transparent_1px),linear-gradient(to_bottom,#00e5ff_1px,transparent_1px)] pointer-events-none"></div>

      {/* Top Header & Status Controls */}
      <div className="w-full flex items-center justify-between z-10 shrink-0 pb-3 border-b border-white/10 gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#00E5FF]/15 border border-[#00E5FF]/40 flex items-center justify-center text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.25)] shrink-0">
            <Radio size={18} className="animate-pulse" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-orbitron font-black text-[clamp(11px,0.85vw,14px)] tracking-[0.18em] text-white">
                HAIDER VOICE CORE
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[clamp(7px,0.5vw,9px)] font-mono font-bold uppercase tracking-wider ${
                isMuted 
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40' 
                  : status === 'speaking'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 animate-pulse'
                  : status === 'thinking'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                  : 'bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30 animate-pulse'
              }`}>
                {isMuted ? 'MIC MUTED' : status === 'speaking' ? 'SPEAKING ANSWER' : status === 'thinking' ? 'THINKING' : 'LISTENING ACTIVE'}
              </span>
            </div>
            <span className="text-[clamp(8px,0.55vw,10px)] font-mono text-white/40 tracking-widest uppercase">
              COGNITIVE NODE: {persona.name} // LATENCY: 12MS
            </span>
          </div>
        </div>

        {/* Top Action Pills: Language Toggle + Mic Mute + Terminate */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Language Selector Pill */}
          <div className="flex items-center rounded-xl bg-white/5 border border-white/10 p-0.5 text-[clamp(8px,0.55vw,10px)] font-mono">
            <button
              onClick={() => handleLanguageChange('ur-PK')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 font-bold ${
                selectedLang === 'ur-PK'
                  ? 'bg-[#00E5FF] text-[#0A1A2F] shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
              title="اردو اور رومن اردو سنیں"
            >
              <span>🇵🇰 اردو / Roman</span>
            </button>
            <button
              onClick={() => handleLanguageChange('en-US')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 font-bold ${
                selectedLang === 'en-US'
                  ? 'bg-[#00E5FF] text-[#0A1A2F] shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
              title="Listen in English"
            >
              <span>🌐 English</span>
            </button>
          </div>

          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className={`p-2 sm:px-3 sm:py-1.5 rounded-xl border transition-all flex items-center gap-1.5 text-[clamp(8px,0.55vw,10px)] font-orbitron font-bold uppercase tracking-wider ${
              isMuted 
                ? 'bg-red-500/20 border-red-500/50 text-red-400' 
                : 'bg-white/5 border-white/10 hover:border-[#00E5FF]/40 text-white/80'
            }`}
            title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
          >
            {isMuted ? <MicOff size={14} /> : <Mic size={14} className="text-[#00E5FF]" />}
            <span className="hidden sm:inline">{isMuted ? 'UNMUTE' : 'MIC ON'}</span>
          </button>

          {/* Test Audio / Check Awaaz Button */}
          <button
            onClick={() => {
              speakVerbal(
                selectedLang === 'ur-PK'
                  ? 'Assalam-o-Alaikum! Hyder OS audio test kamyab hai. Main bilkul bol raha hoon.'
                  : 'Audio system verification complete. Neural voice synthesis active.'
              );
            }}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl border border-[#2ED8C3]/30 bg-[#2ED8C3]/10 hover:bg-[#2ED8C3]/20 text-[#2ED8C3] hover:text-white transition-all flex items-center gap-1.5 text-[clamp(8px,0.55vw,10px)] font-orbitron font-bold uppercase tracking-wider"
            title="Check speaker and audio output"
          >
            <Volume2 size={14} className={isSpeakingOut ? 'animate-bounce' : ''} />
            <span className="hidden sm:inline">AWAAZ TEST</span>
          </button>

          {/* Terminate Close Button */}
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500 border border-red-500/40 text-red-200 hover:text-white font-orbitron text-[clamp(8px,0.55vw,10px)] font-black tracking-widest uppercase transition-all"
            title="Close voice interface"
          >
            <PhoneOff size={13} />
            <span className="hidden md:inline">CLOSE</span>
          </button>
        </div>
      </div>

      {/* Main Core Section: Orb + Waveform + Live Dialogues */}
      <div className="my-auto py-2 flex flex-col items-center justify-center w-full max-w-4xl mx-auto space-y-3 sm:space-y-4">
        
        {/* Haider Solid White Orb Visualizer */}
        <div className="relative flex flex-col items-center justify-center">
          <NeuralOrb 
            size={orbSize}
            state={haiderVoiceState}
            audioLevel={isMuted ? 0 : audioLevel}
          />

          {/* Audio Waveform Spectrum Equalizer Bars */}
          <div className="mt-3 flex items-center gap-1 sm:gap-1.5 px-4 py-1.5 rounded-full bg-black/70 border border-white/10 backdrop-blur-md shadow-xl">
            <span className={`w-2 h-2 rounded-full ${isMuted ? 'bg-red-500' : 'bg-[#00E5FF] animate-pulse'}`}></span>
            
            {/* 16 Throttled Frequency Equalizer Bars */}
            <div className="flex items-center gap-0.5 sm:gap-1 h-4 px-1.5">
              {frequencyBars.map((bar, i) => (
                <div
                  key={i}
                  className="w-1 bg-gradient-to-t from-[#00E5FF] to-[#2ED8C3] rounded-full transition-all duration-100"
                  style={{
                    height: isMuted ? '3px' : `${Math.max(3, Math.round(bar * 0.16))}px`,
                    opacity: isMuted ? 0.3 : 0.4 + (bar / 100) * 0.6
                  }}
                />
              ))}
            </div>

            <span className="text-[clamp(8px,0.55vw,10px)] font-mono text-white/70 uppercase tracking-wider pl-1">
              {isMuted ? 'MUTED' : `${audioLevel} dB`}
            </span>
          </div>
        </div>

        {/* Live Spoken Speech & AI Subtitle Card */}
        <div className="w-full max-w-2xl bg-white/[0.03] border border-white/10 rounded-[22px] sm:rounded-[28px] p-4 sm:p-5 backdrop-blur-xl shadow-2xl flex flex-col gap-3 text-center">
          
          {/* Header Status Bar inside Dialogue Box */}
          <div className="flex items-center justify-between text-[clamp(7.5px,0.5vw,9px)] font-mono text-white/40 tracking-widest uppercase">
            <span className="flex items-center gap-1.5 text-[#00E5FF]">
              <Sparkles size={11} className={status === 'thinking' ? 'animate-spin' : ''} />
              <span>
                {selectedLang === 'ur-PK' ? 'URDU_SYNAPSE_VOICE_UPLINK' : 'ENGLISH_SYNAPSE_VOICE_UPLINK'}
              </span>
            </span>
            <span className="text-white/60">
              {status === 'thinking' 
                ? 'PROCESSING RESPONSE...' 
                : isSpeakingOut 
                ? 'VOCALIZING...' 
                : 'READY TO LISTEN'}
            </span>
          </div>

          {/* User Spoken Transcript Area */}
          <div className="min-h-[44px] flex items-center justify-center px-2">
            {interimTranscript ? (
              <p className="text-[clamp(13px,1vw,17px)] text-[#00E5FF] font-medium tracking-wide animate-pulse">
                "{interimTranscript}..."
              </p>
            ) : transcript ? (
              <p className="text-[clamp(13px,1vw,17px)] text-white font-medium tracking-wide">
                "{transcript}"
              </p>
            ) : (
              <p className="text-[clamp(11px,0.8vw,13px)] text-white/40 font-mono italic">
                {selectedLang === 'ur-PK'
                  ? 'Kahiye (jaise: "Kaise ho yar?", "Desktop Commander kholo", "Security check karo")...'
                  : 'Speak naturally (e.g. "How are you?", "Open desktop commander", "Check security posture")...'}
              </p>
            )}
          </div>

          {/* AI Spoken Feedback Output Card */}
          {aiResponse && (
            <div className="p-3 rounded-2xl bg-white/5 border border-[#00E5FF]/25 flex items-start justify-between text-left gap-3">
              <div className="flex items-center gap-2 text-[#2ED8C3] shrink-0 mt-0.5">
                <Volume2 size={16} className={isSpeakingOut ? 'animate-bounce text-[#00E5FF]' : 'text-[#2ED8C3]'} />
                <span className="text-[clamp(8px,0.55vw,10px)] font-orbitron font-bold uppercase tracking-wider hidden sm:inline">
                  HAIDER
                </span>
              </div>
              <p className="text-[clamp(11px,0.78vw,13px)] text-white/90 font-medium flex-1 leading-relaxed">
                {aiResponse}
              </p>
              <button 
                onClick={() => speakVerbal(aiResponse)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors shrink-0"
                title="Repeat voice reply"
              >
                <Volume2 size={14} />
              </button>
            </div>
          )}

          {/* Instant Push-To-Talk Tap Button (for fast manual prompt) */}
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              onClick={handlePushToTalk}
              className={`px-4 py-1.5 rounded-full font-orbitron text-[clamp(8px,0.55vw,10px)] font-bold tracking-wider uppercase flex items-center gap-1.5 transition-all shadow-md ${
                status === 'listening'
                  ? 'bg-[#00E5FF] text-[#0A1A2F] hover:bg-white animate-pulse'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Mic size={13} />
              <span>{status === 'listening' ? 'MIC LISTENING NOW' : 'TAP TO SPEAK'}</span>
            </button>
            
            {isSpeakingOut && (
              <button
                onClick={() => {
                  window.speechSynthesis.cancel();
                  setIsSpeakingOut(false);
                  setStatus('listening');
                }}
                className="px-3 py-1.5 rounded-full bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 text-[clamp(8px,0.55vw,9.5px)] font-orbitron uppercase tracking-wider flex items-center gap-1"
              >
                <VolumeX size={12} /> STOP SPEECH
              </button>
            )}
          </div>
        </div>

        {/* Quick Vocal Directives Deck (Roman Urdu & English Tap Prompts) */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[clamp(8px,0.55vw,10px)] font-orbitron font-black text-white/40 tracking-[0.2em] uppercase">
              QUICK VOCAL DIRECTIVES & CHAT
            </span>
            <span className="text-[clamp(7px,0.5vw,9px)] font-mono text-[#00E5FF]/60 uppercase tracking-widest">
              TAP OR SPEAK
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
            {quickDirectives.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleUserSpeech(item.cmd)}
                className="group relative p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.07] border border-white/5 hover:border-[#00E5FF]/40 text-left transition-all flex flex-col justify-between active:scale-95 shadow-sm"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[clamp(7px,0.48vw,8.5px)] font-mono text-[#00E5FF]/70 uppercase">
                    {item.desc}
                  </span>
                  <span className="text-[clamp(6px,0.4vw,7.5px)] font-mono text-white/20 group-hover:text-[#00E5FF]/60 uppercase">
                    #{idx + 1}
                  </span>
                </div>
                <div className="font-orbitron font-bold text-[clamp(9px,0.65vw,11px)] text-white group-hover:text-[#00E5FF] transition-colors truncate">
                  {item.label}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Direct Text Transmission Bar */}
        <form 
          onSubmit={handleTextSubmit}
          className="w-full max-w-2xl flex items-center bg-white/[0.03] border border-white/10 focus-within:border-[#00E5FF]/50 rounded-full px-4 py-1.5 backdrop-blur-xl transition-all"
        >
          <Mic size={14} className="text-[#00E5FF]/60 mr-2 shrink-0" />
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={
              selectedLang === 'ur-PK'
                ? "Direct message type karein (e.g. 'Kaise ho yar', 'Desktop Commander kholo')..."
                : "Type message or directive (e.g. 'How are you', 'Open desktop commander')..."
            }
            className="bg-transparent border-none outline-none text-[clamp(10px,0.75vw,12px)] text-white placeholder:text-white/30 font-medium w-full"
          />
          <button
            type="submit"
            disabled={!textInput.trim()}
            className="ml-2 p-1.5 rounded-full bg-[#00E5FF] disabled:bg-white/10 text-[#0A1A2F] disabled:text-white/20 transition-all shrink-0"
          >
            <Send size={12} />
          </button>
        </form>
      </div>

      {/* Footer System Telemetry & Recents */}
      <div className="w-full border-t border-white/5 pt-2 mt-1 shrink-0">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[clamp(8px,0.55vw,9.5px)] font-mono text-white/40">
          <div className="flex items-center gap-4 flex-wrap justify-center sm:justify-start">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF]"></span>
              <span className="text-white/60">ENGINE: GEMINI_3.1_FLASH_LITE</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Activity size={12} className="text-[#2ED8C3]" />
              <span className="text-white/60">AUDIO: ZERO-LAG PCM ANALYZER</span>
            </div>
            <div className="hidden md:flex items-center gap-1.5">
              <Globe size={12} className="text-[#00E5FF]" />
              <span>LANG: {selectedLang === 'ur-PK' ? 'URDU / ROMAN' : 'ENGLISH'}</span>
            </div>
          </div>

          {/* Last Executed Directive */}
          {dialogueHistory.length > 0 && (
            <div className="flex items-center gap-2 bg-white/5 px-3 py-0.5 rounded-full border border-white/5">
              <CheckCircle2 size={11} className="text-[#2ED8C3] shrink-0" />
              <span className="text-white/60 truncate max-w-[280px]">
                {dialogueHistory[0].role === 'user' ? 'USER:' : 'HAIDER:'} {dialogueHistory[0].text}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveVoice;
