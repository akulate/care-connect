import { Router } from 'express';
import multer from 'multer';
import { DrugVerificationResult } from '../models/index.js';
import { authenticate, AuthRequest } from '../middlewares/auth.js';
import { verifyDrug } from '../services/mlService.js';
import { z } from 'zod';

const router = Router();

// Configure multer for image uploads
const upload = multer({
  limits: {
    fileSize: parseInt(process.env.UPLOAD_MAX_SIZE || '5242880'), // 5MB default
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

const verifySchema = z.object({
  drugName: z.string().optional(),
  batchNumber: z.string().optional(),
  manufacturer: z.string().optional(),
  qrCode: z.string().optional(),
});

// Verify drug
router.post('/', authenticate, upload.single('file'), async (req: AuthRequest, res, next) => {
  try {
    const data = verifySchema.parse(req.body);
    
    // Convert image to base64 if uploaded
    let imageBase64: string | undefined;
    if (req.file) {
      imageBase64 = req.file.buffer.toString('base64');
    }

    // Call ML service (with fallback)
    const { result, source } = await verifyDrug({
      image_base64: imageBase64,
      drugName: data.drugName,
      batchNumber: data.batchNumber,
      qrCode: data.qrCode,
    });

    // Save verification result
    const verificationResult = new DrugVerificationResult({
      drugName: data.drugName || 'Unknown Drug',
      batchNumber: data.batchNumber,
      isAuthentic: result.isAuthentic,
      confidence: result.confidence,
      verificationStatus: result.status,
      warningMessage: result.warning,
      source,
      details: {
        manufacturer: data.manufacturer || result.details?.manufacturer,
        expiryDate: result.details?.expiryDate ? new Date(result.details.expiryDate) : undefined,
        productionDate: result.details?.productionDate ? new Date(result.details.productionDate) : undefined,
      },
      verifiedBy: req.userId,
    });
    await verificationResult.save();

    res.status(201).json({
      id: verificationResult._id,
      drugName: verificationResult.drugName,
      batchNumber: verificationResult.batchNumber,
      isAuthentic: verificationResult.isAuthentic,
      confidence: verificationResult.confidence,
      verificationStatus: verificationResult.verificationStatus,
      warningMessage: verificationResult.warningMessage,
      source: verificationResult.source,
      verifiedAt: verificationResult.createdAt,
      details: verificationResult.details,
    });
  } catch (error) {
    next(error);
  }
});

// Get verification history
router.get('/history', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      DrugVerificationResult.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      DrugVerificationResult.countDocuments(),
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

export default router;