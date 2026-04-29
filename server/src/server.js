const path = require('path');
const express = require('express');
const cors = require('cors');
const { createReconciliationRun } = require('./reconciliationService');
const { getRun, getRunCsv } = require('./store');

const app = express();
const port = Number(process.env.PORT || 3000);
const clientBuildDir = path.resolve(__dirname, '..', '..', 'client', 'dist');
const clientIndexPath = path.join(clientBuildDir, 'index.html');

function readAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS || process.env.CORS_ORIGIN || '';
  return raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

const allowedOrigins = readAllowedOrigins();
const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.static(clientBuildDir));

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.post('/reconcile', async (req, res, next) => {
  try {
    const run = await createReconciliationRun(req.body || {});
    res.status(201).json({
      runId: run.runId,
      createdAt: run.createdAt,
      config: run.config,
      summary: run.summary,
      ingestion: run.ingestion,
      links: {
        report: `/report/${run.runId}`,
        reportCsv: `/report/${run.runId}?format=csv`,
        summary: `/report/${run.runId}/summary`,
        unmatched: `/report/${run.runId}/unmatched`,
      },
    });
  } catch (error) {
    next(error);
  }
});

app.get('/report/:runId', async (req, res, next) => {
  try {
    if (req.query.format === 'csv' || req.accepts(['json', 'csv']) === 'csv') {
      const csv = await getRunCsv(req.params.runId);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="reconciliation-${req.params.runId}.csv"`);
      res.send(csv);
      return;
    }

    const run = await getRun(req.params.runId);
    res.json(run);
  } catch (error) {
    next(error);
  }
});

app.get('/report/:runId/summary', async (req, res, next) => {
  try {
    const run = await getRun(req.params.runId);
    res.json({
      runId: run.runId,
      createdAt: run.createdAt,
      config: run.config,
      summary: run.summary,
      ingestion: run.ingestion,
    });
  } catch (error) {
    next(error);
  }
});

app.get('/report/:runId/unmatched', async (req, res, next) => {
  try {
    const run = await getRun(req.params.runId);
    res.json({
      runId: run.runId,
      unmatched: run.report.filter((item) => item.category.startsWith('Unmatched')),
    });
  } catch (error) {
    next(error);
  }
});

app.get(/^\/(?!health(?:\/|$)|reconcile(?:\/|$)|report(?:\/|$)).*/, (req, res, next) => {
  res.sendFile(clientIndexPath, (error) => {
    if (error) {
      next(error);
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((error, req, res, _next) => {
  if (error.code === 'ENOENT') {
    if (req.path.startsWith('/report/')) {
      res.status(404).json({ error: 'Run not found' });
      return;
    }

    res.status(503).json({ error: 'Client build not found', detail: 'Run `npm run build` inside the client folder.' });
    return;
  }

  console.error(error);
  res.status(500).json({ error: 'Internal server error', detail: error.message });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Reconciliation API listening on http://localhost:${port}`);
  });
}

module.exports = app;
