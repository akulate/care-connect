import { Router } from 'express';
import { Patient, TriageResult } from '../models/index.js';
import { authenticate, AuthRequest } from '../middlewares/auth.js';
import { performTriage } from '../services/mlService.js';
import { z } from 'zod';

const router = Router();

const triageInputSchema = z.object({
  patientId: z.string().optional(),
  patientName: z.string().min(1),
  age: z.number().min(0).max(150),
  gender: z.enum(['male', 'female', 'other']),
  symptoms: z.string().min(10),
  duration: z.string().min(1),
  vitals: z.object({
    bloodPressure: z.string().optional(),
    heartRate: z.number().optional(),
    temperature: z.number().optional(),
    oxygenSaturation: z.number().optional(),
  }).optional(),
});

// Submit triage
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const data = triageInputSchema.parse(req.body);

    // Create or find patient
    let patientId = data.patientId;
    if (!patientId) {
      const patient = new Patient({
        name: data.patientName,
        age: data.age,
        gender: data.gender,
      });
      await patient.save();
      patientId = patient._id.toString();
    }

    // Call ML service (with fallback)
    const { result, source } = await performTriage({
      symptoms: data.symptoms,
      age: data.age,
      gender: data.gender,
      duration: data.duration,
      vitals: data.vitals,
    });

    // Save triage result
    const triageResult = new TriageResult({
      patientId,
      patientName: data.patientName,
      urgencyLevel: result.urgencyLevel,
      category: result.category,
      explanation: result.explanation,
      confidence: result.confidence,
      source,
      symptoms: data.symptoms,
      vitals: data.vitals,
      recommendedAction: result.recommendedAction,
    });
    await triageResult.save();

    res.status(201).json({
      id: triageResult._id,
      patientId: triageResult.patientId,
      patientName: triageResult.patientName,
      urgencyLevel: triageResult.urgencyLevel,
      category: triageResult.category,
      explanation: triageResult.explanation,
      confidence: triageResult.confidence,
      source: triageResult.source,
      symptoms: triageResult.symptoms,
      recommendedAction: triageResult.recommendedAction,
      createdAt: triageResult.createdAt,
    });
  } catch (error) {
    next(error);
  }
});

// Get all triage results (paginated, sorted by urgency)
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      TriageResult.find()
        .sort({ urgencyLevel: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      TriageResult.countDocuments(),
    ]);

    res.json({
      items,
      total,
      page,
      pageSize: limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
});

// Get triage by ID
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const triage = await TriageResult.findById(req.params.id);
    if (!triage) {
      return res.status(404).json({ error: 'Triage result not found' });
    }
    res.json(triage);
  } catch (error) {
    next(error);
  }
});

// Get triage by patient
router.get('/patient/:patientId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const results = await TriageResult.find({ patientId: req.params.patientId })
      .sort({ createdAt: -1 });
    res.json(results);
  } catch (error) {
    next(error);
  }
});

export default router;