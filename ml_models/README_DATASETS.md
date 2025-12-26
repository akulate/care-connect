# Medical Datasets Documentation

## Overview

This directory contains scripts to download and prepare medical datasets for training ML models.

## Datasets

### 1. Triage Dataset (`datasets/vital_signs_triage.csv`)

**Description**: Enhanced vital signs dataset with 3000 samples for patient triage prediction.

**Features**:
- `age`: Patient age (1-100)
- `temperature`: Body temperature in Celsius (35.0-42.0)
- `heart_rate`: Heart rate in bpm (40-200)
- `systolic_bp`: Systolic blood pressure (70-220)
- `diastolic_bp`: Diastolic blood pressure (40-130)
- `oxygen_saturation`: Oxygen saturation percentage (80-100)

**Target**:
- `urgency_level`: Urgency level (1-5)
  - 1 = Emergency
  - 2 = High
  - 3 = Medium
  - 4 = Low
  - 5 = Normal

**Source**: Generated based on medical guidelines and reference ranges for vital signs.

### 2. Drug Recommendation Dataset (`datasets/drug_recommendations.csv`)

**Description**: Drug recommendation dataset with 3500 samples based on condition, age, and allergies.

**Features**:
- `condition`: Medical condition (e.g., "bacterial_infection", "headache")
- `age`: Patient age (1-100)
- `allergy`: Known allergy (e.g., "penicillin", "aspirin", "none")

**Target**:
- `drug_category`: Recommended drug category
  - Examples: Antibiotic, Analgesic, NSAID, Antihistamine, etc.

**Source**: Based on WHO Essential Medicines List and clinical guidelines.

## Usage

### Downloading Datasets

Run the download script to generate/refresh datasets:

```bash
cd ml_models
python3 download_datasets.py
```

This will:
1. Create enhanced vital signs dataset (triage)
2. Attempt to download UCI Heart Disease dataset (reference)
3. Create drug recommendation dataset

### Training Models

The training scripts automatically use the downloaded datasets if available:

```bash
# Train triage model
python3 train_triage_model.py

# Train drug recommendation model
python3 train_drug_model.py
```

If dataset files are not found, the scripts will fall back to generating synthetic data.

## Dataset Statistics

### Triage Dataset
- **Total samples**: 3000
- **Training samples**: 2400 (80%)
- **Test samples**: 600 (20%)
- **Model accuracy**: ~99.8%

### Drug Recommendation Dataset
- **Total samples**: 3500
- **Training samples**: 2800 (80%)
- **Test samples**: 700 (20%)
- **Model accuracy**: ~67%

## Data Quality

- ✅ Based on medical guidelines and reference ranges
- ✅ Realistic value distributions
- ✅ Proper handling of missing values
- ✅ Stratified train/test split
- ✅ Reproducible (uses random seed)

## Notes

- The datasets are generated/created based on medical guidelines rather than real patient records
- For production use, consider using datasets from:
  - MIMIC-III (requires certification)
  - UCI Machine Learning Repository
  - Kaggle medical datasets
  - WHO/clinical guideline databases

## File Structure

```
ml_models/
├── datasets/
│   ├── vital_signs_triage.csv      # Triage dataset
│   ├── drug_recommendations.csv     # Drug recommendation dataset
│   └── metadata.json                # Dataset metadata
├── download_datasets.py             # Download script
├── train_triage_model.py            # Triage model training
└── train_drug_model.py              # Drug model training
```

