"""
app.py - Main Flask web application for LIVERCARE AI

Routes:
- /                 -> Home page (home)
- /analysis         -> Patient Analysis form (analysis)
- /results/<id>     -> AI Prediction Results dashboard (results)
- /diseases         -> Educational Liver Disease Library (diseases)
- /history          -> Saved prediction history (history)
- /download/<id>    -> Download generated PDF report
- /delete/<id>      -> Delete a prediction record from history
"""

from flask import Flask, render_template, request, redirect, url_for, send_file, flash

from model import (
    load_or_train_model,
    predict_disease,
    evaluate_model,
    get_possible_conditions_guide,
)
from disease_info import get_disease_information
from database import (
    init_database,
    save_prediction,
    get_history,
    get_prediction_by_id,
    delete_prediction,
)
from report import generate_pdf_report

app = Flask(__name__)
app.secret_key = "livercare-ai-educational-secret"

# Prepare database and trained model when the app starts
init_database()


# Helper function to validate all form inputs before running the ML model
def validate_patient_form(form_data):
    errors = []
    cleaned = {}

    # Optional patient name
    cleaned["patient_name"] = form_data.get("patient_name", "").strip()

    # Validate Age
    raw_age = form_data.get("age", "").strip()
    if raw_age == "":
        errors.append("Age is required.")
    else:
        try:
            age = int(float(raw_age))
            if age <= 0 or age > 120:
                errors.append("Age must be a positive number between 1 and 120.")
            else:
                cleaned["age"] = age
        except ValueError:
            errors.append("Age must be a valid number.")

    # Validate Gender
    gender = form_data.get("gender", "").strip()
    if gender not in ["Male", "Female"]:
        errors.append("Please select a valid gender (Male or Female).")
    else:
        cleaned["gender"] = gender

    # Mandatory numeric blood-test fields
    numeric_fields = [
        ("total_bilirubin", "Total Bilirubin"),
        ("direct_bilirubin", "Direct Bilirubin"),
        ("alkaline_phosphotase", "Alkaline Phosphotase"),
        ("sgpt", "SGPT (ALT)"),
        ("sgot", "SGOT (AST)"),
        ("total_proteins", "Total Proteins"),
        ("albumin", "Albumin"),
        ("ag_ratio", "A/G Ratio"),
    ]

    for key, label in numeric_fields:
        raw_value = form_data.get(key, "").strip()
        if raw_value == "":
            errors.append(f"{label} is required.")
            continue
        try:
            num_val = float(raw_value)
            if num_val < 0:
                errors.append(f"{label} cannot be negative.")
            else:
                cleaned[key] = num_val
        except ValueError:
            errors.append(f"{label} must be a valid number.")

    return cleaned, errors


# PAGE 1: Home page
@app.route("/")
def home():
    return render_template("index.html")


# PAGE 2: Patient analysis form (GET displays form, POST runs ML prediction)
@app.route("/analysis", methods=["GET", "POST"])
def analysis():
    if request.method == "POST":
        patient_data, errors = validate_patient_form(request.form)

        if errors:
            return render_template(
                "analysis.html",
                errors=errors,
                form_values=request.form,
            )

        # Ensure the Decision Tree model is ready and make a prediction
        try:
            prediction_result = predict_disease(patient_data)
        except FileNotFoundError as exc:
            return render_template(
                "analysis.html",
                errors=[str(exc)],
                form_values=request.form,
            )

        # Save prediction into SQLite history and redirect to the Results page
        record_id = save_prediction(patient_data, prediction_result)
        return redirect(url_for("results", record_id=record_id))

    return render_template("analysis.html", errors=[], form_values={})


# PAGE 3: AI Prediction Results dashboard
@app.route("/results/<int:record_id>")
def results(record_id):
    record = get_prediction_by_id(record_id)
    if record is None:
        flash("Prediction record not found.", "error")
        return redirect(url_for("history"))

    # Make sure evaluation charts and real metrics exist
    metrics = evaluate_model()
    conditions_guide = get_possible_conditions_guide(record)
    return render_template(
        "results.html",
        record=record,
        metrics=metrics,
        conditions_guide=conditions_guide,
    )


# PAGE 4: Educational liver disease library
@app.route("/diseases")
def diseases():
    disease_list = get_disease_information()
    return render_template("diseases.html", diseases=disease_list)


# PAGE 5: PDF report generation & download
@app.route("/download/<int:record_id>")
def download_report(record_id):
    record = get_prediction_by_id(record_id)
    if record is None:
        flash("Prediction record not found.", "error")
        return redirect(url_for("history"))

    pdf_path = generate_pdf_report(record)
    return send_file(
        pdf_path,
        as_attachment=True,
        download_name=f"LIVERCARE_AI_Report_{record_id}.pdf",
    )


# PAGE 6: Prediction history table
@app.route("/history")
def history():
    records = get_history()
    return render_template("history.html", records=records)


# Delete a single history record
@app.route("/delete/<int:record_id>", methods=["POST"])
def delete_record(record_id):
    delete_prediction(record_id)
    flash("Prediction record deleted.", "success")
    return redirect(url_for("history"))


if __name__ == "__main__":
    # Train or load the model on startup so charts are ready right away
    try:
        load_or_train_model()
        print("LIVERCARE AI model loaded successfully.")
    except FileNotFoundError as error:
        print("WARNING:", error)

    print("Starting LIVERCARE AI at http://127.0.0.1:5000")
    app.run(debug=True)
