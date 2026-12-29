// No network request is needed, even when the chapter is opened via file://.
(() => {
  const dialog = document.createElement("dialog");
  dialog.className = "viewer";
  dialog.setAttribute("aria-label", "放大图解");
  dialog.innerHTML = `<div class="row"><button data-zoom="1">适应</button><button data-zoom="1.5">1.5×</button><button data-zoom="2">2×</button><button data-zoom="3">3×</button><button class="dismiss">关闭</button></div><div class="sheet" tabindex="0"></div>`;
  document.body.append(dialog);
  const sheet = dialog.querySelector(".sheet");
  const scales = dialog.querySelectorAll("[data-zoom]");
  function scale(factor) {
    const x =
      (sheet.scrollLeft + sheet.clientWidth / 2) / (sheet.scrollWidth || 1);
    const y =
      (sheet.scrollTop + sheet.clientHeight / 2) / (sheet.scrollHeight || 1);
    sheet.firstElementChild.style.width = factor * 100 + "%";
    sheet.scrollLeft = x * sheet.scrollWidth - sheet.clientWidth / 2;
    sheet.scrollTop = y * sheet.scrollHeight - sheet.clientHeight / 2;
    scales.forEach((b) =>
      b.setAttribute("aria-pressed", Number(b.dataset.zoom) === factor),
    );
  }
  scales.forEach((b) => (b.onclick = () => scale(Number(b.dataset.zoom))));
  dialog.querySelector(".dismiss").onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  document.querySelectorAll(".expand").forEach(
    (b) =>
      (b.onclick = () => {
        sheet.replaceChildren(b.querySelector("svg").cloneNode(true));
        dialog.showModal();
        scale(1);
        sheet.scrollLeft = sheet.scrollTop = 0;
      }),
  );
})();
