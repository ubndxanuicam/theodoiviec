(function initApp() {
  window.AppState.pick("");
  window.Renderer.renderAll();

  window.DashboardStatus = {
    set(state, message) {
      document.getElementById("sync-state").dataset.state = state;
      document.getElementById("msg").textContent = message;
    }
  };

  const tabs = [...document.querySelectorAll(".nav-tab")];
  const setView = (view, focusPanel) => {
    const activeTab = tabs.find(tab => tab.dataset.view === view) || tabs[0];
    tabs.forEach(tab => {
      const active = tab === activeTab;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    });
    if (location.hash !== `#${activeTab.dataset.view}`) {
      history.pushState(null, "", `#${activeTab.dataset.view}`);
    }
    if (focusPanel) document.getElementById(activeTab.getAttribute("aria-controls")).focus();
  };

  const initialView = location.hash.slice(1);
  setView(tabs.some(tab => tab.dataset.view === initialView) ? initialView : "overview");
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setView(tab.dataset.view));
    tab.addEventListener("keydown", event => {
      let nextIndex = index;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[nextIndex].focus();
      setView(tabs[nextIndex].dataset.view);
    });
  });
  window.addEventListener("hashchange", () => setView(location.hash.slice(1)));
  window.addEventListener("popstate", () => setView(location.hash.slice(1)));

  const resetFilters = () => {
    ["q", "fs", "fcv", "fpb", "fld", "fh", "ftt"].forEach(id => {
      document.getElementById(id).value = "";
    });
    window.AppState.tab = "";
    document.querySelectorAll(".pc.on").forEach(card => card.classList.remove("on"));
    window.Renderer.page = 1;
    window.Renderer.drawTable();
  };

  document.getElementById("q").addEventListener("input", () => {
    window.Renderer.page = 1;
    window.Renderer.drawTable();
  });
  ["fs", "fcv", "fpb", "fld", "fh", "ftt"].forEach(id => {
    document.getElementById(id).addEventListener("change", () => {
      if (id === "fs") window.AppState.tab = document.getElementById("fs").value;
      window.Renderer.page = 1;
      window.Renderer.drawTable();
    });
  });
  document.getElementById("clear-filters").addEventListener("click", resetFilters);
  document.getElementById("page-size").addEventListener("change", () => {
    window.Renderer.page = 1;
    window.Renderer.drawTable();
  });
  document.getElementById("prev-page").addEventListener("click", () => {
    window.Renderer.page--;
    window.Renderer.drawTable();
  });
  document.getElementById("next-page").addEventListener("click", () => {
    window.Renderer.page++;
    window.Renderer.drawTable();
  });
  document.getElementById("task-table").addEventListener("click", event => {
    const button = event.target.closest("[data-sort]");
    if (button) window.Renderer.sortBy(button.dataset.sort);
  });

  document.getElementById("kpis").addEventListener("click", event => {
    const card = event.target.closest("[data-filter]");
    if (!card) return;
    resetFilters();
    if (card.dataset.filter === "missing") {
      document.getElementById("ftt").value = "missing";
    } else if (card.dataset.filter !== "all") {
      document.getElementById("fh").value = card.dataset.filter;
    }
    window.Renderer.drawTable();
    setView("tasks");
    document.getElementById("tab-tasks").focus();
  });

  const themeButton = document.getElementById("theme-toggle");
  const applyTheme = theme => {
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    themeButton.setAttribute("aria-pressed", String(dark));
    themeButton.setAttribute("aria-label", dark ? "Bật giao diện sáng" : "Bật giao diện tối");
    themeButton.title = dark ? "Bật giao diện sáng" : "Bật giao diện tối";
  };
  try {
    const savedTheme = localStorage.getItem("theodoiviec-theme");
    if (savedTheme === "light" || savedTheme === "dark") applyTheme(savedTheme);
  } catch (error) {
    console.warn("Không thể đọc tùy chọn giao diện đã lưu.", error);
  }
  themeButton.addEventListener("click", () => {
    const currentTheme = document.documentElement.dataset.theme
      || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try {
      localStorage.setItem("theodoiviec-theme", nextTheme);
    } catch (error) {
      console.warn("Không thể lưu tùy chọn giao diện.", error);
    }
  });

  document.getElementById("od-cv").addEventListener("click", event => {
    const tr = event.target.closest("tr[data-cv]");
    if (!tr) return;
    resetFilters();
    document.getElementById("fcv").value = tr.dataset.cv;
    document.getElementById("fh").value = "od";
    window.Renderer.page = 1;
    window.Renderer.drawTable();
    setView("tasks");
    document.getElementById("tab-tasks").focus();
  });

  document.getElementById("od-dept").addEventListener("click", event => {
    const button = event.target.closest("[data-filter-dept]");
    if (!button) return;
    resetFilters();
    document.getElementById("fpb").value = button.dataset.filterDept;
    document.getElementById("fh").value = "od";
    window.Renderer.page = 1;
    window.Renderer.drawTable();
    setView("tasks");
    document.getElementById("tab-tasks").focus();
  });

  document.getElementById("pbs").addEventListener("click", event => {
    const card = event.target.closest(".pc");
    if (!card) return;
    const selected = card.classList.contains("on");
    resetFilters();
    document.getElementById("fpb").value = selected ? "" : card.dataset.p;
    if (!selected) card.classList.add("on");
    window.Renderer.page = 1;
    window.Renderer.drawTable();
    setView("tasks");
    document.getElementById("tab-tasks").focus();
  });

  document.getElementById("lds").addEventListener("click", event => {
    const card = event.target.closest(".pc");
    if (!card) return;
    const selected = card.classList.contains("on");
    resetFilters();
    document.getElementById("fld").value = selected ? "" : card.dataset.l;
    if (!selected) card.classList.add("on");
    window.Renderer.page = 1;
    window.Renderer.drawTable();
    setView("tasks");
    document.getElementById("tab-tasks").focus();
  });

  window.ExcelIO.initExport();
  window.GSheetsSync.init();
})();
