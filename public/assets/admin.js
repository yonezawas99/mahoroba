// 管理画面の最小限の動き（無くても全ての操作はできる）
(function () {
  // 削除などの確認
  document.addEventListener('submit', function (e) {
    var msg = (e.submitter && e.submitter.getAttribute('data-confirm')) || (e.target.getAttribute && e.target.getAttribute('data-confirm'));
    if (msg && !window.confirm(msg)) e.preventDefault();
  });

  // スマホ: 左メニューの開閉
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-toggle]');
    if (!btn) return;
    var el = document.getElementById(btn.getAttribute('data-toggle'));
    if (el) el.classList.toggle('is-open');
  });

  // 出品フォーム: 選んだ出品形式の項目だけを表示する
  var sw = document.querySelector('[data-type-switch]');
  if (sw) {
    var apply = function () {
      var checked = sw.querySelector('input[name="type"]:checked');
      document.querySelectorAll('.type-fields').forEach(function (fs) {
        fs.hidden = !checked || fs.getAttribute('data-type') !== checked.value;
      });
    };
    sw.addEventListener('change', apply);
    apply();
  }
})();
