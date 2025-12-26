import { Router } from 'express';
import { Prescription } from '../models/index.js';
import { authenticate, requireRole, AuthRequest } from '../middlewares/auth.js';
import { z } from 'zod';

const router = Router();

const medicationSchema = z.object({
  name: z.string().min(1),
  dosage: z.string().min(1),
  frequency: z.string().min(1),
  duration: z.string().min(1),
  notes: z.string().optional(),
});

const prescriptionSchema = z.object({
  patientId: z.string(),
  patientName: z.string().min(1),
  diagnosis: z.string().min(1),
  medications: z.array(medicationSchema).min(1),
  instructions: z.string().min(1),
  followUpDate: z.string().optional(),
});

// Create prescription (doctors only)
router.post('/', authenticate, requireRole('doctor', 'admin'), async (req: AuthRequest, res, next) => {
  try {
    const data = prescriptionSchema.parse(req.body);
    
    const prescription = new Prescription({
      ...data,
      doctorId: req.userId,
      doctorName: req.body.doctorName || 'Doctor', // Should come from user context
      followUpDate: data.followUpDate ? new Date(data.followUpDate) : undefined,
    });
    await prescription.save();

    res.status(201).json(prescription);
  } catch (error) {
    next(error);
  }
});

// Get prescription by ID
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found' });
    }
    res.json(prescription);
  } catch (error) {
    next(error);
  }
});

// Get prescriptions by patient
router.get('/patient/:patientId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const prescriptions = await Prescription.find({ patientId: req.params.patientId })
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    next(error);
  }
});

export default router;