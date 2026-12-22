export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const LIVER_LOGO_SVG = `
<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M4.5 17.5C4.5 10.8 9.8 6.5 16.5 6.5C19.2 6.5 21.2 7.5 23.1 8.1C25.8 9 28.2 10.3 28.2 14.1C28.2 18.2 24.5 20.6 20.2 21.2C17.1 21.6 14 24.8 9.5 24.8C6.3 24.8 4.5 21.9 4.5 17.5Z" fill="#E6F6F4" stroke="#0D9488" stroke-width="1.9"/>
  <path d="M16 10.5V18.8M13.1 15.6L16 18.6L18.9 15.6" stroke="#0F2A47" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const NAV_ITEMS = [
  { key: 'home', href: '/', label: 'Home' },
  { key: 'analysis', href: '/analysis', label: 'Analysis' },
  { key: 'diseases', href: '/diseases', label: 'Diseases' },
  { key: 'history', href: '/history', label: 'History' },
  { key: 'code', href: '/code', label: 'Python Code' },
];

export function renderLayout({ title, active, bodyHtml }) {
  const navLinks = NAV_ITEMS.map(
    (item) =>
      `<a href="${item.href}" class="${active === item.key ? 'active' : ''}">${escapeHtml(item.label)}</a>`
  ).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} – LIVERCARE AI</title>
  <meta name="description" content="An educational AI-based liver disease awareness and Decision Tree risk analysis system using the Indian Liver Patient Dataset (ILPD)." />
  <meta property="og:title" content="LIVERCARE AI – Liver Disease Prediction and Risk Analysis" />
  <meta property="og:description" content="An educational AI-based liver disease awareness and Decision Tree risk analysis system using the Indian Liver Patient Dataset (ILPD)." />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="site-header">
    <div class="container nav-row">
      <a href="/" class="brand">
        ${LIVER_LOGO_SVG}
        <span>LIVERCARE AI</span>
      </a>
      <nav class="nav-links" aria-label="Primary Navigation">
        ${navLinks}
      </nav>
      <a href="/analysis" class="btn btn-primary btn-sm">Start Analysis</a>
    </div>
    <nav class="mobile-nav" aria-label="Mobile Navigation">
      ${navLinks}
    </nav>
  </header>

  <main class="container main-content">
    ${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="container footer-row">
      <p><strong>LIVERCARE AI</strong> &middot; Educational College Mini-Project &middot; Indian Liver Patient Dataset (ILPD)</p>
      <p>Educational prototype only. Not a replacement for professional medical advice.</p>
    </div>
  </footer>
</body>
</html>`;
}

export function renderHomePage(metrics) {
  const accuracyText = metrics ? `${metrics.accuracy}%` : '—';
  const totalText = metrics ? String(metrics.total_records) : '583';

  return renderLayout({
    title: 'Understand Your Liver Health with AI',
    active: 'home',
    bodyHtml: `
<div class="stack-lg">
  <section class="hero-split">
    <div class="hero-copy">
      <p class="kicker">Educational Prototype &middot; Decision Tree Classifier &middot; Indian Liver Patient Dataset</p>
      <h1>Understand Your Liver Health with AI</h1>
      <p class="subtitle">
        An educational AI-powered system that analyses blood-test parameters and provides
        preliminary liver-health risk awareness.
      </p>
      <div class="btn-row">
        <a href="/analysis" class="btn btn-primary">Start Liver Analysis &rarr;</a>
        <a href="/diseases" class="btn btn-secondary">Explore Liver Diseases</a>
      </div>
    </div>
    <div class="hero-media">
      <img src="/src/assets/images/hero_livercare_lab_1797770609091.jpg" alt="Modern clinical laboratory desk representing liver blood-test analysis" referrerpolicy="no-referrer" />
    </div>
  </section>

  <section class="kpi-strip">
    <div class="kpi-cell">
      <p class="kpi-label">Dataset Records</p>
      <p class="kpi-value mono">${escapeHtml(totalText)}</p>
      <p class="kpi-sub">UCI ILPD cohort</p>
    </div>
    <div class="kpi-cell">
      <p class="kpi-label">Input Parameters</p>
      <p class="kpi-value mono">10</p>
      <p class="kpi-sub">Age, gender &amp; 8 lab tests</p>
    </div>
    <div class="kpi-cell">
      <p class="kpi-label">Test Accuracy (20% Split)</p>
      <p class="kpi-value mono teal">${escapeHtml(accuracyText)}</p>
      <p class="kpi-sub">Balanced depth-4 tree</p>
    </div>
    <div class="kpi-cell">
      <p class="kpi-label">Classification Scope</p>
      <p class="kpi-value">Binary</p>
      <p class="kpi-sub">Liver vs non-liver class</p>
    </div>
  </section>

  <section>
    <h2>Core System Modules</h2>
    <p class="subtitle" style="margin-bottom: 20px;">
      Built as clean, simple HTML and CSS pages backed by a Decision Tree model — easy to study and present for a college mini-project.
    </p>
    <div class="grid-4">
      <article class="card feature-card">
        <h3>AI-Based Prediction</h3>
        <p>Runs a Decision Tree classifier trained on 583 blood-test records to distinguish binary liver-patient vs non-liver-patient patterns.</p>
      </article>
      <article class="card feature-card">
        <h3>Risk Probability</h3>
        <p>Displays model-estimated positive-class and negative-class probabilities mapped explicitly from class labels, with clear context.</p>
      </article>
      <article class="card feature-card">
        <h3>Liver Disease Information</h3>
        <p>Separate educational reference covering seven major liver conditions, their causes, symptoms, treatments, and reversibility.</p>
      </article>
      <article class="card feature-card">
        <h3>Health Report Generation</h3>
        <p>Generates clean downloadable PDF reports containing entered blood-test values, prediction summary, limitations, and disclaimers.</p>
      </article>
    </div>
  </section>

  <section class="workflow-split">
    <div>
      <h2>How the System Works</h2>
      <p class="subtitle" style="margin-bottom: 18px;">
        Five clear steps from entering blood-test values to downloading your educational PDF report.
      </p>
      <ol class="steps-list">
        <li><span class="step-num">01</span><div><h4>Enter blood-test values</h4><p>Provide age, gender, and 8 standard liver panel measurements.</p></div></li>
        <li><span class="step-num">02</span><div><h4>AI analyses the values</h4><p>Inputs are validated and evaluated by the trained Decision Tree model.</p></div></li>
        <li><span class="step-num">03</span><div><h4>View the prediction</h4><p>Inspect the binary class output, probability bar, and possible conditions guide.</p></div></li>
        <li><span class="step-num">04</span><div><h4>Explore health information</h4><p>Review educational profiles on seven liver conditions separately.</p></div></li>
        <li><span class="step-num">05</span><div><h4>Download your report</h4><p>Save a formatted PDF summary or review saved prediction history.</p></div></li>
      </ol>
    </div>

    <div class="workflow-aside">
      <div class="workflow-img">
        <img src="/src/assets/images/liver_anatomy_editorial_1797770607551.jpg" alt="Translucent frosted teal glass anatomical liver sculpture" referrerpolicy="no-referrer" />
      </div>
      <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:14px;">
        <div>
          <h3 style="font-size:0.94rem; margin-bottom:4px;">Complete Python Flask Project</h3>
          <p style="font-size:0.8rem; color:var(--muted); margin:0;">Inspect or download all Python files, HTML templates, CSV dataset, and README.</p>
        </div>
        <a href="/code" class="btn btn-secondary btn-sm">View Code</a>
      </div>
    </div>
  </section>

  <section class="disclaimer-box">
    <h3>Important Medical Disclaimer &amp; Dataset Limitation</h3>
    <p>
      LIVERCARE AI is an educational college mini-project prototype, not a medical diagnosis system,
      and does not replace professional medical advice. The Indian Liver Patient Dataset (ILPD) only
      supports <strong>binary classification</strong> (liver-patient record vs non-liver-patient record).
      The Decision Tree model cannot identify specific conditions such as fatty liver, hepatitis, or cirrhosis;
      those conditions are explained separately inside the Liver Disease Information module.
    </p>
  </section>
</div>`,
  });
}

const LAB_FIELDS = [
  { key: 'total_bilirubin', label: 'Total Bilirubin', unit: 'mg/dL', note: 'Combined bilirubin level in blood', placeholder: '0.9' },
  { key: 'direct_bilirubin', label: 'Direct Bilirubin', unit: 'mg/dL', note: 'Conjugated bilirubin processed by liver', placeholder: '0.2' },
  { key: 'alkaline_phosphotase', label: 'Alkaline Phosphotase', unit: 'IU/L', note: 'Enzyme linked to bile ducts & liver', placeholder: '190' },
  { key: 'sgpt', label: 'SGPT (ALT)', unit: 'IU/L', note: 'Alanine aminotransferase enzyme', placeholder: '28' },
  { key: 'sgot', label: 'SGOT (AST)', unit: 'IU/L', note: 'Aspartate aminotransferase enzyme', placeholder: '32' },
  { key: 'total_proteins', label: 'Total Proteins', unit: 'g/dL', note: 'Sum of albumin and globulin proteins', placeholder: '6.8' },
  { key: 'albumin', label: 'Albumin', unit: 'g/dL', note: 'Primary protein produced by the liver', placeholder: '3.5' },
  { key: 'ag_ratio', label: 'A/G Ratio', unit: 'ratio', note: 'Albumin to globulin protein ratio', placeholder: '1.0' },
];

export function renderAnalysisPage({ values = {}, errors = [] }) {
  const errorBox =
    errors.length > 0
      ? `<div class="alert-error" role="alert"><strong>Please fix the following issues:</strong><ul>${errors
          .map((e) => `<li>${escapeHtml(e)}</li>`)
          .join('')}</ul></div>`
      : '';

  const labHtml = LAB_FIELDS.map(
    (f) => `
    <div class="field">
      <div class="field-head">
        <label for="${f.key}">${escapeHtml(f.label)} *</label>
        <span class="field-unit">${escapeHtml(f.unit)}</span>
      </div>
      <input type="number" id="${f.key}" name="${f.key}" min="0" step="any" required placeholder="${f.placeholder}" value="${escapeHtml(values[f.key] ?? '')}" />
      <p class="field-note">${escapeHtml(f.note)}</p>
    </div>`
  ).join('');

  return renderLayout({
    title: 'Patient Analysis',
    active: 'analysis',
    bodyHtml: `
<div class="form-wrap">
  <div class="page-head">
    <div>
      <p class="kicker">Blood-Test Screening Form</p>
      <h1>Patient Liver Analysis</h1>
      <p class="subtitle">Enter patient details and eight standard blood-test values. Age and gender are collected once in Section A.</p>
    </div>
    <div class="btn-row">
      <a href="/analysis?sample=a" class="btn btn-secondary btn-sm">Load Sample A</a>
      <a href="/analysis?sample=b" class="btn btn-secondary btn-sm">Load Sample B</a>
    </div>
  </div>

  ${errorBox}

  <form method="POST" action="/analysis" class="card" novalidate>
    <section class="form-section">
      <h2>Section A: Patient Details</h2>
      <p class="hint">Name is optional and used only to label your report and history entry.</p>
      <div class="grid-3">
        <div class="field">
          <label for="patient_name">Patient Name (optional)</label>
          <input type="text" id="patient_name" name="patient_name" placeholder="e.g., Arjun Kumar" value="${escapeHtml(values.patient_name ?? '')}" />
        </div>
        <div class="field">
          <label for="age">Age (years) *</label>
          <input type="number" id="age" name="age" min="1" max="120" step="1" required placeholder="e.g., 45" value="${escapeHtml(values.age ?? '')}" />
        </div>
        <div class="field">
          <label for="gender">Gender *</label>
          <select id="gender" name="gender" required>
            <option value="">Select gender</option>
            <option value="Male" ${values.gender === 'Male' ? 'selected' : ''}>Male</option>
            <option value="Female" ${values.gender === 'Female' ? 'selected' : ''}>Female</option>
          </select>
        </div>
      </div>
    </section>

    <section class="form-section">
      <h2>Section B: Blood Test Values</h2>
      <p class="hint">All mandatory blood-test values must be zero or positive numbers.</p>
      <div class="grid-2">
        ${labHtml}
      </div>
    </section>

    <div class="btn-row" style="margin-top: 28px;">
      <button type="submit" class="btn btn-primary btn-lg">ANALYSE MY LIVER HEALTH &rarr;</button>
      <a href="/analysis" class="btn btn-secondary">Clear Form</a>
    </div>
  </form>
</div>`,
  });
}

export function renderResultsPage(record, metrics, conditionsGuide) {
  const isPositive = Number(record.prediction) === 1;
  const maxImp = Math.max(...metrics.feature_importances.map((f) => f.importance), 1);
  const totalDist = metrics.positive_records + metrics.negative_records || 1;
  const posShare = ((metrics.positive_records / totalDist) * 100).toFixed(1);
  const negShare = ((metrics.negative_records / totalDist) * 100).toFixed(1);

  const pathHtml =
    record.decision_path && record.decision_path.length > 0
      ? `<div class="split-path"><strong style="font-size:0.78rem; color:var(--navy);">Decision Tree Split Path (${record.decision_path.length} rules evaluated)</strong><ol>${record.decision_path
          .map((s) => `<li>${escapeHtml(s)}</li>`)
          .join('')}</ol></div>`
      : '';

  const guideHtml =
    conditionsGuide.length > 0
      ? `<div class="grid-2">${conditionsGuide
          .map(
            (item) => `
          <article class="card">
            <p class="kicker mono">${escapeHtml(item.markerSummary)}</p>
            <h3 style="font-size:1.02rem; margin-bottom:8px;">${escapeHtml(item.pattern)}</h3>
            <p style="font-size:0.86rem; color:var(--muted); margin:0 0 12px;">${escapeHtml(item.explanation)}</p>
            <p style="font-size:0.8rem; font-weight:600; color:var(--navy); margin:0 0 6px;">Conditions commonly evaluated by doctors:</p>
            <ul style="margin:0; padding-left:20px; font-size:0.86rem;">
              ${item.conditions.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
            </ul>
          </article>`
          )
          .join('')}</div>`
      : `<div class="card"><p style="font-size:0.9rem; color:var(--muted); margin:0;">None of the entered blood-test values exceeded typical adult liver-panel reference ranges (bilirubin, ALT/AST, alkaline phosphotase, or lower albumin/protein). Because normal lab values cannot rule out every liver condition, consult a doctor if you experience symptoms or have risk factors.</p></div>`;

  const inputRows = [
    ['Age', record.age, 'years'],
    ['Gender', record.gender, '-'],
    ['Total Bilirubin (TB)', record.total_bilirubin, 'mg/dL'],
    ['Direct Bilirubin (DB)', record.direct_bilirubin, 'mg/dL'],
    ['Alkaline Phosphotase (Alkphos)', record.alkaline_phosphotase, 'IU/L'],
    ['SGPT (ALT)', record.sgpt, 'IU/L'],
    ['SGOT (AST)', record.sgot, 'IU/L'],
    ['Total Proteins (TP)', record.total_proteins, 'g/dL'],
    ['Albumin (ALB)', record.albumin, 'g/dL'],
    ['A/G Ratio', record.ag_ratio, 'ratio'],
  ]
    .map(
      ([label, val, unit]) =>
        `<tr><td>${escapeHtml(label)}</td><td class="mono"><strong>${escapeHtml(val)}</strong></td><td class="mono" style="color:var(--muted); font-size:0.8rem;">${escapeHtml(unit)}</td></tr>`
    )
    .join('');

  const importanceBars = metrics.feature_importances
    .slice(0, 8)
    .map(
      (item) => `
      <div class="bar-item">
        <div class="bar-meta"><span>${escapeHtml(item.label)}</span><span class="mono"><strong>${item.importance.toFixed(1)}%</strong></span></div>
        <div class="bar-track-sm"><div class="fill-teal" style="width:${(item.importance / maxImp) * 100}%"></div></div>
      </div>`
    )
    .join('');

  return renderLayout({
    title: 'AI Prediction Results',
    active: 'analysis',
    bodyHtml: `
<div class="stack-md">
  <div class="page-head">
    <div>
      <p class="kicker mono">Record #${escapeHtml(record.id)} &middot; ${escapeHtml(record.date)} &middot; ${escapeHtml(record.patient_name)}</p>
      <h1>AI Prediction Results</h1>
      <p class="subtitle">Decision Tree binary classification summary for ${escapeHtml(record.age)} yr, ${escapeHtml(record.gender)}.</p>
    </div>
    <div class="btn-row">
      <a href="/api/report/${escapeHtml(record.id)}" class="btn btn-primary">Download PDF Report</a>
      <a href="/analysis" class="btn btn-secondary">New Analysis</a>
    </div>
  </div>

  <div class="grid-2">
    <div class="card ${isPositive ? 'result-positive' : 'result-negative'}">
      <p class="kicker ${isPositive ? 'text-amber' : 'text-green'}">
        ${isPositive ? 'Positive Dataset Class (1)' : 'Negative Dataset Class (0)'}
      </p>
      <h2 style="font-size:1.75rem; margin-bottom:10px;">${escapeHtml(record.prediction_label)}</h2>
      <p style="font-size:0.9rem; margin:0; color:#334155;">
        ${
          isPositive
            ? 'The entered blood-test profile resembles records labeled as liver patients (class 1) in the Indian Liver Patient Dataset.'
            : 'The entered blood-test profile resembles records labeled as non-liver patients (class 0) in the Indian Liver Patient Dataset.'
        }
      </p>
      ${pathHtml}
    </div>

    <div class="card">
      <p class="kicker">Model-Estimated Positive-Class Probability</p>
      <div class="big-percent ${isPositive ? 'text-amber' : 'text-green'}">${record.positive_probability.toFixed(1)}%</div>
      <div class="progress-track">
        <div class="progress-fill ${isPositive ? 'fill-amber' : 'fill-green'}" style="width:${Math.min(100, Math.max(0, record.positive_probability))}%;"></div>
      </div>
      <div class="prob-row">
        <span>Positive class (1): <strong>${record.positive_probability.toFixed(1)}%</strong></span>
        <span>Negative class (0): <strong>${record.negative_probability.toFixed(1)}%</strong></span>
      </div>
      <p style="font-size:0.78rem; color:var(--muted); margin:16px 0 0; padding-top:12px; border-top:1px solid var(--line);">
        The displayed percentage represents the model's estimated probability for the positive class in the training dataset.
        It is not a medically validated estimate of an individual's actual risk.
      </p>
    </div>
  </div>

  <section>
    <h2>Possible Conditions to Discuss with a Doctor</h2>
    <p class="subtitle" style="margin-bottom: 18px;">
      <strong>Important limitation:</strong> The Decision Tree model cannot identify which specific disease a person has,
      because the Indian Liver Patient Dataset only contains binary labels (liver patient vs. non-liver patient) and produces
      no disease-specific probabilities. The notes below highlight general blood-test patterns for educational discussion only.
    </p>
    ${guideHtml}
  </section>

  <div class="grid-2">
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Parameter</th><th>Value</th><th>Unit</th></tr></thead>
        <tbody>${inputRows}</tbody>
      </table>
    </div>
    <div class="stack-md">
      <div class="card">
        <h3 style="font-size:1rem; margin-bottom:8px;">General Educational Guidance</h3>
        <p style="font-size:0.88rem; color:var(--muted); margin:0;">
          ${
            isPositive
              ? 'Because this profile resembles positive records in the dataset, share your official lab report with a qualified physician or hepatologist for proper clinical evaluation. Avoid self-medication, stay hydrated, eat balanced meals, and abstain from alcohol.'
              : 'This profile resembles non-liver-patient records in the dataset. Continue routine preventive check-ups, eat a balanced diet, stay physically active, limit alcohol intake, and consult a doctor if any symptoms appear.'
          }
        </p>
      </div>
      <div class="card">
        <h3 style="font-size:1rem; margin-bottom:8px;">Explore Liver Conditions</h3>
        <p style="font-size:0.86rem; color:var(--muted); margin:0 0 14px;">
          Read about seven major liver conditions, common causes, symptoms, treatments, and whether they can be reversed.
        </p>
        <a href="/diseases" class="btn btn-secondary btn-sm">View Liver Disease Information</a>
      </div>
    </div>
  </div>

  <section>
    <h2>Model Evaluation Metrics (20% Stratified Test Split)</h2>
    <p class="subtitle" style="margin-bottom: 16px;">
      Measured live on ${escapeHtml(metrics.test_records)} unseen test records out of ${escapeHtml(metrics.total_records)} ILPD records.
    </p>
    <div class="kpi-strip" style="margin-bottom: 20px;">
      <div class="kpi-cell"><p class="kpi-label">Accuracy</p><p class="kpi-value mono">${metrics.accuracy}%</p></div>
      <div class="kpi-cell"><p class="kpi-label">Precision</p><p class="kpi-value mono">${metrics.precision}%</p></div>
      <div class="kpi-cell"><p class="kpi-label">Recall</p><p class="kpi-value mono">${metrics.recall}%</p></div>
      <div class="kpi-cell"><p class="kpi-label">F1-Score</p><p class="kpi-value mono teal">${metrics.f1_score}%</p></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3 style="font-size:0.96rem; margin-bottom:4px;">Feature Importance</h3>
        <p style="font-size:0.78rem; color:var(--muted); margin:0 0 14px;">Normalized Gini reduction across Decision Tree splits</p>
        ${importanceBars}
      </div>
      <div class="card">
        <h3 style="font-size:0.96rem; margin-bottom:4px;">ILPD Class Distribution</h3>
        <p style="font-size:0.78rem; color:var(--muted); margin:0 0 18px;">${metrics.total_records} total records (${metrics.missing_imputed} missing A/G ratios imputed at median ${metrics.imputed_ag_median})</p>
        <div class="bar-item">
          <div class="bar-meta"><span>Liver Patient (Class 1)</span><span class="mono text-amber"><strong>${metrics.positive_records} (${posShare}%)</strong></span></div>
          <div class="bar-track-sm" style="height:12px;"><div class="fill-amber" style="width:${posShare}%"></div></div>
        </div>
        <div class="bar-item" style="margin-top:14px;">
          <div class="bar-meta"><span>Non-Liver Patient (Class 0)</span><span class="mono text-green"><strong>${metrics.negative_records} (${negShare}%)</strong></span></div>
          <div class="bar-track-sm" style="height:12px;"><div class="fill-green" style="width:${negShare}%"></div></div>
        </div>
        <div style="display:flex; gap:32px; margin-top:22px; padding-top:14px; border-top:1px solid var(--line);">
          <div><p class="kpi-label">Male Records</p><p class="mono" style="font-size:1.1rem; font-weight:700; margin:2px 0 0;">${metrics.male_records}</p></div>
          <div><p class="kpi-label">Female Records</p><p class="mono" style="font-size:1.1rem; font-weight:700; margin:2px 0 0;">${metrics.female_records}</p></div>
        </div>
      </div>
    </div>
  </section>
</div>`,
  });
}

export function renderDiseasesPage(diseases, selectedCategory = 'All') {
  const categories = ['All', ...new Set(diseases.map((d) => d.category))];
  const visible =
    selectedCategory === 'All'
      ? diseases
      : diseases.filter((d) => d.category === selectedCategory);

  const tabs = categories
    .map(
      (cat) =>
        `<a href="/diseases?category=${encodeURIComponent(cat)}" class="${selectedCategory === cat ? 'active' : ''}">${escapeHtml(cat)}</a>`
    )
    .join('');

  const cards = visible
    .map(
      (d, idx) => `
    <article class="card">
      <p class="kicker">${escapeHtml(d.category)}</p>
      <h2 style="font-size:1.25rem; margin-bottom:8px;">${escapeHtml(d.name)}</h2>
      <p style="font-size:0.88rem; color:var(--muted); margin:0;">${escapeHtml(d.summary)}</p>
      <details class="disease-details" ${idx === 0 && selectedCategory === 'All' ? 'open' : ''}>
        <summary class="btn btn-secondary btn-sm">Learn More</summary>
        <div class="detail-body">
          <h4>Common Causes</h4>
          <ul>${d.causes.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
          <h4>Common Symptoms</h4>
          <ul>${d.symptoms.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
          <h4>Available Treatment</h4>
          <p style="margin:0;">${escapeHtml(d.treatment)}</p>
          <h4>Can It Be Cured or Reversed?</h4>
          <p style="margin:0;">${escapeHtml(d.curable_or_reversible)}</p>
          <h4>When to Seek Medical Help</h4>
          <p style="margin:0;">${escapeHtml(d.when_to_seek_help)}</p>
        </div>
      </details>
    </article>`
    )
    .join('');

  return renderLayout({
    title: 'Liver Disease Library',
    active: 'diseases',
    bodyHtml: `
<div class="stack-md">
  <div class="page-head">
    <div>
      <p class="kicker">Educational Information Module</p>
      <h1>Liver Disease Library</h1>
      <p class="subtitle">Explore seven major liver conditions, their causes, symptoms, available treatments, and whether they can be reversed.</p>
    </div>
    <div class="filter-tabs" role="navigation" aria-label="Filter diseases by category">
      ${tabs}
    </div>
  </div>

  <div class="disclaimer-box">
    <p><strong>Educational Note:</strong> This library is strictly for awareness. The Decision Tree prediction model trained on the Indian Liver Patient Dataset only outputs a binary class and <strong>cannot identify any specific disease below</strong>.</p>
  </div>

  <div class="grid-2">${cards}</div>
</div>`,
  });
}

export function renderHistoryPage(records) {
  const content =
    records.length === 0
      ? `<div class="empty-split">
          <div style="padding:36px; display:flex; flex-direction:column; justify-content:center; gap:14px;">
            <h2 style="margin:0;">No prediction records yet</h2>
            <p class="subtitle">Complete a liver blood-test analysis to record your prediction result, probability, and downloadable PDF report here.</p>
            <div><a href="/analysis" class="btn btn-primary">Start Liver Analysis &rarr;</a></div>
          </div>
          <img src="/src/assets/images/clinical_report_desk_1797770609384.jpg" alt="Modern medical consultation desk with health report folder" referrerpolicy="no-referrer" />
        </div>`
      : `<div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient Name</th>
                <th>Date</th>
                <th>Age</th>
                <th>Prediction Result</th>
                <th>Positive Prob.</th>
                <th style="text-align:right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${records
                .map((r) => {
                  const isPos = Number(r.prediction) === 1;
                  return `<tr>
                    <td class="mono" style="color:var(--muted);">#${escapeHtml(r.id)}</td>
                    <td><strong>${escapeHtml(r.patient_name)}</strong></td>
                    <td class="mono" style="font-size:0.8rem; color:var(--muted);">${escapeHtml(r.date)}</td>
                    <td class="mono">${escapeHtml(r.age)}</td>
                    <td class="${isPos ? 'text-amber' : 'text-green'}"><strong>${isPos ? 'Positive (1)' : 'Negative (0)'}</strong></td>
                    <td class="mono"><strong>${r.positive_probability.toFixed(1)}%</strong></td>
                    <td>
                      <div class="actions-inline">
                        <a href="/results/${escapeHtml(r.id)}" class="link-teal">View</a>
                        <a href="/api/report/${escapeHtml(r.id)}" class="link-navy">PDF</a>
                        <form method="POST" action="/delete/${escapeHtml(r.id)}">
                          <button type="submit" class="link-danger">Delete</button>
                        </form>
                      </div>
                    </td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>`;

  return renderLayout({
    title: 'Prediction History',
    active: 'history',
    bodyHtml: `
<div class="stack-md">
  <div class="page-head">
    <div>
      <p class="kicker">Local Prediction Log</p>
      <h1>Prediction History</h1>
      <p class="subtitle">Review previous educational analyses saved locally, download PDF reports, export CSV, or remove individual entries.</p>
    </div>
    ${records.length > 0 ? `<a href="/history.csv" class="btn btn-secondary btn-sm">Export CSV</a>` : ''}
  </div>
  ${content}
</div>`,
  });
}

export function renderCodePage(files, selectedPath) {
  const current = files.find((f) => f.path === selectedPath) || files[0];
  const fileLinks = files
    .map(
      (f) => `<li>
      <a href="/code?file=${encodeURIComponent(f.path)}" class="${current?.path === f.path ? 'active' : ''}">
        <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(f.path)}</span>
        <span style="color:#94a3b8; flex-shrink:0;">${(f.size / 1024).toFixed(1)} KB</span>
      </a>
    </li>`
    )
    .join('');

  return renderLayout({
    title: 'Python Flask Source Code',
    active: 'code',
    bodyHtml: `
<div class="stack-md">
  <div class="page-head">
    <div>
      <p class="kicker">Standalone First-Year College Mini-Project</p>
      <h1>Python Flask Source Code</h1>
      <p class="subtitle">Every Python module, HTML template, CSS stylesheet, and the real 583-row UCI ILPD CSV dataset is ready to inspect or download as a ZIP.</p>
    </div>
    <a href="/api/project-zip" class="btn btn-primary">Download LiverCare_AI.zip</a>
  </div>

  <div class="card">
    <h3 style="font-size:0.94rem; margin-bottom:4px;">Local Installation Commands (after unzipping LiverCare_AI.zip)</h3>
    <pre class="terminal-block">cd LiverCare_AI
pip install -r requirements.txt
python model.py
python app.py</pre>
    <p style="font-size:0.8rem; color:var(--muted); margin:0;">
      Open <span class="mono">http://127.0.0.1:5000</span> in your browser. Runs 100% locally in Python, HTML, and CSS.
    </p>
  </div>

  <div class="code-grid">
    <aside class="table-wrap">
      <div style="padding:12px 14px; font-size:0.78rem; font-weight:600; color:var(--navy); background:var(--bg); border-bottom:1px solid var(--line);">
        LiverCare_AI/ (${files.length} files)
      </div>
      <ul class="file-list">${fileLinks}</ul>
    </aside>

    ${
      current
        ? `<section class="table-wrap">
            <div style="padding:14px 18px; background:var(--bg); border-bottom:1px solid var(--line);">
              <h2 class="mono" style="font-size:0.92rem; margin:0 0 4px;">LiverCare_AI/${escapeHtml(current.path)}</h2>
              <p style="font-size:0.78rem; color:var(--muted); margin:0;">${escapeHtml(current.guide)}</p>
            </div>
            <pre class="code-view">${escapeHtml(current.content)}</pre>
          </section>`
        : ''
    }
  </div>
</div>`,
  });
}
