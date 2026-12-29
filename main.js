// مؤسسة شبكة التميز — project filter only. FAQ uses native <details>.
(function () {
  var buttons = document.querySelectorAll('.filter-btn');
  var items = document.querySelectorAll('.work-item');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      buttons.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      var f = btn.getAttribute('data-filter');
      items.forEach(function (item) {
        item.hidden = f !== 'all' && item.getAttribute('data-cat') !== f;
      });
    });
  });
})();
