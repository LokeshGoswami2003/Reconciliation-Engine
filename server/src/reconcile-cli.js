const { createReconciliationRun } = require('./reconciliationService');

createReconciliationRun()
  .then((run) => {
    console.log(JSON.stringify({
      runId: run.runId,
      summary: run.summary,
      csvPath: run.csvPath,
    }, null, 2));
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
