import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Sparkles, AlertCircle, Volume2, Loader2, CheckCircle2, MessageSquareText } from 'lucide-react';
import { SpeechAnalysis } from '../types';

interface VoiceRecorderProps {
  onSendTranscript: (transcript: string) => Promise<void>;
  isAnalyzing: boolean;
  latestSpeechAnalysis?: SpeechAnalysis;
  onMicStateChange?: (active: boolean) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onSendTranscript,
  isAnalyzing,
  latestSpeechAnalysis,
  onMicStateChange,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [micSupported, setMicSupported] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0);
  const recognitionRef = useRef<any>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    // Check SpeechRecognition support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let currentTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript + ' ';
      }
      setTranscript(currentTranscript.trim());
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setIsRecording(false);
        if (onMicStateChange) onMicStateChange(false);
      }
    };

    recognition.onend = () => {
      if (isRecording) {
        try {
          recognition.start();
        } catch {
          setIsRecording(false);
          if (onMicStateChange) onMicStateChange(false);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) return;

    if (isRecording) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsRecording(false);
      if (onMicStateChange) onMicStateChange(false);
      setAudioLevel(0);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
        if (onMicStateChange) onMicStateChange(true);
        simulateAudioWave();
      } catch (err) {
        console.error('Failed to start mic:', err);
      }
    }
  };

  const simulateAudioWave = () => {
    const updateWave = () => {
      setAudioLevel(Math.floor(Math.random() * 80) + 20);
      animFrameRef.current = requestAnimationFrame(updateWave);
    };
    animFrameRef.current = requestAnimationFrame(updateWave);
  };

  useEffect(() => {
    if (!isRecording && animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
  }, [isRecording]);

  const handleSubmit = async () => {
    if (!transcript.trim()) return;
    if (isRecording) {
      toggleRecording();
    }
    const textToSend = transcript;
    await onSendTranscript(textToSend);
    setTranscript('');
  };

  return (
    <div className="bg-[#121214] rounded-2xl border border-zinc-800 p-4 shadow-xl flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-semibold text-zinc-100 text-xs">
              Candidate Voice Explanation
            </h4>
            <p className="text-[11px] text-zinc-400">
              Speak your algorithm approach out loud for real-time clarity evaluation
            </p>
          </div>
        </div>

        {/* Mic Toggle Button */}
        {micSupported ? (
          <button
            onClick={toggleRecording}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-semibold text-xs transition-all cursor-pointer ${
              isRecording
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20 animate-pulse'
                : 'bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold uppercase text-[11px] tracking-wider shadow-[0_0_12px_rgba(34,211,238,0.3)]'
            }`}
          >
            {isRecording ? (
              <>
                <MicOff className="w-3.5 h-3.5" />
                <span>Stop Recording</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5" />
                <span>Start Speaking</span>
              </>
            )}
          </button>
        ) : (
          <div className="flex items-center gap-1 text-[11px] text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Browser mic API disabled. Type response below.</span>
          </div>
        )}
      </div>

      {/* Recording Waveform Bar */}
      {isRecording && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          <span className="text-xs font-semibold text-rose-300">
            Listening... Speak clearly into your microphone
          </span>
          <div className="flex-1 flex items-center justify-end gap-1 h-4">
            {[...Array(12)].map((_, i) => (
              <span
                key={i}
                className="w-1 bg-cyan-400 rounded-full transition-all duration-75 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                style={{
                  height: `${Math.max(4, (audioLevel * (i % 3 === 0 ? 0.9 : 0.5)) % 16)}px`,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Transcript Input / Display Box */}
      <div className="relative">
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder={
            isRecording
              ? 'Transcribing your voice in real-time...'
              : 'Click "Start Speaking" or type your spoken algorithm explanation, complexity logic, or candidate thoughts here...'
          }
          className="w-full h-20 p-3 rounded-xl border border-zinc-800 bg-[#09090b] text-zinc-100 placeholder-zinc-500 text-xs focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none resize-none transition-all font-sans"
        />

        {transcript && (
          <button
            onClick={() => setTranscript('')}
            className="absolute top-2 right-2 text-[10px] text-zinc-400 hover:text-zinc-200 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex items-center justify-between">
        <div className="text-[11px] text-zinc-500 flex items-center gap-1 font-mono">
          <MessageSquareText className="w-3.5 h-3.5 text-zinc-500" />
          <span>Speech is analyzed for clarity, confidence, & technical concepts</span>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!transcript.trim() || isAnalyzing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold uppercase text-[11px] tracking-wider shadow-[0_0_12px_rgba(34,211,238,0.3)] disabled:opacity-40 transition-all cursor-pointer"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing Speech...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Submit Explanation</span>
            </>
          )}
        </button>
      </div>

      {/* Real-time Voice Analysis Card */}
      {latestSpeechAnalysis && (
        <div className="mt-2 p-3 rounded-xl bg-[#1c1c1f] border border-zinc-800 text-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-zinc-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Voice Response Analysis
            </span>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                Clarity: {latestSpeechAnalysis.clarityScore}%
              </span>
              <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/20">
                Confidence: {latestSpeechAnalysis.confidenceScore}%
              </span>
            </div>
          </div>

          <p className="text-zinc-300 italic">
            "{latestSpeechAnalysis.feedback}"
          </p>

          <div className="flex flex-wrap gap-1.5 mt-1">
            {latestSpeechAnalysis.keyConceptsIdentified?.map((concept, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 font-medium text-[10px] border border-emerald-500/20 flex items-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                {concept}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
