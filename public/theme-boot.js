// Runs in <head> before the first paint. Puts the saved theme on <html> so a dark theme never opens on a light page,
// and sets data-boot to the theme actually shown, for the boot screen's colours in index.html and the status bar.
// ThemeProvider takes over once the app mounts. The ids and colours copy ThemeProvider.tsx and brand.css.
(function () {
  var root = document.documentElement;
  var LIGHT = ["parchment", "blue-cream", "athos", "paschal", "theophany", "seasonal-light"];
  var KNOWN = LIGHT.concat(["seasonal", "vigil", "dark", "lenten", "midnight", "night-watch"]);
  var RETIRED = { "red-dark": "vigil" };
  // Follow the Church year: which theme each season wears, light and dark.
  var BY_SEASON = {
    light: { lent: "athos", pascha: "paschal", nativity: "paschal", pentecost: "theophany", theotokos: "blue-cream" },
    dark: { lent: "lenten", "nativity-fast": "lenten", pentecost: "dark", theotokos: "midnight" },
  };
  var PAGE = {
    parchment: "#F3EFE7", "blue-cream": "#F8F6F2", athos: "#D8DBDE", paschal: "#FFFFFF", theophany: "#DEECED",
    vigil: "#140F0B", dark: "#1A1C12", lenten: "#150F1A", midnight: "#0C1322", "night-watch": "#000000",
  };
  try {
    var storage = window.localStorage;
    var theme = storage.getItem("ortho-companion:tactical-appearance") || "seasonal";
    if (RETIRED[theme]) {
      theme = RETIRED[theme];
      storage.setItem("ortho-companion:tactical-appearance", theme);
    }
    if (KNOWN.indexOf(theme) < 0) theme = "seasonal";
    var chosen = /"v":true/.test(storage.getItem("nepsis:theme-chosen") || "");
    var light = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    if (!chosen && (theme === "seasonal" || theme === "seasonal-light")) theme = light ? "seasonal-light" : "seasonal";

    var shown = theme;
    var season = storage.getItem("nepsis:boot-season");
    if (theme === "seasonal-light") shown = BY_SEASON.light[season] || "parchment";
    if (theme === "seasonal") shown = BY_SEASON.dark[season] || "vigil";
    if (season && /^[a-z-]+$/.test(season)) root.setAttribute("data-season", season);

    root.classList.add(theme);
    if (LIGHT.indexOf(theme) < 0) root.classList.add("dark");
    root.setAttribute("data-boot", shown);
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute("content", PAGE[shown]);
  } catch (error) {
    // No storage: the boot screen follows the phone's light or dark setting.
  }
})();
