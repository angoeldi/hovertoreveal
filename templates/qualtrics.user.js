/* global Qualtrics, HoverLog */
// Qualtrics integration template for HoverLog
// Paste into the Question JavaScript editor in Qualtrics.
// Loads the CDN build and saves logs to an Embedded Data variable named `hoverLog`.
Qualtrics.SurveyEngine.addOnload(function () {
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/hovertoreveal/dist/hoverlog.min.js';
  s.onload = function () {
    HoverLog.attach('[data-hoverlog]');
    Qualtrics.SurveyEngine.addOnUnload(function () {
      const events = HoverLog.getEvents();
      Qualtrics.SurveyEngine.setEmbeddedData('hoverLog', JSON.stringify(events));
    });
  };
  document.head.appendChild(s);
});
