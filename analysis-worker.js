'use strict';
importScripts(
  'vendor/chess.min.js',
  'variants.js?v=8',
  'engine.js?v=8',
  'analysis.js?v=8',
);
onmessage = ({ data }) => {
  try {
    postMessage({
      row: StandAnalysis.grade(data.before, data.after, data.event),
    });
  } catch {
    postMessage({ error: true });
  }
};
