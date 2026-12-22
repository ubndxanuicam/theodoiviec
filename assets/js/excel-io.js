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
    bx.hidden = false;

    bx.onclick = () => {
      try {
        const cs = document.getElementById("fcv").value;
        const deadlineFilter = document.getElementById("fh").value;
        const { LX, td } = window.AppState;
        const { EXPORT_HEADERS, EXPORT_WIDTHS } = window.APP_CONFIG;
        const exportHeaders = EXPORT_HEADERS.slice(1);
        const exportWidths = EXPORT_WIDTHS.slice(1);
        const selectedTasks = (deadlineFilter === "od"
          ? LX.filter(r => {
              const x = window.Analytics.getOverdueStatus(r);
              return x === "q" || x === "t";
            })
          : LX
        ).sort((a, b) => {
          return Number(a[1]) - Number(b[1]) || a[8].localeCompare(b[8]);
        }).map(r => {
          return [r[1], r[2], r[3], r[4], r[5], r[6], r[7], window.Utils.formatFullDate(r[8]), r[9], r[10]];
        });

        if (!selectedTasks.length) {
          window.DashboardStatus.set("error", `Hiện không có nhiệm vụ khớp bộ lọc${cs ? " của " + cs : ""}.`);
          return;
        }

        const wb = XLSX.utils.book_new();
        const aoa = [
          ["VĂN PHÒNG HĐND VÀ UBND XÃ NÚI CẤM", "", "", "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", "", "", "", ""],
          ["", "", "", "", "", "Độc lập - Tự do - Hạnh phúc", "", "", "", ""],
          ["", "", "", "", "", "----------------", "", "", "", ""],
          ["", "", "", "", "", `Núi Cấm, ngày ${new Date().getDate()} tháng ${new Date().getMonth() + 1} năm ${new Date().getFullYear()}`, "", "", "", ""],
          [deadlineFilter === "od" ? "DANH SÁCH VĂN BẢN QUÁ HẠN" : "DANH MỤC NHIỆM VỤ", "", "", "", "", "", "", "", "", ""],
          ["", "", "", "", "", "", "", "", "", ""],
          exportHeaders,
          ...selectedTasks
        ];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        ws["!merges"] = [
          { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } },
          { s: { r: 0, c: 5 }, e: { r: 0, c: 9 } },
          { s: { r: 1, c: 5 }, e: { r: 1, c: 9 } },
          { s: { r: 2, c: 5 }, e: { r: 2, c: 9 } },
          { s: { r: 3, c: 5 }, e: { r: 3, c: 9 } },
          { s: { r: 4, c: 0 }, e: { r: 4, c: 9 } }
        ];
        ws["!cols"] = exportWidths.map(x => ({ wch: x }));
        ws["!rows"] = [
          { hpt: 24 }, { hpt: 20 }, { hpt: 18 }, { hpt: 24 },
          { hpt: 28 }, { hpt: 8 }, { hpt: 42 }
        ];
        const tableHeaderRow = 7;
        ws["!margins"] = { left: 0.25, right: 0.25, top: 0.45, bottom: 0.45, header: 0.2, footer: 0.2 };
        ws["!pageSetup"] = { orientation: "landscape", paperSize: 9, fitToWidth: 1, fitToHeight: 0 };
        ws["!printArea"] = `A1:${XLSX.utils.encode_col(exportHeaders.length - 1)}${aoa.length}`;

        const fontBase = { name: "Times New Roman", sz: 13 };
        const applyStyle = (cellRef, style) => {
          if (!ws[cellRef]) ws[cellRef] = { t: "s", v: "" };
          ws[cellRef].s = style;
        };

        applyStyle("A1", { font: { ...fontBase, bold: true, sz: 12 }, alignment: { horizontal: "center", vertical: "center" } });
        applyStyle("F1", { font: { ...fontBase, bold: true, sz: 13 }, alignment: { horizontal: "center", vertical: "center" } });
        applyStyle("F2", { font: { ...fontBase, bold: true, sz: 13 }, alignment: { horizontal: "center", vertical: "center" } });
        applyStyle("F3", { font: { ...fontBase, sz: 12 }, alignment: { horizontal: "center", vertical: "center" } });
        applyStyle("F4", { font: { name: "Times New Roman", sz: 12, italic: true }, alignment: { horizontal: "center", vertical: "center" } });
        applyStyle("A5", { font: { ...fontBase, bold: true, sz: 14 }, alignment: { horizontal: "center", vertical: "center" } });

        exportHeaders.forEach((_, colIndex) => {
          const ref = XLSX.utils.encode_cell({ r: tableHeaderRow, c: colIndex });
          applyStyle(ref, {
            font: { ...fontBase, bold: true },
            fill: { patternType: "solid", fgColor: { rgb: "D9EAF7" } },
            alignment: { horizontal: "center", vertical: "center", wrapText: true },
            border: {
              top: { style: "thin", color: { rgb: "000000" } },
              bottom: { style: "thin", color: { rgb: "000000" } },
              left: { style: "thin", color: { rgb: "000000" } },
              right: { style: "thin", color: { rgb: "000000" } }
            }
          });
        });

        selectedTasks.forEach((_, rowIndex) => {
          const excelRow = tableHeaderRow + 1 + rowIndex;
          exportHeaders.forEach((__, colIndex) => {
            const ref = XLSX.utils.encode_cell({ r: excelRow, c: colIndex });
            applyStyle(ref, {
              font: fontBase,
              alignment: { horizontal: colIndex === 1 || colIndex === 8 ? "center" : "left", vertical: "top", wrapText: true },
              border: {
                top: { style: "thin", color: { rgb: "000000" } },
                bottom: { style: "thin", color: { rgb: "000000" } },
                left: { style: "thin", color: { rgb: "000000" } },
                right: { style: "thin", color: { rgb: "000000" } }
              }
            });
          });
        });

        XLSX.utils.book_append_sheet(wb, ws, deadlineFilter === "od" ? "Quá hạn" : "Danh mục nhiệm vụ");
        const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });

        const safeName = cs ? cs.normalize("NFD").replace(/[\u0300-\u036fđĐ]/g, c => c === "đ" ? "d" : c === "Đ" ? "D" : "").replace(/\s+/g, "_") + "_" : "";
        const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${deadlineFilter === "od" ? "Van_ban_qua_han" : "Danh_muc_nhiem_vu"}_${safeName}${td}.xlsx`;
        link.hidden = true;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        window.DashboardStatus.set("success", `Đã xuất ${selectedTasks.length} nhiệm vụ${deadlineFilter === "od" ? " quá hạn" : ""}${cs ? " của " + cs : ""}.`);
      } catch (error) {
        console.error("Excel export failed.", error);
        window.DashboardStatus.set("error", `Chưa xuất được file Excel: ${error.message}`);
      }
    };
  }
};