import fs from 'fs';
import path from 'path';

export const FEATURE_NAMES = [
  'Age',
  'Gender',
  'TB',
  'DB',
  'Alkphos',
  'Sgpt',
  'Sgot',
  'TP',
  'ALB',
  'A/G Ratio',
];

export const FEATURE_LABELS = {
  Age: 'Age (years)',
  Gender: 'Gender (0=F, 1=M)',
  TB: 'Total Bilirubin',
  DB: 'Direct Bilirubin',
  Alkphos: 'Alkaline Phosphotase',
  Sgpt: 'SGPT (ALT)',
  Sgot: 'SGOT (AST)',
  TP: 'Total Proteins',
  ALB: 'Albumin',
  'A/G Ratio': 'A/G Ratio',
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, seed) {
  const rand = mulberry32(seed);
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function giniFromWeighted(w0, w1) {
  const total = w0 + w1;
  if (total <= 0) return 0;
  const p0 = w0 / total;
  const p1 = w1 / total;
  return 1 - (p0 * p0 + p1 * p1);
}

function buildDecisionTree(samples, depth, maxDepth, importances, totalWeightAll) {
  let w0 = 0;
  let w1 = 0;
  let r0 = 0;
  let r1 = 0;
  for (const s of samples) {
    if (s.target === 0) {
      w0 += s.weight;
      r0 += 1;
    } else {
      w1 += s.weight;
      r1 += 1;
    }
  }
  const totalW = w0 + w1;
  const gini = giniFromWeighted(w0, w1);
  const p0 = totalW > 0 ? w0 / totalW : 0.5;
  const p1 = totalW > 0 ? w1 / totalW : 0.5;
  const pred = w1 >= w0 ? 1 : 0;

  if (depth >= maxDepth || r0 === 0 || r1 === 0 || samples.length < 4) {
    return {
      isLeaf: true,
      prediction: pred,
      classes: [0, 1],
      probabilities: [p0, p1],
      samples: samples.length,
      gini,
    };
  }

  let bestGain = 0;
  let bestFeature = -1;
  let bestThreshold = 0;

  for (let f = 0; f < FEATURE_NAMES.length; f++) {
    const sorted = [...samples].sort((a, b) => a.features[f] - b.features[f]);
    let lw0 = 0;
    let lw1 = 0;

    for (let i = 0; i < sorted.length - 1; i++) {
      const s = sorted[i];
      if (s.target === 0) lw0 += s.weight;
      else lw1 += s.weight;

      const nextVal = sorted[i + 1].features[f];
      if (s.features[f] === nextVal) continue;

      const rw0 = w0 - lw0;
      const rw1 = w1 - lw1;
      const leftW = lw0 + lw1;
      const rightW = rw0 + rw1;
      if (leftW <= 0 || rightW <= 0) continue;

      const leftGini = giniFromWeighted(lw0, lw1);
      const rightGini = giniFromWeighted(rw0, rw1);
      const weightedChildGini = (leftW / totalW) * leftGini + (rightW / totalW) * rightGini;
      const gain = gini - weightedChildGini;

      if (gain > bestGain + 1e-12) {
        bestGain = gain;
        bestFeature = f;
        bestThreshold = (s.features[f] + nextVal) / 2;
      }
    }
  }

  if (bestFeature === -1 || bestGain <= 1e-12) {
    return {
      isLeaf: true,
      prediction: pred,
      classes: [0, 1],
      probabilities: [p0, p1],
      samples: samples.length,
      gini,
    };
  }

  importances[bestFeature] += (totalW / totalWeightAll) * bestGain;

  const leftSamples = samples.filter((s) => s.features[bestFeature] <= bestThreshold);
  const rightSamples = samples.filter((s) => s.features[bestFeature] > bestThreshold);

  return {
    isLeaf: false,
    featureIndex: bestFeature,
    featureName: FEATURE_NAMES[bestFeature],
    threshold: bestThreshold,
    left: buildDecisionTree(leftSamples, depth + 1, maxDepth, importances, totalWeightAll),
    right: buildDecisionTree(rightSamples, depth + 1, maxDepth, importances, totalWeightAll),
    prediction: pred,
    classes: [0, 1],
    probabilities: [p0, p1],
    samples: samples.length,
    gini,
  };
}

function predictNode(node, features, pathLog = []) {
  if (node.isLeaf || node.featureIndex === undefined || node.threshold === undefined) {
    return {
      prediction: node.prediction ?? 0,
      classes: node.classes ?? [0, 1],
      probabilities: node.probabilities ?? [0.5, 0.5],
      path: pathLog,
    };
  }
  const value = features[node.featureIndex];
  const name = node.featureName ?? FEATURE_NAMES[node.featureIndex];
  const label = FEATURE_LABELS[name] ?? name;
  const formattedThresh = Number.isInteger(node.threshold)
    ? String(node.threshold)
    : node.threshold.toFixed(2);

  if (value <= node.threshold && node.left) {
    pathLog.push(`${label} (${value}) <= ${formattedThresh}`);
    return predictNode(node.left, features, pathLog);
  }
  if (node.right) {
    pathLog.push(`${label} (${value}) > ${formattedThresh}`);
    return predictNode(node.right, features, pathLog);
  }
  return {
    prediction: node.prediction ?? 0,
    classes: node.classes ?? [0, 1],
    probabilities: node.probabilities ?? [0.5, 0.5],
    path: pathLog,
  };
}

let cachedBundle = null;

export function getTrainedModel() {
  if (cachedBundle) return cachedBundle;

  const csvPath = path.resolve(process.cwd(), 'LiverCare_AI', 'indian_liver_patient.csv');
  const raw = fs.readFileSync(csvPath, 'utf-8');
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const startIdx = lines[0]?.toLowerCase().startsWith('age') ? 1 : 0;

  const parsed = [];
  let maleCount = 0;
  let femaleCount = 0;
  let missingImputed = 0;
  const validAgRatios = [];

  for (let i = startIdx; i < lines.length; i++) {
    const parts = lines[i].split(',');
    if (parts.length < 11) continue;

    const isMale = parts[1].trim().toLowerCase() === 'male';
    if (isMale) maleCount++;
    else femaleCount++;

    const rawNums = [
      parseFloat(parts[0]),
      isMale ? 1 : 0,
      parseFloat(parts[2]),
      parseFloat(parts[3]),
      parseFloat(parts[4]),
      parseFloat(parts[5]),
      parseFloat(parts[6]),
      parseFloat(parts[7]),
      parseFloat(parts[8]),
      parts[9].trim() === '' ? null : parseFloat(parts[9]),
    ];

    if (rawNums[9] === null || Number.isNaN(rawNums[9])) {
      rawNums[9] = null;
      missingImputed++;
    } else {
      validAgRatios.push(rawNums[9]);
    }

    const selector = parseInt(parts[10].trim(), 10);
    if (Number.isNaN(selector)) continue;
    const target = selector === 1 ? 1 : 0;

    parsed.push({ values: rawNums, target });
  }

  const agMedian = median(validAgRatios);
  const rows = parsed.map((row) => ({
    features: row.values.map((v, idx) => (v === null || Number.isNaN(v) ? (idx === 9 ? agMedian : 0) : v)),
    target: row.target,
  }));

  const class0 = shuffle(rows.filter((r) => r.target === 0), 42);
  const class1 = shuffle(rows.filter((r) => r.target === 1), 42);
  const test0Count = Math.round(class0.length * 0.2);
  const test1Count = Math.round(class1.length * 0.2);

  const testRows = [...class0.slice(0, test0Count), ...class1.slice(0, test1Count)];
  const trainRows = [...class0.slice(test0Count), ...class1.slice(test1Count)];

  const nTrain = trainRows.length;
  const nTrain0 = trainRows.filter((r) => r.target === 0).length;
  const nTrain1 = trainRows.filter((r) => r.target === 1).length;
  const wClass0 = nTrain / (2 * nTrain0);
  const wClass1 = nTrain / (2 * nTrain1);

  const weightedTrain = trainRows.map((r) => ({
    features: r.features,
    target: r.target,
    weight: r.target === 1 ? wClass1 : wClass0,
  }));
  const totalWeightAll = weightedTrain.reduce((sum, s) => sum + s.weight, 0);

  const rawImportances = new Array(FEATURE_NAMES.length).fill(0);
  const maxDepth = 4;
  const tree = buildDecisionTree(weightedTrain, 0, maxDepth, rawImportances, totalWeightAll);

  const impSum = rawImportances.reduce((a, b) => a + b, 0) || 1;
  const featureImportances = FEATURE_NAMES.map((feat, idx) => ({
    feature: feat,
    label: FEATURE_LABELS[feat],
    importance: Number(((rawImportances[idx] / impSum) * 100).toFixed(2)),
  })).sort((a, b) => b.importance - a.importance);

  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;
  for (const row of testRows) {
    const out = predictNode(tree, row.features, []);
    if (row.target === 1 && out.prediction === 1) tp++;
    else if (row.target === 0 && out.prediction === 0) tn++;
    else if (row.target === 0 && out.prediction === 1) fp++;
    else fn++;
  }

  const totalTest = testRows.length;
  const accuracy = Number((((tp + tn) / totalTest) * 100).toFixed(2));
  const precision = tp + fp > 0 ? Number(((tp / (tp + fp)) * 100).toFixed(2)) : 0;
  const recall = tp + fn > 0 ? Number(((tp / (tp + fn)) * 100).toFixed(2)) : 0;
  const f1 = precision + recall > 0 ? Number(((2 * precision * recall) / (precision + recall)).toFixed(2)) : 0;

  const metrics = {
    total_records: rows.length,
    train_records: trainRows.length,
    test_records: totalTest,
    positive_records: class1.length,
    negative_records: class0.length,
    male_records: maleCount,
    female_records: femaleCount,
    missing_imputed: missingImputed,
    imputed_ag_median: Number(agMedian.toFixed(2)),
    max_depth: maxDepth,
    accuracy,
    precision,
    recall,
    f1_score: f1,
    feature_importances: featureImportances,
    classes: [0, 1],
  };

  cachedBundle = { tree, metrics };
  return cachedBundle;
}

export function predictLiver(input) {
  const { tree } = getTrainedModel();
  const genderNum = input.gender === 'Male' ? 1 : 0;

  const features = [
    Number(input.age),
    genderNum,
    Number(input.total_bilirubin),
    Number(input.direct_bilirubin),
    Number(input.alkaline_phosphotase),
    Number(input.sgpt),
    Number(input.sgot),
    Number(input.total_proteins),
    Number(input.albumin),
    Number(input.ag_ratio),
  ];

  const out = predictNode(tree, features, []);
  const posIdx = out.classes.indexOf(1);
  const negIdx = out.classes.indexOf(0);
  const positiveProb = Number(((out.probabilities[posIdx] ?? 0) * 100).toFixed(1));
  const negativeProb = Number(((out.probabilities[negIdx] ?? 0) * 100).toFixed(1));

  return {
    prediction: out.prediction,
    prediction_label:
      out.prediction === 1
        ? 'Positive Liver-Patient Pattern'
        : 'Negative (Non-Liver-Patient) Pattern',
    positive_probability: positiveProb,
    negative_probability: negativeProb,
    classes: out.classes,
    decision_path: out.path,
  };
}

export function getPossibleConditionsGuide(record) {
  const observations = [];

  if (Number(record.sgpt) > 40 || Number(record.sgot) > 40) {
    observations.push({
      pattern: 'Elevated Liver Enzymes (SGPT / SGOT)',
      markerSummary: `SGPT: ${record.sgpt} IU/L · SGOT: ${record.sgot} IU/L`,
      conditions: [
        'Fatty Liver Disease (MASLD)',
        'Hepatitis A, B, or C',
        'Alcohol-Associated Liver Disease',
        'Autoimmune Hepatitis',
      ],
      explanation:
        'Higher ALT/AST readings above typical adult ranges (~40 IU/L) can reflect liver cell stress or inflammation, so clinicians commonly evaluate metabolic, viral, alcohol-related, or autoimmune causes.',
    });
  }

  if (Number(record.total_bilirubin) > 1.2 || Number(record.direct_bilirubin) > 0.3) {
    observations.push({
      pattern: 'Elevated Bilirubin Levels',
      markerSummary: `Total: ${record.total_bilirubin} mg/dL · Direct: ${record.direct_bilirubin} mg/dL`,
      conditions: [
        'Hepatitis A, B, or C',
        'Liver Cirrhosis',
        'Alcohol-Associated Liver Disease',
      ],
      explanation:
        'Bilirubin rises when the liver has difficulty processing waste pigment or when bile flow is slowed. Doctors review history, symptoms such as jaundice, and additional tests to find the cause.',
    });
  }

  if (Number(record.alkaline_phosphotase) > 147) {
    observations.push({
      pattern: 'Elevated Alkaline Phosphotase',
      markerSummary: `Alkphos: ${record.alkaline_phosphotase} IU/L`,
      conditions: [
        'Liver Cirrhosis',
        'Fatty Liver Disease (MASLD)',
        'Bile-duct irritation or blockage',
      ],
      explanation:
        'Alkaline phosphotase above typical adult ranges (~147 IU/L) can be associated with bile-duct or liver conditions, though non-liver factors such as bone growth or medications can also raise it.',
    });
  }

  if (
    Number(record.albumin) < 3.5 ||
    Number(record.total_proteins) < 6.0 ||
    Number(record.ag_ratio) < 1.0
  ) {
    observations.push({
      pattern: 'Lower Protein / Albumin Pattern',
      markerSummary: `Total Proteins: ${record.total_proteins} g/dL · Albumin: ${record.albumin} g/dL · A/G: ${record.ag_ratio}`,
      conditions: [
        'Liver Cirrhosis',
        'Chronic Hepatitis B or C',
        'Autoimmune Hepatitis',
      ],
      explanation:
        'Lower albumin or A/G ratio can occur when chronic liver conditions reduce protein production over time, or due to nutrition and other non-liver health factors.',
    });
  }

  return observations;
}
