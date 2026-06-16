require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.post('/api/analyse', async (req, res) => {
  const { modele, budget } = req.body;

  if (!modele || modele.trim().length < 2) {
    return res.status(400).json({ error: 'Modèle manquant ou trop court.' });
  }

  const budgetStr = budget && budget !== 'all' ? ` budget max ${budget}€` : '';

  const prompt = `Tu es un expert en cotes automobiles françaises. Analyse le marché de la voiture d'occasion "${modele.trim()}"${budgetStr} en France en 2025-2026.

Réponds UNIQUEMENT en JSON valide, sans texte avant ou après, sans backticks. Format exact :
{
  "modele": "nom complet du modèle",
  "prixMoyen": 12500,
  "prixMin": 8000,
  "prixMax": 18000,
  "kmMoyen": 85000,
  "depreciationAn1": 22,
  "depreciationTotal5ans": 55,
  "coteActuelle": "bonne|moyenne|mauvaise",
  "annonces": [
    {"km": 30000, "prix": 19800, "age": 2, "etat": "excellent"},
    {"km": 45000, "prix": 16500, "age": 3, "etat": "bon"},
    {"km": 60000, "prix": 15000, "age": 4, "etat": "bon"},
    {"km": 80000, "prix": 13200, "age": 5, "etat": "bon"},
    {"km": 95000, "prix": 11800, "age": 6, "etat": "bon"},
    {"km": 120000, "prix": 10500, "age": 7, "etat": "correct"},
    {"km": 150000, "prix": 8200, "age": 9, "etat": "passable"}
  ],
  "zoneAchatKmMin": 50000,
  "zoneAchatKmMax": 100000,
  "zoneReventeKmMax": 130000,
  "raisonAchat": "explication courte et précise pour ce modèle",
  "raisonRevente": "explication courte et précise pour ce modèle",
  "alertes": ["alerte spécifique 1", "alerte spécifique 2"],
  "pointsForts": ["point fort 1", "point fort 2"],
  "sources": "LaCentrale, Argus, AutoScout24, données marché 2025-2026"
}

Base toi sur les cotes réelles de ce modèle précis en France. Les prix et km doivent être réalistes.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      tools: [{ type: 'web_search_20250305', name: 'web_search' }],
      messages: [{ role: 'user', content: prompt }],
    });

    let raw = '';
    for (const block of response.content) {
      if (block.type === 'text') raw += block.text;
    }

    raw = raw.replace(/```json|```/g, '').trim();
    const data = JSON.parse(raw);
    res.json(data);

  } catch (err) {
    console.error('Erreur API Anthropic :', err.message);
    res.status(500).json({ error: 'Erreur lors de l\'analyse. Réessaie dans un instant.' });
  }
});

app.listen(PORT, () => {
  console.log(`✅  AutoCôte tourne sur http://localhost:${PORT}`);
});
