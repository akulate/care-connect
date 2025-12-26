import { Router } from 'express';
import { Patient } from '../models/index.js';
import { authenticate, AuthRequest } from '../middlewares/auth.js';
import { z } from 'zod';

const router = Router();

const patientSchema = z.object({
  name: z.string().min(1),
  age: z.number().min(0).max(150),
  gender: z.enum(['male', 'female', 'other']),
  contact: z.string().optional(),
  emergencyContact: z.string().optional(),
  medicalHistory: z.string().optional(),
});

// Get all patients
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Patient.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      Patient.countDocuments(),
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

// Get patient by ID
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    res.json(patient);
  } catch (error) {
    next(error);
  }
});

// Create patient
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const data = patientSchema.parse(req.body);
    const patient = new Patient(data);
    await patient.save();
    res.status(201).json(patient);
  } catch (error) {
    next(error);
  }
});

// Update patient
router.put('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const data = patientSchema.partial().parse(req.body);
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true }
    );
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    res.json(patient);
  } catch (error) {
    next(error);
  }
});

export default router;