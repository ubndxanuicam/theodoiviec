window.Utils = {
  s(v) { return v == null ? "" : String(v).trim(); },
  t(v) { return this.s(v).replace(/\s+/g, " "); },
  esc(str) {
    return String(str).replace(/[&<>"]/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
    }[c]));
  },
  fm(iso) { return iso ? iso.slice(8) + "/" + iso.slice(5, 7) : "—"; },
  formatFullDate(d) { return d ? d.split("-").reverse().join("/") : ""; },
  ds(v) {
    if (v == null || v === "") return "";
    let d;
    if (typeof v === "number") d = new Date(Math.round((v - 25569) * 864e5));
    else {
      const m = String(v).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (!m) return "";
      d = new Date(Date.UTC(+m[3], m[2] - 1, +m[1]));
    }
    return d.toISOString().slice(0, 10);
  },
  pc(a, b) { return b ? (a / b * 100).toFixed(1).replace(".", ",") + "%" : "—"; }
};