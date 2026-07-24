import React, { useState } from 'react';
import { X, Search, Sparkles, Filter, Building2, BookOpen, Plus, Loader2, ArrowRight } from 'lucide-react';
import { Question, InterviewCategory, DifficultyLevel } from '../types';

interface QuestionSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: Question[];
  currentQuestionId: string;
  onSelectQuestion: (question: Question) => void;
  onGenerateCustomQuestion: (params: {
    category: InterviewCategory;
    difficulty: DifficultyLevel;
    company: string;
    topic: string;
  }) => Promise<void>;
  isGeneratingCustom: boolean;
}

export const QuestionSelectorModal: React.FC<QuestionSelectorModalProps> = ({
  isOpen,
  onClose,
  questions,
  currentQuestionId,
  onSelectQuestion,
  onGenerateCustomQuestion,
  isGeneratingCustom,
}) => {
  const [activeTab, setActiveTab] = useState<'bank' | 'generate'>('bank');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  // Custom AI Generator Form State
  const [genCategory, setGenCategory] = useState<InterviewCategory>('dsa');
  const [genDifficulty, setGenDifficulty] = useState<DifficultyLevel>('Medium');
  const [genCompany, setGenCompany] = useState('Meta');
  const [genTopic, setGenTopic] = useState('Sliding Window & Hash Maps');

  if (!isOpen) return null;

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.companyTags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || q.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty;
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onGenerateCustomQuestion({
      category: genCategory,
      difficulty: genDifficulty,
      company: genCompany,
      topic: genTopic,
    });
    onClose();
  };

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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#09090b] rounded-3xl border border-zinc-800 shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200 text-zinc-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#121214]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-100 text-base">
                Interview Question Bank
              </h3>
              <p className="text-xs text-zinc-400">
                Select a problem or generate a custom AI interview prompt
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

        {/* Tab Navigation */}
        <div className="px-6 pt-3 border-b border-zinc-800 flex items-center gap-4 bg-[#09090b]">
          <button
            onClick={() => setActiveTab('bank')}
            className={`pb-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'bank'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Browse Question Bank ({questions.length})
          </button>
          <button
            onClick={() => setActiveTab('generate')}
            className={`pb-2.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'generate'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Generate Custom AI Question</span>
          </button>
        </div>

        {/* Content Body */}
        {activeTab === 'bank' ? (
          <div className="p-6 overflow-y-auto flex-1 space-y-4">
            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions by title, description, or tag..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-800 bg-[#121214] text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-zinc-800 bg-[#121214] text-zinc-300 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  <option value="dsa">DSA</option>
                  <option value="frontend">Frontend</option>
                  <option value="backend">Backend</option>
                  <option value="system-design">System Design</option>
                  <option value="behavioral">Behavioral</option>
                </select>

                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-zinc-800 bg-[#121214] text-zinc-300 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="all">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            {/* Questions List */}
            <div className="grid grid-cols-1 gap-3">
              {filteredQuestions.map((q) => {
                const isSelected = q.id === currentQuestionId;
                return (
                  <div
                    key={q.id}
                    onClick={() => {
                      onSelectQuestion(q);
                      onClose();
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/10 shadow-[0_0_12px_rgba(34,211,238,0.15)]'
                        : 'border-zinc-800 hover:border-zinc-700 bg-[#121214]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-zinc-100 text-sm">
                          {q.title}
                        </h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getDifficultyBadge(q.difficulty)}`}>
                          {q.difficulty}
                        </span>
                        <span className="text-[10px] uppercase font-mono font-semibold px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                          {q.category}
                        </span>
                      </div>

                      <button className="text-xs font-semibold text-cyan-400 flex items-center gap-1">
                        <span>Select</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="text-xs text-zinc-400 line-clamp-2">
                      {q.description}
                    </p>

                    <div className="flex items-center gap-1.5 mt-1">
                      <Building2 className="w-3.5 h-3.5 text-zinc-500" />
                      {q.companyTags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono border border-zinc-700/60"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Custom AI Question Generator Form */
          <form onSubmit={handleCustomSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
            <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Generate Targeted Technical Interview Prompt</p>
                <p className="text-zinc-400 mt-0.5">
                  Gemini will synthesize an authentic live coding challenge with starter code, optimal time & space expectations, and hidden test cases.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Target Category
                </label>
                <select
                  value={genCategory}
                  onChange={(e) => setGenCategory(e.target.value as InterviewCategory)}
                  className="w-full p-2.5 rounded-xl border border-zinc-800 bg-[#121214] text-zinc-200 text-xs focus:outline-none focus:border-cyan-500"
                >
                  <option value="dsa">Data Structures & Algorithms</option>
                  <option value="frontend">Frontend Engineering</option>
                  <option value="backend">Backend & Databases</option>
                  <option value="system-design">System Design</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Difficulty
                </label>
                <select
                  value={genDifficulty}
                  onChange={(e) => setGenDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full p-2.5 rounded-xl border border-zinc-800 bg-[#121214] text-zinc-200 text-xs focus:outline-none focus:border-cyan-500"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Target Company Style
                </label>
                <input
                  type="text"
                  value={genCompany}
                  onChange={(e) => setGenCompany(e.target.value)}
                  placeholder="e.g. Google, Meta, Stripe, Netflix, Startup"
                  className="w-full p-2.5 rounded-xl border border-zinc-800 bg-[#121214] text-zinc-200 placeholder-zinc-500 text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Topic or Skill Focus
                </label>
                <input
                  type="text"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  placeholder="e.g. Binary Search, Dynamic Programming, LRU, Debounce"
                  className="w-full p-2.5 rounded-xl border border-zinc-800 bg-[#121214] text-zinc-200 placeholder-zinc-500 text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isGeneratingCustom}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold uppercase text-[11px] tracking-wider shadow-[0_0_12px_rgba(34,211,238,0.3)] disabled:opacity-50 transition-all cursor-pointer"
              >
                {isGeneratingCustom ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Synthesizing Question...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate AI Question</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
