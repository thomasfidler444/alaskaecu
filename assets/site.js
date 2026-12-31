// Shared site behavior: mobile menu
(function () {
  var btn = document.querySelector('.menu-toggle');
  var panel = document.getElementById('mobile-nav');
  if (!btn || !panel) return;
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    panel.hidden = open;
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024) { btn.setAttribute('aria-expanded', 'false'); panel.hidden = true; }
  });
})();
