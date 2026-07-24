import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { X, Award, CheckCircle2, AlertTriangle, Download, RotateCcw, Sparkles, Zap, MessageSquare, Code2, ArrowRight } from 'lucide-react';
import { InterviewSession } from '../types';

interface InterviewReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: InterviewSession;
  onRetry: () => void;
  onNextQuestion: () => void;
}

export const InterviewReportModal: React.FC<InterviewReportModalProps> = ({
  isOpen,
  onClose,
  session,
  onRetry,
  onNextQuestion,
}) => {
  useEffect(() => {
    if (isOpen) {
      const score = calculateOverallScore();
      if (score >= 70) {
        try {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {}
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const evalData = session.codeEvaluation;
  const speechData = session.messages.find((m) => m.speechAnalysis)?.speechAnalysis;

  const logicScore = evalData?.logicCorrectnessScore ?? 75;
  const qualityScore = evalData?.codeQualityScore ?? 80;
  const clarityScore = speechData?.clarityScore ?? 80;
  const timeOptimal = evalData?.timeComplexity?.isOptimal ? 95 : 60;

  const calculateOverallScore = () => {
    if (session.overallScore) return session.overallScore;
    return Math.round((logicScore * 0.35) + (timeOptimal * 0.25) + (qualityScore * 0.20) + (clarityScore * 0.20));
  };

  const overallScore = calculateOverallScore();

  const getGrade = (score: number) => {
    if (score >= 90) return { letter: 'S', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/40 shadow-[0_0_12px_rgba(34,211,238,0.25)]' };
    if (score >= 80) return { letter: 'A', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/40' };
    if (score >= 70) return { letter: 'B', color: 'text-amber-400 bg-amber-500/10 border-amber-500/40' };
    return { letter: 'C', color: 'text-rose-400 bg-rose-500/10 border-rose-500/40' };
  };

  const grade = getGrade(overallScore);

  const handleDownload = () => {
    const reportText = `AI MOCK INTERVIEW EVALUATION REPORT
=====================================
Question: ${session.question.title} (${session.question.difficulty})
Interviewer Persona: ${session.persona.name} (${session.persona.company})
Date: ${new Date().toLocaleDateString()}

OVERALL CANDIDATE SCORE: ${overallScore}/100 (Grade: ${grade.letter})
- Logic Correctness: ${logicScore}%
- Time & Space Complexity: ${timeOptimal}%
- Code Quality: ${qualityScore}%
- Vocal Communication Clarity: ${clarityScore}%

BIG-O COMPLEXITY ANALYSIS:
- Time Complexity: ${evalData?.timeComplexity?.estimated || 'N/A'} (Optimal: ${evalData?.timeComplexity?.optimal || 'N/A'})
- Space Complexity: ${evalData?.spaceComplexity?.estimated || 'N/A'} (Optimal: ${evalData?.spaceComplexity?.optimal || 'N/A'})

KEY TECHNICAL TIPS:
${evalData?.technicalImprovementTips?.map((t) => `- ${t.title}: ${t.description}`).join('\n') || 'None'}

SUBMITTED CODE:
${session.candidateCode}
`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Interview_Report_${session.question.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#09090b] rounded-3xl border border-zinc-800 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200 text-zinc-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#121214]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-100 text-base">
                Interview Performance Scorecard
              </h3>
              <p className="text-xs text-zinc-400">
                Evaluation summary for {session.question.title}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Report Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Top Score Banner */}
          <div className="p-5 rounded-2xl bg-[#121214] border border-zinc-800 text-white flex items-center justify-between shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 font-mono">
                Overall Performance Score
              </span>
              <div className="text-4xl font-extrabold mt-1 tracking-tight flex items-baseline gap-1 text-zinc-100">
                {overallScore}
                <span className="text-lg font-normal text-zinc-500">/100</span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                Interviewer: <span className="font-semibold text-zinc-200">{session.persona.name}</span> ({session.persona.company})
              </p>
            </div>

            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-3xl border-2 ${grade.color}`}>
              {grade.letter}
            </div>
          </div>

          {/* Metric Breakdown Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl border border-zinc-800 bg-[#121214] text-center">
              <Code2 className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
              <span className="text-[10px] text-zinc-500 block font-semibold uppercase tracking-wider">Logic Correctness</span>
              <span className="text-base font-bold text-zinc-100">{logicScore}%</span>
            </div>

            <div className="p-3 rounded-xl border border-zinc-800 bg-[#121214] text-center">
              <Zap className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <span className="text-[10px] text-zinc-500 block font-semibold uppercase tracking-wider">Complexity</span>
              <span className="text-base font-bold text-zinc-100">{timeOptimal}%</span>
            </div>

            <div className="p-3 rounded-xl border border-zinc-800 bg-[#121214] text-center">
              <Sparkles className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <span className="text-[10px] text-zinc-500 block font-semibold uppercase tracking-wider">Code Quality</span>
              <span className="text-base font-bold text-zinc-100">{qualityScore}%</span>
            </div>

            <div className="p-3 rounded-xl border border-zinc-800 bg-[#121214] text-center">
              <MessageSquare className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
              <span className="text-[10px] text-zinc-500 block font-semibold uppercase tracking-wider">Vocal Clarity</span>
              <span className="text-base font-bold text-zinc-100">{clarityScore}%</span>
            </div>
          </div>

          {/* Big-O Complexity Comparison */}
          {evalData && (
            <div className="p-4 rounded-2xl bg-[#121214] border border-zinc-800 text-xs space-y-2">
              <h4 className="font-bold text-zinc-100 text-xs">
                Time & Space Complexity Summary
              </h4>
              <div className="grid grid-cols-2 gap-3 text-zinc-300">
                <div>
                  <span className="text-zinc-500 block text-[10px] font-mono">Time Complexity:</span>
                  <span className="font-mono font-bold text-cyan-400">
                    {evalData.timeComplexity?.estimated} (Target: {evalData.timeComplexity?.optimal})
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px] font-mono">Space Complexity:</span>
                  <span className="font-mono font-bold text-cyan-400">
                    {evalData.spaceComplexity?.estimated} (Target: {evalData.spaceComplexity?.optimal})
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Key Recommendations */}
          <div className="space-y-2">
            <h4 className="font-bold text-zinc-100 text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Technical Improvement Roadmap
            </h4>
            <ul className="space-y-1.5 text-xs text-zinc-300">
              {evalData?.technicalImprovementTips?.map((tip, idx) => (
                <li key={idx} className="p-2.5 rounded-xl bg-[#121214] border border-zinc-800 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1 shrink-0" />
                  <div>
                    <span className="font-semibold text-zinc-200">{tip.title}: </span>
                    <span className="text-zinc-400">{tip.description}</span>
                  </div>
                </li>
              )) || (
                <li className="p-2.5 rounded-xl bg-[#121214] border border-zinc-800 text-zinc-500 italic">
                  Run "Evaluate Logic & Syntax" in the editor to populate deep improvement suggestions.
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-zinc-800 bg-[#121214] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-800 bg-[#09090b] text-zinc-300 font-semibold text-xs hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report TXT</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onRetry();
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-800 bg-[#09090b] text-zinc-300 font-semibold text-xs hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Session</span>
            </button>

            <button
              onClick={() => {
                onNextQuestion();
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold uppercase text-[11px] tracking-wider shadow-[0_0_12px_rgba(34,211,238,0.3)] transition-all cursor-pointer"
            >
              <span>Next Question</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
