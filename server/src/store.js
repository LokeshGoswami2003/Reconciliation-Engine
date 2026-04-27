const fs = require('fs/promises');
const path = require('path');
const { toCsv } = require('./reportCsv');

const STORAGE_DIR = path.resolve(__dirname, '..', 'storage');

async function ensureStorage() {
  await fs.mkdir(STORAGE_DIR, { recursive: true });
}

function runJsonPath(runId) {
  return path.join(STORAGE_DIR, `${runId}.json`);
}

function runCsvPath(runId) {
  return path.join(STORAGE_DIR, `${runId}.csv`);
}

async function saveRun(run) {
  await ensureStorage();
  await fs.writeFile(runJsonPath(run.runId), JSON.stringify(run, null, 2));
  await fs.writeFile(runCsvPath(run.runId), toCsv(run.report));
  return {
    ...run,
    csvPath: runCsvPath(run.runId),
  };
}

async function getRun(runId) {
  const content = await fs.readFile(runJsonPath(runId), 'utf8');
  return JSON.parse(content);
}

async function getRunCsv(runId) {
  return fs.readFile(runCsvPath(runId), 'utf8');
}

module.exports = {
  getRun,
  getRunCsv,
  saveRun,
};
