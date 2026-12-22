"""
report.py - PDF report generator using ReportLab for LIVERCARE AI

Generates a clean, professional downloadable PDF containing:
- LIVERCARE AI header/title
- Patient details and report date
- Complete blood-test values table
- Decision Tree prediction and model-estimated probability
- Model limitations, general educational guidance, and medical disclaimer
"""

import os
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REPORTS_DIR = os.path.join(BASE_DIR, "reports")


# Generate a downloadable PDF report for one saved prediction record
def generate_pdf_report(record):
    os.makedirs(REPORTS_DIR, exist_ok=True)
    filename = f"livercare_report_{record['id']}.pdf"
    file_path = os.path.join(REPORTS_DIR, filename)

    doc = SimpleDocTemplate(
        file_path,
        pagesize=A4,
        rightMargin=1.8 * cm,
        leftMargin=1.8 * cm,
        topMargin=1.8 * cm,
        bottomMargin=1.8 * cm,
        title="LIVERCARE AI Analysis Report",
    )

    styles = getSampleStyleSheet()
    navy = colors.HexColor("#0F2A47")
    teal = colors.HexColor("#0D9488")
    amber = colors.HexColor("#B45309")
    green = colors.HexColor("#047857")
    slate_bg = colors.HexColor("#F1F5F9")
    border_col = colors.HexColor("#CBD5E1")
    text_muted = colors.HexColor("#475569")

    title_style = ParagraphStyle(
        "TitleStyle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=20,
        textColor=navy,
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "SubtitleStyle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        textColor=text_muted,
        spaceAfter=10,
    )
    section_style = ParagraphStyle(
        "SectionStyle",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=12,
        textColor=navy,
        spaceBefore=12,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "BodyStyle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=6,
    )

    elements = []

    # Header
    elements.append(Paragraph("LIVERCARE AI", title_style))
    elements.append(
        Paragraph(
            "Liver Disease Prediction and Risk Analysis System &bull; Educational Prototype Report",
            subtitle_style,
        )
    )
    elements.append(HRFlowable(width="100%", thickness=1.5, color=teal, spaceAfter=12))

    # Patient Details Table
    elements.append(Paragraph("1. Patient Details", section_style))
    patient_table_data = [
        ["Patient Name", str(record.get("patient_name", "Anonymous")), "Report Date", str(record["date"])],
        ["Age", f"{record['age']} years", "Gender", str(record["gender"])],
        ["Record ID", f"#{record['id']}", "Model Algorithm", "Decision Tree (max_depth=4)"],
    ]
    patient_table = Table(patient_table_data, colWidths=[3.4 * cm, 5.2 * cm, 3.4 * cm, 5.4 * cm])
    patient_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), slate_bg),
                ("BACKGROUND", (2, 0), (2, -1), slate_bg),
                ("TEXTCOLOR", (0, 0), (-1, -1), navy),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("GRID", (0, 0), (-1, -1), 0.5, border_col),
                ("PADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    elements.append(patient_table)

    # Prediction Summary Box
    elements.append(Paragraph("2. AI Model Prediction Summary", section_style))
    is_positive = int(record["prediction"]) == 1
    badge_color = amber if is_positive else green
    badge_bg = colors.HexColor("#FEF3C7") if is_positive else colors.HexColor("#D1FAE5")

    summary_data = [
        [
            "Predicted Dataset Class",
            record["prediction_label"],
        ],
        [
            "Positive-Class Probability",
            f"{record['positive_probability']:.1f}%",
        ],
        [
            "Negative-Class Probability",
            f"{record['negative_probability']:.1f}%",
        ],
    ]
    summary_table = Table(summary_data, colWidths=[6.2 * cm, 11.2 * cm])
    summary_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), badge_bg),
                ("TEXTCOLOR", (1, 0), (1, 0), badge_color),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, 1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("GRID", (0, 0), (-1, -1), 0.5, border_col),
                ("PADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    elements.append(summary_table)
    elements.append(Spacer(1, 6))
    elements.append(
        Paragraph(
            "The displayed percentage represents the Decision Tree model's estimated probability "
            "for the positive class in the training dataset (Indian Liver Patient Dataset). "
            "It is not a medically validated estimate of an individual's actual disease risk.",
            body_style,
        )
    )

    # Blood-Test Values Table
    elements.append(Paragraph("3. Blood-Test Input Summary", section_style))
    lab_rows = [
        ["Parameter", "Entered Value", "Unit"],
        ["Total Bilirubin (TB)", f"{record['total_bilirubin']}", "mg/dL"],
        ["Direct Bilirubin (DB)", f"{record['direct_bilirubin']}", "mg/dL"],
        ["Alkaline Phosphotase (Alkphos)", f"{record['alkaline_phosphotase']}", "IU/L"],
        ["SGPT (ALT)", f"{record['sgpt']}", "IU/L"],
        ["SGOT (AST)", f"{record['sgot']}", "IU/L"],
        ["Total Proteins (TP)", f"{record['total_proteins']}", "g/dL"],
        ["Albumin (ALB)", f"{record['albumin']}", "g/dL"],
        ["A/G Ratio", f"{record['ag_ratio']}", "ratio"],
    ]
    lab_table = Table(lab_rows, colWidths=[8.0 * cm, 5.0 * cm, 4.4 * cm])
    lab_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), navy),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, slate_bg]),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("GRID", (0, 0), (-1, -1), 0.5, border_col),
                ("PADDING", (0, 0), (-1, -1), 6.5),
            ]
        )
    )
    elements.append(lab_table)

    # Model Limitations
    elements.append(Paragraph("4. Model Limitations", section_style))
    elements.append(
        Paragraph(
            "&bull; The Indian Liver Patient Dataset (583 records) only supports binary classification: "
            "liver-patient record (1) vs non-liver-patient record (0). It cannot identify specific "
            "conditions such as fatty liver, hepatitis, or cirrhosis.<br/>"
            "&bull; Decision Tree probability estimates need further clinical validation and calibration "
            "before they could ever be used in healthcare settings.",
            body_style,
        )
    )

    # General Guidance
    elements.append(Paragraph("5. General Educational Guidance", section_style))
    if is_positive:
        guidance_text = (
            "Your blood-test values showed similarities with positive records in the dataset. "
            "Please share your actual laboratory report with a qualified physician or hepatologist "
            "for proper clinical interpretation and any necessary follow-up testing. Maintain balanced "
            "nutrition, stay hydrated, avoid alcohol, and never self-medicate."
        )
    else:
        guidance_text = (
            "Your blood-test values showed similarities with non-liver-patient records in the dataset. "
            "Continue routine preventive check-ups with a healthcare provider, eat a balanced diet, "
            "exercise regularly, limit alcohol intake, and seek medical advice if any symptoms arise."
        )
    elements.append(Paragraph(guidance_text, body_style))

    # Disclaimer
    elements.append(Spacer(1, 10))
    elements.append(HRFlowable(width="100%", thickness=0.8, color=border_col, spaceAfter=8))
    elements.append(
        Paragraph(
            "<b>MEDICAL DISCLAIMER:</b> LIVERCARE AI is an educational college mini-project "
            "prototype. It is not a medical device, does not provide a medical diagnosis, "
            "does not prescribe medicines, and must never replace consultation with a qualified "
            "healthcare professional.",
            ParagraphStyle(
                "Disclaimer",
                parent=body_style,
                fontSize=8.5,
                textColor=text_muted,
            ),
        )
    )

    doc.build(elements)
    return file_path
