import express from 'express';
import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import JSZip from 'jszip';
import { getTrainedModel, predictLiver, getPossibleConditionsGuide } from './server/ml.mjs';
import { DISEASE_LIBRARY, PROJECT_FILE_GUIDES } from './server/data.mjs';
import {
  renderHomePage,
  renderAnalysisPage,
  renderResultsPage,
  renderDiseasesPage,
  renderHistoryPage,
  renderCodePage,
} from './server/templates.mjs';

const PORT = 3000;
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static pure CSS & generated healthcare images
app.use(express.static(path.resolve(process.cwd(), 'public')));
app.use('/src/assets', express.static(path.resolve(process.cwd(), 'src', 'assets')));

const DATA_DIR = path.resolve(process.cwd(), 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'prediction_history.json');

function readHistory() {
  try {
    if (!fs.existsSync(HISTORY_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeHistory(items) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

function formatDateNow() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function validateInput(body) {
  const errors = [];
  const patientName = typeof body.patient_name === 'string' ? body.patient_name.trim() : '';

  let age = NaN;
  if (body.age === undefined || body.age === null || String(body.age).trim() === '') {
    errors.push('Age is required.');
  } else {
    age = Number(body.age);
    if (!Number.isFinite(age) || age <= 0 || age > 120) {
      errors.push('Age must be a positive number between 1 and 120.');
    }
  }

  const genderRaw = typeof body.gender === 'string' ? body.gender.trim() : '';
  if (genderRaw !== 'Male' && genderRaw !== 'Female') {
    errors.push('Please select a gender (Male or Female).');
  }

  const fieldSpecs = [
    ['total_bilirubin', 'Total Bilirubin'],
    ['direct_bilirubin', 'Direct Bilirubin'],
    ['alkaline_phosphotase', 'Alkaline Phosphotase'],
    ['sgpt', 'SGPT (ALT)'],
    ['sgot', 'SGOT (AST)'],
    ['total_proteins', 'Total Proteins'],
    ['albumin', 'Albumin'],
    ['ag_ratio', 'A/G Ratio'],
  ];

  const nums = {};
  for (const [key, label] of fieldSpecs) {
    const raw = body[key];
    if (raw === undefined || raw === null || String(raw).trim() === '') {
      errors.push(`${label} is required.`);
      continue;
    }
    const val = Number(raw);
    if (!Number.isFinite(val)) {
      errors.push(`${label} must be a valid number.`);
    } else if (val < 0) {
      errors.push(`${label} cannot be negative.`);
    } else {
      nums[key] = val;
    }
  }

  if (errors.length > 0) return { errors };

  return {
    errors: [],
    cleaned: {
      patient_name: patientName || 'Anonymous',
      age: Math.round(age),
      gender: genderRaw,
      total_bilirubin: nums.total_bilirubin,
      direct_bilirubin: nums.direct_bilirubin,
      alkaline_phosphotase: nums.alkaline_phosphotase,
      sgpt: nums.sgpt,
      sgot: nums.sgot,
      total_proteins: nums.total_proteins,
      albumin: nums.albumin,
      ag_ratio: nums.ag_ratio,
    },
  };
}

function collectPythonFiles() {
  const root = path.resolve(process.cwd(), 'LiverCare_AI');
  const files = [];
  for (const relPath of Object.keys(PROJECT_FILE_GUIDES)) {
    const full = path.join(root, relPath);
    if (!fs.existsSync(full)) continue;
    const stats = fs.statSync(full);
    const content =
      relPath === 'indian_liver_patient.csv'
        ? fs.readFileSync(full, 'utf-8').split('\n').slice(0, 26).join('\n') +
          '\n... (showing first 25 of 583 patient records; full CSV included in ZIP download)'
        : fs.readFileSync(full, 'utf-8');
    files.push({
      path: relPath,
      size: stats.size,
      guide: PROJECT_FILE_GUIDES[relPath] || 'Project file',
      content,
    });
  }
  return files;
}

// --- Pure HTML Pages ---

app.get('/', (_req, res) => {
  const { metrics } = getTrainedModel();
  res.type('html').send(renderHomePage(metrics));
});

app.get('/analysis', (req, res) => {
  let values = {};
  if (req.query.sample === 'a') {
    values = {
      patient_name: 'Demo Patient A',
      age: '34',
      gender: 'Female',
      total_bilirubin: '0.7',
      direct_bilirubin: '0.1',
      alkaline_phosphotase: '182',
      sgpt: '18',
      sgot: '21',
      total_proteins: '6.9',
      albumin: '3.7',
      ag_ratio: '1.15',
    };
  } else if (req.query.sample === 'b') {
    values = {
      patient_name: 'Demo Patient B',
      age: '58',
      gender: 'Male',
      total_bilirubin: '6.8',
      direct_bilirubin: '3.2',
      alkaline_phosphotase: '410',
      sgpt: '95',
      sgot: '124',
      total_proteins: '6.1',
      albumin: '2.7',
      ag_ratio: '0.79',
    };
  }
  res.type('html').send(renderAnalysisPage({ values, errors: [] }));
});

app.post('/analysis', (req, res) => {
  const { cleaned, errors } = validateInput(req.body ?? {});
  if (!cleaned || errors.length > 0) {
    return res.status(400).type('html').send(renderAnalysisPage({ values: req.body ?? {}, errors }));
  }

  const output = predictLiver(cleaned);
  const history = readHistory();
  const nextId = history.length > 0 ? Math.max(...history.map((h) => h.id)) + 1 : 1;

  const record = {
    id: nextId,
    patient_name: cleaned.patient_name,
    date: formatDateNow(),
    age: cleaned.age,
    gender: cleaned.gender,
    total_bilirubin: cleaned.total_bilirubin,
    direct_bilirubin: cleaned.direct_bilirubin,
    alkaline_phosphotase: cleaned.alkaline_phosphotase,
    sgpt: cleaned.sgpt,
    sgot: cleaned.sgot,
    total_proteins: cleaned.total_proteins,
    albumin: cleaned.albumin,
    ag_ratio: cleaned.ag_ratio,
    prediction: output.prediction,
    prediction_label: output.prediction_label,
    positive_probability: output.positive_probability,
    negative_probability: output.negative_probability,
    decision_path: output.decision_path,
  };

  history.unshift(record);
  writeHistory(history);
  return res.redirect(`/results/${record.id}`);
});

app.get('/results/:id', (req, res) => {
  const id = Number(req.params.id);
  const record = readHistory().find((r) => r.id === id);
  if (!record) return res.redirect('/history');
  const { metrics } = getTrainedModel();
  const conditionsGuide = getPossibleConditionsGuide(record);
  return res.type('html').send(renderResultsPage(record, metrics, conditionsGuide));
});

app.get('/diseases', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : 'All';
  return res.type('html').send(renderDiseasesPage(DISEASE_LIBRARY, category));
});

app.get('/history', (_req, res) => {
  return res.type('html').send(renderHistoryPage(readHistory()));
});

app.get('/history.csv', (_req, res) => {
  const records = readHistory();
  const header = 'ID,Patient Name,Date,Age,Gender,Prediction,Positive Probability (%)';
  const rows = records.map((r) => [
    r.id,
    `"${String(r.patient_name).replaceAll('"', '""')}"`,
    r.date,
    r.age,
    r.gender,
    r.prediction === 1 ? 'Positive (1)' : 'Negative (0)',
    r.positive_probability.toFixed(1),
  ].join(','));
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="livercare_prediction_history.csv"');
  res.send([header, ...rows].join('\n'));
});

app.post('/delete/:id', (req, res) => {
  const id = Number(req.params.id);
  const filtered = readHistory().filter((r) => r.id !== id);
  writeHistory(filtered);
  res.redirect('/history');
});

app.get('/code', (req, res) => {
  const files = collectPythonFiles();
  const file = typeof req.query.file === 'string' ? req.query.file : 'model.py';
  return res.type('html').send(renderCodePage(files, file));
});

// --- PDF & ZIP Download Endpoints ---

app.get('/api/report/:id', (req, res) => {
  const id = Number(req.params.id);
  const record = readHistory().find((r) => r.id === id);
  if (!record) return res.status(404).send('Prediction record not found.');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="LIVERCARE_AI_Report_${record.id}.pdf"`);

  const doc = new PDFDocument({ margin: 48, size: 'A4' });
  doc.pipe(res);

  const navy = '#0F2A47';
  const teal = '#0D9488';
  const muted = '#475569';
  const border = '#CBD5E1';
  const isPositive = record.prediction === 1;
  const accent = isPositive ? '#B45309' : '#047857';
  const accentBg = isPositive ? '#FEF3C7' : '#D1FAE5';

  doc.fontSize(22).fillColor(navy).font('Helvetica-Bold').text('LIVERCARE AI');
  doc.fontSize(10).fillColor(muted).font('Helvetica').text('Liver Disease Prediction and Risk Analysis System  |  Educational Prototype Report');
  doc.moveDown(0.5);
  doc.moveTo(48, doc.y).lineTo(547, doc.y).lineWidth(1.5).strokeColor(teal).stroke();
  doc.moveDown(1);

  doc.fontSize(12).fillColor(navy).font('Helvetica-Bold').text('1. Patient Details');
  doc.moveDown(0.4);
  const topY = doc.y;
  doc.rect(48, topY, 499, 54).fillAndStroke('#F8FAFC', border);
  doc.fontSize(9.5).fillColor(navy).font('Helvetica-Bold');
  doc.text('Patient Name:', 60, topY + 12);
  doc.text('Report Date:', 300, topY + 12);
  doc.text('Age / Gender:', 60, topY + 32);
  doc.text('Algorithm:', 300, topY + 32);
  doc.font('Helvetica').fillColor('#1E293B');
  doc.text(record.patient_name, 140, topY + 12);
  doc.text(record.date, 378, topY + 12);
  doc.text(`${record.age} years / ${record.gender}`, 140, topY + 32);
  doc.text('Decision Tree (max_depth=4)', 378, topY + 32);
  doc.y = topY + 72;

  doc.fontSize(12).fillColor(navy).font('Helvetica-Bold').text('2. AI Model Prediction Summary');
  doc.moveDown(0.4);
  const sumY = doc.y;
  doc.rect(48, sumY, 499, 64).fillAndStroke(accentBg, border);
  doc.fontSize(13).fillColor(accent).font('Helvetica-Bold').text(record.prediction_label, 62, sumY + 13);
  doc.fontSize(10).fillColor(navy).font('Helvetica').text(
    `Positive-Class Probability (Class 1): ${record.positive_probability.toFixed(1)}%    |    Negative-Class Probability (Class 0): ${record.negative_probability.toFixed(1)}%`,
    62,
    sumY + 38
  );
  doc.y = sumY + 76;

  doc.fontSize(9).fillColor(muted).font('Helvetica').text(
    "The displayed percentage represents the Decision Tree model's estimated probability for the positive class in the training dataset (Indian Liver Patient Dataset). It is not a medically validated estimate of an individual's actual disease risk."
  );
  doc.moveDown(1);

  doc.fontSize(12).fillColor(navy).font('Helvetica-Bold').text('3. Blood-Test Input Summary');
  doc.moveDown(0.4);
  const rows = [
    ['Total Bilirubin (TB)', String(record.total_bilirubin), 'mg/dL'],
    ['Direct Bilirubin (DB)', String(record.direct_bilirubin), 'mg/dL'],
    ['Alkaline Phosphotase (Alkphos)', String(record.alkaline_phosphotase), 'IU/L'],
    ['SGPT (ALT)', String(record.sgpt), 'IU/L'],
    ['SGOT (AST)', String(record.sgot), 'IU/L'],
    ['Total Proteins (TP)', String(record.total_proteins), 'g/dL'],
    ['Albumin (ALB)', String(record.albumin), 'g/dL'],
    ['A/G Ratio', String(record.ag_ratio), 'ratio'],
  ];

  let ry = doc.y;
  doc.rect(48, ry, 499, 24).fill(navy);
  doc.fontSize(9.5).fillColor('#FFFFFF').font('Helvetica-Bold');
  doc.text('Parameter', 60, ry + 7);
  doc.text('Entered Value', 300, ry + 7);
  doc.text('Unit', 440, ry + 7);
  ry += 24;

  rows.forEach(([label, val, unit], idx) => {
    doc.rect(48, ry, 499, 22).fillAndStroke(idx % 2 === 0 ? '#FFFFFF' : '#F1F5F9', border);
    doc.fontSize(9.5).fillColor('#1E293B').font('Helvetica').text(label, 60, ry + 6);
    doc.font('Helvetica-Bold').text(val, 300, ry + 6);
    doc.font('Helvetica').fillColor(muted).text(unit, 440, ry + 6);
    ry += 22;
  });
  doc.y = ry + 18;

  doc.fontSize(12).fillColor(navy).font('Helvetica-Bold').text('4. Model Limitations');
  doc.moveDown(0.3);
  doc.fontSize(9.2).fillColor('#1E293B').font('Helvetica').text(
    '• The Indian Liver Patient Dataset (583 records) supports only binary classification: liver-patient record (1) vs non-liver-patient record (0). It cannot identify specific conditions such as fatty liver, hepatitis, or cirrhosis.\n• Decision Tree probabilities require further clinical validation and probability calibration before any clinical use.'
  );
  doc.moveDown(1);

  doc.moveTo(48, doc.y).lineTo(547, doc.y).lineWidth(0.8).strokeColor(border).stroke();
  doc.moveDown(0.6);
  doc.fontSize(8.5).fillColor(muted).font('Helvetica-Bold').text('MEDICAL DISCLAIMER: ', { continued: true }).font('Helvetica').text(
    'LIVERCARE AI is an educational college mini-project prototype. It is not a medical device, does not diagnose disease, does not prescribe medicines, and is not a replacement for professional medical advice.'
  );

  doc.end();
});

app.get('/api/project-zip', async (_req, res) => {
  try {
    const root = path.resolve(process.cwd(), 'LiverCare_AI');
    const zip = new JSZip();
    const folder = zip.folder('LiverCare_AI');
    if (!folder) throw new Error('Could not create ZIP folder.');
    for (const relPath of Object.keys(PROJECT_FILE_GUIDES)) {
      const full = path.join(root, relPath);
      if (fs.existsSync(full)) {
        folder.file(relPath, fs.readFileSync(full));
      }
    }
    folder.file('static/images/.gitkeep', '');
    folder.file('reports/.gitkeep', '');
    const buffer = await zip.generateAsync({ type: 'nodebuffer' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="LiverCare_AI.zip"');
    res.send(buffer);
  } catch (err) {
    res.status(500).send(err instanceof Error ? err.message : 'ZIP export failed.');
  }
});

// JSON API endpoints kept clean for debugging/checks
app.get('/api/metrics', (_req, res) => res.json(getTrainedModel().metrics));
app.get('/api/diseases', (_req, res) => res.json(DISEASE_LIBRARY));

const { metrics } = getTrainedModel();
console.log(`[LIVERCARE AI] Pure HTML server ready (${metrics.total_records} ILPD rows, acc: ${metrics.accuracy}%)`);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[LIVERCARE AI] Listening on http://localhost:${PORT}`);
});
