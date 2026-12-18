// Runs in <head> before the first paint. Puts the saved theme on <html> with the "dark" class every theme wears, and
// sets data-boot to it for the boot screen's colours in index.html and the status bar. ThemeProvider takes over once
// the app mounts. The ids and colours copy ThemeProvider.tsx and brand.css.
(function () {
  var root = document.documentElement;
  var KNOWN = ["iconostasis", "vigil", "midnight", "night-watch"];
  // Retired ids and where they moved: the light themes, Olive and brass, Lenten and Follow the Church year.
  var RETIRED = {
    "red-dark": "vigil", parchment: "iconostasis", "blue-cream": "iconostasis", athos: "iconostasis",
    paschal: "iconostasis", theophany: "iconostasis", "seasonal-light": "iconostasis", seasonal: "iconostasis",
    dark: "iconostasis", lenten: "iconostasis",
  };
  var PAGE = { iconostasis: "#0E0D0B", vigil: "#140F0B", midnight: "#0C1322", "night-watch": "#000000" };
  var theme = "iconostasis";
  try {
    var storage = window.localStorage;
    var saved = storage.getItem("ortho-companion:tactical-appearance");
    if (saved && RETIRED[saved]) {
      saved = RETIRED[saved];
      storage.setItem("ortho-companion:tactical-appearance", saved);
    }
    if (saved && KNOWN.indexOf(saved) >= 0) theme = saved;
    var season = storage.getItem("nepsis:boot-season");
    if (season && /^[a-z-]+$/.test(season)) root.setAttribute("data-season", season);
  } catch (error) {
    // No storage: the default theme.
  }
  root.classList.add(theme, "dark");
  root.setAttribute("data-boot", theme);
  var metas = document.querySelectorAll('meta[name="theme-color"]');
  for (var i = 0; i < metas.length; i++) metas[i].setAttribute("content", PAGE[theme]);
})();
