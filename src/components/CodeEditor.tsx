import React, { useState } from 'react';
import { Play, Sparkles, CheckCircle2, XCircle, Code2, RotateCcw, Copy, Check, Terminal, FileCode2, Cpu, Bug } from 'lucide-react';
import { ProgrammingLanguage, TestCase } from '../types';
import { runLocalJavaScriptTests, LocalTestResult } from '../utils/codeEvaluator';

interface CodeEditorProps {
  code: string;
  onChangeCode: (newCode: string) => void;
  language: ProgrammingLanguage;
  onChangeLanguage: (lang: ProgrammingLanguage) => void;
  testCases: TestCase[];
  onResetCode: () => void;
  onEvaluateAI: () => void;
  isEvaluatingAI: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChangeCode,
  language,
  onChangeLanguage,
  testCases,
  onResetCode,
  onEvaluateAI,
  isEvaluatingAI,
}) => {
  const [testResults, setTestResults] = useState<LocalTestResult[] | null>(null);
  const [activeTab, setActiveTab] = useState<'editor' | 'testcases'>('editor');
  const [copied, setCopied] = useState(false);

  // Line numbers calculation
  const lines = code.split('\n');

  const handleRunLocalTests = () => {
    if (language === 'javascript' || language === 'typescript') {
      const results = runLocalJavaScriptTests(code, testCases);
      setTestResults(results);
      setActiveTab('testcases');
    } else {
      // For non-JS languages, trigger AI evaluation directly for runtime emulation
      onEvaluateAI();
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newCode = code.substring(0, start) + '  ' + code.substring(end);
      onChangeCode(newCode);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  };

  const passCount = testResults?.filter((r) => r.passed).length || 0;
  const totalCount = testResults?.length || 0;

  return (
    <div className="bg-[#121214] rounded-2xl border border-zinc-800 shadow-2xl overflow-hidden flex flex-col h-full min-h-[500px]">
      {/* Editor Header Bar */}
      <div className="bg-[#09090b] px-4 py-2.5 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
        {/* Language & Tabs */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-xs text-zinc-300">
            <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as ProgrammingLanguage)}
              className="bg-transparent font-medium text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="javascript" className="bg-[#121214]">JavaScript</option>
              <option value="typescript" className="bg-[#121214]">TypeScript</option>
              <option value="python" className="bg-[#121214]">Python 3</option>
              <option value="java" className="bg-[#121214]">Java</option>
              <option value="cpp" className="bg-[#121214]">C++ 20</option>
            </select>
          </div>

          <div className="flex items-center bg-[#1c1c1f] p-0.5 rounded-lg border border-zinc-800">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Code Editor
            </button>
            <button
              onClick={() => setActiveTab('testcases')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'testcases'
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span>Test Results</span>
              {testResults && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    passCount === totalCount
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {passCount}/{totalCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onResetCode}
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            title="Reset Starter Code"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleRunLocalTests}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs transition-colors cursor-pointer border border-zinc-700"
          >
            <Play className="w-3.5 h-3.5 fill-current text-emerald-400" />
            <span>Run Tests</span>
          </button>

          <button
            onClick={onEvaluateAI}
            disabled={isEvaluatingAI}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold uppercase text-[11px] tracking-wider shadow-[0_0_12px_rgba(34,211,238,0.3)] disabled:opacity-50 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Evaluate Logic & Syntax</span>
          </button>
        </div>
      </div>

      {/* Main Content View */}
      {activeTab === 'editor' ? (
        <div className="relative flex-1 flex overflow-hidden font-mono text-xs bg-[#09090b]">
          {/* Line Numbers */}
          <div className="w-10 bg-[#09090b] text-zinc-600 py-3 text-right pr-3 select-none border-r border-zinc-800/80 shrink-0 font-mono">
            {lines.map((_, i) => (
              <div key={i} className="leading-6">
                {i + 1}
              </div>
            ))}
          </div>

          {/* Textarea Code Canvas */}
          <textarea
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="// Write your code solution here..."
            spellCheck={false}
            className="w-full h-full p-3 bg-transparent text-zinc-100 placeholder-zinc-600 focus:outline-none resize-none leading-6 font-mono selection:bg-cyan-500/30 selection:text-cyan-200"
          />
        </div>
      ) : (
        /* Test Cases & Results Drawer */
        <div className="p-4 flex-1 bg-[#09090b] overflow-y-auto space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <h4 className="font-bold text-zinc-200 text-xs flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              Test Case Execution Results
            </h4>
            {testResults && (
              <span className="text-xs font-semibold text-zinc-400 font-mono">
                Total Time: {testResults.reduce((a, b) => a + b.executionTimeMs, 0).toFixed(1)}ms
              </span>
            )}
          </div>

          {!testResults ? (
            <div className="text-center py-12 text-zinc-500 text-xs">
              Click <span className="text-cyan-400 font-semibold font-mono">"Run Tests"</span> to execute code against visible test suites.
            </div>
          ) : (
            <div className="space-y-2.5">
              {testResults.map((res, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs font-mono transition-all ${
                    res.passed
                      ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/5 border-rose-500/20 text-rose-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2 font-bold font-sans">
                      {res.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <span>Test Case #{idx + 1}</span>
                    </div>
                    <span className="text-[10px] text-zinc-400 font-sans">{res.executionTimeMs}ms</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 bg-[#121214] p-2.5 rounded-lg border border-zinc-800 text-[11px]">
                    <div>
                      <span className="text-zinc-500 block text-[10px] font-sans">Input:</span>
                      <span className="text-zinc-200">{res.input}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] font-sans">Expected Output:</span>
                      <span className="text-emerald-400">{res.expected}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] font-sans">Actual Output:</span>
                      <span className={res.passed ? 'text-emerald-400' : 'text-rose-400 font-semibold'}>
                        {res.actual}
                      </span>
                    </div>
                  </div>

                  {res.error && (
                    <div className="mt-2 text-rose-400 text-[11px] bg-rose-500/10 p-2 rounded border border-rose-500/20 flex items-center gap-1.5">
                      <Bug className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{res.error}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
