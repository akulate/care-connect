// ML Service - Handles all external ML API calls
// This is the ONLY place where ML endpoints are called

interface TriageMLInput {
  symptoms: string;
  age: number;
  gender: string;
  duration: string;
  vitals?: {
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
    oxygenSaturation?: number;
  };
}

interface TriageMLOutput {
  urgencyLevel: 1 | 2 | 3 | 4 | 5;
  category: 'Emergency' | 'High' | 'Medium' | 'Low' | 'Normal';
  explanation: string;
  confidence: number;
  recommendedAction?: string;
}

interface DrugVerifyMLInput {
  image_base64?: string;
  drugName?: string;
  batchNumber?: string;
  qrCode?: string;
}

interface DrugVerifyMLOutput {
  isAuthentic: boolean;
  confidence: number;
  status: 'authentic' | 'suspicious' | 'counterfeit' | 'unknown';
  warning?: string;
  details?: {
    manufacturer?: string;
    expiryDate?: string;
    productionDate?: string;
  };
}

const ML_TIMEOUT = parseInt(process.env.ML_TIMEOUT || '10000');

async function callMLService<T>(url: string, data: unknown): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ML_TIMEOUT);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`ML service returned ${response.status}`);
    }

    return response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// Rule-based fallback for triage
function ruleFallbackTriage(input: TriageMLInput): TriageMLOutput {
  const symptoms = input.symptoms.toLowerCase();
  let urgencyLevel: 1 | 2 | 3 | 4 | 5 = 5;
  let category: TriageMLOutput['category'] = 'Normal';
  let explanation = '';
  let recommendedAction = '';

  const emergencyKeywords = ['chest pain', 'difficulty breathing', 'unconscious', 'severe bleeding', 'stroke', 'heart attack', 'seizure'];
  const highKeywords = ['high fever', 'severe pain', 'vomiting blood', 'head injury', 'fracture', 'allergic reaction'];
  const mediumKeywords = ['moderate pain', 'persistent fever', 'infection', 'dizziness'];
  const lowKeywords = ['mild pain', 'cold', 'cough', 'headache'];

  if (emergencyKeywords.some(kw => symptoms.includes(kw))) {
    urgencyLevel = 1;
    category = 'Emergency';
    explanation = 'Critical symptoms detected requiring immediate attention.';
    recommendedAction = 'Immediate medical intervention required.';
  } else if (highKeywords.some(kw => symptoms.includes(kw))) {
    urgencyLevel = 2;
    category = 'High';
    explanation = 'Serious symptoms requiring urgent care.';
    recommendedAction = 'Prioritize within 30 minutes.';
  } else if (mediumKeywords.some(kw => symptoms.includes(kw))) {
    urgencyLevel = 3;
    category = 'Medium';
    explanation = 'Symptoms require timely evaluation.';
    recommendedAction = 'Evaluate within 1-2 hours.';
  } else if (lowKeywords.some(kw => symptoms.includes(kw))) {
    urgencyLevel = 4;
    category = 'Low';
    explanation = 'Minor symptoms detected.';
    recommendedAction = 'Routine care appropriate.';
  } else {
    urgencyLevel = 5;
    category = 'Normal';
    explanation = 'Standard evaluation recommended.';
    recommendedAction = 'Schedule routine appointment.';
  }

  // Age adjustment
  if (input.age < 5 || input.age > 70) {
    if (urgencyLevel > 1) urgencyLevel = (urgencyLevel - 1) as 1 | 2 | 3 | 4 | 5;
    explanation += ' Age increases priority.';
  }

  // Vitals check
  if (input.vitals?.oxygenSaturation && input.vitals.oxygenSaturation < 94) {
    urgencyLevel = 1;
    category = 'Emergency';
    explanation += ' Low oxygen - critical.';
  }

  return { urgencyLevel, category, explanation, confidence: 0.7, recommendedAction };
}

// Rule-based fallback for drug verification
function ruleFallbackDrugVerify(input: DrugVerifyMLInput): DrugVerifyMLOutput {
  const batchNumber = input.batchNumber;

  if (!batchNumber) {
    return {
      isAuthentic: false,
      confidence: 0.3,
      status: 'unknown',
      warning: 'No batch number provided for verification.',
    };
  }

  // Simple validation rules
  if (/^[A-Z]{2}[0-9]{6,}$/.test(batchNumber)) {
    return {
      isAuthentic: true,
      confidence: 0.75,
      status: 'authentic',
    };
  }

  return {
    isAuthentic: false,
    confidence: 0.5,
    status: 'suspicious',
    warning: 'Batch number format is unusual.',
  };
}

export async function performTriage(input: TriageMLInput): Promise<{ result: TriageMLOutput; source: 'ml' | 'rule-based' }> {
  const mlUrl = process.env.ML_TRIAGE_URL;

  if (!mlUrl) {
    console.log('ML_TRIAGE_URL not configured, using rule-based fallback');
    return { result: ruleFallbackTriage(input), source: 'rule-based' };
  }

  try {
    const result = await callMLService<TriageMLOutput>(mlUrl, input);
    return { result, source: 'ml' };
  } catch (error) {
    console.warn('ML triage service unavailable, using fallback:', error);
    return { result: ruleFallbackTriage(input), source: 'rule-based' };
  }
}

export async function verifyDrug(input: DrugVerifyMLInput): Promise<{ result: DrugVerifyMLOutput; source: 'ml' | 'rule-based' }> {
  const mlUrl = process.env.ML_DRUG_VERIFY_URL;

  if (!mlUrl) {
    console.log('ML_DRUG_VERIFY_URL not configured, using rule-based fallback');
    return { result: ruleFallbackDrugVerify(input), source: 'rule-based' };
  }

  try {
    const result = await callMLService<DrugVerifyMLOutput>(mlUrl, input);
    return { result, source: 'ml' };
  } catch (error) {
    console.warn('ML drug verify service unavailable, using fallback:', error);
    return { result: ruleFallbackDrugVerify(input), source: 'rule-based' };
  }
}