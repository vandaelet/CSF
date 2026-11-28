/* Schaakatelier · de schaakcomputer denkt in een aparte ‘worker’, zodat de pagina vlot blijft. */
importScripts("vendor/chess.js?v=20261128d", "engine.js?v=20261128d");
self.onmessage = function (e) {
  var d = e.data, r;
  try { r = d.soort === "dreiging" ? self.SchaakEngine.dreiging(d.fen, d.diepte) : self.SchaakEngine.zoek(d.fen, d.opties); }
  catch (fout) { r = { fout: String(fout && fout.message || fout) }; }
  self.postMessage({ id: d.id, r: r });
};
