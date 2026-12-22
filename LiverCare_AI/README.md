# LIVERCARE AI – Liver Disease Prediction and Risk Analysis System

An educational **first-year college mini-project** built with Python, Flask, Scikit-learn, Matplotlib, SQLite, and ReportLab.

## Medical Disclaimer

LIVERCARE AI is strictly an **educational prototype**. It is **not** a medical diagnosis tool and must never replace consultation with a qualified healthcare professional. The **Indian Liver Patient Dataset (ILPD)** supports only **binary classification** (liver-patient record vs non-liver-patient record). It cannot diagnose specific diseases such as fatty liver, hepatitis, or cirrhosis.

## Folder Structure

```
LiverCare_AI/
├── app.py                   # Flask web routes and input validation
├── model.py                 # Decision Tree training, evaluation, charts, prediction
├── disease_info.py          # Educational content for 7 liver conditions
├── report.py                # ReportLab downloadable PDF generator
├── database.py              # SQLite history storage (save, list, delete)
├── indian_liver_patient.csv # UCI ILPD dataset (583 patient records)
├── liver_model.pkl          # Created automatically when model trains
├── requirements.txt         # Python package dependencies
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── analysis.html
│   ├── results.html
│   ├── diseases.html
│   └── history.html
├── static/
│   ├── style.css
│   └── images/              # Matplotlib charts saved here
└── reports/                 # Generated PDF reports saved here
```

## Installation & Running Locally

1. Open a terminal inside the `LiverCare_AI` folder.
2. (Recommended) Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # macOS / Linux:
   source venv/bin/activate
   ```
3. Install all required packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Train the Decision Tree model (and generate Matplotlib charts):
   ```bash
   python model.py
   ```
5. Start the Flask website:
   ```bash
   python app.py
   ```
6. Open your browser and visit:
   ```
   http://127.0.0.1:5000
   ```

## Dataset Source

Indian Liver Patient Dataset (ILPD), UCI Machine Learning Repository (ID 225):
https://archive.ics.uci.edu/dataset/225/ilpd+indian+liver+patient+dataset

- 583 patient records (416 positive class, 167 negative class)
- 10 input features: Age, Gender, TB, DB, Alkphos, Sgpt, Sgot, TP, ALB, A/G Ratio
- Missing values: 4 missing `A/G Ratio` entries imputed with the column median
- Target mapping: original `1` → `1` (Positive), original `2` → `0` (Negative)

## Model Details

- Algorithm: `DecisionTreeClassifier(max_depth=4, class_weight="balanced", random_state=42)`
- Split: 80% training / 20% testing with stratification (`stratify=y`)
- Probability extraction: mapped using `model.classes_` rather than assuming array order
- Evaluation metrics: Accuracy, Precision, Recall, F1-score, Confusion Matrix (printed by `python model.py` and displayed on the Results page)
