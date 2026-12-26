import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface IncomingChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface GuideChatBody {
  message?: string;
  history?: IncomingChatMessage[];
  contextSummary?: string;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/guide/chat', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            'La clé API Gemini n’est pas configurée sur le serveur. Vérifiez le panneau Settings > Secrets.',
        });
        return;
      }

      const body = (req.body ?? {}) as GuideChatBody;
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Le message ne peut pas être vide.' });
        return;
      }

      const contextSummary =
        typeof body.contextSummary === 'string' ? body.contextSummary.slice(0, 6000) : '';

      const rawHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
      const historyLines = rawHistory
        .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
        .map((m) => `${m.role === 'user' ? 'Utilisateur' : 'Guide IA'} : ${m.text.trim().slice(0, 1200)}`)
        .join('\n');

      const systemInstruction = [
        'Tu es le « Guide IA » personnel intégré à l’application Boussole de Jonathan Brochu.',
        'Style : lucide, direct, concis, bienveillant, en français naturel (tutoiement léger ou vouvoiement sobre selon le message, plutôt tutoiement direct et respectueux comme un coach stratégique personnel).',
        'Philosophie stricte : la numérologie, l’astrologie et la chiromancie sont des grilles de lecture symboliques et d’aide à la décision — jamais du déterminisme magique ni des prédictions financières.',
        'Pour le trading intraday : rappelle toujours que les chiffres filtrent l’état mental (discipline, patience, zéro FOMO), jamais le prix du marché.',
        'Format : réponses courtes et structurées (maximum 150 à 220 mots sauf si une analyse détaillée est demandée), avec 1 conseil concret actionnable quand c’est pertinent. Pas de blabla mystique creux.',
        contextSummary ? `\n--- CONTEXTE ACTUEL DE L’APPLICATION ---\n${contextSummary}` : '',
      ].join('\n');

      const fullPrompt = historyLines
        ? `Historique récent de la conversation :\n${historyLines}\n\nNouvelle question de l’utilisateur :\n${message}`
        : message;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: fullPrompt,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'Le Guide IA n’a renvoyé aucune réponse exploitable. Réessayez dans un instant.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const errObj = err as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      let userMessage = 'Impossible de joindre le Guide IA pour le moment.';

      if (status === 401 || status === 403 || errObj?.message?.includes('API_KEY')) {
        userMessage =
          'Accès Gemini refusé. Vérifiez la clé API configurée dans Settings > Secrets.';
      } else if (status === 429) {
        userMessage =
          'Limite de requêtes Gemini atteinte temporairement. Patientez quelques instants avant de réessayer.';
      }

      console.error('[Guide IA error]', err);
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: userMessage });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build introuvable.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Boussole server listening on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
