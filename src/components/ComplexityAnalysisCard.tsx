import React, { useState } from 'react';
import { Cpu, Zap, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp, Copy, Check, Sparkles, Layers, ArrowRight } from 'lucide-react';
import { CodeEvaluation } from '../types';

interface ComplexityAnalysisCardProps {
  evaluation: CodeEvaluation;
}

export const ComplexityAnalysisCard: React.FC<ComplexityAnalysisCardProps> = ({ evaluation }) => {
  const [showRefactored, setShowRefactored] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const handleCopyRefactored = () => {
    if (evaluation.refactoredCode) {
      navigator.clipboard.writeText(evaluation.refactoredCode);
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2000);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 60) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  };

  return (
    <div className="bg-[#121214] rounded-2xl border border-zinc-800 p-5 shadow-xl space-y-4">
      {/* Header Title */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-100 text-sm">
              Code Syntax & Complexity Analysis
            </h3>
            <p className="text-xs text-zinc-400">
              Evaluated by AI Technical Bar Raiser
            </p>
          </div>
        </div>

        {/* Score Badges */}
        <div className="flex items-center gap-2">
          <div className={`px-2.5 py-1 rounded-xl border font-bold text-xs ${getScoreColor(evaluation.logicCorrectnessScore)}`}>
            Logic: {evaluation.logicCorrectnessScore}%
          </div>
          <div className={`px-2.5 py-1 rounded-xl border font-bold text-xs ${getScoreColor(evaluation.codeQualityScore)}`}>
            Quality: {evaluation.codeQualityScore}%
          </div>
        </div>
      </div>

      {/* Big-O Complexity Meter Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Time Complexity Card */}
        <div className={`p-3.5 rounded-xl border bg-[#1c1c1f] ${
          evaluation.timeComplexity.isOptimal
            ? 'border-emerald-500/30'
            : 'border-amber-500/30'
        }`}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Time Complexity
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
              evaluation.timeComplexity.isOptimal
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
            }`}>
              {evaluation.timeComplexity.isOptimal ? 'Optimal' : 'Can Optimize'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm font-mono font-bold text-zinc-200 mt-1">
            <span>Current: {evaluation.timeComplexity.estimated}</span>
            <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
            <span className="text-emerald-400">Target: {evaluation.timeComplexity.optimal}</span>
          </div>

          <p className="text-[11px] text-zinc-400 mt-1.5 leading-snug">
            {evaluation.timeComplexity.explanation}
          </p>
        </div>

        {/* Space Complexity Card */}
        <div className={`p-3.5 rounded-xl border bg-[#1c1c1f] ${
          evaluation.spaceComplexity.isOptimal
            ? 'border-emerald-500/30'
            : 'border-cyan-500/30'
        }`}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Space Complexity
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
              evaluation.spaceComplexity.isOptimal
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
            }`}>
              {evaluation.spaceComplexity.isOptimal ? 'Optimal' : 'Memory Efficiency'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm font-mono font-bold text-zinc-200 mt-1">
            <span>Current: {evaluation.spaceComplexity.estimated}</span>
            <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
            <span className="text-emerald-400">Target: {evaluation.spaceComplexity.optimal}</span>
          </div>

          <p className="text-[11px] text-zinc-400 mt-1.5 leading-snug">
            {evaluation.spaceComplexity.explanation}
          </p>
        </div>
      </div>

      {/* Logical Analysis breakdown */}
      <div className="p-3 rounded-xl bg-[#09090b] border border-zinc-800 text-xs">
        <span className="font-bold text-zinc-200 block mb-1">
          Logic & Edge Case Analysis
        </span>
        <p className="text-zinc-300 leading-relaxed">
          {evaluation.logicAnalysis}
        </p>
      </div>

      {/* Actionable Complexity & Syntax Tips */}
      <div className="space-y-2">
        <h4 className="font-bold text-zinc-100 text-xs flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          Technical Recommendations & Complexity Tips
        </h4>

        <div className="grid grid-cols-1 gap-2">
          {evaluation.technicalImprovementTips?.map((tip, index) => (
            <div
              key={index}
              className="p-3 rounded-xl border border-zinc-800 bg-[#1c1c1f] text-xs flex flex-col gap-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-200 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  {tip.title}
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  {tip.type}
                </span>
              </div>
              <p className="text-zinc-300 leading-relaxed">
                {tip.description}
              </p>

              {tip.refactoredSnippet && (
                <div className="mt-1.5 p-2 rounded-lg bg-[#09090b] font-mono text-[11px] text-emerald-300 border border-zinc-800">
                  {tip.refactoredSnippet}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Refactored Production Code Toggle */}
      {evaluation.refactoredCode && (
        <div className="border-t border-zinc-800 pt-3">
          <button
            onClick={() => setShowRefactored(!showRefactored)}
            className="flex items-center justify-between w-full p-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-xs font-semibold transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>View Production-Grade Refactored Solution</span>
            </span>
            {showRefactored ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showRefactored && (
            <div className="mt-2.5 relative bg-[#09090b] p-3.5 rounded-xl border border-zinc-800 font-mono text-xs text-zinc-200 overflow-x-auto">
              <button
                onClick={handleCopyRefactored}
                className="absolute top-2 right-2 p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-sans flex items-center gap-1 cursor-pointer"
              >
                {copiedSnippet ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
              <pre className="pt-4 leading-relaxed">{evaluation.refactoredCode}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
