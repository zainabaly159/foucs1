import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {join} from 'node:path';
import {GoogleGenAI} from '@google/genai';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
app.use(express.json());

const angularApp = new AngularNodeAppEngine();

let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

app.post('/api/chat', async (req, res) => {
  try {
    const { prompt, history } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ error: 'Prompt string is required' });
      return;
    }

    const ai = getGenAI();
    if (!ai) {
      // Fallback response if GEMINI_API_KEY is not configured
      res.json({
        reply: `[AI Study Coach] I'm ready to assist! Here is a recommendation for "${prompt}": Break down your topic into 25-minute Pomodoro blocks, take 5-minute active recall quizzes after each section, and summarize key concepts in your own words. (Note: For dynamic AI answers, ensure GEMINI_API_KEY is active).`
      });
      return;
    }

    const systemInstruction = `You are FocusSpace AI Study Coach — an empathetic, encouraging, and highly effective academic tutor and productivity expert. 
Your goals:
1. Provide clear, structured explanations to study questions, breaking down complex topics using analogies or step-by-step logic.
2. Recommend practical study techniques (Feynman technique, active recall, spaced repetition, Pomodoro structuring).
3. Keep answers concise, actionable, and visually organized with bullet points, bold key terms, and short examples.
4. Encourage the student with warm, calming, and motivating feedback.`;

    const contents: { role: string; parts: { text: string }[] }[] = [];

    if (Array.isArray(history)) {
      for (const msg of history) {
        if (msg && msg.text) {
          contents.push({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }],
          });
        }
      }
    }

    contents.push({
      role: 'user',
      parts: [{ text: prompt }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I'm here to help you study! Could you rephrase your question?";
    res.json({ reply: replyText });
  } catch (err: unknown) {
    console.error('Error in /api/chat:', err);
    res.status(500).json({
      error: 'Failed to process AI study request',
      reply: 'Sorry, I encountered a temporary issue generating a response. Try asking again or try one of the quick study prompts!'
    });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);

