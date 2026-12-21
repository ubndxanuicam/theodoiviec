window.Analytics = {
  cnt(rows, colIdx) {
    const m = {};
    rows.forEach(r => { m[r[colIdx]] = (m[r[colIdx]] || 0) + 1; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  },

  getProductDate(r) {
    const m = String(r[9] + " " + r[10]).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    return m ? `${m[3]}-${("0" + m[2]).slice(-2)}-${("0" + m[1]).slice(-2)}` : r[11];
  },

  isDone(r) {
    return /đã (xử lý|ban hành)/i.test((r[9] + " " + r[10]).normalize("NFC"));
  },

  // Trả về: "rs" (sai năm), "t" (trễ hạn đã xong), "q" (quá hạn chưa xong), "" (bình thường)
  getOverdueStatus(r) {
    const td = window.AppState.td;
    if (!r[8]) return "";
    if (r[8].slice(0, 4) !== td.slice(0, 4)) return "rs";
    const pd = this.getProductDate(r);
    if (pd) return Date.parse(pd) > Date.parse(r[8]) ? "t" : "";
    if (this.isDone(r)) return "";
    return r[8] < td ? "q" : "";
  },

  getDeadlineBadge(r) {
    const td = window.AppState.td;
    const pd = this.getProductDate(r);
    const done = this.isDone(r);
    const label = !r[8] ? "Chưa có hạn"
      : r[8].slice(0, 4) !== td.slice(0, 4) ? "Kiểm tra lại hạn"
      : pd ? (Date.parse(pd) - Date.parse(r[8]) > 0
          ? "Trễ hạn " + Math.round((Date.parse(pd) - Date.parse(r[8])) / 864e5) + " ngày"
          : "Đúng hạn")
      : done ? "Thiếu ngày sản phẩm"
      : r[8] >= td ? "Còn hạn" : "Quá hạn";

    const isUrgent = label === "Quá hạn" || label.startsWith("Trễ");
    return `<span class="tag${isUrgent ? " u" : ""}">${label}</span>`;
  }
};