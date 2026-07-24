import React from 'react';
import { Bot, Mic, Code2, Sparkles, BookOpen, UserCheck, Award, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { Question, InterviewerPersona } from '../types';
import { PERSONAS } from '../data/personas';

interface NavbarProps {
  currentQuestion: Question;
  currentPersona: InterviewerPersona;
  onSelectPersona: (persona: InterviewerPersona) => void;
  onOpenQuestionModal: () => void;
  onOpenReportModal: () => void;
  onResetSession: () => void;
  isAudioMuted: boolean;
  onToggleAudioMute: () => void;
  isMicActive: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentQuestion,
  currentPersona,
  onSelectPersona,
  onOpenQuestionModal,
  onOpenReportModal,
  onResetSession,
  isAudioMuted,
  onToggleAudioMute,
  isMicActive,
}) => {
  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'Easy':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Medium':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Hard':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-[#121214]/90 backdrop-blur-md px-4 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left Brand & Question Pill */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.25)]">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-zinc-100 tracking-wider text-sm uppercase flex items-center gap-2">
                Technical Assessment
                <span className="text-[10px] tracking-widest font-mono uppercase font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  Live Voice & Code
                </span>
              </span>
            </div>
          </div>

          <div className="h-5 w-px bg-zinc-800 hidden sm:block" />

          {/* Current Question Trigger Button */}
          <button
            onClick={onOpenQuestionModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-800 bg-[#09090b] hover:bg-zinc-800 text-zinc-300 text-xs font-medium transition-all group shadow-sm cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="max-w-[160px] sm:max-w-[220px] truncate font-semibold">
              {currentQuestion.title}
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${getDifficultyBadge(currentQuestion.difficulty)}`}>
              {currentQuestion.difficulty}
            </span>
          </button>
        </div>

        {/* Center & Right Controls */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end overflow-x-auto pb-1 md:pb-0">
          {/* Persona Switcher Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-[#09090b] hover:bg-zinc-800 text-xs text-zinc-300 transition-all cursor-pointer">
              <img
                src={currentPersona.avatarUrl}
                alt={currentPersona.name}
                className="w-4 h-4 rounded-full object-cover border border-zinc-700"
              />
              <span className="font-medium hidden sm:inline">{currentPersona.name}</span>
              <span className="text-[10px] text-zinc-500">({currentPersona.company})</span>
            </button>

            <div className="absolute right-0 top-full mt-1 w-64 bg-[#121214] rounded-xl border border-zinc-800 shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-150 z-50 p-1">
              <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-500 border-b border-zinc-800/80">
                Choose AI Interviewer
              </div>
              {PERSONAS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectPersona(p)}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                    currentPersona.id === p.id
                      ? 'bg-cyan-500/10 text-cyan-400 font-semibold border border-cyan-500/20'
                      : 'hover:bg-zinc-800/60 text-zinc-300'
                  }`}
                >
                  <img src={p.avatarUrl} alt={p.name} className="w-7 h-7 rounded-full object-cover border border-zinc-700" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate text-zinc-200">{p.name}</div>
                    <div className="text-[10px] text-zinc-500 truncate">{p.title} · {p.company}</div>
                  </div>
                  {currentPersona.id === p.id && <UserCheck className="w-4 h-4 text-cyan-400 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Audio Mute Toggle */}
          <button
            onClick={onToggleAudioMute}
            className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
              isAudioMuted
                ? 'border-zinc-800 bg-[#09090b] text-zinc-500'
                : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400'
            }`}
            title={isAudioMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Mic Active Indicator */}
          <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
            isMicActive
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 animate-pulse'
              : 'bg-[#09090b] border-zinc-800 text-zinc-400'
          }`}>
            <Mic className="w-3.5 h-3.5" />
            <span className="text-[11px] hidden sm:inline">{isMicActive ? 'Listening' : 'Mic Ready'}</span>
          </div>

          {/* Reset Session */}
          <button
            onClick={onResetSession}
            className="p-2 rounded-lg border border-zinc-800 bg-[#09090b] hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            title="Reset Session Code & Chat"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* View Interview Report */}
          <button
            onClick={onOpenReportModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold uppercase text-[11px] tracking-wider shadow-[0_0_12px_rgba(34,211,238,0.3)] transition-all cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Scorecard Report</span>
          </button>
        </div>
      </div>
    </header>
  );
};
