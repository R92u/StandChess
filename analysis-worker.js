'use strict';
importScripts(
  'vendor/chess.min.js',
  'variants.js?v=7',
  'engine.js?v=7',
  'analysis.js?v=7',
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
