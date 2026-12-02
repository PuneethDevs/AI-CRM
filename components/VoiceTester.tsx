"use client";

import React, { useState, useEffect, useRef } from "react";
import Vapi from "@vapi-ai/web";
import { PhoneCall, PhoneOff, Loader2, X, Sparkles, Volume2 } from "lucide-react";

interface VoiceOption {
  id: string;
  name: string;
  tagline: string;
  premium?: boolean;
  gender: "female" | "male";
  pitch: number;
  rate: number;
  voicePattern: RegExp;
}

const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: "riya",
    name: "Riya",
    tagline: "Natural, conversational",
    premium: true,
    gender: "female",
    pitch: 1.28,
    rate: 1.0,
    voicePattern: /zira|jenny|aria|ava|samantha|female/i,
  },
  {
    id: "skylar",
    name: "Skylar",
    tagline: "Warm, energetic",
    premium: true,
    gender: "female",
    pitch: 1.32,
    rate: 1.04,
    voicePattern: /jenny|aria|samantha|victoria|zira|female/i,
  },
  {
    id: "emma",
    name: "Emma",
    tagline: "Crisp, professional",
    premium: false,
    gender: "female",
    pitch: 1.18,
    rate: 0.98,
    voicePattern: /emma|susan|karen|zira|female/i,
  },
  {
    id: "savannah",
    name: "Savannah",
    tagline: "Friendly, Southern charm",
    premium: false,
    gender: "female",
    pitch: 1.22,
    rate: 0.96,
    voicePattern: /ava|samantha|zira|female/i,
  },
  {
    id: "sarah",
    name: "Sarah",
    tagline: "Calm, reassuring",
    premium: true,
    gender: "female",
    pitch: 1.15,
    rate: 0.97,
    voicePattern: /victoria|karen|zira|female/i,
  },
  {
    id: "chris",
    name: "Chris",
    tagline: "Confident, executive",
    premium: true,
    gender: "male",
    pitch: 0.92,
    rate: 1.0,
    voicePattern: /david|mark|george|daniel|male/i,
  },
];

/**
 * Procedural 3D-shaded rotating golden marbled globe on HTML5 Canvas.
 * Rotates continuously and pulses / accelerates smoothly when the AI is speaking.
 */
function GoldenGlobe({ isSpeaking, isActive }: { isSpeaking: boolean; isActive: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const speakingRef = useRef(isSpeaking);
  const activeRef = useRef(isActive);

  useEffect(() => {
    speakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 260;
    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    let animId = 0;
    let angle = 0;
    let pulse = 0;

    // Pre-generate deterministic swirling cloud/marble blobs for smooth 60fps rotation
    const blobs = Array.from({ length: 28 }, (_, i) => ({
      lat: ((i * 137.5) % 140) - 70,
      lon: (i * 53.7) % 360,
      rx: 26 + (i % 5) * 14,
      ry: 16 + (i % 4) * 11,
      rot: (i * 29) % 180,
      alpha: 0.08 + (i % 4) * 0.045,
      bright: i % 2 === 0,
    }));

    const render = () => {
      const speaking = speakingRef.current;
      const active = activeRef.current;

      angle += speaking ? 0.022 : active ? 0.011 : 0.0065;
      pulse += speaking ? 0.14 : 0.03;

      const cx = size / 2;
      const cy = size / 2;
      const baseRadius = 92;
      const speakScale = speaking ? 1 + Math.sin(pulse) * 0.035 : 1 + Math.sin(pulse * 0.5) * 0.008;
      const r = baseRadius * speakScale;

      ctx.clearRect(0, 0, size, size);

      // Outer warm atmospheric aura
      const aura = ctx.createRadialGradient(cx, cy, r * 0.65, cx, cy, r * 1.42);
      aura.addColorStop(0, speaking ? "rgba(242, 193, 78, 0.34)" : "rgba(227, 179, 65, 0.18)");
      aura.addColorStop(0.55, speaking ? "rgba(217, 150, 38, 0.12)" : "rgba(180, 125, 30, 0.06)");
      aura.addColorStop(1, "rgba(19, 17, 14, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.42, 0, Math.PI * 2);
      ctx.fill();

      // Clip to sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Base 3D sphere gradient (warm gold -> deep bronze shadow)
      const lightX = cx - r * 0.28 + Math.sin(angle * 0.7) * 6;
      const lightY = cy - r * 0.32;
      const baseGrad = ctx.createRadialGradient(lightX, lightY, r * 0.06, cx + r * 0.15, cy + r * 0.15, r * 1.15);
      baseGrad.addColorStop(0, "#FFF4C2");
      baseGrad.addColorStop(0.24, "#ECC55A");
      baseGrad.addColorStop(0.58, "#B8882D");
      baseGrad.addColorStop(0.86, "#5C4216");
      baseGrad.addColorStop(1, "#2A1E0B");
      ctx.fillStyle = baseGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Rotating marbled surface bands (fake 3D spherical projection)
      blobs.forEach((b) => {
        const lonRad = ((b.lon * Math.PI) / 180) + angle;
        const cosLon = Math.cos(lonRad);
        if (cosLon < -0.25) return; // back-face cull

        const latRad = (b.lat * Math.PI) / 180;
        const projX = cx + Math.sin(lonRad) * Math.cos(latRad) * r * 0.92;
        const projY = cy + Math.sin(latRad) * r * 0.85;
        const foreshorten = Math.max(0.15, cosLon);

        ctx.save();
        ctx.translate(projX, projY);
        ctx.rotate((b.rot * Math.PI) / 180 + Math.sin(angle) * 0.25);
        ctx.scale(foreshorten, 1);

        const blobGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, b.rx);
        if (b.bright) {
          blobGrad.addColorStop(0, `rgba(255, 236, 168, ${b.alpha * 1.4})`);
          blobGrad.addColorStop(1, "rgba(255, 236, 168, 0)");
        } else {
          blobGrad.addColorStop(0, `rgba(68, 46, 14, ${b.alpha * 1.6})`);
          blobGrad.addColorStop(1, "rgba(68, 46, 14, 0)");
        }
        ctx.fillStyle = blobGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Specular sun hotspot
      const spec = ctx.createRadialGradient(
        cx - r * 0.24,
        cy - r * 0.26,
        1,
        cx - r * 0.24,
        cy - r * 0.26,
        r * 0.45
      );
      spec.addColorStop(0, speaking ? "rgba(255, 252, 230, 0.78)" : "rgba(255, 248, 214, 0.6)");
      spec.addColorStop(0.4, "rgba(255, 224, 130, 0.18)");
      spec.addColorStop(1, "rgba(255, 224, 130, 0)");
      ctx.fillStyle = spec;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Inner rim shadow for 3D depth
      const rim = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
      rim.addColorStop(0, "rgba(0,0,0,0)");
      rim.addColorStop(0.85, "rgba(24, 18, 8, 0.35)");
      rim.addColorStop(1, "rgba(15, 11, 5, 0.78)");
      ctx.fillStyle = rim;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="relative flex items-center justify-center">
      <canvas
        ref={canvasRef}
        style={{ width: 240, height: 240 }}
        className="select-none pointer-events-none"
      />
      {isSpeaking && (
        <span className="absolute -bottom-1 inline-flex items-center gap-1.5 rounded-full bg-[#E3B341]/15 border border-[#E3B341]/40 px-2.5 py-0.5 text-[10px] font-semibold text-[#F2C14E]">
          <Volume2 className="w-3 h-3 animate-pulse" />
          Speaking...
        </span>
      )}
    </div>
  );
}

interface VoiceTesterProps {
  publicKey?: string;
  assistantId?: string;
  onClose?: () => void;
  embedded?: boolean;
}

export default function VoiceTester({
  publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || "",
  assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID || "",
  onClose,
  embedded = false,
}: VoiceTesterProps) {
  const [vapi, setVapi] = useState<Vapi | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>(VOICE_OPTIONS[0]);
  const [callStatus, setCallStatus] = useState<"idle" | "connecting" | "active">("idle");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [duration, setDuration] = useState(0);
  const [activeMessage, setActiveMessage] = useState<string>("");
  const [isSimulatedMode, setIsSimulatedMode] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Pre-load browser speech synthesis voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.getVoices();
    const handleVoices = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = handleVoices;
  }, []);

  // Initialize Vapi instance if client keys exist
  useEffect(() => {
    if (!publicKey) return;

    const vapiInstance = new Vapi(publicKey);
    setVapi(vapiInstance);

    vapiInstance.on("call-start", () => {
      setCallStatus("active");
      setDuration(0);
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    });

    vapiInstance.on("call-end", () => {
      setCallStatus("idle");
      setIsSpeaking(false);
      if (timerRef.current) clearInterval(timerRef.current);
    });

    vapiInstance.on("speech-start", () => setIsSpeaking(true));
    vapiInstance.on("speech-end", () => setIsSpeaking(false));

    vapiInstance.on("message", (msg: any) => {
      if (msg.type === "transcript" && msg.transcriptType === "partial") {
        setActiveMessage(msg.transcript);
      }
    });

    vapiInstance.on("error", (err: any) => {
      console.warn("Vapi connection note:", err);
      setCallStatus("idle");
      if (timerRef.current) clearInterval(timerRef.current);
    });

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      try {
        vapiInstance.stop();
      } catch (e) {}
    };
  }, [publicKey]);

  const speakWithSelectedVoice = (text: string, voiceOpt: VoiceOption = selectedVoice) => {
    setIsSpeaking(true);
    setActiveMessage(text);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = voiceOpt.pitch;
      utterance.rate = voiceOpt.rate;

      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => voiceOpt.voicePattern.test(v.name)) ||
        (voiceOpt.gender === "female"
          ? voices.find((v) => /zira|jenny|samantha|aria|female/i.test(v.name)) ||
            voices.find((v) => v.lang.startsWith("en-US") && !/david|mark|george/i.test(v.name))
          : voices.find((v) => /david|mark|george|male/i.test(v.name)));

      if (matched) {
        utterance.voice = matched;
      }

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setIsSpeaking(false), 2500);
    }
  };

  const handleStartCall = async () => {
    if (vapi && assistantId) {
      try {
        setCallStatus("connecting");
        await vapi.start(assistantId);
        return;
      } catch (err) {
        console.warn("Vapi connection note, starting interactive studio:", err);
      }
    }

    setIsSimulatedMode(true);
    setCallStatus("connecting");
    setTimeout(() => {
      setCallStatus("active");
      setDuration(0);
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);

      speakWithSelectedVoice(
        `Hi there! This is ${selectedVoice.name}, your VoXUSA AI receptionist. How can I help route your call or schedule a demo today?`,
        selectedVoice
      );
    }, 500);
  };

  const handleEndCall = () => {
    if (vapi) {
      try {
        vapi.stop();
      } catch (e) {}
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setCallStatus("idle");
    setIsSpeaking(false);
    setIsSimulatedMode(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleSelectVoice = (voice: VoiceOption) => {
    setSelectedVoice(voice);
    if (callStatus === "active" && isSimulatedMode) {
      speakWithSelectedVoice(
        `Switched to ${voice.name}. Hi! I'm ready to answer your calls and book appointments for VoXUSA.`,
        voice
      );
    }
  };

  const handleClose = () => {
    handleEndCall();
    if (onClose) onClose();
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div
      className={`relative w-full ${
        embedded ? "" : "max-w-4xl"
      } rounded-3xl bg-[#13110E] border border-[#2A241B] p-6 sm:p-9 shadow-2xl text-white overflow-hidden`}
    >
      {/* Subtle warm ambient radial glow behind the globe */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-96 w-96 rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, #E3B341 0%, transparent 70%)" }}
      />

      {/* Always-visible Close Button */}
      {onClose && (
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#221E18] hover:bg-[#322C23] border border-[#3A3227] text-neutral-300 hover:text-white flex items-center justify-center transition-colors"
          title="Close"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* ================= LEFT COLUMN: HEADING + TEST ME NOW BOX + CTA ================= */}
        <div className="md:col-span-6 space-y-5">
          {/* Eyebrow */}
          <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.18em] uppercase text-[#E3B341]">
            <span className="h-[2px] w-4 bg-[#E3B341]" />
            <span>YOUR AI</span>
          </div>

          {/* Heading & Subtitle */}
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.08]">
              Meet your
              <br />
              AI receptionist.
            </h2>
            <p className="text-sm text-[#B7B0A4] leading-relaxed">
              Choose a voice, then hear it answer your phone.
            </p>
          </div>

          {/* Dark Framed "TEST ME NOW" Interactive Card */}
          <div className="rounded-2xl bg-[#181511] border border-[#2B251D] p-4 space-y-3.5">
            {/* Inner Status / Transcript Display */}
            <div className="min-h-[108px] rounded-xl bg-[#110F0C] border border-[#241F18] p-3.5 flex flex-col justify-center">
              {callStatus === "idle" && (
                <div className="flex flex-col items-center justify-center text-center space-y-1.5 py-2">
                  <span className="text-xs font-extrabold tracking-[0.2em] uppercase text-[#E3B341]">
                    TEST ME NOW
                  </span>
                  <span className="text-[11px] text-[#8E867A]">
                    Click below or dial{" "}
                    <strong className="text-white font-mono">+1 (201) 899-3080</strong>
                  </span>
                </div>
              )}

              {callStatus === "connecting" && (
                <div className="flex flex-col items-center justify-center gap-2 py-2">
                  <Loader2 className="w-5 h-5 text-[#E3B341] animate-spin" />
                  <span className="text-xs font-semibold text-[#E3B341]">
                    Connecting to {selectedVoice.name}...
                  </span>
                </div>
              )}

              {callStatus === "active" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      {selectedVoice.name} Live
                    </span>
                    <span className="font-mono text-[#B7B0A4]">{formatDuration(duration)}</span>
                  </div>
                  <p className="text-xs text-[#EAE4D8] italic leading-snug line-clamp-3">
                    &ldquo;{activeMessage}&rdquo;
                  </p>
                  {isSimulatedMode && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        onClick={() =>
                          speakWithSelectedVoice(
                            "VoXUSA syncs every call summary, transcript, and booked demo directly to your CRM and Google Calendar."
                          )
                        }
                        className="px-2 py-1 rounded-lg bg-[#1D1914] hover:border-[#E3B341]/60 border border-[#2F281F] text-[10px] text-[#D7CFC2] truncate text-left transition-colors"
                      >
                        💬 &ldquo;How does sync work?&rdquo;
                      </button>
                      <button
                        onClick={() =>
                          speakWithSelectedVoice(
                            "Perfect! I have confirmed Friday at 2:00 PM EST and sent your calendar invite."
                          )
                        }
                        className="px-2 py-1 rounded-lg bg-[#1D1914] hover:border-[#E3B341]/60 border border-[#2F281F] text-[10px] text-[#D7CFC2] truncate text-left transition-colors"
                      >
                        💬 &ldquo;Book Friday 2 PM&rdquo;
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Gold Action Button ("Test me now" / "End test call") */}
            {callStatus === "active" ? (
              <button
                onClick={handleEndCall}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm transition-all shadow-lg"
              >
                <PhoneOff className="w-4 h-4" />
                <span>End test call</span>
              </button>
            ) : (
              <button
                onClick={handleStartCall}
                disabled={callStatus === "connecting"}
                className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl bg-[#E3B341] hover:bg-[#ECC356] text-[#14110D] font-bold text-sm transition-all shadow-lg shadow-[#E3B341]/20 disabled:opacity-60"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{callStatus === "connecting" ? "Connecting..." : "Test me now"}</span>
              </button>
            )}
          </div>
        </div>

        {/* ================= RIGHT COLUMN: ROTATING GLOBE + VOICE SELECTOR ================= */}
        <div className="md:col-span-6 flex flex-col items-center text-center space-y-4">
          {/* Rotating Golden Globe */}
          <GoldenGlobe isSpeaking={isSpeaking} isActive={callStatus === "active"} />

          {/* Active Voice Name & Tagline */}
          <div className="space-y-0.5">
            <h3 className="text-3xl font-extrabold tracking-tight text-white">
              {selectedVoice.name}
            </h3>
            <p className="text-xs text-[#9E9689] font-medium">{selectedVoice.tagline}</p>
          </div>

          {/* Voice Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {VOICE_OPTIONS.map((voice) => {
              const isSelected = selectedVoice.id === voice.id;
              return (
                <button
                  key={voice.id}
                  onClick={() => handleSelectVoice(voice)}
                  className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-[#E3B341] text-[#14110D] shadow-md shadow-[#E3B341]/25"
                      : "bg-[#1A1713] text-[#D7CFC2] border border-[#2C261E] hover:border-[#E3B341]/50 hover:text-white"
                  }`}
                >
                  <span>{voice.name}</span>
                  {voice.premium && (
                    <Sparkles
                      className={`w-3 h-3 ${isSelected ? "text-[#14110D]" : "text-[#E3B341]"}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Premium Note */}
          <p className="text-[11px] text-[#8E867A] flex items-center gap-1 pt-0.5">
            <span className="text-[#E3B341]">✦</span>
            <span>Premium voice, included with VoXUSA Pro</span>
          </p>
        </div>
      </div>
    </div>
  );
}
