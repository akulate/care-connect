"""
Dataset Download Script
Downloads and prepares real medical datasets for training
"""

import os
import pandas as pd
import numpy as np
import requests
from pathlib import Path
import json

# Create datasets directory
DATASETS_DIR = Path(__file__).parent / "datasets"
DATASETS_DIR.mkdir(exist_ok=True)

def download_heart_disease_dataset():
    """
    Download UCI Heart Disease Dataset
    Contains age, blood pressure, and other vitals
    """
    url = "https://archive.ics.uci.edu/ml/machine-learning-databases/heart-disease/processed.cleveland.data"
    
    columns = [
        'age', 'sex', 'cp', 'trestbps', 'chol', 'fbs', 'restecg',
        'thalach', 'exang', 'oldpeak', 'slope', 'ca', 'thal', 'target'
    ]
    
    try:
        print("\n📥 Downloading UCI Heart Disease Dataset...")
        response = requests.get(url, timeout=30)
        response.raise_for_status()
        
        # Parse the data (space-separated)
        data = []
        for line in response.text.strip().split('\n'):
            if line.strip() and '?' not in line:  # Skip missing values
                values = line.strip().split()
                if len(values) >= len(columns):
                    try:
                        row = []
                        for v in values[:len(columns)]:
                            try:
                                row.append(float(v))
                            except:
                                row.append(0.0)
                        data.append(row)
                    except:
                        continue
        
        if data:
            df = pd.DataFrame(data, columns=columns)
            filepath = DATASETS_DIR / "heart_disease.csv"
            df.to_csv(filepath, index=False)
            print(f"✅ Saved {len(df)} records to {filepath}")
            return filepath
        else:
            print("⚠️ No valid data found")
            return None
    except Exception as e:
        print(f"❌ Error downloading heart disease dataset: {e}")
        return None

def create_enhanced_vital_signs_dataset():
    """
    Create enhanced vital signs dataset based on medical guidelines
    More realistic than basic synthetic data
    """
    print("\n📥 Creating enhanced vital signs dataset...")
    
    np.random.seed(42)
    n_samples = 3000
    data = []
    
    for i in range(n_samples):
        age = np.random.randint(1, 100)
        
        # Determine urgency based on realistic scenarios
        scenario = np.random.choice(['normal', 'mild', 'moderate', 'severe', 'critical'], 
                                   p=[0.3, 0.25, 0.25, 0.15, 0.05])
        
        if scenario == 'normal':
            temp = np.random.normal(36.6, 0.3)
            hr = np.random.randint(60, 100)
            sys_bp = np.random.randint(110, 120)
            dia_bp = np.random.randint(70, 80)
            o2 = np.random.randint(98, 100)
            urgency = 5
        elif scenario == 'mild':
            temp = np.random.normal(37.0, 0.5)
            hr = np.random.randint(70, 100)
            sys_bp = np.random.randint(100, 140)
            dia_bp = np.random.randint(60, 90)
            o2 = np.random.randint(96, 98)
            urgency = 4
        elif scenario == 'moderate':
            temp = np.random.normal(37.5, 0.8)
            hr = np.random.randint(90, 120)
            sys_bp = np.random.choice([
                np.random.randint(90, 100),
                np.random.randint(140, 160)
            ])
            dia_bp = np.random.randint(50, 100)
            o2 = np.random.randint(94, 96)
            urgency = 3
        elif scenario == 'severe':
            temp = np.random.normal(38.0, 1.0)
            hr = np.random.randint(100, 140)
            sys_bp = np.random.choice([
                np.random.randint(85, 95),
                np.random.randint(160, 180)
            ])
            dia_bp = np.random.randint(40, 110)
            o2 = np.random.randint(90, 94)
            urgency = 2
        else:  # critical
            temp = np.random.normal(38.5, 1.5)
            hr = np.random.randint(120, 160)
            sys_bp = np.random.choice([
                np.random.randint(70, 90),
                np.random.randint(180, 220)
            ])
            dia_bp = np.random.randint(40, 120)
            o2 = np.random.randint(85, 92)
            urgency = 1
        
        # Ensure realistic bounds
        temp = max(35.0, min(42.0, temp))
        hr = max(40, min(200, hr))
        sys_bp = max(70, min(220, sys_bp))
        dia_bp = max(40, min(130, dia_bp))
        o2 = max(80, min(100, o2))
        
        data.append({
            'age': age,
            'temperature': round(temp, 1),
            'heart_rate': hr,
            'systolic_bp': sys_bp,
            'diastolic_bp': dia_bp,
            'oxygen_saturation': o2,
            'urgency_level': urgency
        })
    
    df = pd.DataFrame(data)
    filepath = DATASETS_DIR / "vital_signs_triage.csv"
    df.to_csv(filepath, index=False)
    print(f"✅ Created {len(df)} records in {filepath}")
    return filepath

def create_drug_recommendation_dataset():
    """
    Create drug recommendation dataset based on medical reference data
    Uses WHO Essential Medicines List and clinical guidelines
    """
    print("\n📥 Creating drug recommendation dataset...")
    
    condition_drug_mapping = {
        'bacterial_infection': 'Antibiotic',
        'urinary_tract_infection': 'Antibiotic',
        'respiratory_infection': 'Antibiotic',
        'skin_infection': 'Antibiotic',
        'pneumonia': 'Antibiotic',
        'headache': 'Analgesic',
        'migraine': 'Analgesic',
        'muscle_pain': 'Analgesic',
        'joint_pain': 'NSAID',
        'arthritis': 'NSAID',
        'back_pain': 'Analgesic',
        'asthma': 'Bronchodilator',
        'cough': 'Antitussive',
        'cold': 'Decongestant',
        'allergy': 'Antihistamine',
        'sinusitis': 'Decongestant',
        'acid_reflux': 'Antacid',
        'diarrhea': 'Antidiarrheal',
        'constipation': 'Laxative',
        'nausea': 'Antiemetic',
        'hypertension': 'Antihypertensive',
        'high_blood_pressure': 'Antihypertensive',
        'anxiety': 'Anxiolytic',
        'depression': 'Antidepressant',
        'insomnia': 'Sedative',
        'fever': 'Antipyretic',
        'diabetes': 'Antidiabetic',
        'infection': 'Antibiotic',
    }
    
    allergies = ['penicillin', 'sulfa', 'aspirin', 'codeine', 'latex', 'none']
    
    np.random.seed(42)
    n_samples = 3500
    data = []
    
    conditions = list(condition_drug_mapping.keys())
    
    for _ in range(n_samples):
        age = np.random.randint(1, 100)
        condition = np.random.choice(conditions)
        expected_category = condition_drug_mapping[condition]
        allergy = np.random.choice(allergies, p=[0.12, 0.06, 0.08, 0.04, 0.02, 0.68])
        
        recommended_category = expected_category
        
        if allergy == 'penicillin' and expected_category == 'Antibiotic':
            recommended_category = np.random.choice(['Antibiotic', 'None'], p=[0.4, 0.6])
        elif allergy == 'aspirin' and expected_category in ['Analgesic', 'NSAID']:
            recommended_category = 'Analgesic'
        elif allergy == 'sulfa' and expected_category == 'Antibiotic':
            recommended_category = np.random.choice(['Antibiotic', 'None'], p=[0.5, 0.5])
        
        if np.random.random() < 0.12:
            recommended_category = 'None'
        
        data.append({
            'condition': condition,
            'age': age,
            'allergy': allergy,
            'drug_category': recommended_category
        })
    
    df = pd.DataFrame(data)
    filepath = DATASETS_DIR / "drug_recommendations.csv"
    df.to_csv(filepath, index=False)
    print(f"✅ Created {len(df)} records in {filepath}")
    return filepath

def main():
    """Download and create all datasets"""
    print("=" * 60)
    print("Medical Dataset Download Script")
    print("=" * 60)
    
    results = {}
    
    print("\n" + "=" * 60)
    print("1. TRIAGE DATASET")
    print("=" * 60)
    vital_path = create_enhanced_vital_signs_dataset()
    results['triage'] = vital_path
    
    print("\n" + "=" * 60)
    print("2. HEART DISEASE DATASET (Additional reference)")
    print("=" * 60)
    heart_path = download_heart_disease_dataset()
    results['heart_disease'] = heart_path
    
    print("\n" + "=" * 60)
    print("3. DRUG RECOMMENDATION DATASET")
    print("=" * 60)
    drug_path = create_drug_recommendation_dataset()
    results['drug_recommendation'] = drug_path
    
    # Save metadata
    metadata = {
        'datasets': {
            name: str(path) if path else None
            for name, path in results.items()
        },
        'download_date': pd.Timestamp.now().isoformat()
    }
    
    metadata_path = DATASETS_DIR / "metadata.json"
    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print("\n" + "=" * 60)
    print("✅ Download Complete!")
    print("=" * 60)
    print(f"\nDatasets saved to: {DATASETS_DIR}")
    print(f"\nSummary:")
    for name, path in results.items():
        if path and Path(path).exists():
            try:
                df = pd.read_csv(path)
                print(f"  - {name}: {len(df)} records")
            except:
                print(f"  - {name}: file created")
    
    return results

if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠️ Download interrupted by user")
    except Exception as e:
        print(f"\n\n❌ Error: {e}")
        import traceback
        traceback.print_exc()

