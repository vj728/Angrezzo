// Minimal theme boot for Angrezzo web shell.
// Applies the dark navy palette immediately and ensures the splash never blocks view.
(function () {
  var root = document.documentElement;
  root.removeAttribute("data-splash");
  root.setAttribute("data-theme", "angrezzo-dark");
  root.style.colorScheme = "dark";
})();
