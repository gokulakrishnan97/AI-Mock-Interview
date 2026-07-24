export type InterviewCategory = 'dsa' | 'frontend' | 'backend' | 'system-design' | 'behavioral';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';
export type ProgrammingLanguage = 'javascript' | 'typescript' | 'python' | 'java' | 'cpp';

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  description?: string;
}

export interface Question {
  id: string;
  title: string;
  category: InterviewCategory;
  difficulty: DifficultyLevel;
  companyTags: string[];
  description: string;
  examples: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  constraints: string[];
  starterCode: Record<ProgrammingLanguage, string>;
  testCases: TestCase[];
  expectedTimeComplexity: string;
  expectedSpaceComplexity: string;
  hints: string[];
}

export interface InterviewerPersona {
  id: string;
  name: string;
  title: string;
  company: string;
  avatarUrl: string;
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  style: string;
  systemInstruction: string;
  accentColor: string;
}

export interface SpeechAnalysis {
  transcription: string;
  clarityScore: number; // 0-100
  confidenceScore: number; // 0-100
  keyConceptsIdentified: string[];
  missingConcepts: string[];
  fillerWordCount: number;
  speechPaceWpm?: number;
  feedback: string;
  improvementTips: string[];
}

export interface CodeEvaluation {
  syntaxValid: boolean;
  syntaxErrors?: string[];
  logicCorrectnessScore: number; // 0-100
  logicAnalysis: string;
  timeComplexity: {
    estimated: string;
    optimal: string;
    isOptimal: boolean;
    explanation: string;
  };
  spaceComplexity: {
    estimated: string;
    optimal: string;
    isOptimal: boolean;
    explanation: string;
  };
  codeQualityScore: number; // 0-100
  technicalImprovementTips: {
    title: string;
    description: string;
    type: 'complexity' | 'syntax' | 'edge-case' | 'clean-code';
    refactoredSnippet?: string;
  }[];
  refactoredCode?: string;
  testCaseResults: {
    testCaseId: string;
    input: string;
    expected: string;
    actual: string;
    passed: boolean;
    error?: string;
  }[];
}

export interface InterviewMessage {
  id: string;
  sender: 'interviewer' | 'candidate' | 'system';
  text: string;
  timestamp: string;
  audioUrl?: string;
  speechAnalysis?: SpeechAnalysis;
  codeSnippet?: string;
}

export interface InterviewSession {
  id: string;
  question: Question;
  persona: InterviewerPersona;
  language: ProgrammingLanguage;
  candidateCode: string;
  messages: InterviewMessage[];
  codeEvaluation?: CodeEvaluation;
  status: 'idle' | 'in-progress' | 'evaluating' | 'completed';
  startedAt: number;
  endedAt?: number;
  overallScore?: number;
}
