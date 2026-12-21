window.GSheetsSync = {
  async init() {
    const { GSHEET_ID, SHEETS, AUTO_SYNC_MS } = window.APP_CONFIG;
    if (!GSHEET_ID || !SHEETS.length) return;

    const b = document.getElementById("gs");
    const msg = document.getElementById("msg");
    b.hidden = false;

    const requestSheet = sheet => new Promise((resolve, reject) => {
      window.google = window.google || {};
      window.google.visualization = window.google.visualization || {};
      window.google.visualization.Query = window.google.visualization.Query || {};

      const query = window.google.visualization.Query;
      const previousHandler = query.setResponse;
      const script = document.createElement("script");
      const timeout = setTimeout(() => {
        cleanup();
        reject(new Error(`Hết thời gian chờ sheet "${sheet.label}".`));
      }, 15000);

      const cleanup = () => {
        clearTimeout(timeout);
        script.remove();
        if (query.setResponse === onResponse) {
          if (previousHandler) query.setResponse = previousHandler;
          else delete query.setResponse;
        }
      };

      const onResponse = data => {
        cleanup();
        resolve(data);
      };

      query.setResponse = onResponse;
      script.referrerPolicy = "no-referrer";
      script.onerror = () => {
        cleanup();
        reject(new Error(`Không thể đọc sheet "${sheet.label}".`));
      };
      script.src = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(GSHEET_ID)}/gviz/tq?tqx=out:json&gid=${encodeURIComponent(sheet.gid)}&_=${Date.now()}`;
      document.head.appendChild(script);
    });

    const load = async () => {
      if (b.disabled) return;
      b.disabled = true;
      msg.textContent = "Đang đọc Google Sheet...";
      try {
        const rows = [];
        const t = value => window.Utils.t(value);
        const ds = value => window.Utils.ds(value);

        for (const sheet of SHEETS) {
          const response = await requestSheet(sheet);
          if (response.status !== "ok" || !response.table) {
            throw new Error(`Google Sheets không trả dữ liệu hợp lệ cho sheet "${sheet.label}".`);
          }

          const table = response.table;
          const productDateColumn = table.cols.findIndex(c =>
            t(c.label).normalize("NFC").toLowerCase() === "ngày sản phẩm"
          );
          table.rows.forEach(row => {
            const cells = Array.isArray(row.c) ? row.c : [];
            const values = cells.map(cell => {
              if (!cell) return "";
              return cell.f !== undefined && cell.f !== null ? cell.f : cell.v;
            });
            const serial = t(values[0]);
            if (!/^\d+$/.test(serial) || !(t(values[1]) || t(values[2]))) return;

            const formatDate = value => {
              const raw = String(value == null ? "" : value);
              const gvizDate = raw.match(/^Date\((\d+),(\d+),(\d+)\)$/);
              if (gvizDate) {
                return `${gvizDate[1]}-${String(Number(gvizDate[2]) + 1).padStart(2, "0")}-${String(gvizDate[3]).padStart(2, "0")}`;
              }
              if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
              return ds(value);
            };

            rows.push([
              sheet.label, Number(serial), t(values[1]), t(values[2]), t(values[3]) || "Chưa ghi",
              t(values[4]) || "Chưa ghi", t(values[5]) || "Chưa ghi", t(values[6]),
              formatDate(values[7]), t(values[8]), t(values[9]) || "Chưa cập nhật",
              productDateColumn < 0 ? "" : formatDate(values[productDateColumn])
            ]);
          });
        }

        if (!rows.length) throw new Error("Không tìm thấy nhiệm vụ nào trong các sheet đã cấu hình.");
        const ids = ["fcv", "fpb", "fld", "fh"];
        const keep = ids.map(i => document.getElementById(i).value);
        window.AppState.ALL = rows;
        window.AppState.pick(window.AppState.sel);
        window.Renderer.renderAll();
        ids.forEach((i, k) => { document.getElementById(i).value = keep[k]; });
        window.Renderer.drawTable();

        document.getElementById("src").textContent = `Văn phòng HĐND và UBND xã Núi Cấm · Đọc lúc ${new Date().toLocaleString("vi-VN")}`;
        msg.textContent = `Đã cập nhật ${rows.length} nhiệm vụ.`;
      } catch (error) {
        console.error("Google Sheets sync failed.", error);
        msg.textContent = `Chưa cập nhật được Google Sheets: ${error.message}`;
      } finally {
        b.disabled = false;
      }
    };

    let last = 0;
    const run = () => { last = Date.now(); load(); };
    b.onclick = run;
    run();
    setInterval(() => { if (!document.hidden) run(); }, AUTO_SYNC_MS);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Date.now() - last > AUTO_SYNC_MS) run();
    });
  }
};