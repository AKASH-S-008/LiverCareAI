"""
model.py - Machine Learning module for LIVERCARE AI

This file handles:
1. Loading and cleaning the Indian Liver Patient Dataset (ILPD).
2. Training a Decision Tree Classifier using scikit-learn.
3. Evaluating the model and generating Matplotlib charts.
4. Making predictions for new patient blood-test values.

NOTE: This is an educational prototype using a binary classifier.
It only estimates similarity to class 1 (liver-patient record) vs
class 0 (non-liver-patient record) in the dataset. It does NOT
diagnose specific liver diseases.
"""

import os
import joblib
import numpy as np
import pandas as pd
import matplotlib

# Use a non-interactive backend so charts can be saved on any laptop or server
matplotlib.use("Agg")
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
)

# File paths used across this module
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "indian_liver_patient.csv")
MODEL_PATH = os.path.join(BASE_DIR, "liver_model.pkl")
CHARTS_DIR = os.path.join(BASE_DIR, "static", "images")

# Standard column names for the Indian Liver Patient Dataset
COLUMN_NAMES = [
    "Age",
    "Gender",
    "TB",
    "DB",
    "Alkphos",
    "Sgpt",
    "Sgot",
    "TP",
    "ALB",
    "A/G Ratio",
    "Selector",
]

# The 10 input features in the exact order expected by the model
FEATURE_COLUMNS = [
    "Age",
    "Gender",
    "TB",
    "DB",
    "Alkphos",
    "Sgpt",
    "Sgot",
    "TP",
    "ALB",
    "A/G Ratio",
]


# Load the dataset from CSV, clean missing values, and encode labels
def load_data(csv_path=DATA_PATH):
    if not os.path.exists(csv_path):
        raise FileNotFoundError(
            "Dataset not found at: " + csv_path + ". "
            "Please place 'indian_liver_patient.csv' inside the LiverCare_AI folder."
        )

    # Check whether the CSV already has a header row
    with open(csv_path, "r", encoding="utf-8") as file:
        first_line = file.readline().strip()

    has_header = first_line.lower().startswith("age")

    if has_header:
        df = pd.read_csv(csv_path)
        # Ensure consistent column names even if Kaggle header wording differs
        df.columns = COLUMN_NAMES
    else:
        df = pd.read_csv(csv_path, header=None, names=COLUMN_NAMES)

    # Convert Gender text into numbers: Female = 0, Male = 1
    df["Gender"] = df["Gender"].astype(str).str.strip().str.lower().map(
        {"female": 0, "male": 1}
    )

    # Convert numeric columns safely in case of blank strings
    for col in FEATURE_COLUMNS + ["Selector"]:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # Fill missing values (for example, 4 missing A/G Ratio values) with the median
    median_values = {}
    for col in FEATURE_COLUMNS:
        col_median = df[col].median()
        median_values[col] = float(col_median)
        df[col] = df[col].fillna(col_median)

    # Drop any row whose target label is missing
    df = df.dropna(subset=["Selector"])

    # Convert original dataset labels:
    # 1 = Liver patient (positive class -> 1)
    # 2 = Non-liver patient (negative class -> 0)
    df["Target"] = df["Selector"].apply(lambda value: 1 if int(value) == 1 else 0)

    X = df[FEATURE_COLUMNS]
    y = df["Target"]

    return X, y, df, median_values


# Create and save Matplotlib charts for model evaluation
def save_evaluation_charts(y_test, y_pred, model, df):
    os.makedirs(CHARTS_DIR, exist_ok=True)

    # 1. Feature Importance chart
    importances = model.feature_importances_
    order = np.argsort(importances)
    sorted_names = [FEATURE_COLUMNS[idx] for idx in order]
    sorted_scores = importances[order]

    fig, ax = plt.subplots(figsize=(5.6, 4.2))
    ax.barh(sorted_names, sorted_scores, color="#0D9488")
    ax.set_xlabel("Decision Tree Feature Importance", fontsize=9, color="#334155")
    ax.set_title("Most Influential Blood-Test Features", fontsize=11, fontweight="bold", color="#0F2A47", pad=12)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    plt.tight_layout()
    plt.savefig(os.path.join(CHARTS_DIR, "feature_importance.png"), dpi=140)
    plt.close(fig)

    # 3. Dataset Class Distribution chart
    counts = df["Target"].value_counts().sort_index()
    labels = ["Non-Liver Patient (0)", "Liver Patient (1)"]
    values = [int(counts.get(0, 0)), int(counts.get(1, 0))]

    fig, ax = plt.subplots(figsize=(5.0, 3.8))
    bars = ax.bar(labels, values, color=["#059669", "#D97706"], width=0.52)
    ax.set_ylabel("Number of Records", fontsize=9, color="#334155")
    ax.set_title("ILPD Dataset Class Distribution (n=" + str(len(df)) + ")", fontsize=11, fontweight="bold", color="#0F2A47", pad=12)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    for bar, val in zip(bars, values):
        ax.text(bar.get_x() + bar.get_width() / 2, val + 6, str(val), ha="center", fontsize=10, fontweight="bold", color="#0F2A47")
    plt.tight_layout()
    plt.savefig(os.path.join(CHARTS_DIR, "class_distribution.png"), dpi=140)
    plt.close(fig)


# Train the Decision Tree model, evaluate it, and save it using joblib
def train_model():
    X, y, df, median_values = load_data()

    # 80:20 stratified train-test split so both sets preserve class balance
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=42
    )

    # Create and train the Decision Tree Classifier
    model = DecisionTreeClassifier(
        max_depth=4,
        class_weight="balanced",
        random_state=42,
    )
    model.fit(X_train, y_train)

    # Evaluate on the unseen 20% test split
    y_pred = model.predict(X_test)
    cm = confusion_matrix(y_test, y_pred, labels=[0, 1])

    metrics = {
        "total_records": int(len(df)),
        "train_records": int(len(X_train)),
        "test_records": int(len(X_test)),
        "positive_records": int((y == 1).sum()),
        "negative_records": int((y == 0).sum()),
        "accuracy": round(float(accuracy_score(y_test, y_pred)) * 100, 2),
        "precision": round(float(precision_score(y_test, y_pred, zero_division=0)) * 100, 2),
        "recall": round(float(recall_score(y_test, y_pred, zero_division=0)) * 100, 2),
        "f1_score": round(float(f1_score(y_test, y_pred, zero_division=0)) * 100, 2),
        "confusion_matrix": {
            "tn": int(cm[0][0]),
            "fp": int(cm[0][1]),
            "fn": int(cm[1][0]),
            "tp": int(cm[1][1]),
        },
        "feature_importances": [
            {"feature": col, "importance": round(float(imp) * 100, 2)}
            for col, imp in zip(FEATURE_COLUMNS, model.feature_importances_)
        ],
    }

    # Save Matplotlib evaluation charts
    save_evaluation_charts(y_test, y_pred, model, df)

    # Save the trained model together with metrics and medians
    bundle = {
        "model": model,
        "metrics": metrics,
        "medians": median_values,
        "features": FEATURE_COLUMNS,
    }
    joblib.dump(bundle, MODEL_PATH)

    return bundle


# Load the saved model bundle, or train a new one if it does not exist yet
def load_or_train_model():
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return train_model()


# Return evaluation metrics (accuracy, precision, recall, F1, confusion matrix)
def evaluate_model():
    bundle = load_or_train_model()
    return bundle["metrics"]


# Predict liver-patient class and probabilities for one patient record
def predict_disease(patient_data):
    bundle = load_or_train_model()
    model = bundle["model"]

    # Convert gender string to numeric encoding used during training
    gender_text = str(patient_data["gender"]).strip().lower()
    gender_num = 1 if gender_text == "male" else 0

    # Build a single-row DataFrame so column names match training
    row = pd.DataFrame(
        [
            {
                "Age": float(patient_data["age"]),
                "Gender": gender_num,
                "TB": float(patient_data["total_bilirubin"]),
                "DB": float(patient_data["direct_bilirubin"]),
                "Alkphos": float(patient_data["alkaline_phosphotase"]),
                "Sgpt": float(patient_data["sgpt"]),
                "Sgot": float(patient_data["sgot"]),
                "TP": float(patient_data["total_proteins"]),
                "ALB": float(patient_data["albumin"]),
                "A/G Ratio": float(patient_data["ag_ratio"]),
            }
        ],
        columns=FEATURE_COLUMNS,
    )

    # Get class prediction and probability distribution from the Decision Tree
    predicted_class = int(model.predict(row)[0])
    probabilities = model.predict_proba(row)[0]

    # Safely look up each probability by its actual label in model.classes_
    class_list = [int(c) for c in model.classes_]
    positive_index = class_list.index(1)
    negative_index = class_list.index(0)

    positive_probability = round(float(probabilities[positive_index]) * 100, 1)
    negative_probability = round(float(probabilities[negative_index]) * 100, 1)

    if predicted_class == 1:
        label = "Positive Liver-Patient Pattern"
    else:
        label = "Negative (Non-Liver-Patient) Pattern"

    return {
        "prediction": predicted_class,
        "prediction_label": label,
        "positive_probability": positive_probability,
        "negative_probability": negative_probability,
        "classes": class_list,
    }


# Return educational blood-test pattern notes (NOT a disease diagnosis)
def get_possible_conditions_guide(record):
    guide = []

    if float(record["sgpt"]) > 40 or float(record["sgot"]) > 40:
        guide.append({
            "pattern": "Elevated Liver Enzymes (SGPT / SGOT)",
            "marker_summary": f"SGPT: {record['sgpt']} IU/L · SGOT: {record['sgot']} IU/L",
            "conditions": [
                "Fatty Liver Disease (MASLD)",
                "Hepatitis A, B, or C",
                "Alcohol-Associated Liver Disease",
                "Autoimmune Hepatitis",
            ],
            "explanation": (
                "Higher ALT/AST readings above typical adult ranges (~40 IU/L) can reflect "
                "liver cell stress or inflammation. Doctors review metabolic, viral, "
                "alcohol-related, or autoimmune causes."
            ),
        })

    if float(record["total_bilirubin"]) > 1.2 or float(record["direct_bilirubin"]) > 0.3:
        guide.append({
            "pattern": "Elevated Bilirubin Levels",
            "marker_summary": f"Total: {record['total_bilirubin']} mg/dL · Direct: {record['direct_bilirubin']} mg/dL",
            "conditions": [
                "Hepatitis A, B, or C",
                "Liver Cirrhosis",
                "Alcohol-Associated Liver Disease",
            ],
            "explanation": (
                "Bilirubin rises when the liver has difficulty processing waste pigment "
                "or when bile flow is slowed."
            ),
        })

    if float(record["alkaline_phosphotase"]) > 147:
        guide.append({
            "pattern": "Elevated Alkaline Phosphotase",
            "marker_summary": f"Alkphos: {record['alkaline_phosphotase']} IU/L",
            "conditions": [
                "Liver Cirrhosis",
                "Fatty Liver Disease (MASLD)",
                "Bile-duct irritation or blockage",
            ],
            "explanation": (
                "Elevated alkaline phosphotase can relate to bile-duct or liver conditions, "
                "though non-liver factors such as bone activity or medications can also raise it."
            ),
        })

    if (
        float(record["albumin"]) < 3.5
        or float(record["total_proteins"]) < 6.0
        or float(record["ag_ratio"]) < 1.0
    ):
        guide.append({
            "pattern": "Lower Protein / Albumin Pattern",
            "marker_summary": f"TP: {record['total_proteins']} g/dL · Albumin: {record['albumin']} g/dL · A/G: {record['ag_ratio']}",
            "conditions": [
                "Liver Cirrhosis",
                "Chronic Hepatitis B or C",
                "Autoimmune Hepatitis",
            ],
            "explanation": (
                "Lower albumin or A/G ratio can occur when chronic liver conditions reduce "
                "protein production, or due to nutritional and other factors."
            ),
        })

    return guide


# Allow running "python model.py" directly to train and inspect evaluation scores
if __name__ == "__main__":
    print("Training Decision Tree model on Indian Liver Patient Dataset...")
    result = train_model()
    m = result["metrics"]
    print("Total Records :", m["total_records"])
    print("Train / Test  :", m["train_records"], "/", m["test_records"])
    print("Accuracy      :", m["accuracy"], "%")
    print("Precision     :", m["precision"], "%")
    print("Recall        :", m["recall"], "%")
    print("F1-Score      :", m["f1_score"], "%")
    print("Confusion Mat :", m["confusion_matrix"])
    print("Saved model to:", MODEL_PATH)
