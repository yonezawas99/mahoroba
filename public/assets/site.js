// 公開側の最小限の動き（無くてもサーバー側で同じ確認をする）
(function () {
  // チェックの数を上限までにする: <div data-max-checks="3"> の中のチェックボックス
  document.querySelectorAll('[data-max-checks]').forEach(function (box) {
    var max = Number(box.getAttribute('data-max-checks')) || 0;
    var apply = function () {
      var all = box.querySelectorAll('input[type="checkbox"]');
      var full = box.querySelectorAll('input[type="checkbox"]:checked').length >= max;
      all.forEach(function (el) {
        el.disabled = full && !el.checked;
        var label = el.closest('label');
        if (label) label.classList.toggle('is-disabled', el.disabled);
      });
    };
    box.addEventListener('change', apply);
    apply();
  });
})();
