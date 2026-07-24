import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { AIInterviewerAvatar } from './components/AIInterviewerAvatar';
import { VoiceRecorder } from './components/VoiceRecorder';
import { CodeEditor } from './components/CodeEditor';
import { ComplexityAnalysisCard } from './components/ComplexityAnalysisCard';
import { QuestionSelectorModal } from './components/QuestionSelectorModal';
import { InterviewReportModal } from './components/InterviewReportModal';

import { Question, InterviewerPersona, InterviewSession, InterviewMessage, ProgrammingLanguage, CodeEvaluation, SpeechAnalysis } from './types';
import { INITIAL_QUESTIONS } from './data/questions';
import { PERSONAS } from './data/personas';
import { playBase64Audio, speakWithBrowser } from './utils/audioPlayer';
import { Sparkles, HelpCircle, Code2, Play, RefreshCcw, Layers } from 'lucide-react';

export default function App() {
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [currentQuestion, setCurrentQuestion] = useState<Question>(INITIAL_QUESTIONS[0]);
  const [currentPersona, setCurrentPersona] = useState<InterviewerPersona>(PERSONAS[0]);
  const [language, setLanguage] = useState<ProgrammingLanguage>('javascript');
  const [candidateCode, setCandidateCode] = useState<string>(
    INITIAL_QUESTIONS[0].starterCode.javascript
  );

  const [messages, setMessages] = useState<InterviewMessage[]>([
    {
      id: 'm1',
      sender: 'interviewer',
      text: `Welcome! I'm ${PERSONAS[0].name}, ${PERSONAS[0].title} at ${PERSONAS[0].company}. We'll be working through "${INITIAL_QUESTIONS[0].title}". Walk me through your thoughts as you code, and feel free to explain your time and space complexity!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [codeEvaluation, setCodeEvaluation] = useState<CodeEvaluation | null>(null);
  const [latestSpeechAnalysis, setLatestSpeechAnalysis] = useState<SpeechAnalysis | undefined>(undefined);

  // States
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isEvaluatingCode, setIsEvaluatingCode] = useState(false);
  const [isAnalyzingSpeech, setIsAnalyzingSpeech] = useState(false);
  const [isGeneratingCustom, setIsGeneratingCustom] = useState(false);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);

  // Modals
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Update starter code when language or question changes
  useEffect(() => {
    if (currentQuestion.starterCode[language]) {
      setCandidateCode(currentQuestion.starterCode[language]);
    }
  }, [language, currentQuestion]);

  // Handle Voice Response Playback
  const handlePlayVoice = async (audioBase64?: string, text?: string) => {
    if (isAudioMuted) return;
    setIsSpeaking(true);
    try {
      if (audioBase64) {
        await playBase64Audio(audioBase64);
      } else if (text) {
        await speakWithBrowser(text);
      }
    } catch (err) {
      console.warn('Voice playback handled gracefully:', err);
    } finally {
      setIsSpeaking(false);
    }
  };

  // Switch Interviewer Persona
  const handleSelectPersona = (persona: InterviewerPersona) => {
    setCurrentPersona(persona);
    const greeting = `Hello! I'm ${persona.name}. Let's examine your code structure and logic for "${currentQuestion.title}".`;
    const newMsg: InterviewMessage = {
      id: Date.now().toString(),
      sender: 'interviewer',
      text: greeting,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, newMsg]);
    handlePlayVoice(undefined, greeting);
  };

  // Switch Question
  const handleSelectQuestion = (q: Question) => {
    setCurrentQuestion(q);
    setCandidateCode(q.starterCode[language] || q.starterCode.javascript);
    setCodeEvaluation(null);
    setLatestSpeechAnalysis(undefined);

    const greeting = `Now starting "${q.title}". Read the requirements on the left, then write your code in the live editor and explain your approach!`;
    setMessages([
      {
        id: Date.now().toString(),
        sender: 'interviewer',
        text: greeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    handlePlayVoice(undefined, greeting);
  };

  // 1. Spoken Candidate Response -> Send to Speech Analysis & Generate Interviewer Voice Turn
  const handleSendTranscript = async (transcript: string) => {
    setIsAnalyzingSpeech(true);

    const candidateMsg: InterviewMessage = {
      id: Date.now().toString(),
      sender: 'candidate',
      text: transcript,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, candidateMsg]);

    try {
      // Step A: Speech Evaluation
      const speechRes = await fetch('/api/gemini/speech-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          questionTitle: currentQuestion.title,
          questionDescription: currentQuestion.description,
          personaStyle: currentPersona.style,
        }),
      });

      if (speechRes.ok) {
        const speechAnalysis: SpeechAnalysis = await speechRes.json();
        setLatestSpeechAnalysis(speechAnalysis);
      }

      // Step B: Next Interviewer Turn
      const historyForTurn = [...messages, candidateMsg].map((m) => `${m.sender.toUpperCase()}: ${m.text}`);
      const turnRes = await fetch('/api/gemini/interviewer-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: historyForTurn,
          questionTitle: currentQuestion.title,
          candidateCode,
          persona: currentPersona,
        }),
      });

      if (turnRes.ok) {
        const turnData = await turnRes.json();
        const interviewerMsg: InterviewMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'interviewer',
          text: turnData.text,
          audioUrl: turnData.audio ? `data:audio/pcm;base64,${turnData.audio}` : undefined,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, interviewerMsg]);
        handlePlayVoice(turnData.audio, turnData.text);
      }
    } catch (err) {
      console.error('Error handling transcript:', err);
    } finally {
      setIsAnalyzingSpeech(false);
    }
  };

  // 2. AI Code Evaluation -> Syntax, Logic, Big-O Complexity, Technical Tips
  const handleEvaluateCodeAI = async () => {
    setIsEvaluatingCode(true);
    try {
      const res = await fetch('/api/gemini/evaluate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: candidateCode,
          language,
          questionTitle: currentQuestion.title,
          questionDescription: currentQuestion.description,
          expectedTime: currentQuestion.expectedTimeComplexity,
          expectedSpace: currentQuestion.expectedSpaceComplexity,
          testCases: currentQuestion.testCases,
        }),
      });

      if (res.ok) {
        const evalResult: CodeEvaluation = await res.json();
        setCodeEvaluation(evalResult);

        // Interviewer comment on code submission
        const comment = `I've evaluated your ${language} implementation. Your logic score is ${evalResult.logicCorrectnessScore}% with estimated time complexity of ${evalResult.timeComplexity.estimated}. Check the technical tips for complexity optimization!`;
        const evalMsg: InterviewMessage = {
          id: Date.now().toString(),
          sender: 'interviewer',
          text: comment,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, evalMsg]);
        handlePlayVoice(undefined, comment);
      }
    } catch (err) {
      console.error('Error evaluating code:', err);
    } finally {
      setIsEvaluatingCode(false);
    }
  };

  // 3. Request Hint
  const handleRequestHint = async () => {
    setIsHintLoading(true);
    try {
      const res = await fetch('/api/gemini/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionTitle: currentQuestion.title,
          questionDescription: currentQuestion.description,
          candidateCode,
        }),
      });

      if (res.ok) {
        const hintData = await res.json();
        const hintMsg: InterviewMessage = {
          id: Date.now().toString(),
          sender: 'interviewer',
          text: `💡 Hint: ${hintData.hint}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, hintMsg]);
        handlePlayVoice(undefined, hintData.hint);
      }
    } catch (err) {
      console.error('Hint error:', err);
    } finally {
      setIsHintLoading(false);
    }
  };

  // 4. Generate Custom AI Question
  const handleGenerateCustomQuestion = async (params: {
    category: any;
    difficulty: any;
    company: string;
    topic: string;
  }) => {
    setIsGeneratingCustom(true);
    try {
      const res = await fetch('/api/gemini/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (res.ok) {
        const newQ: Question = await res.json();
        setQuestions((prev) => [newQ, ...prev]);
        handleSelectQuestion(newQ);
      }
    } catch (err) {
      console.error('Custom question error:', err);
    } finally {
      setIsGeneratingCustom(false);
    }
  };

  // Reset Session
  const handleResetSession = () => {
    setCandidateCode(currentQuestion.starterCode[language] || currentQuestion.starterCode.javascript);
    setCodeEvaluation(null);
    setLatestSpeechAnalysis(undefined);
    setMessages([
      {
        id: Date.now().toString(),
        sender: 'interviewer',
        text: `Session reset. Ready whenever you are!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const latestMessage = messages[messages.length - 1];

  const currentSession: InterviewSession = {
    id: 's1',
    question: currentQuestion,
    persona: currentPersona,
    language,
    candidateCode,
    messages,
    codeEvaluation: codeEvaluation || undefined,
    status: codeEvaluation ? 'completed' : 'in-progress',
    startedAt: Date.now(),
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans transition-colors">
      {/* Top Header Navbar */}
      <Navbar
        currentQuestion={currentQuestion}
        currentPersona={currentPersona}
        onSelectPersona={handleSelectPersona}
        onOpenQuestionModal={() => setIsQuestionModalOpen(true)}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        onResetSession={handleResetSession}
        isAudioMuted={isAudioMuted}
        onToggleAudioMute={() => setIsAudioMuted(!isAudioMuted)}
        isMicActive={isMicActive}
      />

      {/* Main App Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Interviewer & Question Prompt (5 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          {/* AI Interviewer Avatar & Dialogue Card */}
          <AIInterviewerAvatar
            persona={currentPersona}
            latestMessage={latestMessage}
            isSpeaking={isSpeaking}
            isEvaluating={isEvaluatingCode}
            onRequestHint={handleRequestHint}
            onReplayAudio={() => handlePlayVoice(latestMessage?.audioUrl?.replace('data:audio/pcm;base64,', ''), latestMessage?.text)}
            hintLoading={isHintLoading}
          />

          {/* Voice Response Component */}
          <VoiceRecorder
            onSendTranscript={handleSendTranscript}
            isAnalyzing={isAnalyzingSpeech}
            latestSpeechAnalysis={latestSpeechAnalysis}
            onMicStateChange={(active) => setIsMicActive(active)}
          />

          {/* Question Description & Constraints Panel */}
          <div className="bg-[#121214] rounded-2xl border border-zinc-800 p-5 shadow-xl space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
                  {currentQuestion.category} · {currentQuestion.difficulty}
                </span>
                <span className="text-[11px] font-mono text-zinc-500">
                  Target: {currentQuestion.expectedTimeComplexity} Time
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-zinc-100 tracking-tight">
                {currentQuestion.title}
              </h2>
            </div>

            {/* Description Text */}
            <div className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line font-sans">
              {currentQuestion.description}
            </div>

            {/* Examples */}
            {currentQuestion.examples?.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-zinc-200 block">
                  Examples:
                </span>
                {currentQuestion.examples.map((ex, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-[#09090b] border border-zinc-800 text-[11px] font-mono space-y-1">
                    <div><span className="text-zinc-500 font-sans font-medium">Input: </span><span className="text-zinc-200">{ex.input}</span></div>
                    <div><span className="text-zinc-500 font-sans font-medium">Output: </span><span className="text-emerald-400 font-bold">{ex.output}</span></div>
                    {ex.explanation && <div className="text-[10px] text-zinc-500 font-sans italic">{ex.explanation}</div>}
                  </div>
                ))}
              </div>
            )}

            {/* Constraints */}
            {currentQuestion.constraints?.length > 0 && (
              <div>
                <span className="text-xs font-bold text-zinc-200 block mb-1">
                  Constraints:
                </span>
                <ul className="list-disc list-inside text-[11px] text-zinc-400 font-mono space-y-0.5">
                  {currentQuestion.constraints.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Code Editor & Deep Complexity Analysis (7 cols) */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          {/* Live Code Editor */}
          <div className="flex-1 min-h-[460px]">
            <CodeEditor
              code={candidateCode}
              onChangeCode={setCandidateCode}
              language={language}
              onChangeLanguage={setLanguage}
              testCases={currentQuestion.testCases}
              onResetCode={() => setCandidateCode(currentQuestion.starterCode[language] || '')}
              onEvaluateAI={handleEvaluateCodeAI}
              isEvaluatingAI={isEvaluatingCode}
            />
          </div>

          {/* Deep AI Complexity & Technical Recommendations Card */}
          {codeEvaluation && (
            <ComplexityAnalysisCard evaluation={codeEvaluation} />
          )}
        </section>
      </main>

      {/* Modals */}
      <QuestionSelectorModal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        questions={questions}
        currentQuestionId={currentQuestion.id}
        onSelectQuestion={handleSelectQuestion}
        onGenerateCustomQuestion={handleGenerateCustomQuestion}
        isGeneratingCustom={isGeneratingCustom}
      />

      <InterviewReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        session={currentSession}
        onRetry={handleResetSession}
        onNextQuestion={() => {
          const nextIdx = (questions.findIndex(q => q.id === currentQuestion.id) + 1) % questions.length;
          handleSelectQuestion(questions[nextIdx]);
        }}
      />
    </div>
  );
}
