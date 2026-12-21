window.AppState = {
  ALL: window.DEFAULT_ROWS || [],
  R: [],
  LX: [],
  tab: "",
  sel: "",
  mang: "",
  td: "",
  T: null,

  updateToday() {
    const n = new Date();
    this.td = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    this.T = new Date(this.td);
  },

  dd(iso) {
    return iso ? Math.round((new Date(iso) - this.T) / 864e5) : null;
  },

  pick(leader) {
    const names = window.APP_CONFIG.SHEETS.map(sheet => sheet.label);
    this.ALL.forEach(r => { if (!names.includes(r[0])) names.push(r[0]); });
    this.sel = names.includes(leader) ? leader : "";
    const base = this.sel ? this.ALL.filter(r => r[0] === this.sel) : this.ALL;
    const normDept = r => String(r[5]).replace(/\s+/g, " ").trim().replace(/^Trạm Y tế xã$/, "Trạm Y tế");
    const ms = [];
    base.forEach(r => { const k = normDept(r); if (!ms.includes(k)) ms.push(k); });
    if (!ms.includes(this.mang)) this.mang = "";
    this.R = this.mang ? base.filter(r => normDept(r) === this.mang) : base;
  }
};