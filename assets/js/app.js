(function initApp() {
  // Khởi tạo dữ liệu & render lần đầu
  window.AppState.pick("");
  window.Renderer.renderAll();

  // Gắn sự kiện bộ lọc
  ["q", "fcv", "fpb", "fld", "fh"].forEach(id => {
    document.getElementById(id).addEventListener("input", () => window.Renderer.drawTable());
  });

  document.getElementById("fs").addEventListener("change", function () {
    window.AppState.tab = this.value;
    window.Renderer.drawTable();
  });

  // Click dòng trong bảng Quá hạn theo chuyên viên
  document.getElementById("od-cv").addEventListener("click", e => {
    const tr = e.target.closest("tr[data-cv]");
    if (!tr) return;
    document.getElementById("fcv").value = tr.dataset.cv;
    document.getElementById("fh").value = "od";
    window.Renderer.drawTable();
    document.getElementById("tb").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // Click thẻ phân loại phòng chuyên môn
  document.getElementById("pbs").addEventListener("click", e => {
    const b = e.target.closest(".pc");
    if (!b) return;
    const on = b.classList.contains("on");
    document.querySelectorAll("#pbs .pc").forEach(x => x.classList.remove("on"));
    document.getElementById("fpb").value = on ? "" : b.dataset.p;
    if (!on) b.classList.add("on");
    window.Renderer.drawTable();
    document.getElementById("ds").scrollIntoView({ behavior: "smooth" });
  });

  // Click thẻ phân loại lãnh đạo phụ trách
  document.getElementById("lds").addEventListener("click", e => {
    const b = e.target.closest(".pc");
    if (!b) return;
    const on = b.classList.contains("on");
    document.querySelectorAll("#lds .pc").forEach(x => x.classList.remove("on"));
    document.getElementById("fld").value = on ? "" : b.dataset.l;
    if (!on) b.classList.add("on");
    window.Renderer.drawTable();
    document.getElementById("ds").scrollIntoView({ behavior: "smooth" });
  });

  // Khởi tạo các module tích hợp
  window.ExcelIO.initImport();
  window.ExcelIO.initExport();
  window.GSheetsSync.init();
})();