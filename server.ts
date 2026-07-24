import express from 'express';
import path from 'path';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for GoogleGenAI
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY environment variable is missing.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// 1. Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 2. Evaluate Candidate Speech / Voice Transcript
app.post('/api/gemini/speech-feedback', async (req, res) => {
  try {
    const { transcript, questionTitle, questionDescription, personaStyle } = req.body;
    if (!transcript || typeof transcript !== 'string') {
      return res.status(400).json({ error: 'Valid speech transcript is required.' });
    }

    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `You are an expert AI interviewer evaluating a candidate's spoken response during a technical mock interview.
Question Title: ${questionTitle || 'Technical Problem'}
Question Context: ${questionDescription || 'Explain approach or code logic'}
Interviewer Persona Style: ${personaStyle || 'FAANG Engineering Bar Raiser'}

Candidate Spoken Transcript:
"${transcript}"

Evaluate the spoken response thoroughly. Output a valid JSON object matching the requested schema.
Assess clarity, confidence, key engineering concepts mentioned, missing concepts, filler words, concise feedback, and actionable improvement tips.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            clarityScore: { type: Type.INTEGER, description: 'Score from 0 to 100 on vocal/conceptual clarity' },
            confidenceScore: { type: Type.INTEGER, description: 'Score from 0 to 100 on confidence and structure' },
            keyConceptsIdentified: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Technical terms/concepts correctly articulated' },
            missingConcepts: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Important edge cases or technical terms candidate omitted' },
            fillerWordCount: { type: Type.INTEGER, description: 'Estimated count of um, ah, like, you know, etc.' },
            speechPaceWpm: { type: Type.INTEGER, description: 'Estimated words per minute pacing assessment' },
            feedback: { type: Type.STRING, description: 'Direct, constructive summary feedback from interviewer' },
            improvementTips: { type: Type.ARRAY, items: { type: Type.STRING }, description: '2-3 actionable tips for communication refinement' },
          },
          required: ['clarityScore', 'confidenceScore', 'keyConceptsIdentified', 'missingConcepts', 'feedback', 'improvementTips'],
        },
      },
    });

    const resultText = response.text || '{}';
    const parsed = JSON.parse(resultText);
    return res.json(parsed);
  } catch (err: any) {
    console.error('Error in speech feedback:', err);
    return res.status(500).json({ error: err?.message || 'Failed to analyze speech' });
  }
});

// 3. Evaluate Live Code (Syntax, Logic, Big-O Complexity, Technical Tips)
app.post('/api/gemini/evaluate-code', async (req, res) => {
  try {
    const { code, language, questionTitle, questionDescription, expectedTime, expectedSpace, testCases } = req.body;

    if (!code || typeof code !== 'string') {
      return res.status(400).json({ error: 'Code string is required.' });
    }

    const ai = getAi();
    const prompt = `You are an elite Senior Staff Engineer evaluating a candidate's code submission in a live technical interview.

Question: ${questionTitle}
Description: ${questionDescription}
Language: ${language}
Expected Target Time Complexity: ${expectedTime || 'Optimal'}
Expected Target Space Complexity: ${expectedSpace || 'Optimal'}

Candidate's Code:
\`\`\`${language}
${code}
\`\`\`

Test Cases to evaluate:
${JSON.stringify(testCases || [])}

Perform a rigorous technical code evaluation:
1. Validate syntax and language safety.
2. Evaluate logical correctness (handling of edge cases like empty arrays, negative numbers, overflow, boundary conditions).
3. Determine Big-O Time Complexity and Space Complexity. Compare with optimal requirements.
4. Calculate Code Quality Score (0-100) based on readability, variable naming, modularity, and language idioms.
5. Provide high-impact technical improvement tips on how to reduce code complexity, remove redundant checks, or use modern idiomatic patterns.
6. Provide a complete, refactored optimal code snippet in the same language.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            syntaxValid: { type: Type.BOOLEAN, description: 'Whether code has valid syntax' },
            syntaxErrors: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'List of syntax error details if invalid' },
            logicCorrectnessScore: { type: Type.INTEGER, description: '0 to 100 logical correctness score' },
            logicAnalysis: { type: Type.STRING, description: 'Detailed breakdown of logic correctness and missed edge cases' },
            timeComplexity: {
              type: Type.OBJECT,
              properties: {
                estimated: { type: Type.STRING, description: 'e.g. O(N^2)' },
                optimal: { type: Type.STRING, description: 'e.g. O(N)' },
                isOptimal: { type: Type.BOOLEAN },
                explanation: { type: Type.STRING },
              },
              required: ['estimated', 'optimal', 'isOptimal', 'explanation'],
            },
            spaceComplexity: {
              type: Type.OBJECT,
              properties: {
                estimated: { type: Type.STRING, description: 'e.g. O(N)' },
                optimal: { type: Type.STRING, description: 'e.g. O(1)' },
                isOptimal: { type: Type.BOOLEAN },
                explanation: { type: Type.STRING },
              },
              required: ['estimated', 'optimal', 'isOptimal', 'explanation'],
            },
            codeQualityScore: { type: Type.INTEGER, description: '0 to 100 overall code quality score' },
            technicalImprovementTips: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  type: { type: Type.STRING, description: 'complexity | syntax | edge-case | clean-code' },
                  refactoredSnippet: { type: Type.STRING },
                },
                required: ['title', 'description', 'type'],
              },
            },
            refactoredCode: { type: Type.STRING, description: 'Clean, production-grade refactored solution code' },
          },
          required: ['syntaxValid', 'logicCorrectnessScore', 'logicAnalysis', 'timeComplexity', 'spaceComplexity', 'codeQualityScore', 'technicalImprovementTips', 'refactoredCode'],
        },
      },
    });

    const resultText = response.text || '{}';
    const parsed = JSON.parse(resultText);
    return res.json(parsed);
  } catch (err: any) {
    console.error('Error in evaluate-code:', err);
    return res.status(500).json({ error: err?.message || 'Failed to evaluate code' });
  }
});

// 4. Generate AI Interviewer Turn (Text + Voice Audio via TTS)
app.post('/api/gemini/interviewer-turn', async (req, res) => {
  try {
    const { history, questionTitle, candidateCode, persona } = req.body;
    const ai = getAi();

    const voiceName = persona?.voiceName || 'Fenrir';
    const systemPrompt = persona?.systemInstruction || 'You are an AI technical interviewer.';

    // Step A: Generate Text Response
    const responseText = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `System Role: ${systemPrompt}
Question: ${questionTitle}
Current Code Candidate Has Written:
\`\`\`
${candidateCode || 'No code written yet'}
\`\`\`

Conversation History:
${JSON.stringify(history || [])}

Provide your next interview turn response as the interviewer. Ask a concise follow-up question, give feedback on their current explanation or code, or ask about time/space complexity or edge cases. Keep it spoken-style, engaging, and directly helpful (2-4 sentences maximum).`,
    });

    const textOutput = responseText.text || "Let's review your approach. Can you walk me through your time complexity?";

    // Step B: Generate Voice Audio using gemini-3.1-flash-tts-preview
    let base64Audio: string | null = null;
    try {
      const ttsResponse = await ai.models.generateContent({
        model: 'gemini-3.1-flash-tts-preview',
        contents: [{ parts: [{ text: textOutput }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName as any },
            },
          },
        },
      });

      base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    } catch (ttsErr) {
      console.warn('TTS generation notice:', ttsErr);
      // Fallback: client will render text and can use browser SpeechSynthesis if needed
    }

    return res.json({
      text: textOutput,
      audio: base64Audio,
    });
  } catch (err: any) {
    console.error('Error in interviewer turn:', err);
    return res.status(500).json({ error: err?.message || 'Failed to generate interviewer response' });
  }
});

// 5. Generate Custom Targeted Question
app.post('/api/gemini/generate-question', async (req, res) => {
  try {
    const { category, difficulty, company, topic } = req.body;
    const ai = getAi();

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Generate a realistic technical interview question.
Category: ${category || 'dsa'}
Difficulty: ${difficulty || 'Medium'}
Company Style: ${company || 'FAANG'}
Specific Topic focus: ${topic || 'Arrays and Hash Maps'}

Output JSON schema containing full starter code for JavaScript, TypeScript, Python, Java, and C++, plus test cases and complexity expectations.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            category: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            companyTags: { type: Type.ARRAY, items: { type: Type.STRING } },
            description: { type: Type.STRING },
            examples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  input: { type: Type.STRING },
                  output: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
              },
            },
            constraints: { type: Type.ARRAY, items: { type: Type.STRING } },
            starterCode: {
              type: Type.OBJECT,
              properties: {
                javascript: { type: Type.STRING },
                typescript: { type: Type.STRING },
                python: { type: Type.STRING },
                java: { type: Type.STRING },
                cpp: { type: Type.STRING },
              },
            },
            testCases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  input: { type: Type.STRING },
                  expectedOutput: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
              },
            },
            expectedTimeComplexity: { type: Type.STRING },
            expectedSpaceComplexity: { type: Type.STRING },
            hints: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['id', 'title', 'category', 'difficulty', 'description', 'starterCode', 'testCases', 'expectedTimeComplexity', 'expectedSpaceComplexity'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (err: any) {
    console.error('Error generating question:', err);
    return res.status(500).json({ error: err?.message || 'Failed to generate custom question' });
  }
});

// 6. Get Interviewer Hint
app.post('/api/gemini/hint', async (req, res) => {
  try {
    const { questionTitle, questionDescription, candidateCode, currentHintsGiven } = req.body;
    const ai = getAi();

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `The candidate is stuck during a live technical interview for "${questionTitle}".
Problem Description: ${questionDescription}
Candidate Current Code:
\`\`\`
${candidateCode || 'No code'}
\`\`\`
Hints already given: ${JSON.stringify(currentHintsGiven || [])}

Provide a helpful, subtle technical nudge or question that points the candidate in the right direction without giving away the full code solution directly. Keep it under 3 sentences.`,
    });

    return res.json({ hint: response.text || 'Consider using a hash table to keep track of elements you have seen so far.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to generate hint' });
  }
});

// Start Express server & Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
