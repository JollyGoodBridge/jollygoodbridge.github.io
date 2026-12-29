/* Jolly Good Bridge — shared site mechanics.
   One place for Google Analytics and download tracking, so individual
   hand-written pages cannot drift. Loaded by every public page. */
(function () {
  "use strict";
  var MEASUREMENT_ID = "G-47XQPR5LL4";
  var OPT_OUT_KEY = "jgb-analytics-opt-out";

  function optedOut() {
    try { return window.localStorage.getItem(OPT_OUT_KEY) === "1"; }
    catch (e) { return false; }
  }
  // Used by the privacy page toggle.
  window.jgbAnalyticsOptedOut = optedOut;
  window.jgbSetAnalyticsOptOut = function (optOut) {
    try {
      if (optOut) { window.localStorage.setItem(OPT_OUT_KEY, "1"); }
      else { window.localStorage.removeItem(OPT_OUT_KEY); }
    } catch (e) { /* storage unavailable: nothing to persist */ }
    window["ga-disable-" + MEASUREMENT_ID] = !!optOut;
  };

  if (optedOut()) {
    window["ga-disable-" + MEASUREMENT_ID] = true;
    return;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  // Aggregate statistics only: no advertising signals or personalisation.
  gtag("config", MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
  document.head.appendChild(script);

  // GA4's automatic file_download event does not cover .pbn/.lin files,
  // so send the same event explicitly for bridge hand downloads.
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!link) { return; }
    var url;
    try { url = new URL(link.href, window.location.href); } catch (e) { return; }
    var match = url.pathname.match(/\.([^.\/]+)$/);
    if (!match) { return; }
    var extension = match[1].toLowerCase();
    if (extension !== "pbn" && extension !== "lin") { return; }
    gtag("event", "file_download", {
      file_name: decodeURIComponent(url.pathname.split("/").pop()),
      file_extension: extension,
      link_url: url.href,
      link_text: (link.textContent || "").trim().replace(/\s+/g, " ").slice(0, 100),
      page_location: window.location.href,
      page_path: window.location.pathname
    });
  }, true);
})();
