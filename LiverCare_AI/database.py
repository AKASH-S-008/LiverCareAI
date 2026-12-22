"""
database.py - Simple SQLite history storage for LIVERCARE AI

Stores a minimal local history of previous predictions so students can
review past test runs and delete individual entries.
Only stores: patient name (optional), date, age, prediction result,
and model-estimated positive-class probability (plus test inputs needed
to re-download a PDF report).
"""

import os
import sqlite3
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "livercare_history.db")


# Create the SQLite table if it does not already exist
def init_database():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_name TEXT,
            date TEXT NOT NULL,
            age INTEGER NOT NULL,
            gender TEXT NOT NULL,
            total_bilirubin REAL NOT NULL,
            direct_bilirubin REAL NOT NULL,
            alkaline_phosphotase REAL NOT NULL,
            sgpt REAL NOT NULL,
            sgot REAL NOT NULL,
            total_proteins REAL NOT NULL,
            albumin REAL NOT NULL,
            ag_ratio REAL NOT NULL,
            prediction INTEGER NOT NULL,
            prediction_label TEXT NOT NULL,
            positive_probability REAL NOT NULL,
            negative_probability REAL NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()


# Save one patient prediction into the SQLite database and return its row ID
def save_prediction(patient_data, result):
    init_database()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    patient_name = patient_data.get("patient_name", "").strip()
    if patient_name == "":
        patient_name = "Anonymous"

    report_date = datetime.now().strftime("%Y-%m-%d %H:%M")

    cursor.execute(
        """
        INSERT INTO predictions (
            patient_name, date, age, gender,
            total_bilirubin, direct_bilirubin, alkaline_phosphotase,
            sgpt, sgot, total_proteins, albumin, ag_ratio,
            prediction, prediction_label, positive_probability, negative_probability
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            patient_name,
            report_date,
            int(patient_data["age"]),
            patient_data["gender"],
            float(patient_data["total_bilirubin"]),
            float(patient_data["direct_bilirubin"]),
            float(patient_data["alkaline_phosphotase"]),
            float(patient_data["sgpt"]),
            float(patient_data["sgot"]),
            float(patient_data["total_proteins"]),
            float(patient_data["albumin"]),
            float(patient_data["ag_ratio"]),
            int(result["prediction"]),
            result["prediction_label"],
            float(result["positive_probability"]),
            float(result["negative_probability"]),
        ),
    )
    new_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return new_id


# Retrieve all saved predictions, newest first
def get_history():
    init_database()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM predictions ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()

    history_list = []
    for row in rows:
        history_list.append(dict(row))
    return history_list


# Fetch a single prediction record by its ID (used for PDF downloads)
def get_prediction_by_id(record_id):
    init_database()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM predictions WHERE id = ?", (record_id,))
    row = cursor.fetchone()
    conn.close()
    if row is None:
        return None
    return dict(row)


# Delete one prediction record by its ID
def delete_prediction(record_id):
    init_database()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM predictions WHERE id = ?", (record_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted
