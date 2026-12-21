window.ExcelIO = {
  initImport() {
    document.getElementById("fl").onchange = e => {
      const fi = e.target.files[0];
      if (!fi) return;
      const msg = document.getElementById("msg");
      const { s, ds } = window.Utils;
      msg.textContent = "Đang đọc file...";

      fi.arrayBuffer().then(ab => {
        const wb = XLSX.read(ab, { type: "array" });
        const rows = [], names = [];
        wb.SheetNames.forEach(n => {
          const a = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: false });
          const h = a.findIndex(r => s(r[0]).toUpperCase() === "STT");
          if (h < 0) return;
          let c = 0;
          a.slice(h + 1).forEach(r => {
            if (typeof r[0] !== "number" && !/^\d+$/.test(s(r[0]))) return;
            if (![1, 2, 3, 4, 5, 6, 7, 8, 9].some(i => s(r[i]))) return;
            c++;
            rows.push([n, Number(r[0]), s(r[1]), s(r[2]), s(r[3]), s(r[4]) || "Chưa ghi", s(r[5]), s(r[6]), ds(r[7]), s(r[8]), s(r[9]) || "Chưa cập nhật"]);
          });
          if (c) names.push(n);
        });

        if (!rows.length) {
          msg.textContent = "Không tìm thấy nhiệm vụ nào. Hãy kiểm tra file có dòng tiêu đề bắt đầu bằng STT.";
          return;
        }
        window.AppState.ALL = rows;
        window.AppState.pick(window.AppState.sel);
        window.Renderer.renderAll();
        document.getElementById("src").textContent = `Văn phòng HĐND và UBND xã Núi Cấm · Dữ liệu từ file ${fi.name} (${names.join(", ")})`;
        msg.textContent = `Đã cập nhật ${rows.length} nhiệm vụ.`;
        e.target.value = "";
      }).catch(() => {
        msg.textContent = "Không đọc được file. Hãy chọn file .xlsx hoặc .xls.";
      });
    };
  },

  initExport() {
    const bx = document.getElementById("xl");
    const m2 = document.getElementById("msg");
    bx.hidden = false;

    bx.onclick = () => {
      try {
        const cs = document.getElementById("fcv").value;
        const { LX, td } = window.AppState;
        const { EXPORT_HEADERS, EXPORT_WIDTHS } = window.APP_CONFIG;
        const od = LX.filter(r => {
          const x = window.Analytics.getOverdueStatus(r);
          return x === "q" || x === "t";
        }).sort((a, b) => {           return a[8].localeCompare(b[8]) || Number(a[1]) - Number(b[1]);         }).map(r => {
          const d = window.Analytics.getProductDate(r) || td;
          const delay = Math.round((Date.parse(d) - Date.parse(r[8])) / 864e5);
          return [r[1], r[2], r[3], r[4], r[5], r[6], r[7], window.Utils.formatFullDate(r[8]), r[9], r[10], delay];
        });

        if (!od.length) {
          m2.textContent = `Hiện không có nhiệm vụ quá hạn${cs ? " của " + cs : ""}.`;
          return;
        }

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet([EXPORT_HEADERS.slice(1).concat(["Số ngày chậm"]), ...od]);
        ws["!cols"] = EXPORT_WIDTHS.slice(1).concat([12]).map(x => ({ wch: x }));
        XLSX.utils.book_append_sheet(wb, ws, "Quá hạn");
        const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });

        const safeName = cs ? cs.normalize("NFD").replace(/[\u0300-\u036fđĐ]/g, c => c === "đ" ? "d" : c === "Đ" ? "D" : "").replace(/\s+/g, "_") + "_" : "";
        const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `Van_ban_qua_han_${safeName}${td}.xlsx`;
        link.hidden = true;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        m2.textContent = `Đã xuất ${od.length} nhiệm vụ quá hạn${cs ? " của " + cs : ""}.`;
      } catch (error) {
        console.error("Excel export failed.", error);
        m2.textContent = `Chưa xuất được file Excel: ${error.message}`;
      }
    };
  }
};
