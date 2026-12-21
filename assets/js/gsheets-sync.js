window.GSheetsSync = {
  async init() {
    const mcp = window.claude && await window.claude.use("mcp");
    if (!mcp) return;
    const b = document.getElementById("gs");
    const msg = document.getElementById("msg");
    b.hidden = false;

    const load = async () => {
      if (b.disabled) return;
      b.disabled = true;
      msg.textContent = "Đang đọc Google Sheet...";
      try {
        const rows = [];
        await mcp.invalidate("Google Sheets").catch(() => {});
        const { t, ds } = window.Utils;

        for (const n of window.APP_CONFIG.SHEET_NAMES) {
          const res = await mcp.callTool("Google Sheets", "get_values", {
            spreadsheetId: window.APP_CONFIG.GSHEET_ID,
            range: `'${n}'!A1:Z1000`
          });
          let d = res.payload;
          if (typeof d === "string") d = JSON.parse(d);
          const a = d.values || [];
          const h = a.findIndex(r => t(r[0]).toUpperCase() === "STT");
          if (h < 0) continue;
          const nc = a[h].findIndex(v => t(v).normalize("NFC").toLowerCase() === "ngày sản phẩm");
          a.slice(h + 1).forEach(r => {
            if (!/^\d+$/.test(t(r[0])) || !(t(r[1]) || t(r[2]))) return;
            rows.push([n, Number(r[0]), t(r[1]), t(r[2]), t(r[3]) || "Chưa ghi", t(r[4]) || "Chưa ghi", t(r[5]) || "Chưa ghi", t(r[6]), ds(r[7]), t(r[8]), t(r[9]) || "Chưa cập nhật", nc < 0 ? "" : ds(r[nc])]);
          });
        }

        if (!rows.length) throw { code: "empty" };
        const ids = ["fcv", "fpb", "fld", "fh"];
        const keep = ids.map(i => document.getElementById(i).value);
        window.AppState.ALL = rows;
        window.AppState.pick(window.AppState.sel);
        window.Renderer.renderAll();
        ids.forEach((i, k) => { document.getElementById(i).value = keep[k]; });
        window.Renderer.drawTable();

        document.getElementById("src").textContent = `Văn phòng HĐND và UBND xã Núi Cấm · Đọc lúc ${new Date().toLocaleString("vi-VN")}`;
        msg.textContent = `Đã cập nhật ${rows.length} nhiệm vụ.`;
      } catch (e) {
        const c = e && e.code;
        msg.textContent = "Chưa đọc được Google Sheet, đang giữ số liệu cũ. " +
          (c === "server_not_connected" ? "Hãy kết nối Google Sheets trong Claude."
            : c === "needs_reauth" ? "Hãy kết nối lại Google Sheets."
            : c === "empty" ? "Không tìm thấy nhiệm vụ nào."
            : "Hãy cho phép quyền truy cập, kiểm tra quyền xem bảng tính rồi bấm thử lại.");
      }
      b.disabled = false;
    };

    let last = 0;
    const run = () => { last = Date.now(); load(); };
    b.onclick = run;
    run();
    setInterval(() => { if (!document.hidden) run(); }, window.APP_CONFIG.AUTO_SYNC_MS);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Date.now() - last > window.APP_CONFIG.AUTO_SYNC_MS) run();
    });
  }
};