import React from 'react';
import { Volume2, Sparkles, Lightbulb, MessageSquare, Bot, CheckCircle2, Loader2, Play } from 'lucide-react';
import { InterviewerPersona, InterviewMessage } from '../types';

interface AIInterviewerAvatarProps {
  persona: InterviewerPersona;
  latestMessage?: InterviewMessage;
  isSpeaking: boolean;
  isEvaluating: boolean;
  onRequestHint: () => void;
  onReplayAudio: () => void;
  hintLoading: boolean;
}

export const AIInterviewerAvatar: React.FC<AIInterviewerAvatarProps> = ({
  persona,
  latestMessage,
  isSpeaking,
  isEvaluating,
  onRequestHint,
  onReplayAudio,
  hintLoading,
}) => {
  return (
    <div className="bg-[#121214] rounded-2xl border border-zinc-800 p-4 shadow-xl relative overflow-hidden transition-all">
      {/* Background Accent cyan glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Interviewer Info */}
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <img
              src={persona.avatarUrl}
              alt={persona.name}
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-zinc-700 shadow-md"
            />
            {isSpeaking && (
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-400 border-2 border-[#121214]"></span>
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-zinc-100 text-base">
                {persona.name}
              </h3>
              <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400`}>
                {persona.style}
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-medium">
              {persona.title} at <span className="font-semibold text-zinc-200">{persona.company}</span>
            </p>

            {/* Audio Wave Visualizer or Status Badge */}
            <div className="flex items-center gap-2 mt-1.5">
              {isEvaluating ? (
                <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                  <span>Evaluating code logic & syntax...</span>
                </div>
              ) : isSpeaking ? (
                <div className="flex items-center gap-1 text-xs text-cyan-400 font-medium">
                  <Volume2 className="w-3.5 h-3.5 animate-bounce" />
                  <span className="flex items-center gap-0.5 h-3">
                    <span className="w-0.5 h-3 bg-cyan-400 animate-[bounce_1s_infinite_100ms]"></span>
                    <span className="w-0.5 h-2 bg-cyan-400 animate-[bounce_1s_infinite_200ms]"></span>
                    <span className="w-0.5 h-4 bg-cyan-400 animate-[bounce_1s_infinite_300ms]"></span>
                    <span className="w-0.5 h-1.5 bg-cyan-400 animate-[bounce_1s_infinite_400ms]"></span>
                  </span>
                  <span className="ml-1 text-[11px] font-mono">AI INTERVIEWER SPEAKING</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">Ready to Evaluate</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {latestMessage?.audioUrl && (
            <button
              onClick={onReplayAudio}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 text-zinc-200 text-xs font-medium hover:bg-zinc-700 transition-colors cursor-pointer"
              title="Replay Voice Response"
            >
              <Play className="w-3.5 h-3.5 fill-current text-cyan-400" />
              <span>Replay Voice</span>
            </button>
          )}

          <button
            onClick={onRequestHint}
            disabled={hintLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
          >
            {hintLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>Ask for Hint</span>
          </button>
        </div>
      </div>

      {/* Subtitle / Interrogator Dialogue Box */}
      {latestMessage && (
        <div className="mt-3.5 p-3 rounded-xl bg-[#1c1c1f] border border-zinc-800 text-zinc-200 text-xs leading-relaxed flex items-start gap-2.5">
          <MessageSquare className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold text-cyan-400 mr-1.5">
              {persona.name}:
            </span>
            <span className="text-zinc-200">"{latestMessage.text}"</span>
          </div>
        </div>
      )}
    </div>
  );
};
