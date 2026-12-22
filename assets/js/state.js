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
    const normDept = r => {
      const name = String(r[5]).replace(/\s+/g, " ").trim();
      if (/^Trạm Y tế xã$/i.test(name)) return "Trạm Y tế";
      if (/^Phòng Văn hóa(?: - Xã hội)?$/i.test(name)) return "Phòng Văn hóa - Xã hội";
      if (/^(?:Văn phòng|VP) HĐND và UBND$/i.test(name)) return "Văn phòng HĐND và UBND";
      if (/^(?:Các cơ quan, đơn vị trực thuộc|Các cơ quan, đơn vị, các ấp)$/i.test(name)) return "Các cơ quan, đơn vị, các ấp";
      if (/^(?:Các )?ph[oò]ng, ban chuyên môn$/i.test(name)) return "Các phòng, cơ quan chuyên môn";
      return name;
    };
    const normLeader = r => {
      const name = String(r[4]).replace(/\s+/g, " ").trim();
      if (/^(?:Chau Khonh|Chau Khon|Khonh)$/i.test(name)) return "Chau Khonh";
      if (/^(?:Lâm Thanh kế|Lâm Thành Kế)$/i.test(name)) return "Lâm Thành Kế";
      return name;
    };
    const normalizedBase = base.map(r => {
      const normalized = r.slice();
      normalized[4] = normLeader(r);
      normalized[5] = normDept(r);
      return normalized;
    });
    const ms = [];
    normalizedBase.forEach(r => { const k = r[5]; if (!ms.includes(k)) ms.push(k); });
    if (!ms.includes(this.mang)) this.mang = "";
    this.R = this.mang ? normalizedBase.filter(r => r[5] === this.mang) : normalizedBase;
  }
};