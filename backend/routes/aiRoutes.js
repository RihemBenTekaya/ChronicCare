const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { protect } = require('../middlewares/auth');
const { genererBrouillon, resumerTexte } = require('../services/geminiService');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

const router = express.Router();
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'AI request limit reached. Try again in a minute.' }
});

router.use(aiLimiter, protect);

/**
 * POST /api/ai/draft
 * Génère un brouillon via Gemini (protégé par JWT)
 * Body: { titre: string, ton?: 'academic' | 'patient-friendly' | 'concise' }
 * Response: { brouillon: string }
 */
router.post(
  '/draft',
  asyncHandler(async (req, res) => {
    const { titre, ton = 'patient-friendly' } = req.body;

    if (typeof titre !== 'string' || titre.trim().length < 3 || titre.trim().length > 120) {
      throw new HttpError(400, 'Titre requis (3 à 120 caractères).');
    }
    if (!['academic', 'patient-friendly', 'concise'].includes(ton)) {
      throw new HttpError(400, 'Ton invalide.');
    }

    const brouillon = await genererBrouillon(titre.trim(), ton);
    res.status(200).json({ brouillon });
  })
);

/**
 * POST /api/ai/summarize
 * Résume la description non-personnelle d'un programme en 3 points clés (JSON structuré)
 * Body: { titre: string, contenu: string }
 * Response: { points: [string, string, string], tempsLecture: number }
 */
router.post(
  '/summarize',
  asyncHandler(async (req, res) => {
    const { titre = 'Programme de suivi', contenu } = req.body;

    if (typeof titre !== 'string' || titre.trim().length > 120) {
      throw new HttpError(400, 'Titre invalide.');
    }
    if (typeof contenu !== 'string' || contenu.trim().length < 30 || contenu.trim().length > 1200) {
      throw new HttpError(400, 'La description doit contenir entre 30 et 1200 caractères.');
    }

    const synthese = await resumerTexte(titre.trim(), contenu.trim());
    res.status(200).json(synthese);
  })
);

module.exports = router;
