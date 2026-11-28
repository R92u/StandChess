'use strict';
importScripts(
  'vendor/chess.min.js',
  'variants.js?v=10',
  'engine.js?v=12',
  'analysis.js?v=9',
);
onmessage = ({ data }) => {
  try {
    if (data.kind === 'forecast')
      postMessage({ rows: StandAnalysis.forecast(data.state) });
    else
      postMessage({ row: StandAnalysis.grade(data.before, data.after, data.event) });
  } catch {
    postMessage({ error: true });
  }
};
