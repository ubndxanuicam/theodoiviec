window.Renderer = {
  page: 1,
  sortKey: "stt",
  sortDirection: "asc",

  renderAll() {
    window.AppState.updateToday();
    const { R, td } = window.AppState;
    const { esc, fm, pc } = window.Utils;
    const cnt = window.Analytics.cnt.bind(window.Analytics);
    const getOverdueStatus = window.Analytics.getOverdueStatus.bind(window.Analytics);
    const isDone = window.Analytics.isDone.bind(window.Analytics);
    const sheetSelect = document.getElementById("fs");
    const selectedSheet = window.AppState.tab;
    const sheets = [...new Set([
      ...window.APP_CONFIG.SHEETS.map(sheet => sheet.label),
      ...window.AppState.ALL.map(r => r[0])
    ])].filter(Boolean);
    sheetSelect.innerHTML = `<option value="">Lãnh đạo UBND xã</option>` +
      sheets.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join("");
    sheetSelect.value = sheets.includes(selectedSheet) ? selectedSheet : "";
    window.AppState.tab = sheetSelect.value;

    // 1. KPIs
    const hd = R.filter(r => r[8]);
    const due = hd.filter(r => r[8] === td).length;
    const od = R.filter(r => ["q", "t"].includes(getOverdueStatus(r))).length;
    const wk = hd.filter(r => { const d = window.AppState.dd(r[8]); return d >= 0 && d <= 7; }).length;
    const no = R.length - hd.length;
    document.getElementById("nav-task-count").textContent = R.length;
    document.getElementById("nav-overdue-count").textContent = od;
    document.getElementById("kpis").innerHTML = [
      ["Tổng nhiệm vụ", R.length, "", "all"],
      ["Hạn hôm nay", due, "today", "td"],
      ["Quá hạn", od, od ? "hot" : "", "od"],
      ["Hạn trong 7 ngày", wk, "", "wk"],
      ["Chưa có hạn", no, "", "no"],
      ["Chưa cập nhật tình trạng", R.filter(r => r[10] === "Chưa cập nhật").length, "", "missing"]
    ].map(k => `<button type="button" class="k ${k[2]}" data-filter="${k[3]}"><b>${k[1]}</b><span>${k[0]}</span></button>`).join("");

    // 2. Timeline
    const days = {};
    hd.forEach(r => { days[r[8]] = (days[r[8]] || 0) + 1; });
    const ks = Object.keys(days).sort();
    const mx = Math.max(...Object.values(days), 1);
    document.getElementById("tl").innerHTML = ks.map(k =>
      `<div class="day${k === td ? " t" : ""}"><b>${days[k]}</b><i style="height:${days[k] / mx * 100}px"></i>${fm(k)}${k.slice(0, 4) === td.slice(0, 4) ? "" : "/" + k.slice(2, 4)}</div>`
    ).join("");

    // 3. Biểu đồ thanh ngang
    const renderBars = (id, colIdx, unnamedLast) => {
      const values = cnt(R, colIdx);
      const c = unnamedLast
        ? values.filter(x => x[0] !== "Chưa ghi").concat(values.filter(x => x[0] === "Chưa ghi"))
        : values;
      const maxVal = c.length ? c[0][1] : 1;
      document.getElementById(id).innerHTML = c.map(x =>
        `<div class="row"><span>${esc(x[0])}</span><div><i style="width:${x[1] / maxVal * 100}%"></i></div><em>${x[1]}</em></div>`
      ).join("");
    };
    renderBars("b-cv", 6);
    renderBars("b-pb", 5, true);
    renderBars("b-ld", 4);

    // 4. Bảng tổng hợp quá hạn
    const tot = [0, 0, 0, 0];
    document.getElementById("od-tb").innerHTML = window.APP_CONFIG.SHEETS.map(sheet => {
      const s2 = R.filter(r => r[0] === sheet.label).map(r => getOverdueStatus(r));
      const q = s2.filter(x => x === "q").length;
      const t = s2.filter(x => x === "t").length;
      const z = s2.filter(x => x === "rs").length;
      tot[1] += q; tot[2] += t; tot[3] += z;
      return `<tr><td>${esc(sheet.label)}</td><td>${q + t}</td><td>${q}</td><td>${t}</td><td>${z}</td></tr>`;
    }).join("") + `<tr style="font-weight:700"><td>Tổng</td><td>${tot[1] + tot[2]}</td><td>${tot[1]}</td><td>${tot[2]}</td><td>${tot[3]}</td></tr>`;

    const overdueByDept = new Map();
    R.forEach(r => {
      const dept = r[5] || "Chưa ghi";
      const status = getOverdueStatus(r);
      if (!overdueByDept.has(dept)) overdueByDept.set(dept, [0, 0, 0]);
      const counts = overdueByDept.get(dept);
      if (status === "q") counts[0]++;
      else if (status === "t") counts[1]++;
      else if (status === "rs") counts[2]++;
    });
    const deptRows = [...overdueByDept.entries()].sort((a, b) =>
      (a[0] === "Chưa ghi" ? 1 : 0) - (b[0] === "Chưa ghi" ? 1 : 0)
        || (b[1][0] + b[1][1]) - (a[1][0] + a[1][1])
        || a[0].localeCompare(b[0], "vi")
    );
    const deptTotals = deptRows.reduce((totals, entry) => {
      entry[1].forEach((value, index) => { totals[index] += value; });
      return totals;
    }, [0, 0, 0]);
    document.getElementById("od-dept").innerHTML = deptRows.map(([dept, counts]) =>
      `<tr><td><button type="button" class="table-link" data-filter-dept="${esc(dept)}">${esc(dept)}</button></td><td>${counts[0] + counts[1]}</td><td>${counts[0]}</td><td>${counts[1]}</td><td>${counts[2]}</td></tr>`
    ).join("") + `<tr class="total-row"><td>Tổng</td><td>${deptTotals[0] + deptTotals[1]}</td><td>${deptTotals[0]}</td><td>${deptTotals[1]}</td><td>${deptTotals[2]}</td></tr>`;

    // 5. Quá hạn theo chuyên viên
    const cvm = {};
    R.forEach(r => {
      const x = getOverdueStatus(r);
      if (x === "q" || x === "t") {
        (cvm[r[6]] = cvm[r[6]] || [0, 0])[x === "q" ? 0 : 1]++;
      }
    });
    const cvl = Object.keys(cvm).sort((a, b) => {
      if (a === "Chưa ghi") return b === "Chưa ghi" ? 0 : 1;
      if (b === "Chưa ghi") return -1;
      return (cvm[b][0] + cvm[b][1]) - (cvm[a][0] + cvm[a][1]);
    });
    document.getElementById("od-cv").innerHTML = cvl.length
      ? cvl.map(k => `<tr data-cv="${esc(k)}" style="cursor:pointer"><td><u>${esc(k)}</u></td><td>${cvm[k][0] + cvm[k][1]}</td><td>${cvm[k][0]}</td><td>${cvm[k][1]}</td></tr>`).join("")
      : `<tr><td colspan="4">Không có văn bản quá hạn</td></tr>`;
    document.getElementById("od-note").textContent =
      `Tính đến ngày ${window.Utils.formatFullDate(td)}. Cột “Cần rà soát hạn” là dòng ghi sai năm của hạn, chưa tính vào số quá hạn.`;

    // 6. Tỷ lệ theo chuyên viên
    const cvCounts = cnt(R, 6);
    const namedCv = cvCounts.filter(x => x[0] !== "Chưa ghi");
    const unnamedCv = cvCounts.filter(x => x[0] === "Chưa ghi");
    document.getElementById("tl-cv").innerHTML = [...namedCv, ...unnamedCv].map(x => {
      const doneCount = R.filter(r => r[6] === x[0] && isDone(r)).length;
      return `<tr><td>${esc(x[0])}</td><td>${x[1]}</td><td>${pc(x[1], R.length)}</td><td>${doneCount}</td><td>${pc(doneCount, x[1])}</td></tr>`;
    }).join("");

    // 7. Select options & Cards phân loại
    const deptOptions = cnt(R, 5);
    const deptOrder = [
      "Phòng Kinh tế",
      "Phòng Văn hóa - Xã hội",
      "Văn phòng HĐND và UBND",
      "Công an xã",
      "Trạm Y tế"
    ];
    const orderedDepts = deptOrder
      .map(name => deptOptions.find(x => x[0] === name))
      .filter(Boolean);
    const otherDepts = deptOptions.filter(x => x[0] !== "Chưa ghi" && !deptOrder.includes(x[0]));
    const unnamedDepts = deptOptions.filter(x => x[0] === "Chưa ghi");
    document.getElementById("fpb").innerHTML = `<option value="">Mọi phòng</option>` +
      [...orderedDepts, ...otherDepts, ...unnamedDepts].map(x => `<option>${esc(x[0])}</option>`).join("");
    document.getElementById("fld").innerHTML = `<option value="">Lãnh đạo Văn phòng HĐND và UBND</option>` + cnt(R, 4).map(x => `<option>${esc(x[0])}</option>`).join("");
    const cvOptions = cnt(R, 6);
    const namedCvOptions = cvOptions.filter(x => x[0] !== "Chưa ghi");
    const unnamedCvOptions = cvOptions.filter(x => x[0] === "Chưa ghi");
    document.getElementById("fcv").innerHTML = `<option value="">Mọi chuyên viên</option>` +
      [...namedCvOptions, ...unnamedCvOptions].map(x => `<option>${esc(x[0])}</option>`).join("");

    this.renderCards("pbs", 5, 6, "data-p");
    this.renderCards("lds", 4, 5, "data-l");
    this.drawTable();
  },

  renderCards(containerId, groupIdx, subIdx, dataAttr) {
    const { R, td } = window.AppState;
    const { esc } = window.Utils;
    document.getElementById(containerId).innerHTML = window.Analytics.cnt(R, groupIdx).map(x => {
      const s = R.filter(r => r[groupIdx] === x[0]);
      const t = s.filter(r => r[8] === td).length;
      const n = s.filter(r => !r[8]).length;
      const m = {};
      s.forEach(r => { m[r[subIdx]] = (m[r[subIdx]] || 0) + 1; });
      const summary = Object.entries(m).map(e => `${esc(e[0])} (${e[1]})`).join(", ");
      return `<button class="pc" ${dataAttr}="${esc(x[0])}"><b>${esc(x[0])}</b><strong>${x[1]} nhiệm vụ</strong><span>Hạn hôm nay: ${t}</span><span>Chưa có hạn: ${n}</span><small>${summary}</small></button>`;
    }).join("");
  },

  drawTable() {
    const { R, td, tab } = window.AppState;
    const { esc, fm } = window.Utils;
    const q = document.getElementById("q").value.trim().toLocaleLowerCase("vi");
    const c = document.getElementById("fcv").value;
    const p = document.getElementById("fpb").value;
    const l = document.getElementById("fld").value;
    const h = document.getElementById("fh").value;
    const status = document.getElementById("ftt").value;

    const columns = {
      stt: r => Number(r[1]) || 0,
      document: r => r[2],
      content: r => r[3],
      product: r => r[9],
      specialist: r => r[6],
      deadline: r => r[8],
      assessment: r => window.Analytics.getDeadlineBadge(r).replace(/<[^>]*>/g, ""),
      status: r => r[10]
    };
    const L = R.filter(r => {
      const d = window.AppState.dd(r[8]);
      return (!tab || r[0] === tab)
          && (!q || `${r[2]} ${r[3]} ${r[9]}`.toLocaleLowerCase("vi").includes(q))
          && (!c || r[6] === c)
          && (!p || r[5] === p)
          && (!l || r[4] === l)
          && (!status || (status === "missing" && r[10] === "Chưa cập nhật"))
          && (!h
            || (h === "td" && r[8] === td)
            || (h === "wk" && d !== null && d >= 0 && d <= 7)
            || (h === "no" && !r[8])
            || (h === "od" && ["q", "t"].includes(window.Analytics.getOverdueStatus(r))));
    }).sort((a, b) => {
      const getValue = columns[this.sortKey] || columns.stt;
      const left = getValue(a);
      const right = getValue(b);
      if (left == null || left === "") return right == null || right === "" ? 0 : 1;
      if (right == null || right === "") return -1;
      const comparison = typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), "vi", { numeric: true, sensitivity: "base" });
      return this.sortDirection === "asc" ? comparison : -comparison;
    });

    window.AppState.LX = L;
    const pageSize = Number(document.getElementById("page-size").value) || 25;
    const pageCount = Math.ceil(L.length / pageSize);
    this.page = Math.min(Math.max(this.page, 1), Math.max(pageCount, 1));
    const firstIndex = L.length ? (this.page - 1) * pageSize : 0;
    const pageRows = L.slice(firstIndex, firstIndex + pageSize);
    document.getElementById("tb").innerHTML = pageRows.map(r => {
      const u = r[8] && r[8] <= td;
      return `<tr>
        <td>${r[1]}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[9]) || "-"}</td><td>${esc(r[6])}</td>
        <td><span class="tag${u ? " u" : ""}">${fm(r[8])}</span></td>
        <td>${window.Analytics.getDeadlineBadge(r)}</td>
        <td><span class="tag">${esc(r[10])}</span></td>
      </tr>`;
    }).join("") || `<tr><td colspan="8">Không có nhiệm vụ khớp bộ lọc. Hãy xóa bớt điều kiện lọc.</td></tr>`;

    const lastIndex = Math.min(firstIndex + pageSize, L.length);
    document.getElementById("cnt").textContent = L.length
      ? `Hiển thị ${firstIndex + 1}–${lastIndex} / ${L.length} nhiệm vụ phù hợp (${R.length} tổng)`
      : `Không có nhiệm vụ phù hợp (${R.length} tổng).`;
    const activeFilters = [q, tab, c, p, l, h, status].filter(Boolean).length;
    document.getElementById("task-summary").textContent = activeFilters
      ? `${activeFilters} bộ lọc đang áp dụng · ${L.length} nhiệm vụ phù hợp.`
      : `Đang theo dõi ${R.length} nhiệm vụ.`;
    document.getElementById("page-indicator").textContent = `Trang ${this.page} / ${pageCount || 1}`;
    document.getElementById("prev-page").disabled = this.page <= 1;
    document.getElementById("next-page").disabled = !pageCount || this.page >= pageCount;
    document.querySelectorAll("#task-table thead th").forEach(th => th.setAttribute("aria-sort", "none"));
    const activeSort = document.querySelector(`#task-table [data-sort="${this.sortKey}"]`);
    if (activeSort) {
      activeSort.closest("th").setAttribute("aria-sort", this.sortDirection === "asc" ? "ascending" : "descending");
    }
  },

  sortBy(key) {
    if (key === this.sortKey) {
      this.sortDirection = this.sortDirection === "asc" ? "desc" : "asc";
    } else {
      this.sortKey = key;
      this.sortDirection = "asc";
    }
    this.page = 1;
    this.drawTable();
  }
};