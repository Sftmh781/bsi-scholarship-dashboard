// --- Konfigurasi Multi-File / Multi-Sheet CSV (Publish to web -> .csv) ---
const DATA_SOURCES = [
  { kind: "awardee", program: "", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vT2y_2gkC9LcV_Qv7AMD1lvgPQA0K5MHQLq70vDy1mcBbs5rTZpPV7Jx3vBuGyBwpLtubSBPYzhD_EV/pub?gid=0&single=true&output=csv" },
  { kind: "calendar", program: "", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vT2y_2gkC9LcV_Qv7AMD1lvgPQA0K5MHQLq70vDy1mcBbs5rTZpPV7Jx3vBuGyBwpLtubSBPYzhD_EV/pub?gid=1880101419&single=true&output=csv" },
  { kind: "monitoring", program: "", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSKrUW0khB6DcI4KFtL1QDeYalZZVrZYt3WJO-VvG4KwqpzvzZ8jASUoQv4D13hGE_FZlVKAS00VWcZ/pub?gid=383725404&single=true&output=csv" },

  { kind: "rekap_feedback", program: "", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQfbsD1lLN54uRShbgyKKZjCnVWpQ5Y2I7IeGCVKf5vHrH_N4zBxW2fN-i7PP-z7mTyOe5hqwCC5PEp/pub?gid=1011301278&single=true&output=csv" },
  { kind: "mentoring", program: "", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQfbsD1lLN54uRShbgyKKZjCnVWpQ5Y2I7IeGCVKf5vHrH_N4zBxW2fN-i7PP-z7mTyOe5hqwCC5PEp/pub?gid=216521120&single=true&output=csv" },
  { kind: "training", program: "", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQfbsD1lLN54uRShbgyKKZjCnVWpQ5Y2I7IeGCVKf5vHrH_N4zBxW2fN-i7PP-z7mTyOe5hqwCC5PEp/pub?gid=1900694742&single=true&output=csv" },
  { kind: "fasil", program: "", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQfbsD1lLN54uRShbgyKKZjCnVWpQ5Y2I7IeGCVKf5vHrH_N4zBxW2fN-i7PP-z7mTyOe5hqwCC5PEp/pub?gid=1349785732&single=true&output=csv" },

  // URL CSV (Publish to web -> .csv) khusus sheet Data Talenta
  { kind: "talenta", program: "", url: "https://docs.google.com/spreadsheets/d/e/2PACX-1vT2y_2gkC9LcV_Qv7AMD1lvgPQA0K5MHQLq70vDy1mcBbs5rTZpPV7Jx3vBuGyBwpLtubSBPYzhD_EV/pub?gid=573602249&single=true&output=csv" }
];

// URL Web App Google Apps Script yang menulis/mengupdate sheet "Data Calendar"
const APPS_SCRIPT_WEB_APP_URL = "https://script.google.com/macros/s/AKfycby5TA5c5ne-EpnTpXobiCIXjzVhIqxHyKxJ129BdC-SbRgS-WahESCzBT4XXel9lztq/exec";

// Link Folder Utama Google Drive Pengumpulan Dokumentasi & Materi
const DRIVE_DOKUMENTASI_ROOT_URL = "https://drive.google.com/drive/folders/1GZQtL8jwIxjgIJjQVNGtB55CgWpBoF3V?usp=sharing";

// Konfigurasi Admin WhatsApp untuk permintaan Zoom Alternatif saat bentrok
const ADMIN_WA_CONFIG = {
  name: "Teh Selly",
  phone: "6281222853315"
};

const AUTO_REFRESH_MINUTES = 0;

// Batas selisih waktu antar sesi dalam satu program: 3 jam = 180 menit (dihitung dari jam mulai)
const MIN_GAP_MINUTES = 180;

// Konfigurasi Ruang Zoom Utama (Inspirasi & Prestasi)
const ZOOM_ROOMS_CONFIG = [
  {
    key: "prestasi",
    label: "Ruang Zoom Prestasi",
    zoomId: "Zoom Prestasi",
    url: "https://bit.ly/bsi-prestasi26",
    matchProgram: (prog) => String(prog || "").toLowerCase().includes("prestasi")
  },
  {
    key: "inspirasi",
    label: "Ruang Zoom Inspirasi",
    zoomId: "Zoom Inspirasi",
    url: "https://bit.ly/inspirasibsi",
    matchProgram: (prog) => String(prog || "").toLowerCase().includes("inspirasi")
  }
];

// Pemetaan Link Zoom yang bisa diklik
const ZOOM_LINKS = {
  "zoom prestasi": "https://bit.ly/bsi-prestasi26",
  "zoom inspirasi": "https://bit.ly/inspirasibsi",
  "zoom utama": "https://bit.ly/bsi-prestasi26",
  "zoom alternatif": "https://zoom.us/j/2222222222"
};

const state = {
  awardeeRows: [],
  talentaRows: [],
  calendarRows: [],
  mentoringRows: [],
  trainingRows: [],
  beritaAcaraRows: [],
  rekapFeedbackRows: [],
  rekapRawMatrix: [],
  monitoringRows: [],
  editingScheduleRow: null,
  reschedulingScheduleRow: null,
  charts: {}
};

const SKRIPSI_ORDER = [
  "Belum menyusun skripsi",
  "Penyusunan judul/topik",
  "Penyusunan proposal",
  "Bab 1–3",
  "Seminar proposal",
  "Pengambilan data",
  "Analisis data",
  "Penulisan Bab 4–5",
  "Revisi akhir",
  "Menunggu jadwal sidang",
  "Sudah selesai / Lulus sidang"
];

// --- Plugin Chart.js: Tampilkan Label Nilai di Semua Grafik ---
const totalValueLabelsPlugin = {
  id: "totalValueLabels",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea } = chart;
    if (!ctx || !chartArea) return;

    const isHorizontal = chart.config.options?.indexAxis === "y";
    const chartType = chart.config.type;
    const isDoughnut = chartType === "doughnut" || chartType === "pie";
    const valueMode = chart.config.options?.plugins?.totalValueLabels?.mode || "sum";
    const suffix = chart.config.options?.plugins?.totalValueLabels?.suffix || "";

    ctx.save();
    ctx.font = "700 11px system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
    ctx.fillStyle = "#0f172a";

    const formatNum = (val) => {
      const formatted = Number.isInteger(val)
        ? val.toLocaleString("id-ID")
        : val.toLocaleString("id-ID", { maximumFractionDigits: 1 });
      return `${formatted}${suffix}`;
    };

    if (isDoughnut) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      chart.data.datasets.forEach((dataset, dsIndex) => {
        const meta = chart.getDatasetMeta(dsIndex);
        if (!meta || meta.hidden) return;
        meta.data.forEach((arc, idx) => {
          const val = Number(dataset.data?.[idx]);
          if (Number.isNaN(val) || val <= 0) return;
          const pos = arc.tooltipPosition ? arc.tooltipPosition() : null;
          if (!pos) return;
          ctx.fillText(formatNum(val), pos.x, pos.y);
        });
      });
      ctx.restore();
      return;
    }

    const datasets = chart.data.datasets || [];
    const labelsCount = chart.data.labels?.length || 0;

    if (valueMode === "individual") {
      if (isHorizontal) {
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        datasets.forEach((ds, dsIndex) => {
          const meta = chart.getDatasetMeta(dsIndex);
          if (!meta || meta.hidden) return;
          meta.data.forEach((bar, i) => {
            const num = Number(ds.data?.[i]);
            if (!bar || Number.isNaN(num) || num <= 0) return;
            const xPos = Math.min(bar.x + 6, chartArea.right - 2);
            ctx.fillText(formatNum(num), xPos, bar.y);
          });
        });
      } else {
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        datasets.forEach((ds, dsIndex) => {
          const meta = chart.getDatasetMeta(dsIndex);
          if (!meta || meta.hidden) return;
          meta.data.forEach((bar, i) => {
            const num = Number(ds.data?.[i]);
            if (!bar || Number.isNaN(num) || num <= 0) return;
            const yPos = Math.max(bar.y - 4, chartArea.top + 10);
            ctx.fillText(formatNum(num), bar.x, yPos);
          });
        });
      }
      ctx.restore();
      return;
    }

    if (isHorizontal) {
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      for (let i = 0; i < labelsCount; i++) {
        let totalAtRow = 0;
        let lastBar = null;

        datasets.forEach((ds, dsIndex) => {
          const meta = chart.getDatasetMeta(dsIndex);
          if (!meta || meta.hidden) return;
          const bar = meta.data?.[i];
          const num = Number(ds.data?.[i]);
          if (bar && !Number.isNaN(num)) {
            totalAtRow += num;
            if (num > 0 || !lastBar) lastBar = bar;
          }
        });

        if (!lastBar || totalAtRow <= 0) continue;
        const xPos = Math.min(lastBar.x + 6, chartArea.right - 2);
        const yPos = lastBar.y;
        ctx.fillText(formatNum(totalAtRow), xPos, yPos);
      }
    } else {
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";

      for (let i = 0; i < labelsCount; i++) {
        let totalAtCol = 0;
        let topBar = null;

        datasets.forEach((ds, dsIndex) => {
          const meta = chart.getDatasetMeta(dsIndex);
          if (!meta || meta.hidden) return;
          const bar = meta.data?.[i];
          const num = Number(ds.data?.[i]);
          if (bar && !Number.isNaN(num)) {
            totalAtCol += num;
            if (num > 0 || !topBar) topBar = bar;
          }
        });

        if (!topBar || totalAtCol <= 0) continue;
        const xPos = topBar.x;
        const yPos = Math.max(topBar.y - 4, chartArea.top + 10);
        ctx.fillText(formatNum(totalAtCol), xPos, yPos);
      }
    }

    ctx.restore();
  }
};

if (typeof Chart !== "undefined") {
  Chart.register(totalValueLabelsPlugin);
}

// --- Navigasi ---
document.querySelectorAll(".nav-item:not(:disabled)").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`page-${btn.dataset.page}`).classList.add("active");

    if (btn.dataset.page === "report-awardee") renderAwardeePage();
    else if (btn.dataset.page === "report-talenta") renderTalentaPage();
    else if (btn.dataset.page === "report-mentor") renderMentorPage();
    else if (btn.dataset.page === "monitoring-awardee") renderMonitoringPage();
    else if (btn.dataset.page === "calendar") renderCalendarPage();
  });
});

// --- Download / Print PDF per Tab ---
function getActiveFilterSummaryForPage(pageKey) {
  const readSelectText = (id) => {
    const el = document.getElementById(id);
    if (!el || el.closest(".is-hidden")) return "";
    const opt = el.options[el.selectedIndex];
    return opt ? opt.textContent.trim() : "";
  };

  const parts = [];
  if (pageKey === "report-awardee") {
    parts.push(`Program: ${readSelectText("awardeeProgramFilter") || "Semua"}`);
    parts.push(`Universitas: ${readSelectText("awardeeUnivFilter") || "Semua"}`);
    const grp = readSelectText("awardeeGroupFilter");
    if (grp) parts.push(`Kelompok: ${grp}`);
  } else if (pageKey === "report-talenta") {
    parts.push(`Program: ${readSelectText("talentaProgramFilter") || "Semua"}`);
    parts.push(`Provinsi: ${readSelectText("talentaProvinsiFilter") || "Semua"}`);
    parts.push(`Universitas: ${readSelectText("talentaUnivFilter") || "Semua"}`);
  } else if (pageKey === "report-mentor") {
    parts.push(`Program: ${readSelectText("mentorProgramFilter") || "Semua"}`);
    parts.push(`Kelompok: ${readSelectText("mentorGroupFilter") || "Semua"}`);
    parts.push(`Kelas: ${readSelectText("mentorClassFilter") || "Semua"}`);
    parts.push(`Mentor: ${readSelectText("mentorNameFilter") || "Semua"}`);
  } else if (pageKey === "monitoring-awardee") {
    parts.push(`Program: ${readSelectText("monProgramFilter") || "Semua"}`);
    parts.push(`Jenis Sesi: ${readSelectText("monSessionFilter") || "Semua"}`);
    parts.push(`Universitas: ${readSelectText("monUnivFilter") || "Semua"}`);
    parts.push(`Kelompok: ${readSelectText("monGroupFilter") || "Semua"}`);
    parts.push(`Kelas: ${readSelectText("monClassFilter") || "Semua"}`);
  } else if (pageKey === "calendar") {
    parts.push(`Program: ${readSelectText("calendarProgramFilter") || "Semua"}`);
    parts.push(`Jenis Sesi: ${readSelectText("calendarSessionFilter") || "Semua"}`);
    parts.push(`Bulan: ${readSelectText("calendarMonthFilter") || "Semua"}`);
    const grp = readSelectText("calendarGroupFilter");
    if (grp) parts.push(`Kelompok: ${grp}`);
  }
  return parts.join(" • ");
}

function handleDownloadPdfPage(pageKey) {
  const pageSection = document.getElementById(`page-${pageKey}`);
  const titleEl = pageSection?.querySelector(".page-header h1");
  const reportTitle = titleEl ? titleEl.textContent.trim() : "Laporan BSI Scholarship";
  const filterSummary = getActiveFilterSummaryForPage(pageKey);
  const printedAt = new Date().toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  const printTitleEl = document.getElementById("printReportTitle");
  const printMetaEl = document.getElementById("printReportMeta");
  if (printTitleEl) printTitleEl.textContent = reportTitle;
  if (printMetaEl) {
    printMetaEl.textContent = `${filterSummary ? filterSummary + "  |  " : ""}Dicetak pada: ${printedAt} WIB`;
  }

  Object.values(state.charts).forEach((chart) => {
    if (chart && typeof chart.resize === "function") {
      try {
        chart.resize();
      } catch (_) {}
    }
  });

  setTimeout(() => {
    window.print();
  }, 120);
}

document.querySelectorAll(".btn-download-pdf").forEach((btn) => {
  btn.addEventListener("click", () => {
    const pageKey = btn.dataset.printPage;
    if (pageKey) handleDownloadPdfPage(pageKey);
  });
});

// Event listener filter Report Awardee
document.getElementById("awardeeProgramFilter").addEventListener("change", () => {
  populateAwardeeFilters();
  renderAwardeePage();
});
document.getElementById("awardeeUnivFilter").addEventListener("change", renderAwardeePage);
document.getElementById("awardeeGroupFilter").addEventListener("change", renderAwardeePage);

// Event listener filter Report Talenta
document.getElementById("talentaProgramFilter").addEventListener("change", () => {
  populateTalentaFilters();
  renderTalentaPage();
});
document.getElementById("talentaProvinsiFilter").addEventListener("change", () => {
  populateTalentaFilters();
  renderTalentaPage();
});
document.getElementById("talentaUnivFilter").addEventListener("change", renderTalentaPage);

// Event listener filter Report Mentor
document.getElementById("mentorProgramFilter").addEventListener("change", () => {
  populateMentorFilters(true);
  renderMentorPage();
});
document.getElementById("mentorGroupFilter").addEventListener("change", renderMentorPage);
document.getElementById("mentorClassFilter").addEventListener("change", renderMentorPage);
document.getElementById("mentorNameFilter").addEventListener("change", renderMentorPage);

// Event listener filter Monitoring Awardee
document.getElementById("monProgramFilter").addEventListener("change", () => {
  populateMonitoringFilters();
  renderMonitoringPage();
});
document.getElementById("monSessionFilter").addEventListener("change", renderMonitoringPage);
document.getElementById("monUnivFilter").addEventListener("change", renderMonitoringPage);
document.getElementById("monGroupFilter").addEventListener("change", renderMonitoringPage);
document.getElementById("monClassFilter").addEventListener("change", renderMonitoringPage);

// Event listener filter Calendar
document.getElementById("calendarProgramFilter").addEventListener("change", () => {
  populateCalendarFilters(detectConflicts(state.calendarRows));
  renderCalendarPage();
});
document.getElementById("calendarSessionFilter").addEventListener("change", renderCalendarPage);
document.getElementById("calendarMonthFilter").addEventListener("change", renderCalendarPage);
document.getElementById("calendarGroupFilter").addEventListener("change", renderCalendarPage);

// Update status ruang Zoom saat input tanggal/jam/program di form fasil berubah
["fasilProgram", "fasilTanggal", "fasilJamMulai"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("change", () => {
      renderZoomRoomsPanel(detectConflicts(state.calendarRows));
    });
  }
});

// Submit & reset form jadwal fasil
document.getElementById("fasilScheduleForm").addEventListener("submit", handleFasilScheduleSubmit);
document.getElementById("btnResetFasilSchedule").addEventListener("click", () => {
  document.getElementById("fasilSubmitFeedback").innerHTML = "";
  setTimeout(() => {
    renderZoomRoomsPanel(detectConflicts(state.calendarRows));
  }, 0);
});

// Reschedule / Edit Jadwal & cross-check Zoom otomatis
["rescheduleTanggal", "rescheduleJamMulai", "rescheduleJamSelesai"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("change", renderRescheduleZoomPreview);
  }
});
document.getElementById("sessionRescheduleForm").addEventListener("submit", handleSessionRescheduleSubmit);
document.getElementById("btnCancelReschedule").addEventListener("click", closeSessionReschedulePanel);

// Update hasil & berita acara sesi yang sudah terlaksana
document.getElementById("sessionUpdateForm").addEventListener("submit", handleSessionUpdateSubmit);
document.getElementById("btnCancelUpdateSession").addEventListener("click", closeSessionUpdatePanel);

// Tombol salin nama file/folder standar di panel Update Hasil
document.querySelectorAll("[data-copy-target]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const targetId = btn.dataset.copyTarget;
    const codeEl = document.getElementById(targetId);
    const textToCopy = codeEl ? codeEl.textContent.trim() : "";
    if (!textToCopy || textToCopy === "-") return;

    const origLabel = btn.textContent;
    try {
      await navigator.clipboard.writeText(textToCopy);
      btn.textContent = "Tersalin!";
    } catch (_) {
      const temp = document.createElement("textarea");
      temp.value = textToCopy;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
      btn.textContent = "Tersalin!";
    }
    setTimeout(() => {
      btn.textContent = origLabel;
    }, 1500);
  });
});

document.getElementById("btnReload").addEventListener("click", loadAllData);

// --- Helper WhatsApp Admin saat Bentrok ---
function sanitizeWaPhone(rawPhone) {
  let digits = String(rawPhone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  return digits;
}

function buildAdminWaMessage(details) {
  const adminName = ADMIN_WA_CONFIG.name || "Admin";
  const tanggal = details.tanggal || "-";
  const jamMulai = details.jamMulai || "-";
  const jamSelesai = details.jamSelesai || "-";

  return [
    `Halo ${adminName}, mau minta Zoom alternatif:`,
    `- Tanggal: ${tanggal}`,
    `- Jam: ${jamMulai} - ${jamSelesai}`,
    `- Email Akun Zoom: *[WAJIB DIISI SENDIRI DI SINI]*`,
    ``,
    `*Catatan: mohon isi dulu Email Akun Zoom di atas sebelum mengirim pesan ini*.`,
    ``,
    `Makasih banyak ${adminName}.`
  ].join("\n");
}

function buildAdminWaUrl(details) {
  const phone = sanitizeWaPhone(ADMIN_WA_CONFIG.phone);
  const text = encodeURIComponent(buildAdminWaMessage(details));
  if (!phone) {
    return `https://wa.me/?text=${text}`;
  }
  return `https://wa.me/${phone}?text=${text}`;
}

function renderAdminWaLinkHtml(details, variant = "feedback") {
  const adminName = ADMIN_WA_CONFIG.name || "Admin";
  const url = buildAdminWaUrl(details);
  const label = `Hubungi ${adminName} via WA ↗`;
  if (variant === "table") {
    return `<a href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer" class="btn-mini-link" title="Kirim pesan otomatis ke ${escapeAttr(adminName)} via WhatsApp">${escapeHtml(label)}</a>`;
  }
  return `<a href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer" class="btn-mini-link" style="margin-top: 8px;">${escapeHtml(label)}</a>`;
}

// --- Helper Format Penamaan Ringkas Dokumentasi & Materi ---
function slugifySegment(raw, maxWords = 3) {
  const cleaned = String(raw || "")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, maxWords)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("-");
  return cleaned || "Sesi";
}

function buildStandardDocNames(item) {
  const datePart = item.dateKey && /^\d{4}-\d{2}-\d{2}$/.test(item.dateKey)
    ? item.dateKey
    : "YYYY-MM-DD";
  const jenisLow = String(item.jenisSesi || "").toLowerCase();

  let middleSlug = "";
  if (jenisLow.includes("mentoring")) {
    middleSlug = slugifySegment(item.kelompok || "Kelompok", 3);
  } else {
    middleSlug = slugifySegment(item.tema || "Training", 3);
  }

  return {
    materiName: `${datePart}_${middleSlug}_Materi`,
    fotoName: `${datePart}_${middleSlug}_Dokumentasi`
  };
}

// --- Helper CSV & Parsing ---
function withCacheBust(url) {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}_t=${Date.now()}`;
}

function fetchCsv(url) {
  return new Promise((resolve, reject) => {
    Papa.parse(withCacheBust(url), {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data || []),
      error: (err) => reject(err)
    });
  });
}

function fetchCsvRaw(url) {
  return new Promise((resolve, reject) => {
    Papa.parse(withCacheBust(url), {
      download: true,
      header: false,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data || []),
      error: (err) => reject(err)
    });
  });
}

function normalizeHeaderText(h) {
  return String(h || "").replace(/\s+/g, " ").trim().toLowerCase();
}

function getField(row, candidates) {
  const keys = Object.keys(row || {});
  for (const cand of candidates) {
    const found = keys.find((k) => normalizeHeaderText(k) === normalizeHeaderText(cand));
    if (found && row[found] !== undefined && row[found] !== null) {
      return String(row[found]).trim();
    }
  }
  return "";
}

function getSessionTypeValue(row) {
  return getField(row, ["Jenis Sesi", "Jenis_Sesi", "Jenis"]);
}

function getFieldByPrefix(row, prefixes) {
  const keys = Object.keys(row || {});
  for (const pref of prefixes) {
    const found = keys.find((k) => normalizeHeaderText(k).startsWith(normalizeHeaderText(pref)));
    if (found && row[found] !== undefined && row[found] !== null) {
      return String(row[found]).trim();
    }
  }
  return "";
}

function parseNumericScore(raw) {
  if (raw === undefined || raw === null || raw === "") return null;
  const match = String(raw).trim().match(/(\d+(?:[.,]\d+)?)/);
  if (!match) return null;
  const num = Number(match[1].replace(",", "."));
  return Number.isNaN(num) ? null : num;
}

function parsePercentScore(raw) {
  const n = parseNumericScore(raw);
  if (n === null) return null;
  const str = String(raw);
  if (!str.includes("%") && n > 0 && n <= 1) {
    return Number((n * 100).toFixed(1));
  }
  return Number(n.toFixed(1));
}

function wrapAxisLabel(label, maxChars = 28) {
  const str = String(label || "").trim();
  if (!str) return "-";
  const words = str.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if ((cur + " " + w).length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length > 1 ? lines : str;
}

function splitSemicolonItems(raw) {
  if (!raw) return [];
  const cleaned = String(raw).trim();
  if (!cleaned || cleaned === "-") return [];
  return cleaned
    .split(";")
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(
      (item) =>
        item &&
        item !== "-" &&
        !["tidak ada", "belum ada", "belum tau", "belum tahu", "n/a", "na"].includes(item.toLowerCase())
    );
}

function splitMultiValue(raw) {
  if (!raw) return [];
  const cleaned = String(raw).trim();
  if (!cleaned || cleaned === "-") return [];
  const parts = cleaned.includes("\n")
    ? cleaned.split(/\r?\n/)
    : cleaned.includes("|")
      ? cleaned.split("|")
      : [cleaned];
  return parts
    .map((s) => s.trim())
    .filter((s) => s && s !== "-" && !["tidak ada", "belum ada", "belum tau", "belum tahu"].includes(s.toLowerCase()));
}

function splitFlexibleItems(raw) {
  if (!raw) return [];
  const s = String(raw).trim();
  if (!s || s === "-") return [];
  const lines = s.includes("\n") ? s.split(/\r?\n/) : s.split("|");
  const out = [];
  lines.forEach((line) => {
    line.split(/,(?!\d{3}\b)/).forEach((p) => {
      const clean = p.replace(/^[\-\•\*]+\s*/, "").trim();
      if (
        clean &&
        clean !== "-" &&
        !["tidak ada", "belum ada", "belum tau", "belum tahu", "n/a", "na"].includes(clean.toLowerCase())
      ) {
        out.push(clean);
      }
    });
  });
  return out;
}

function isCompletedAssessment(val) {
  if (val === true || val === 1) return true;
  if (!val) return false;
  const v = String(val).trim().toLowerCase();
  if (["false", "unchecked", "belum", "no", "tidak", "0", "-", "belum mengisi", "belum ada"].includes(v)) {
    return false;
  }
  if (["true", "checked", "ya", "yes", "sudah", "selesai", "1", "✓", "✔", "v"].includes(v)) {
    return true;
  }
  return v.length > 0;
}

function setFilterVisibility(wrapId, hasData) {
  const el = document.getElementById(wrapId);
  if (!el) return;
  el.classList.toggle("is-hidden", !hasData);
}

function fillSelectOptions(selectEl, allLabel, values, keepValue) {
  if (!selectEl) return;
  const uniqueSorted = [...new Set(values.map((v) => String(v || "").trim()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "id")
  );
  selectEl.innerHTML =
    `<option value="ALL">${escapeHtml(allLabel)}</option>` +
    uniqueSorted.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");
  if (keepValue && [...selectEl.options].some((o) => o.value === keepValue)) {
    selectEl.value = keepValue;
  } else {
    selectEl.value = "ALL";
  }
}

function countTopItems(rows, fieldCandidates, limit = 8) {
  const map = new Map();
  rows.forEach((row) => {
    splitMultiValue(getField(row, fieldCandidates)).forEach((item) => {
      map.set(item, (map.get(item) || 0) + 1);
    });
  });
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
}

function countSemicolonItems(rows, fieldCandidates, limit = null) {
  const map = new Map();
  rows.forEach((row) => {
    const items = splitSemicolonItems(getField(row, fieldCandidates));
    items.forEach((item) => {
      map.set(item, (map.get(item) || 0) + 1);
    });
  });
  const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]);
  return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
}

function countOrderedSkripsi(rows) {
  const counts = new Map(SKRIPSI_ORDER.map((label) => [label, 0]));
  const extra = new Map();

  rows.forEach((row) => {
    const raw = getField(row, ["Progres Penyusunan Skripsi", "Progres Skripsi", "Fase Skripsi", "Tahapan Penyusunan Skripsi"]);
    splitMultiValue(raw).forEach((item) => {
      const normalized = item.replace(/-/g, "–");
      const matched = SKRIPSI_ORDER.find(
        (s) => s.toLowerCase() === item.toLowerCase() || s.toLowerCase() === normalized.toLowerCase()
      );
      if (matched) counts.set(matched, counts.get(matched) + 1);
      else extra.set(item, (extra.get(item) || 0) + 1);
    });
  });

  return [...counts.entries(), ...extra.entries()].filter(([, v]) => v > 0);
}

// --- Pengelompokan Linear ---
function classifyCompanyLinear(name) {
  const low = name.toLowerCase();
  if (/(bsi|bank|mandiri|bca|bri|bni|ojk|bi\b|j\.?p\.?\s*morgan|goldman|citi|hsbc|prospera|fintech|keuangan)/.test(low)) {
    return "Perbankan & Jasa Keuangan";
  }
  if (/(bcg|boston consulting|mckinsey|bain|deloitte|pwc|pricewaterhouse|ernst|ey\b|kpmg|big\s*4|accenture|konsultan|consulting|advisory)/.test(low)) {
    return "Konsultan & Big 4";
  }
  if (/(google|microsoft|meta|amazon|aws|apple|goto|gojek|tokopedia|traveloka|shopee|bukalapak|bytedance|tiktok|ibm|oracle|telkom|startup|tech)/.test(low)) {
    return "Teknologi & Ekosistem Digital";
  }
  if (/(paragon|unilever|wings|nestle|indofood|mayora|fmcg|consumer|loreal|wardah|kahf)/.test(low)) {
    return "FMCG & Consumer Goods";
  }
  if (/(pertamina|pln\b|chevron|medco|antam|vale|energi|tambang|mining|bumn|kementerian|pemerintah|ngo|yayasan)/.test(low)) {
    return "BUMN, Energi & Sektor Publik";
  }
  return "Perusahaan Lainnya";
}

function classifyPositionLinear(role) {
  const low = role.toLowerCase();
  if (/(software|engineer|developer|full\s*stack|frontend|backend|mobile|devops|qa|cyber|security|data|analyst|scientist|ai\b|machine\s*learning|product\s*manager|ui\/ux|ux|it\b|system)/.test(low)) {
    return "Tech, Data, Product & Digital";
  }
  if (/(finance|financial|accounting|akuntansi|audit|tax|pajak|investment\s*banking|banking|treasury|fp&a|consultant|consulting|strategy)/.test(low)) {
    return "Finance, Banking & Consulting";
  }
  if (/(hr\b|human\s*resource|talent|people|management\s*trainee|\bmt\b|business\s*development|sales|marketing|brand|operation|supply\s*chain|project\s*manager)/.test(low)) {
    return "Business, MT, HR & Ops";
  }
  if (/(konselor|counselor|csr|sustainability|esg|researcher|peneliti|economist|ekonom|teacher|guru|dosen|public\s*policy|sosial)/.test(low)) {
    return "Riset, Kebijakan, Sosial & Edukasi";
  }
  return "Posisi Lainnya";
}

function classifySkillLinear(skill) {
  const low = skill.toLowerCase();
  if (/(excel|spreadsheet|sql|tableau|power\s*bi|pengolahan\s*data|olah\s*data|data\s*analy|statistik|python\s*data)/.test(low)) {
    return "Data, Spreadsheet & Analytics";
  }
  if (/(coding|programming|web|app|ai\b|artificial\s*intelligence|prompt|cyber|penetration|security|cloud|machine\s*learning)/.test(low)) {
    return "Coding, AI & Cybersecurity";
  }
  if (/(desain|design|canva|figma|editing|video|konten|content|copywriting|digital\s*marketing|seo|sem|sosmed|social\s*media)/.test(low)) {
    return "Konten, Desain & Digital Marketing";
  }
  if (/(komunikasi|communication|kolaborasi|collaboration|public\s*speaking|leadership|project|office|workspace|notion)/.test(low)) {
    return "Kolaborasi & Produktivitas Digital";
  }
  return "Skill Digital Lainnya";
}

function countGroupedLinear(rows, fieldCandidates, classifierFn, limit = 8) {
  const categoryCounts = new Map();
  const categoryExamples = new Map();

  rows.forEach((row) => {
    const items = splitFlexibleItems(getField(row, fieldCandidates));
    const matchedCatsInRow = new Set();

    items.forEach((item) => {
      const cat = classifierFn(item);
      matchedCatsInRow.add(cat);
      if (!categoryExamples.has(cat)) categoryExamples.set(cat, new Map());
      const exMap = categoryExamples.get(cat);
      exMap.set(item, (exMap.get(item) || 0) + 1);
    });

    matchedCatsInRow.forEach((cat) => {
      categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
    });
  });

  return [...categoryCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([cat, count]) => {
      const topEx = [...(categoryExamples.get(cat)?.entries() || [])]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([k]) => k);
      return { label: cat, count, examples: topEx };
    });
}

// --- Chart Helper ---
function renderChart(
  canvasId,
  {
    type = "bar",
    labels = [],
    datasets = [],
    horizontal = true,
    stacked = false,
    wrapChars = 32,
    fontSize = 11,
    valueMode = "sum",
    valueSuffix = ""
  }
) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  if (state.charts[canvasId]) {
    state.charts[canvasId].destroy();
  }

  const isDoughnut = type === "doughnut" || type === "pie";
  const palette = ["#0d9488", "#f59e0b", "#3b82f6", "#10b981", "#6366f1", "#ec4899", "#14b8a6", "#64748b"];

  const finalDatasets = datasets.map((ds) => ({
    borderRadius: isDoughnut ? 0 : 6,
    backgroundColor: isDoughnut ? palette : (ds.backgroundColor || "#0d9488"),
    ...ds
  }));

  state.charts[canvasId] = new Chart(ctx, {
    type,
    data: {
      labels: isDoughnut ? labels : labels.map((l) => wrapAxisLabel(l, wrapChars)),
      datasets: finalDatasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: !isDoughnut && horizontal ? "y" : "x",
      layout: {
        padding: {
          left: 8,
          right: !isDoughnut && horizontal ? (valueSuffix ? 44 : 36) : 16,
          top: !isDoughnut && !horizontal ? 22 : 10,
          bottom: 8
        }
      },
      plugins: {
        legend: {
          display: isDoughnut || stacked || datasets.length > 1,
          position: "bottom"
        },
        totalValueLabels: {
          mode: valueMode,
          suffix: valueSuffix
        }
      },
      scales: isDoughnut
        ? {}
        : {
            x: {
              stacked,
              beginAtZero: true,
              ticks: {
                precision: 0,
                font: { size: fontSize },
                callback: valueSuffix ? (val) => `${val}${valueSuffix}` : undefined
              }
            },
            y: {
              stacked,
              beginAtZero: true,
              ticks: {
                precision: 0,
                autoSkip: false,
                padding: 8,
                font: { size: fontSize }
              }
            }
          }
    }
  });
}

function buildReadinessChart(rows) {
  const indicators = [
    { label: "CV Profesional", keys: ["CV Profesional"] },
    { label: "Profil LinkedIn", keys: ["Profil LinkedIn", "Profil Linkedin"] },
    { label: "Riset Target Perusahaan", keys: ["Riset target perusahaan", "Riset Target Perusahaan"] },
    { label: "Simulasi Interview", keys: ["Simulasi Interview"] },
    { label: "Relasi Karier", keys: ["Relasi karir", "Relasi Karier"] },
    { label: "Sertifikasi Bahasa", keys: ["Sertifikasi bahasa", "Sertifikasi Bahasa"] },
    { label: "Sertifikasi Kompetensi", keys: ["Sertifikasi kompetensi", "Sertifikasi Kompetensi"] }
  ];

  const sudah = [];
  const proses = [];
  const belum = [];

  indicators.forEach((ind) => {
    let cSudah = 0;
    let cProses = 0;
    let cBelum = 0;

    rows.forEach((r) => {
      const val = getField(r, ind.keys).toLowerCase();
      if (!val || val === "-") return;
      if (val.includes("pernah") || val.includes("mendapatkan") || val.includes("sudah") || val.includes("punya")) {
        cSudah++;
      } else if (val.includes("ada, tetapi") || val.includes("proses") || val.includes("sedang")) {
        cProses++;
      } else {
        cBelum++;
      }
    });

    sudah.push(cSudah);
    proses.push(cProses);
    belum.push(cBelum);
  });

  renderChart("chartKesiapan", {
    type: "bar",
    labels: indicators.map((i) => i.label),
    horizontal: true,
    stacked: true,
    wrapChars: 30,
    datasets: [
      { label: "Sudah / Pernah", data: sudah, backgroundColor: "#0d9488" },
      { label: "Ada / Masih Proses", data: proses, backgroundColor: "#f59e0b" },
      { label: "Belum / Tidak Ada", data: belum, backgroundColor: "#cbd5e1" }
    ]
  });
}

// --- Report Awardee ---
function populateAwardeeFilters() {
  const progSel = document.getElementById("awardeeProgramFilter");
  const univSel = document.getElementById("awardeeUnivFilter");
  const grpSel = document.getElementById("awardeeGroupFilter");

  const curProg = progSel.value;
  const curUniv = univSel.value;
  const curGrp = grpSel.value;

  const programs = state.awardeeRows.map((r) => getField(r, ["Jenis Program", "Program", "Jenis_Program", "_sourceProgram"]));
  fillSelectOptions(progSel, "Semua Program", programs, curProg);

  const activeProg = progSel.value;
  const progFiltered = activeProg === "ALL"
    ? state.awardeeRows
    : state.awardeeRows.filter((r) => getField(r, ["Jenis Program", "Program", "Jenis_Program", "_sourceProgram"]) === activeProg);

  const univs = progFiltered.map((r) => getField(r, ["Universitas", "Perguruan Tinggi", "Kampus"]));
  fillSelectOptions(univSel, "Semua Universitas", univs, curUniv);

  const groups = progFiltered.map((r) => getField(r, ["Kelompok", "Kelompok berapa?", "Kelompok Mentoring"]));
  const hasGroup = groups.some(Boolean);
  setFilterVisibility("awardeeGroupFilterWrap", hasGroup);
  if (hasGroup) {
    fillSelectOptions(grpSel, "Semua Kelompok", groups, curGrp);
  }
}

function renderAwardeePage() {
  const selProg = document.getElementById("awardeeProgramFilter").value;
  const selUniv = document.getElementById("awardeeUnivFilter").value;
  const selGrp = document.getElementById("awardeeGroupFilter").value;

  const filtered = state.awardeeRows.filter((r) => {
    const prog = getField(r, ["Jenis Program", "Program", "Jenis_Program", "_sourceProgram"]);
    const univ = getField(r, ["Universitas", "Perguruan Tinggi", "Kampus"]);
    const grp = getField(r, ["Kelompok", "Kelompok berapa?", "Kelompok Mentoring"]);
    if (selProg !== "ALL" && prog !== selProg) return false;
    if (selUniv !== "ALL" && univ !== selUniv) return false;
    if (selGrp !== "ALL" && grp !== selGrp) return false;
    return true;
  });

  const total = filtered.length;
  const minatCount = filtered.filter((r) =>
    isCompletedAssessment(getField(r, ["Assesment Minat Bakat", "Assessment Minat Bakat", "Assessment Minat dan Bakat", "Minat Bakat"]))
  ).length;
  const kompCount = filtered.filter((r) =>
    isCompletedAssessment(getField(r, ["Assesment Kompetensi", "Assessment Kompetensi", "Kompetensi"]))
  ).length;
  const idpCount = filtered.filter((r) => isCompletedAssessment(getField(r, ["IDP"]))).length;

  const pct = (n) => (total ? `${((n / total) * 100).toFixed(1)}% dari total` : "0% dari total");

  document.getElementById("kpiTotalAwardee").textContent = total.toLocaleString("id-ID");
  document.getElementById("kpiTotalSub").textContent = `Filter: ${selProg === "ALL" ? "Semua Program" : selProg}`;
  document.getElementById("kpiMinat").textContent = minatCount.toLocaleString("id-ID");
  document.getElementById("kpiMinatSub").textContent = pct(minatCount);
  document.getElementById("kpiKompetensi").textContent = kompCount.toLocaleString("id-ID");
  document.getElementById("kpiKompetensiSub").textContent = pct(kompCount);
  document.getElementById("kpiIdp").textContent = idpCount.toLocaleString("id-ID");
  document.getElementById("kpiIdpSub").textContent = pct(idpCount);

  const aktivitasEntries = countTopItems(filtered, ["Aktivitas Saat Ini", "Aktivitas Awardee Saat Ini", "Aktivitas"], 8);
  const skripsiEntries = countOrderedSkripsi(filtered);
  const pengalamanEntries = countTopItems(filtered, ["Pengalaman", "Pengalaman Awardee", "Pengalaman Awardee BSI Scholarship"], 10);
  const univEntries = countTopItems(filtered, ["Universitas", "Perguruan Tinggi", "Kampus"], 10);
  const karierEntries = countTopItems(filtered, ["Rencana Karier", "Rencana Karir"], 8);
  const industriEntries = countTopItems(filtered, ["Bidang/Industri", "Industri/Bidang", "Bidang Industri"], 12);
  const tantanganEntries = countTopItems(filtered, ["Tantangan memasuki dunia karir", "Tantangan Terbesar Dalam Memasuki Dunia Karier", "Tantangan"], 8);
  const tujuanEntries = countTopItems(filtered, ["Tujuan Utama Dalam Pekerjaan", "Tujuan Utama", "Yang ingin dicapai"], 8);
  const skillGrouped = countGroupedLinear(filtered, ["Skill Digital Yang Ingin Dipelajari", "Skill Digital"], classifySkillLinear, 8);

  const insightEl = document.getElementById("awardeeInsightCards");
  const topAktivitas = aktivitasEntries[0] || ["-", 0];
  const topSkripsi = skripsiEntries.slice().sort((a, b) => b[1] - a[1])[0] || ["-", 0];
  const topTantangan = tantanganEntries[0] || ["-", 0];
  const topKarier = karierEntries[0] || ["-", 0];

  insightEl.innerHTML = `
    <div class="insight-item">
      <div class="insight-item-title">Aktivitas Terbanyak</div>
      <div class="insight-item-main">${escapeHtml(topAktivitas[0])}</div>
      <div class="insight-item-sub">${topAktivitas[1]} awardee (${total ? ((topAktivitas[1] / total) * 100).toFixed(1) : 0}%)</div>
    </div>
    <div class="insight-item">
      <div class="insight-item-title">Tahap Skripsi Dominan</div>
      <div class="insight-item-main">${escapeHtml(topSkripsi[0])}</div>
      <div class="insight-item-sub">${topSkripsi[1]} awardee sedang di tahap ini</div>
    </div>
    <div class="insight-item">
      <div class="insight-item-title">Tantangan Karier Terbesar</div>
      <div class="insight-item-main">${escapeHtml(topTantangan[0])}</div>
      <div class="insight-item-sub">Dikeluhkan ${topTantangan[1]} awardee</div>
    </div>
    <div class="insight-item">
      <div class="insight-item-title">Arah Karier Utama</div>
      <div class="insight-item-main">${escapeHtml(topKarier[0])}</div>
      <div class="insight-item-sub">${topKarier[1]} awardee memilih jalur ini</div>
    </div>
  `;

  renderChart("chartAktivitas", {
    wrapChars: 34,
    labels: aktivitasEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: aktivitasEntries.map((e) => e[1]) }]
  });
  renderChart("chartSkripsi", {
    wrapChars: 32,
    labels: skripsiEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: skripsiEntries.map((e) => e[1]), backgroundColor: "#0284c7" }]
  });
  renderChart("chartPengalaman", {
    wrapChars: 30,
    labels: pengalamanEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: pengalamanEntries.map((e) => e[1]) }]
  });
  renderChart("chartUniversitas", {
    wrapChars: 32,
    labels: univEntries.map((e) => e[0]),
    datasets: [{ label: "Awardee", data: univEntries.map((e) => e[1]), backgroundColor: "#0f766e" }]
  });

  buildReadinessChart(filtered);

  renderChart("chartKarier", {
    type: "doughnut",
    labels: karierEntries.map((e) => e[0]),
    datasets: [{ data: karierEntries.map((e) => e[1]) }]
  });
  renderChart("chartIndustri", {
    wrapChars: 30,
    labels: industriEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: industriEntries.map((e) => e[1]) }]
  });
  renderChart("chartTantangan", {
    wrapChars: 36,
    labels: tantanganEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: tantanganEntries.map((e) => e[1]), backgroundColor: "#d97706" }]
  });
  renderChart("chartTujuan", {
    wrapChars: 32,
    labels: tujuanEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: tujuanEntries.map((e) => e[1]), backgroundColor: "#2563eb" }]
  });
  renderChart("chartSkillDigital", {
    wrapChars: 30,
    labels: skillGrouped.map((x) => x.label),
    datasets: [{ label: "Jumlah Awardee", data: skillGrouped.map((x) => x.count), backgroundColor: "#7c3aed" }]
  });

  const companyGrouped = countGroupedLinear(filtered, ["Target Perusahaan"], classifyCompanyLinear, 6);
  const positionGrouped = countGroupedLinear(
    filtered,
    ["Posisi yg diharapkan", "Posisi yang diharapkan", "Posisi Diharapkan"],
    classifyPositionLinear,
    6
  );

  document.getElementById("topTargetBox").innerHTML = `
    <div class="target-col">
      <h4>Klaster Target Perusahaan</h4>
      ${companyGrouped.length
        ? companyGrouped.map((x) => `
            <div class="target-row" title="${escapeHtml(x.examples.join(", "))}">
              <div>
                <div><strong>${escapeHtml(x.label)}</strong></div>
                <div class="kpi-sub">${escapeHtml(x.examples.join(", "))}</div>
              </div>
              <span class="target-count">${x.count}</span>
            </div>
          `).join("")
        : `<div class="empty-note">Belum ada data</div>`}
    </div>
    <div class="target-col">
      <h4>Klaster Posisi Diharapkan</h4>
      ${positionGrouped.length
        ? positionGrouped.map((x) => `
            <div class="target-row" title="${escapeHtml(x.examples.join(", "))}">
              <div>
                <div><strong>${escapeHtml(x.label)}</strong></div>
                <div class="kpi-sub">${escapeHtml(x.examples.join(", "))}</div>
              </div>
              <span class="target-count">${x.count}</span>
            </div>
          `).join("")
        : `<div class="empty-note">Belum ada data</div>`}
    </div>
  `;
}

// --- Report Talenta ---
function populateTalentaFilters() {
  const progSel = document.getElementById("talentaProgramFilter");
  const provSel = document.getElementById("talentaProvinsiFilter");
  const univSel = document.getElementById("talentaUnivFilter");

  if (!progSel || !provSel || !univSel) return;

  const curProg = progSel.value;
  const curProv = provSel.value;
  const curUniv = univSel.value;

  const programs = state.talentaRows.map((r) => getField(r, ["Jenis Program", "Program", "_sourceProgram"]));
  fillSelectOptions(progSel, "Semua Program", programs, curProg);

  const activeProg = progSel.value;
  const progFiltered = activeProg === "ALL"
    ? state.talentaRows
    : state.talentaRows.filter((r) => getField(r, ["Jenis Program", "Program", "_sourceProgram"]) === activeProg);

  const provs = progFiltered.map((r) => getField(r, ["Provinsi", "Propinsi"]));
  fillSelectOptions(provSel, "Semua Provinsi", provs, curProv);

  const activeProv = provSel.value;
  const provFiltered = activeProv === "ALL"
    ? progFiltered
    : progFiltered.filter((r) => getField(r, ["Provinsi", "Propinsi"]) === activeProv);

  const univs = provFiltered.map((r) => getField(r, ["Universitas", "Perguruan Tinggi", "Kampus"]));
  fillSelectOptions(univSel, "Semua Universitas", univs, curUniv);
}

function renderTalentaPage() {
  populateTalentaFilters();

  const selProg = document.getElementById("talentaProgramFilter")?.value || "ALL";
  const selProv = document.getElementById("talentaProvinsiFilter")?.value || "ALL";
  const selUniv = document.getElementById("talentaUnivFilter")?.value || "ALL";

  const filtered = state.talentaRows.filter((r) => {
    const prog = getField(r, ["Jenis Program", "Program", "_sourceProgram"]);
    const prov = getField(r, ["Provinsi", "Propinsi"]);
    const univ = getField(r, ["Universitas", "Perguruan Tinggi", "Kampus"]);
    if (selProg !== "ALL" && prog !== selProg) return false;
    if (selProv !== "ALL" && prov !== selProv) return false;
    if (selUniv !== "ALL" && univ !== selUniv) return false;
    return true;
  });

  const total = filtered.length;
  const genderEntries = countSemicolonItems(filtered, ["Jenis Kelamin", "Gender"]);
  const univEntries = countSemicolonItems(filtered, ["Universitas", "Perguruan Tinggi", "Kampus"], 15);
  const provEntries = countSemicolonItems(filtered, ["Provinsi", "Propinsi"], 15);
  const prestasiEntries = countSemicolonItems(filtered, ["Prestasi"]);
  const bahasaEntries = countSemicolonItems(filtered, ["Bahasa", "Kemampuan Bahasa"]);
  const bidangKarirEntries = countSemicolonItems(filtered, ["Bidang Karir", "Bidang Karier", "Bidang Karir Yang Diminati"]);
  const skillEntries = countSemicolonItems(filtered, ["Skill yang ingin dimiliki", "Skill Yang Ingin Dimiliki", "Skill yang Ingin Dimiliki", "Skill"]);

  const uniqueUnivSet = new Set(filtered.map((r) => getField(r, ["Universitas", "Perguruan Tinggi", "Kampus"])).filter(Boolean));
  const uniqueProvSet = new Set(filtered.map((r) => getField(r, ["Provinsi", "Propinsi"])).filter(Boolean));
  const topBahasa = bahasaEntries[0] || ["-", 0];

  document.getElementById("kpiTotalTalenta").textContent = total.toLocaleString("id-ID");
  document.getElementById("kpiTalentaSub").textContent =
    `Filter: ${selProg === "ALL" ? "Semua Program" : selProg}`;
  document.getElementById("kpiTalentaUnivCount").textContent = uniqueUnivSet.size.toLocaleString("id-ID");
  document.getElementById("kpiTalentaProvCount").textContent = uniqueProvSet.size.toLocaleString("id-ID");
  document.getElementById("kpiTalentaTopBahasa").textContent = topBahasa[0];
  document.getElementById("kpiTalentaTopBahasaSub").textContent = `${topBahasa[1].toLocaleString("id-ID")} awardee menguasai`;

  renderChart("chartTalentaGender", {
    type: "doughnut",
    labels: genderEntries.map((e) => e[0]),
    datasets: [{ data: genderEntries.map((e) => e[1]) }]
  });

  renderChart("chartTalentaUniv", {
    wrapChars: 32,
    labels: univEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: univEntries.map((e) => e[1]), backgroundColor: "#0f766e" }]
  });

  renderChart("chartTalentaProvinsi", {
    wrapChars: 28,
    labels: provEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: provEntries.map((e) => e[1]), backgroundColor: "#0284c7" }]
  });

  renderChart("chartTalentaPrestasi", {
    wrapChars: 34,
    labels: prestasiEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: prestasiEntries.map((e) => e[1]), backgroundColor: "#d97706" }]
  });

  renderChart("chartTalentaBahasa", {
    wrapChars: 26,
    labels: bahasaEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: bahasaEntries.map((e) => e[1]), backgroundColor: "#0d9488" }]
  });

  renderChart("chartTalentaBidangKarir", {
    wrapChars: 36,
    labels: bidangKarirEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: bidangKarirEntries.map((e) => e[1]), backgroundColor: "#2563eb" }]
  });

  renderChart("chartTalentaSkill", {
    wrapChars: 38,
    labels: skillEntries.map((e) => e[0]),
    datasets: [{ label: "Jumlah", data: skillEntries.map((e) => e[1]), backgroundColor: "#7c3aed" }]
  });
}

// --- Report Mentor & Parsing Rekap Feedback ---
function resolveRowProgram(row, mentorName = "") {
  const fromSource = getField(row, ["_sourceProgram"]);
  if (fromSource) return fromSource;

  const explicitProg = getField(row, ["Jenis Program", "Program", "Pilihan Program", "Jalur"]);
  if (explicitProg) return explicitProg;

  const prestasiMentors = new Set([
    "rusdi musha ishak",
    "marita kristianingrum",
    "amalia mustika sari",
    "evinka puti imuri",
    "luthfi bukhari",
    "agi sukma g",
    "akhsin muamar"
  ]);
  return prestasiMentors.has(String(mentorName || "").trim().toLowerCase()) ? "Prestasi" : "Inspirasi";
}

function parseRekapMatrix(matrix) {
  if (!Array.isArray(matrix) || matrix.length < 2) return [];

  let headerRowIdx = -1;
  let maxMentorHits = 0;
  for (let i = 0; i < Math.min(matrix.length, 8); i++) {
    const row = matrix[i] || [];
    const hits = row.filter((c) => normalizeHeaderText(c) === "nama mentor").length;
    if (hits > maxMentorHits) {
      maxMentorHits = hits;
      headerRowIdx = i;
    }
  }
  if (headerRowIdx === -1) return [];

  const headerRow = matrix[headerRowIdx] || [];
  const normHeader = headerRow.map((h) => normalizeHeaderText(h));

  const mentorIndices = [];
  normHeader.forEach((h, idx) => {
    if (h === "nama mentor") mentorIndices.push(idx);
  });

  const leftStart = mentorIndices[0] ?? 12;
  const rightStart = mentorIndices[1] ?? 22;
  const thirdStart = mentorIndices[2] ?? -1;

  const findColInRange = (startIdx, endIdx, predicates, fallbackIdx) => {
    const limit = endIdx > startIdx ? endIdx : normHeader.length;
    if (startIdx >= 0) {
      for (let i = startIdx; i < limit; i++) {
        const h = normHeader[i];
        if (!h) continue;
        if (predicates.some((fn) => fn(h))) return i;
      }
    }
    return fallbackIdx;
  };

  const lMentor = leftStart;
  const lProg = findColInRange(leftStart, rightStart, [(h) => h.includes("jenis program") || h === "program"], leftStart + 1);
  const lGrp = findColInRange(leftStart, rightStart, [(h) => h === "kelompok"], leftStart + 2);
  const lInd1 = findColInRange(leftStart, rightStart, [(h) => h.includes("kenyamanan")], leftStart + 3);
  const lInd2 = findColInRange(leftStart, rightStart, [(h) => h.includes("dorongan") || h.includes("keaktifan diskusi")], leftStart + 4);
  const lInd3 = findColInRange(leftStart, rightStart, [(h) => h.includes("kesesuaian") || h.includes("kompetensi mentor")], leftStart + 5);
  const lInd4 = findColInRange(leftStart, rightStart, [(h) => h.includes("manfaat") || h.includes("wawasan")], leftStart + 6);
  const lInd5 = findColInRange(leftStart, rightStart, [(h) => h.includes("responsivitas")], leftStart + 7);
  const lSkor = findColInRange(leftStart, rightStart, [(h) => h.includes("skor keseluruhan") || h === "skor"], leftStart + 8);

  const rMentor = rightStart;
  const rKelas = findColInRange(rightStart, thirdStart > 0 ? thirdStart : normHeader.length, [(h) => h.includes("kelas pembinaan") || h === "kelas"], rightStart + 1);
  const rProg = findColInRange(rightStart, thirdStart > 0 ? thirdStart : normHeader.length, [(h) => h.includes("jenis program") || h === "program"], rightStart + 2);
  const rFasil = findColInRange(rightStart, thirdStart > 0 ? thirdStart : normHeader.length, [(h) => h === "fasil" || h.includes("nama fasil")], rightStart + 3);
  const rF1 = findColInRange(rightStart, thirdStart > 0 ? thirdStart : normHeader.length, [(h) => h.includes("komitmen") || h.includes("kesiapan")], rightStart + 5);
  const rF2 = findColInRange(rightStart, thirdStart > 0 ? thirdStart : normHeader.length, [(h) => h.includes("memfasilitasi") || h.includes("diskusi")], rightStart + 6);
  const rF3 = findColInRange(rightStart, thirdStart > 0 ? thirdStart : normHeader.length, [(h) => h.includes("membangun hubungan") || h.includes("hubungan")], rightStart + 7);
  const rF4 = findColInRange(rightStart, thirdStart > 0 ? thirdStart : normHeader.length, [(h) => h.includes("relevansi") || h.includes("arahan")], rightStart + 8);
  const rBerita = findColInRange(rightStart, thirdStart > 0 ? thirdStart : normHeader.length, [(h) => h.includes("berita acara")], rightStart + 9);

  const extraKelas = thirdStart >= 0 ? findColInRange(thirdStart, normHeader.length, [(h) => h.includes("kelas pembinaan")], -1) : -1;

  const cell = (row, idx) => (idx >= 0 && row[idx] !== undefined && row[idx] !== null ? String(row[idx]).trim() : "");

  const records = [];
  for (let rIdx = headerRowIdx + 1; rIdx < matrix.length; rIdx++) {
    const row = matrix[rIdx] || [];
    const mLeft = cell(row, lMentor);
    const mRight = cell(row, rMentor);
    const mentorName = mLeft || mRight;
    if (!mentorName) continue;

    const program = cell(row, lProg) || cell(row, rProg) || resolveRowProgram({}, mentorName);
    const kelompok = cell(row, lGrp);
    const kelas = cell(row, rKelas) || cell(row, extraKelas);
    const fasilName = cell(row, rFasil);

    const m1 = parsePercentScore(cell(row, lInd1));
    const m2 = parsePercentScore(cell(row, lInd2));
    const m3 = parsePercentScore(cell(row, lInd3));
    const m4 = parsePercentScore(cell(row, lInd4));
    const m5 = parsePercentScore(cell(row, lInd5));
    const awardeeSkorRaw = parsePercentScore(cell(row, lSkor));

    const indVals = [m1, m2, m3, m4, m5].filter((v) => v !== null);
    const awardeeScore = awardeeSkorRaw !== null
      ? awardeeSkorRaw
      : (indVals.length ? Number((indVals.reduce((a, b) => a + b, 0) / indVals.length).toFixed(1)) : null);

    const f1 = parsePercentScore(cell(row, rF1));
    const f2 = parsePercentScore(cell(row, rF2));
    const f3 = parsePercentScore(cell(row, rF3));
    const f4 = parsePercentScore(cell(row, rF4));
    const fIndVals = [f1, f2, f3, f4].filter((v) => v !== null);
    const fasilScore = fIndVals.length
      ? Number((fIndVals.reduce((a, b) => a + b, 0) / fIndVals.length).toFixed(1))
      : null;

    const beritaAcara = cell(row, rBerita);

    records.push({
      mentorName,
      program,
      kelompok,
      kelas,
      fasilName,
      m1, m2, m3, m4, m5,
      awardeeScore,
      f1, f2, f3, f4,
      fasilScore,
      beritaAcara
    });
  }

  return records;
}

function populateMentorFilters(resetMentor = false) {
  const progSel = document.getElementById("mentorProgramFilter");
  const grpSel = document.getElementById("mentorGroupFilter");
  const clsSel = document.getElementById("mentorClassFilter");
  const mntSel = document.getElementById("mentorNameFilter");

  const curProg = progSel.value;
  const curGrp = grpSel.value;
  const curCls = clsSel.value;
  const curMnt = resetMentor ? "ALL" : mntSel.value;

  const parsedRekap = parseRekapMatrix(state.rekapRawMatrix);
  const progValues = ["Prestasi", "Inspirasi"];
  const groups = [];
  const classes = [];
  const mentors = [];

  parsedRekap.forEach((rec) => {
    progValues.push(rec.program);
    if (rec.mentorName) mentors.push(rec.mentorName);
    if (rec.kelas) classes.push(rec.kelas);
    if (rec.kelompok) groups.push(rec.kelompok);
  });

  [...state.mentoringRows, ...state.beritaAcaraRows, ...state.trainingRows].forEach((r) => {
    const mName = getField(r, ["Nama Mentor", "Mentor"]);
    progValues.push(resolveRowProgram(r, mName));
    if (mName) mentors.push(mName);
    const c = getField(r, ["Kelas Pembinaan", "Kelas"]);
    if (c) classes.push(c);
    const g = getField(r, ["Kelompok", "Kelompok berapa?"]);
    if (g) groups.push(g);
  });

  fillSelectOptions(progSel, "Semua Program", progValues, curProg);

  const activeProg = progSel.value;
  const fGroups = [];
  const fClasses = [];
  const fMentors = [];

  parsedRekap.forEach((rec) => {
    if (activeProg !== "ALL" && rec.program.toLowerCase() !== activeProg.toLowerCase()) return;
    if (rec.mentorName) fMentors.push(rec.mentorName);
    if (rec.kelas) fClasses.push(rec.kelas);
    if (rec.kelompok) fGroups.push(rec.kelompok);
  });

  [...state.mentoringRows, ...state.beritaAcaraRows, ...state.trainingRows].forEach((r) => {
    const mName = getField(r, ["Nama Mentor", "Mentor"]);
    const p = resolveRowProgram(r, mName);
    if (activeProg !== "ALL" && p.toLowerCase() !== activeProg.toLowerCase()) return;
    if (mName) fMentors.push(mName);
    const c = getField(r, ["Kelas Pembinaan", "Kelas"]);
    if (c) fClasses.push(c);
    const g = getField(r, ["Kelompok", "Kelompok berapa?"]);
    if (g) fGroups.push(g);
  });

  fillSelectOptions(grpSel, "Semua Kelompok", fGroups.length ? fGroups : groups, curGrp);
  fillSelectOptions(clsSel, "Semua Kelas", fClasses.length ? fClasses : classes, curCls);
  fillSelectOptions(mntSel, "Semua Mentor", fMentors.length ? fMentors : mentors, curMnt);
}

function renderMentorPage() {
  populateMentorFilters(false);

  const selProg = document.getElementById("mentorProgramFilter").value;
  const selGrp = document.getElementById("mentorGroupFilter").value;
  const selCls = document.getElementById("mentorClassFilter").value;
  const selMnt = document.getElementById("mentorNameFilter").value;

  const parsedRekap = parseRekapMatrix(state.rekapRawMatrix);

  const filteredRekap = parsedRekap.filter((rec) => {
    if (selProg !== "ALL" && rec.program.toLowerCase() !== selProg.toLowerCase()) return false;
    if (selGrp !== "ALL" && rec.kelompok && rec.kelompok !== selGrp) return false;
    if (selCls !== "ALL" && rec.kelas && rec.kelas !== selCls) return false;
    if (selMnt !== "ALL" && rec.mentorName !== selMnt) return false;
    return true;
  });

  const filteredMentoring = state.mentoringRows.filter((r) => {
    const mName = getField(r, ["Nama Mentor", "Mentor"]);
    const p = resolveRowProgram(r, mName);
    const g = getField(r, ["Kelompok", "Kelompok berapa?"]);
    const c = getField(r, ["Kelas Pembinaan", "Kelas"]);
    if (selProg !== "ALL" && p.toLowerCase() !== selProg.toLowerCase()) return false;
    if (selGrp !== "ALL" && g && g !== selGrp) return false;
    if (selCls !== "ALL" && c && c !== selCls) return false;
    if (selMnt !== "ALL" && mName !== selMnt) return false;
    return true;
  });

  const filteredTraining = state.trainingRows.filter((r) => {
    const mName = getField(r, ["Nama Mentor", "Mentor"]);
    const p = resolveRowProgram(r, mName);
    const c = getField(r, ["Kelas Pembinaan", "Kelas"]);
    if (selProg !== "ALL" && p.toLowerCase() !== selProg.toLowerCase()) return false;
    if (selCls !== "ALL" && c && c !== selCls) return false;
    if (selMnt !== "ALL" && mName && mName !== selMnt) return false;
    return true;
  });

  const avgNum = (arr) => (arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)) : null);
  const fmt = (v) => (v !== null ? `${v}%` : "-");

  const awardeeMap = new Map();

  filteredRekap.forEach((rec) => {
    const hasAnyScore = rec.awardeeScore !== null || [rec.m1, rec.m2, rec.m3, rec.m4, rec.m5].some((x) => x !== null);
    if (!hasAnyScore) return;
    if (
      (rec.awardeeScore === null || rec.awardeeScore <= 0) &&
      [rec.m1, rec.m2, rec.m3, rec.m4, rec.m5].every((x) => x === null || x <= 0)
    ) {
      return;
    }

    if (!awardeeMap.has(rec.mentorName)) {
      awardeeMap.set(rec.mentorName, {
        name: rec.mentorName,
        program: rec.program,
        kelompok: new Set(),
        a1: [], a2: [], a3: [], a4: [], a5: [],
        scores: []
      });
    }
    const entry = awardeeMap.get(rec.mentorName);
    if (rec.kelompok) entry.kelompok.add(rec.kelompok);
    if (rec.m1 !== null) entry.a1.push(rec.m1);
    if (rec.m2 !== null) entry.a2.push(rec.m2);
    if (rec.m3 !== null) entry.a3.push(rec.m3);
    if (rec.m4 !== null) entry.a4.push(rec.m4);
    if (rec.m5 !== null) entry.a5.push(rec.m5);
    if (rec.awardeeScore !== null) entry.scores.push(rec.awardeeScore);
  });

  const awardeeSummary = [...awardeeMap.values()].map((m) => ({
    ...m,
    kelompokText: [...m.kelompok].join(", ") || "-",
    m1: avgNum(m.a1),
    m2: avgNum(m.a2),
    m3: avgNum(m.a3),
    m4: avgNum(m.a4),
    m5: avgNum(m.a5),
    pctScore: avgNum(m.scores) ?? 0
  })).sort((a, b) => b.pctScore - a.pctScore);

  const overallAwardeePct = awardeeSummary.length
    ? (awardeeSummary.reduce((acc, x) => acc + x.pctScore, 0) / awardeeSummary.length).toFixed(1)
    : "0.0";

  const fasilRows = [];
  const fasilScoreList = [];
  let beritaAcaraFilledCount = 0;

  filteredRekap.forEach((rec) => {
    const hasFasilScore = rec.fasilScore !== null && rec.fasilScore > 0;
    const hasFasilInd = [rec.f1, rec.f2, rec.f3, rec.f4].some((x) => x !== null && x > 0);
    const hasBerita = Boolean(rec.beritaAcara && rec.beritaAcara !== "-");

    if (!hasFasilScore && !hasFasilInd && !hasBerita) return;

    if (hasFasilScore) {
      fasilScoreList.push(rec.fasilScore);
    } else if (hasFasilInd) {
      const calc = avgNum([rec.f1, rec.f2, rec.f3, rec.f4].filter((x) => x !== null));
      if (calc !== null) fasilScoreList.push(calc);
    }

    if (hasBerita) beritaAcaraFilledCount++;

    fasilRows.push({
      mentorName: rec.mentorName,
      kelas: rec.kelas || "-",
      program: rec.program || "-",
      fasilName: rec.fasilName || "-",
      f1: rec.f1,
      f2: rec.f2,
      f3: rec.f3,
      f4: rec.f4,
      beritaAcara: rec.beritaAcara || "-"
    });
  });

  const overallFasilPct = fasilScoreList.length
    ? (fasilScoreList.reduce((acc, x) => acc + x, 0) / fasilScoreList.length).toFixed(1)
    : "0.0";

  document.getElementById("kpiAwardeeMentorScore").textContent = `${overallAwardeePct}%`;
  document.getElementById("kpiAwardeeMentorSub").textContent = `${awardeeSummary.length} mentor terpantau`;
  document.getElementById("kpiFasilMentorScore").textContent = `${overallFasilPct}%`;
  document.getElementById("kpiFasilMentorSub").textContent = `${fasilScoreList.length} rekap fasil`;
  document.getElementById("kpiMentoringCount").textContent = filteredMentoring.length.toLocaleString("id-ID");
  document.getElementById("kpiBeritaAcaraCount").textContent = beritaAcaraFilledCount.toLocaleString("id-ID");
  document.getElementById("kpiBeritaAcaraSub").textContent = `${beritaAcaraFilledCount} berita acara • ${filteredRekap.length} baris rekap`;

  const mBox = document.getElementById("mentorAwardeeBarBox");
  mBox.style.height = `${Math.max(350, awardeeSummary.length * 32)}px`;
  renderChart("chartMentorAwardeeScores", {
    labels: awardeeSummary.map((m) => m.name),
    horizontal: true,
    wrapChars: 24,
    valueSuffix: "%",
    datasets: [{ label: "Skor Awardee (%)", data: awardeeSummary.map((m) => m.pctScore), backgroundColor: "#0d9488" }]
  });

  const classMap = new Map();
  filteredRekap.forEach((rec) => {
    const cls = rec.kelas || "Kelas Pembinaan";
    const sc = rec.awardeeScore;
    if (sc === null || sc <= 0) return;
    if (!classMap.has(cls)) classMap.set(cls, { sum: 0, n: 0 });
    const c = classMap.get(cls);
    c.sum += sc;
    c.n++;
  });

  const classList = [...classMap.entries()].map(([cls, v]) => ({
    cls,
    pct: Number((v.sum / v.n).toFixed(1))
  }));
  const cBox = document.getElementById("classAwardeeBarBox");
  cBox.style.height = `${Math.max(350, classList.length * 52)}px`;
  renderChart("chartClassAwardeeScores", {
    labels: classList.map((x) => x.cls),
    horizontal: true,
    wrapChars: 24,
    valueSuffix: "%",
    datasets: [{ label: "Skor Kelas (%)", data: classList.map((x) => x.pct), backgroundColor: "#0284c7" }]
  });

  const tbody = document.getElementById("mentorAwardeeTableBody");
  if (!awardeeSummary.length) {
    tbody.innerHTML = `<tr><td colspan="9" class="empty-cell">Tidak ada data penilaian awardee sesuai filter.</td></tr>`;
  } else {
    tbody.innerHTML = awardeeSummary.map((m) => `
      <tr>
        <td><strong>${escapeHtml(m.name)}</strong></td>
        <td>${escapeHtml(m.program)}</td>
        <td>${escapeHtml(m.kelompokText)}</td>
        <td>${fmt(m.m1)}</td>
        <td>${fmt(m.m2)}</td>
        <td>${fmt(m.m3)}</td>
        <td>${fmt(m.m4)}</td>
        <td>${fmt(m.m5)}</td>
        <td><span class="badge badge-ok">${m.pctScore}%</span></td>
      </tr>
    `).join("");
  }

  const fasilTbody = document.getElementById("fasilTableBody");
  if (!fasilRows.length) {
    fasilTbody.innerHTML = `<tr><td colspan="9" class="empty-cell">Tidak ada data penilaian fasil sesuai filter.</td></tr>`;
  } else {
    fasilTbody.innerHTML = fasilRows.map((fr) => `
      <tr>
        <td><strong>${escapeHtml(fr.mentorName)}</strong></td>
        <td>${escapeHtml(fr.kelas)}</td>
        <td>${escapeHtml(fr.program)}</td>
        <td>${escapeHtml(fr.fasilName)}</td>
        <td>${fmt(fr.f1)}</td>
        <td>${fmt(fr.f2)}</td>
        <td>${fmt(fr.f3)}</td>
        <td>${fmt(fr.f4)}</td>
        <td class="berita-cell">${escapeHtml(fr.beritaAcara)}</td>
      </tr>
    `).join("");
  }

  document.getElementById("kpiTrainingCount").textContent = filteredTraining.length.toLocaleString("id-ID");
  document.getElementById("kpiRekapFeedbackCount").textContent = filteredRekap.length.toLocaleString("id-ID");

  const trainClassMap = new Map();
  const t1List = [];
  const t2List = [];
  const t3List = [];

  filteredTraining.forEach((r) => {
    const cls = getField(r, ["Kelas Pembinaan", "Kelas"]) || "Sesi Training";
    trainClassMap.set(cls, (trainClassMap.get(cls) || 0) + 1);

    const q1 = parseNumericScore(getFieldByPrefix(r, ["1."]));
    const q2 = parseNumericScore(getFieldByPrefix(r, ["2."]));
    const q3 = parseNumericScore(getFieldByPrefix(r, ["3."]));
    if (q1 !== null) t1List.push(q1);
    if (q2 !== null) t2List.push(q2);
    if (q3 !== null) t3List.push(q3);
  });

  const trainEntries = [...trainClassMap.entries()].sort((a, b) => b[1] - a[1]);
  const tvBox = document.getElementById("trainingVolumeBox");
  tvBox.style.height = `${Math.max(260, trainEntries.length * 52)}px`;
  renderChart("chartTrainingVolume", {
    horizontal: true,
    wrapChars: 28,
    labels: trainEntries.map(([c]) => c),
    datasets: [{ label: "Jumlah Respon", data: trainEntries.map(([, n]) => n), backgroundColor: "#0d9488" }]
  });

  const avgArr = (arr) => (arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : 0);
  renderChart("chartTrainingScores", {
    labels: ["Relevansi Topik", "Kompetensi Pemateri", "Kemudahan Komunikasi"],
    horizontal: false,
    wrapChars: 24,
    datasets: [{ label: "Rata-Rata", data: [avgArr(t1List), avgArr(t2List), avgArr(t3List)], backgroundColor: "#7c3aed" }]
  });
}

// --- Monitoring Awardee ---
function populateMonitoringFilters() {
  const progSel = document.getElementById("monProgramFilter");
  const sesSel = document.getElementById("monSessionFilter");
  const univSel = document.getElementById("monUnivFilter");
  const grpSel = document.getElementById("monGroupFilter");
  const clsSel = document.getElementById("monClassFilter");

  const curProg = progSel.value;
  const curSes = sesSel.value;
  const curUniv = univSel.value;
  const curGrp = grpSel.value;
  const curCls = clsSel.value;

  const programs = state.monitoringRows.map((r) =>
    getField(r, ["Pilihan Program", "Jenis Program", "Program", "_sourceProgram"])
  );
  fillSelectOptions(progSel, "Semua Program", programs, curProg);

  const activeProg = progSel.value;
  const base = activeProg === "ALL"
    ? state.monitoringRows
    : state.monitoringRows.filter((r) =>
        getField(r, ["Pilihan Program", "Jenis Program", "Program", "_sourceProgram"]) === activeProg
      );

  fillSelectOptions(sesSel, "Semua Jenis Sesi", base.map((r) => getSessionTypeValue(r)), curSes);
  fillSelectOptions(univSel, "Semua Universitas", base.map((r) => getField(r, ["Universitas", "Kampus"])), curUniv);
  fillSelectOptions(grpSel, "Semua Kelompok", base.map((r) => getField(r, ["Kelompok", "Kelompok berapa?"])), curGrp);
  fillSelectOptions(clsSel, "Semua Kelas", base.map((r) => getField(r, ["Kelas Pembinaan", "Kelas"])), curCls);
}

function renderMonitoringPage() {
  populateMonitoringFilters();

  const selProg = document.getElementById("monProgramFilter").value;
  const selSes = document.getElementById("monSessionFilter").value;
  const selUniv = document.getElementById("monUnivFilter").value;
  const selGrp = document.getElementById("monGroupFilter").value;
  const selCls = document.getElementById("monClassFilter").value;

  const filtered = state.monitoringRows.filter((r) => {
    const p = getField(r, ["Pilihan Program", "Jenis Program", "Program", "_sourceProgram"]);
    const s = getSessionTypeValue(r);
    const u = getField(r, ["Universitas", "Kampus"]);
    const g = getField(r, ["Kelompok", "Kelompok berapa?"]);
    const c = getField(r, ["Kelas Pembinaan", "Kelas"]);
    if (selProg !== "ALL" && p !== selProg) return false;
    if (selSes !== "ALL" && s !== selSes) return false;
    if (selUniv !== "ALL" && u !== selUniv) return false;
    if (selGrp !== "ALL" && g !== selGrp) return false;
    if (selCls !== "ALL" && c !== selCls) return false;
    return true;
  });

  const hadirVals = [];
  const aktifVals = [];
  const tugasVals = [];
  const skorVals = [];

  const pesertaMap = new Map();
  const kampusMap = new Map();
  const kelasMap = new Map();

  const getPercentFlexible = (row, exactNames, keyword) => {
    const exactVal = getField(row, exactNames);
    if (exactVal) return parsePercentScore(exactVal);
    const key = Object.keys(row || {}).find((k) => {
      const low = k.trim().toLowerCase();
      return low.includes(keyword) && !low.includes("total");
    });
    return key ? parsePercentScore(row[key]) : null;
  };

  filtered.forEach((r) => {
    const nama = getField(r, ["Nama", "Nama Awardee"]) || "Tanpa Nama";
    const univ = getField(r, ["Universitas", "Kampus"]) || "Tanpa Kampus";
    const cls = getField(r, ["Kelas Pembinaan", "Kelas"]) || "Tanpa Kelas";

    const hRaw = getPercentFlexible(r, ["kehadiran (50%)", "kehadiran (60%)", "%kehadiran", "% kehadiran", "kehadiran (%)", "% hadir"], "kehadiran");
    const tRaw = getPercentFlexible(r, ["penugasan (30%)", "%penugasan", "% penugasan", "penugasan (%)", "% penugasan"], "penugasan");
    const aRaw = getPercentFlexible(r, ["keaktifan (20%)", "%keaktifan", "% keaktifan", "keaktifan (%)", "% keaktifan"], "keaktifan");
    const sRaw = parsePercentScore(getField(r, ["Skor (%)", "Skor"]));

    const h = hRaw !== null && hRaw <= 100 ? hRaw : null;
    const t = tRaw !== null && tRaw <= 100 ? tRaw : null;
    const a = aRaw !== null && aRaw <= 100 ? aRaw : null;

    if (h !== null) hadirVals.push(h);
    if (a !== null) aktifVals.push(a);
    if (t !== null) tugasVals.push(t);

    const calcSkor = sRaw !== null
      ? sRaw
      : (h !== null || t !== null || a !== null)
        ? Number((((h ?? 0) * 0.6) + ((t ?? 0) * 0.3) + ((a ?? 0) * 0.1)).toFixed(1))
        : null;

    if (calcSkor !== null) {
      skorVals.push(calcSkor);
      if (!pesertaMap.has(nama)) pesertaMap.set(nama, { nama, univ, sum: 0, n: 0 });
      const pm = pesertaMap.get(nama);
      pm.sum += calcSkor;
      pm.n++;

      if (!kampusMap.has(univ)) kampusMap.set(univ, { univ, sum: 0, n: 0 });
      const km = kampusMap.get(univ);
      km.sum += calcSkor;
      km.n++;
    }

    if (!kelasMap.has(cls)) {
      kelasMap.set(cls, { hSum: 0, hN: 0, aSum: 0, aN: 0, tSum: 0, tN: 0 });
    }
    const cm = kelasMap.get(cls);
    if (h !== null) { cm.hSum += h; cm.hN++; }
    if (a !== null) { cm.aSum += a; cm.aN++; }
    if (t !== null) { cm.tSum += t; cm.tN++; }
  });

  const avgOf = (arr) => (arr.length ? `${(arr.reduce((x, y) => x + y, 0) / arr.length).toFixed(1)}%` : "0%");

  document.getElementById("kpiMonHadir").textContent = avgOf(hadirVals);
  document.getElementById("kpiMonKeaktifan").textContent = avgOf(aktifVals);
  document.getElementById("kpiMonPenugasan").textContent = avgOf(tugasVals);
  document.getElementById("kpiMonSkor").textContent = avgOf(skorVals);
  document.getElementById("kpiMonBarisSub").textContent = `${filtered.length.toLocaleString("id-ID")} baris data`;

  const kelasEntries = [...kelasMap.entries()];
  const monCurveBox = document.getElementById("monCurveBox");
  monCurveBox.style.height = `${Math.max(340, kelasEntries.length * 56)}px`;

  renderChart("chartMonKurva", {
    type: "bar",
    horizontal: true,
    stacked: false,
    wrapChars: 28,
    valueMode: "individual",
    valueSuffix: "%",
    labels: kelasEntries.map(([c]) => c),
    datasets: [
      {
        label: "% Hadir",
        data: kelasEntries.map(([, v]) => (v.hN ? Number((v.hSum / v.hN).toFixed(1)) : 0)),
        backgroundColor: "#a3b18a"
      },
      {
        label: "% Keaktifan",
        data: kelasEntries.map(([, v]) => (v.aN ? Number((v.aSum / v.aN).toFixed(1)) : 0)),
        backgroundColor: "#0d9488"
      },
      {
        label: "% Penugasan",
        data: kelasEntries.map(([, v]) => (v.tN ? Number((v.tSum / v.tN).toFixed(1)) : 0)),
        backgroundColor: "#f59e0b"
      }
    ]
  });

  const pesertaRanked = [...pesertaMap.values()]
    .map((p) => ({ ...p, avg: Number((p.sum / p.n).toFixed(1)) }))
    .sort((a, b) => b.avg - a.avg);

  const renderPesertaRows = (list) => list.length
    ? list.map((p, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeHtml(p.nama)}</strong></td>
          <td>${escapeHtml(p.univ)}</td>
          <td>${p.avg}%</td>
        </tr>
      `).join("")
    : `<tr><td colspan="4" class="empty-cell">Tidak ada data</td></tr>`;

  document.getElementById("topPesertaAktifBody").innerHTML = renderPesertaRows(pesertaRanked.slice(0, 10));
  document.getElementById("topPesertaKurangBody").innerHTML = renderPesertaRows(
    pesertaRanked.slice().reverse().slice(0, 10)
  );

  const kampusRanked = [...kampusMap.values()]
    .map((k) => ({ ...k, avg: Number((k.sum / k.n).toFixed(1)) }))
    .sort((a, b) => b.avg - a.avg);

  const renderKampusRows = (list) => list.length
    ? list.map((k, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeHtml(k.univ)}</strong></td>
          <td>${k.avg}%</td>
        </tr>
      `).join("")
    : `<tr><td colspan="3" class="empty-cell">Tidak ada data</td></tr>`;

  document.getElementById("topKampusAktifBody").innerHTML = renderKampusRows(kampusRanked.slice(0, 5));
  document.getElementById("topKampusKurangBody").innerHTML = renderKampusRows(
    kampusRanked.slice().reverse().slice(0, 5)
  );
}

// --- Calendar, Ruang Zoom, Form Fasil, Reschedule & Deteksi Bentrok ---
const BULAN_ID = {
  januari: 0, februari: 1, maret: 2, april: 3, mei: 4, juni: 5,
  juli: 6, agustus: 7, september: 8, oktober: 9, november: 10, novemeber: 10, desember: 11
};

const NAMA_BULAN_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

const NAMA_HARI_ID = [
  "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"
];

function formatIndoDateFromInput(isoDateStr) {
  if (!isoDateStr) return "";
  const m = String(isoDateStr).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(isoDateStr);
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(y, mo, d);
  if (Number.isNaN(dt.getTime())) return isoDateStr;
  return `${NAMA_HARI_ID[dt.getDay()]}, ${d} ${NAMA_BULAN_ID[mo]} ${y}`;
}

function toIsoDateInputValue(rawDate) {
  if (!rawDate) return "";
  const s = String(rawDate).trim();
  const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    return `${isoMatch[1]}-${String(isoMatch[2]).padStart(2, "0")}-${String(isoMatch[3]).padStart(2, "0")}`;
  }
  const indoMatch = s.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (indoMatch) {
    const mIdx = BULAN_ID[indoMatch[2].toLowerCase()];
    if (mIdx !== undefined) {
      return `${indoMatch[3]}-${String(mIdx + 1).padStart(2, "0")}-${String(indoMatch[1]).padStart(2, "0")}`;
    }
  }
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
  }
  return "";
}

function formatTime12h(timeStr) {
  if (!timeStr) return "";
  const parts = String(timeStr).trim().split(":");
  if (parts.length < 2) return String(timeStr);
  const h24 = Number(parts[0]);
  const min = String(parts[1]).padStart(2, "0");
  const sec = parts[2] ? String(parts[2]).padStart(2, "0") : "00";
  if (Number.isNaN(h24)) return String(timeStr);
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${min}:${sec} ${period}`;
}

function toTimeInputValue(rawTime) {
  if (!rawTime) return "";
  const s = String(rawTime).trim();
  const ampm = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (ampm) {
    let h = Number(ampm[1]) % 12;
    if (ampm[4].toUpperCase() === "PM") h += 12;
    return `${String(h).padStart(2, "0")}:${ampm[2]}`;
  }
  const h24 = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (h24) {
    return `${String(Number(h24[1])).padStart(2, "0")}:${h24[2]}`;
  }
  return "";
}

function isValidCalendarRow(row) {
  if (!row || typeof row !== "object") return false;
  const tanggal = getField(row, ["Tanggal", "Date"]);
  const tema = getField(row, ["Tema Kelas", "Judul", "Topik", "Kegiatan"]);
  const program = getField(row, ["Program", "Jenis Program"]);
  const jenis = getSessionTypeValue(row);
  const kelompok = getField(row, ["Kelompok", "Group"]);
  const jamMulai = getField(row, ["Jam Mulai", "Jam Selesai", "Jam"]);

  return Boolean(tanggal && (tema || program || jenis || kelompok || jamMulai));
}

function resolveZoomLink(row) {
  const rawZoom = getField(row, ["LINK ZOOM", "Link Zoom", "Link ZOOM", "Zoom Link", "ZOOM ID", "Zoom ID", "Zoom", "Ruang Zoom"]);
  const explicitUrl = getField(row, ["URL Zoom", "LINK ZOOM", "Link Zoom", "Link ZOOM", "Zoom Link"]);

  if (explicitUrl && /^https?:\/\//i.test(explicitUrl)) {
    return { text: rawZoom || "Buka Link Zoom", url: explicitUrl };
  }

  if (/^https?:\/\//i.test(rawZoom)) {
    return { text: "Buka Link Zoom", url: rawZoom };
  }

  const mappedUrl = ZOOM_LINKS[rawZoom.toLowerCase()];
  if (mappedUrl) {
    return { text: rawZoom, url: mappedUrl };
  }

  return { text: rawZoom || "-", url: "" };
}

function parseDateKey(rawDate) {
  if (!rawDate) return null;
  const s = String(rawDate).trim();

  const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]) - 1;
    const d = Number(isoMatch[3]);
    return {
      key: `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      monthKey: `${y}-${String(m + 1).padStart(2, "0")}`,
      label: s
    };
  }

  const indoMatch = s.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (indoMatch) {
    const d = Number(indoMatch[1]);
    const mIdx = BULAN_ID[indoMatch[2].toLowerCase()];
    const y = Number(indoMatch[3]);
    if (mIdx !== undefined) {
      return {
        key: `${y}-${String(mIdx + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
        monthKey: `${y}-${String(mIdx + 1).padStart(2, "0")}`,
        label: s
      };
    }
  }

  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = parsed.getMonth();
    const d = parsed.getDate();
    return {
      key: `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      monthKey: `${y}-${String(m + 1).padStart(2, "0")}`,
      label: s
    };
  }
  return { key: s, monthKey: "", label: s };
}

function parseTimeToMinutes(rawTime) {
  if (!rawTime) return null;
  const s = String(rawTime).trim();

  const ampm = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (ampm) {
    let h = Number(ampm[1]) % 12;
    const min = Number(ampm[2]);
    if (ampm[4].toUpperCase() === "PM") h += 12;
    return h * 60 + min;
  }

  const h24 = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (h24) {
    return Number(h24[1]) * 60 + Number(h24[2]);
  }
  return null;
}

function hasFilledText(val) {
  if (!val) return false;
  const s = String(val).trim();
  return Boolean(s && s !== "-" && s.toLowerCase() !== "belum");
}

function evaluateSessionCompleteness(item) {
  const statusVal = String(item.status || "").trim();
  const hasStatus = Boolean(statusVal && statusVal !== "-");
  const isDone = statusVal.toLowerCase() === "terlaksana";
  const hasRecord = /^https?:\/\//i.test(item.linkRecord) || hasFilledText(item.linkRecord);
  const hasModul = /^https?:\/\//i.test(item.linkModul) || hasFilledText(item.linkModul);
  const hasDok = /^https?:\/\//i.test(item.linkDokumentasi) || hasFilledText(item.linkDokumentasi);

  const hasBa = Boolean(
    hasFilledText(item.ringkasanMateri) ||
    hasFilledText(item.realisasiWaktu) ||
    hasFilledText(item.jumlahHadir) ||
    hasFilledText(item.mediaAlat) ||
    hasFilledText(item.highlightPeserta) ||
    hasFilledText(item.kendalaPelaksanaan) ||
    hasFilledText(item.actionPlan)
  );

  const isComplete = hasStatus && isDone && hasRecord && hasModul && hasDok && hasBa;

  return {
    hasBa,
    isComplete
  };
}

function buildRowMatchKey(row) {
  const tgl = parseDateKey(getField(row, ["Tanggal"]))?.key || getField(row, ["Tanggal"]).toLowerCase();
  const jam = String(parseTimeToMinutes(getField(row, ["Jam Mulai"])) ?? getField(row, ["Jam Mulai"])).toLowerCase();
  const prog = getField(row, ["Program", "Jenis Program", "_sourceProgram"]).toLowerCase();
  const grp = getField(row, ["Kelompok"]).toLowerCase();
  const tema = getField(row, ["Tema Kelas"]).toLowerCase();
  return `${tgl}|${jam}|${prog}|${grp}|${tema}`;
}

function detectConflicts(rows) {
  const validRows = (rows || []).filter(isValidCalendarRow);

  const enriched = validRows.map((row, idx) => {
    const dateInfo = parseDateKey(getField(row, ["Tanggal"]));
    const startMin = parseTimeToMinutes(getField(row, ["Jam Mulai"]));
    const endMin = parseTimeToMinutes(getField(row, ["Jam Selesai"]));
    return {
      idx,
      row,
      program: getField(row, ["Program", "Jenis Program", "_sourceProgram"]),
      jenisSesi: getSessionTypeValue(row),
      tema: getField(row, ["Tema Kelas"]),
      kelompok: getField(row, ["Kelompok"]),
      tanggalRaw: getField(row, ["Tanggal"]),
      jamMulaiRaw: getField(row, ["Jam Mulai"]),
      jamSelesaiRaw: getField(row, ["Jam Selesai"]),
      fasilTim: getField(row, ["Fasil/Tim Pembinaan", "Fasil", "Tim Pembinaan"]),
      mentorNarasumber: getField(row, ["Mentor/Narasumber", "Mentor", "Narasumber"]),
      butuhZoomAlt: getField(row, ["Butuh Zoom Alternatif", "Butuh Zoom"]),
      zoomId: getField(row, ["ZOOM ID", "Zoom ID"]),
      zoomInfo: resolveZoomLink(row),
      status: getField(row, ["Status"]),
      linkRecord: getField(row, ["Rekord", "Link Record", "Record", "Link Rekord"]),
      linkModul: getField(row, ["Link Modul", "Modul", "Materi", "Link Materi"]),
      linkDokumentasi: getField(row, ["Link Dokumentasi", "Dokumentasi Foto", "Link Foto", "Dokumentasi"]),
      realisasiWaktu: getField(row, ["Realisasi Waktu"]),
      jumlahHadir: getField(row, ["Jumlah Peserta Hadir", "Jumlah Hadir"]),
      mediaAlat: getField(row, ["Media & Alat Bantu", "Media & Alat Bantu Mentor"]),
      ringkasanMateri: getField(row, ["Evaluasi Mentor", "Ringkasan Materi"]),
      highlightPeserta: getField(row, ["Highlight Peserta Aktif", "Peserta Aktif", "Highlight Peserta"]),
      kendalaPelaksanaan: getField(row, ["Kendala Pelaksanaan", "Kendala"]),
      actionPlan: getField(row, ["Action Plan Berikutnya", "Action Plan"]),
      namaPengisi: getField(row, ["Nama Pengisi", "Nama Pengisi / Fasil", "Nama Fasil"]),
      dateKey: dateInfo ? dateInfo.key : "",
      monthKey: dateInfo ? dateInfo.monthKey : "",
      startMin,
      endMin,
      conflicts: []
    };
  });

  const byDate = new Map();
  enriched.forEach((item) => {
    if (!item.dateKey) return;
    if (!byDate.has(item.dateKey)) byDate.set(item.dateKey, []);
    byDate.get(item.dateKey).push(item);
  });

  byDate.forEach((dayItems) => {
    const byProgram = new Map();
    dayItems.forEach((it) => {
      if (it.startMin === null) return;
      const progKey = (it.program || "tanpa-program").toLowerCase();
      if (!byProgram.has(progKey)) byProgram.set(progKey, []);
      byProgram.get(progKey).push(it);
    });

    byProgram.forEach((progItems) => {
      const sorted = [...progItems].sort(
        (a, b) => a.startMin - b.startMin || (a.endMin ?? a.startMin) - (b.endMin ?? b.startMin)
      );
      for (let i = 0; i < sorted.length; i++) {
        for (let j = i + 1; j < sorted.length; j++) {
          const a = sorted[i];
          const b = sorted[j];

          const diffFromStart = b.startMin - a.startMin;
          if (diffFromStart < MIN_GAP_MINUTES) {
            a.conflicts.push({ type: "internal", diffFromStart, other: b });
            b.conflicts.push({ type: "internal", diffFromStart, other: a });
          }
        }
      }
    });

    const distinctPrograms = [...new Set(dayItems.map((it) => (it.program || "").trim()).filter(Boolean))];
    if (distinctPrograms.length > 1) {
      for (let i = 0; i < dayItems.length; i++) {
        for (let j = i + 1; j < dayItems.length; j++) {
          const a = dayItems[i];
          const b = dayItems[j];
          if ((a.program || "").toLowerCase() !== (b.program || "").toLowerCase()) {
            a.conflicts.push({ type: "cross", diffFromStart: null, other: b });
            b.conflicts.push({ type: "cross", diffFromStart: null, other: a });
          }
        }
      }
    }
  });

  return enriched;
}

function getActiveConflictMonthKey(selMonth) {
  if (selMonth && selMonth !== "ALL") return selMonth;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function checkRoomAvailability(enriched, roomConfig, dateKey, candidateStartMin, excludeRow = null) {
  if (!dateKey || candidateStartMin === null) {
    return {
      busy: false,
      reason: "Pilih tanggal & jam mulai untuk mengecek bentrok (< 3 jam).",
      blockingSessions: []
    };
  }

  const sameProgramSameDay = enriched.filter(
    (item) =>
      item.row !== excludeRow &&
      item.dateKey === dateKey &&
      item.startMin !== null &&
      roomConfig.matchProgram(item.program)
  );

  const blocking = sameProgramSameDay.filter(
    (item) => Math.abs(candidateStartMin - item.startMin) < MIN_GAP_MINUTES
  );

  if (!blocking.length) {
    return {
      busy: false,
      reason: `Kosong / Tersedia pada ${dateKey} (tidak ada sesi lain dengan selisih < 3 jam dari jam mulai).`,
      blockingSessions: []
    };
  }

  const summary = blocking
    .map((b) => `${b.kelompok || b.tema || "Sesi"} (${b.jamMulaiRaw || "-"})`)
    .join(", ");

  return {
    busy: true,
    reason: `Sudah kepakai (< 3 jam dari jam mulai): ${summary}. Gunakan Zoom Alternatif.`,
    blockingSessions: blocking
  };
}

function renderZoomRoomsPanel(enriched) {
  const container = document.getElementById("zoomRoomList");
  if (!container) return;

  const isoDate = document.getElementById("fasilTanggal")?.value || "";
  const timeVal = document.getElementById("fasilJamMulai")?.value || "";
  const dateInfo = isoDate ? parseDateKey(isoDate) : null;
  const dateKey = dateInfo ? dateInfo.key : "";
  const startMin = timeVal ? parseTimeToMinutes(timeVal) : null;

  container.innerHTML = ZOOM_ROOMS_CONFIG.map((room) => {
    const status = checkRoomAvailability(enriched, room, dateKey, startMin);
    const statusBadge = status.busy
      ? `<span class="badge badge-warn">Sudah Kepakai</span>`
      : `<span class="badge badge-ok">Kosong / Tersedia</span>`;

    return `
      <div class="zoom-room-item ${status.busy ? "is-busy" : "is-available"}">
        <div class="zoom-room-top">
          <span class="zoom-room-title">${escapeHtml(room.label)}</span>
          ${statusBadge}
        </div>
        <div class="zoom-room-meta">
          Link: <a href="${escapeAttr(room.url)}" target="_blank" rel="noopener noreferrer" class="zoom-link">${escapeHtml(room.url)} ↗</a>
        </div>
        <div class="zoom-room-meta">${escapeHtml(status.reason)}</div>
      </div>
    `;
  }).join("");
}

function populateCalendarFilters(enriched) {
  const progSelect = document.getElementById("calendarProgramFilter");
  const sesSelect = document.getElementById("calendarSessionFilter");
  const monthSelect = document.getElementById("calendarMonthFilter");
  const grpSelect = document.getElementById("calendarGroupFilter");

  const curProg = progSelect.value;
  const curSes = sesSelect.value;
  const curMonth = monthSelect.value;
  const curGrp = grpSelect.value;

  fillSelectOptions(progSelect, "Semua Program", enriched.map((x) => x.program), curProg);

  const activeProg = progSelect.value;
  const progScoped = activeProg === "ALL"
    ? enriched
    : enriched.filter((x) => x.program === activeProg);

  fillSelectOptions(sesSelect, "Semua Jenis Sesi", progScoped.map((x) => x.jenisSesi), curSes);
  fillSelectOptions(monthSelect, "Semua Bulan", progScoped.map((x) => x.monthKey), curMonth);

  const groups = progScoped.map((x) => x.kelompok);
  const hasGroup = groups.some(Boolean);
  setFilterVisibility("calendarGroupFilterWrap", hasGroup);
  if (hasGroup) {
    fillSelectOptions(grpSelect, "Semua Kelompok", groups, curGrp);
  }
}

function formatActivityPillLabel(item) {
  const jenis = (item.jenisSesi || "Sesi").trim();
  const progLow = (item.program || "").toLowerCase();
  let progShort = item.program || "";
  if (progLow.includes("prestasi")) progShort = "Prestasi";
  else if (progLow.includes("inspirasi")) progShort = "Inspirasi";
  else if (progLow.includes("talenta")) progShort = "Talenta";
  else if (progLow.includes("kipk")) progShort = "KIPK";
  return `${jenis} ${progShort}`.trim();
}

function renderMiniCalendarGrid(filtered) {
  const gridEl = document.getElementById("miniCalendarGrid");
  if (!gridEl) return;

  const selMonth = document.getElementById("calendarMonthFilter").value;
  const targetYM = selMonth !== "ALL" && /^\d{4}-\d{2}$/.test(selMonth)
    ? selMonth
    : getActiveConflictMonthKey("ALL");

  const [yearStr, monthStr] = targetYM.split("-");
  const year = Number(yearStr);
  const monthIdx = Number(monthStr) - 1;
  const firstDayOfWeek = new Date(year, monthIdx, 1).getDay();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

  const byDay = new Map();
  filtered.forEach((item) => {
    if (!item.dateKey.startsWith(`${targetYM}-`)) return;
    const d = Number(item.dateKey.slice(8, 10));
    if (!byDay.has(d)) byDay.set(d, []);
    byDay.get(d).push(item);
  });

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(`<div class="cal-day empty"></div>`);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const items = byDay.get(day) || [];
    const hasInternal = items.some((it) => it.conflicts.some((c) => c.type === "internal"));

    const uniqueLabels = new Map();
    items.forEach((it) => {
      const label = formatActivityPillLabel(it);
      const progLow = (it.program || "").toLowerCase();
      let tone = "normal";
      if (progLow.includes("prestasi")) tone = "prestasi";
      else if (progLow.includes("inspirasi")) tone = "inspirasi";
      else if (progLow.includes("talenta")) tone = "talenta";
      else if (progLow.includes("kipk")) tone = "kipk";
      if (!uniqueLabels.has(label)) {
        uniqueLabels.set(label, tone);
      }
    });

    const pillsHtml = [...uniqueLabels.entries()]
      .map(([label, tone]) => `<div class="cal-pill ${tone}">${escapeHtml(label)}</div>`)
      .join("");

    cells.push(`
      <div class="cal-day ${hasInternal ? "has-internal" : ""}">
        <div class="cal-day-num">${day}</div>
        ${pillsHtml}
      </div>
    `);
  }

  gridEl.innerHTML = cells.join("");
}

async function postToAppsScript(payload) {
  if (!APPS_SCRIPT_WEB_APP_URL || !APPS_SCRIPT_WEB_APP_URL.trim()) {
    return { synced: false, message: "URL Apps Script belum diisi (tersimpan di tampilan dashboard saja)." };
  }

  await fetch(APPS_SCRIPT_WEB_APP_URL.trim(), {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });

  return { synced: true, message: "Payload terkirim ke Web App Google Apps Script (Data Calendar)." };
}

async function handleFasilScheduleSubmit(event) {
  event.preventDefault();

  const program = document.getElementById("fasilProgram").value.trim();
  const jenisSesi = document.getElementById("fasilJenisSesi").value.trim();
  const temaKelas = document.getElementById("fasilTemaKelas").value.trim();
  const kelompok = document.getElementById("fasilKelompok").value.trim();
  const isoTanggal = document.getElementById("fasilTanggal").value.trim();
  const jamMulaiInput = document.getElementById("fasilJamMulai").value.trim();
  const jamSelesaiInput = document.getElementById("fasilJamSelesai").value.trim();
  const fasilTim = document.getElementById("fasilTimPembinaan").value.trim();
  const mentorNarasumber = document.getElementById("fasilMentorNarasumber").value.trim();

  const feedbackEl = document.getElementById("fasilSubmitFeedback");
  const submitBtn = document.getElementById("btnSubmitFasilSchedule");

  if (!program || !jenisSesi || !temaKelas || !kelompok || !isoTanggal || !jamMulaiInput || !jamSelesaiInput || !fasilTim || !mentorNarasumber) {
    feedbackEl.innerHTML = `<div class="feedback-box warn">Mohon lengkapi seluruh kolom jadwal terlebih dahulu.</div>`;
    return;
  }

  const tanggalFormatted = formatIndoDateFromInput(isoTanggal);
  const jamMulaiFormatted = formatTime12h(jamMulaiInput);
  const jamSelesaiFormatted = formatTime12h(jamSelesaiInput);

  const dateInfo = parseDateKey(isoTanggal);
  const startMin = parseTimeToMinutes(jamMulaiInput);
  const enrichedCurrent = detectConflicts(state.calendarRows);

  const matchedRoom = ZOOM_ROOMS_CONFIG.find((r) => r.matchProgram(program));
  const roomCheck = matchedRoom
    ? checkRoomAvailability(enrichedCurrent, matchedRoom, dateInfo ? dateInfo.key : "", startMin)
    : { busy: false, reason: "" };

  const butuhZoomAlternatif = roomCheck.busy ? "Ya" : "Tidak";
  const zoomId = roomCheck.busy ? "" : (matchedRoom ? matchedRoom.zoomId : "");
  const linkZoom = roomCheck.busy ? "" : (matchedRoom ? matchedRoom.url : "");
  const statusAwal = "Terjadwal";
  const waktuUpdate = new Date().toLocaleString("id-ID");

  const newRow = {
    Program: program,
    "Jenis Sesi": jenisSesi,
    "Tema Kelas": temaKelas,
    Kelompok: kelompok,
    Tanggal: tanggalFormatted,
    "Jam Mulai": jamMulaiFormatted,
    "Jam Selesai": jamSelesaiFormatted,
    "Fasil/Tim Pembinaan": fasilTim,
    "Mentor/Narasumber": mentorNarasumber,
    "Butuh Zoom Alternatif": butuhZoomAlternatif,
    "ZOOM ID": zoomId,
    "LINK ZOOM": linkZoom,
    Status: statusAwal,
    Rekord: "",
    "Link Modul": "",
    "Link Dokumentasi": "",
    "Realisasi Waktu": "",
    "Media & Alat Bantu": "",
    "Evaluasi Mentor": "",
    "Highlight Peserta Aktif": "",
    "Jumlah Peserta Hadir": "",
    "Kendala Pelaksanaan": "",
    "Action Plan Berikutnya": "",
    "Nama Pengisi": "",
    "Waktu Update": waktuUpdate,
    _sourceProgram: ""
  };

  const waDetails = {
    program,
    jenisSesi,
    temaKelas,
    kelompok,
    tanggal: tanggalFormatted,
    jamMulai: jamMulaiFormatted,
    jamSelesai: jamSelesaiFormatted,
    mentor: mentorNarasumber,
    fasil: fasilTim
  };

  submitBtn.disabled = true;
  try {
    state.calendarRows.push(newRow);
    renderCalendarPage();

    const syncRes = await postToAppsScript({
      action: "create_schedule",
      sheetName: "Data Calendar",
      row: newRow
    });

    if (roomCheck.busy) {
      const adminName = ADMIN_WA_CONFIG.name || "Admin";
      feedbackEl.innerHTML = `
        <div class="feedback-box warn">
          <strong>Jadwal tersimpan dengan status "${escapeHtml(statusAwal)}" — Butuh Zoom Alternatif (${escapeHtml(butuhZoomAlternatif)}).</strong><br/>
          Zoom utama pada slot ini sedang penuh/terpakai (&lt; 3 jam dari jam mulai). <strong>Silakan hubungi ${escapeHtml(adminName)} untuk update link zoom alternatif.</strong><br/>
          ${renderAdminWaLinkHtml(waDetails, "feedback")}<br/>
          <span class="kpi-sub">${escapeHtml(syncRes.message)}</span>
        </div>
      `;
    } else {
      feedbackEl.innerHTML = `
        <div class="feedback-box ok">
          <strong>Jadwal tersimpan dengan status "${escapeHtml(statusAwal)}" — Menggunakan Zoom Utama (${escapeHtml(zoomId || "Zoom Utama")}).</strong><br/>
          Link Zoom: <a href="${escapeAttr(linkZoom)}" target="_blank" rel="noopener noreferrer" class="zoom-link">${escapeHtml(linkZoom)} ↗</a><br/>
          <span class="kpi-sub">${escapeHtml(syncRes.message)}</span>
        </div>
      `;
    }
  } catch (err) {
    console.error(err);
    feedbackEl.innerHTML = `<div class="feedback-box info">Jadwal ditambahkan di tampilan dashboard, namun pengiriman ke Google Spreadsheet mengalami kendala jaringan.</div>`;
  } finally {
    submitBtn.disabled = false;
  }
}

// --- Reschedule / Edit Jadwal + Cross-Check Zoom ---
function evaluateRescheduleCandidate(item, isoTanggal, jamMulaiInput, jamSelesaiInput) {
  const dateInfo = isoTanggal ? parseDateKey(isoTanggal) : null;
  const dateKey = dateInfo ? dateInfo.key : "";
  const startMin = jamMulaiInput ? parseTimeToMinutes(jamMulaiInput) : null;
  const enriched = detectConflicts(state.calendarRows);
  const matchedRoom = ZOOM_ROOMS_CONFIG.find((r) => r.matchProgram(item.program));

  const roomCheck = matchedRoom
    ? checkRoomAvailability(enriched, matchedRoom, dateKey, startMin, item.row)
    : {
        busy: false,
        reason: dateKey && startMin !== null
          ? "Program ini tidak menggunakan ruang Zoom utama terpetakan; cek bentrok jadwal tetap dilakukan."
          : "Pilih tanggal baru dan jam mulai baru untuk mengecek bentrok Zoom (< 3 jam).",
        blockingSessions: []
      };

  const butuhZoomAlternatif = roomCheck.busy ? "Ya" : "Tidak";
  const zoomId = roomCheck.busy ? "" : (matchedRoom ? matchedRoom.zoomId : item.zoomId);
  const linkZoom = roomCheck.busy ? "" : (matchedRoom ? matchedRoom.url : item.zoomInfo.url);

  return {
    dateKey,
    startMin,
    matchedRoom,
    roomCheck,
    butuhZoomAlternatif,
    zoomId,
    linkZoom
  };
}

function renderRescheduleZoomPreview() {
  const previewEl = document.getElementById("rescheduleZoomPreview");
  if (!previewEl) return;

  const targetRow = state.reschedulingScheduleRow;
  if (!targetRow) {
    previewEl.innerHTML = "";
    return;
  }

  const enriched = detectConflicts(state.calendarRows);
  const currentItem = enriched.find((x) => x.row === targetRow);
  if (!currentItem) return;

  const isoTanggal = document.getElementById("rescheduleTanggal")?.value || "";
  const jamMulaiInput = document.getElementById("rescheduleJamMulai")?.value || "";
  const jamSelesaiInput = document.getElementById("rescheduleJamSelesai")?.value || "";
  const check = evaluateRescheduleCandidate(currentItem, isoTanggal, jamMulaiInput, jamSelesaiInput);

  const tanggalFormatted = isoTanggal ? formatIndoDateFromInput(isoTanggal) : currentItem.tanggalRaw;
  const jamMulaiFormatted = jamMulaiInput ? formatTime12h(jamMulaiInput) : currentItem.jamMulaiRaw;
  const jamSelesaiFormatted = jamSelesaiInput ? formatTime12h(jamSelesaiInput) : currentItem.jamSelesaiRaw;

  const waDetails = {
    program: currentItem.program,
    jenisSesi: currentItem.jenisSesi,
    temaKelas: currentItem.tema,
    kelompok: currentItem.kelompok,
    tanggal: tanggalFormatted,
    jamMulai: jamMulaiFormatted,
    jamSelesai: jamSelesaiFormatted,
    mentor: currentItem.mentorNarasumber,
    fasil: currentItem.fasilTim
  };

  if (check.roomCheck.busy) {
    previewEl.innerHTML = `
      <div class="feedback-box warn">
        <strong>Cross-Check Zoom: Slot Bentrok / Sudah Kepakai — Butuh Zoom Alternatif (Ya)</strong><br/>
        ${escapeHtml(check.roomCheck.reason)}<br/>
        ${renderAdminWaLinkHtml(waDetails, "feedback")}
      </div>
    `;
  } else {
    previewEl.innerHTML = `
      <div class="feedback-box ok">
        <strong>Cross-Check Zoom: Tersedia — Butuh Zoom Alternatif (${escapeHtml(check.butuhZoomAlternatif)})</strong><br/>
        ${escapeHtml(check.roomCheck.reason)}<br/>
        ${check.linkZoom
          ? `Ruang Zoom: <strong>${escapeHtml(check.zoomId || "Zoom Utama")}</strong> — <a href="${escapeAttr(check.linkZoom)}" target="_blank" rel="noopener noreferrer" class="zoom-link">${escapeHtml(check.linkZoom)} ↗</a>`
          : `Ruang Zoom: <strong>${escapeHtml(check.zoomId || "-")}</strong>`}
      </div>
    `;
  }
}

function openSessionReschedulePanel(item) {
  closeSessionUpdatePanel();
  state.reschedulingScheduleRow = item.row;

  const panel = document.getElementById("sessionReschedulePanel");
  const metaEl = document.getElementById("rescheduleSessionMeta");
  const tglInput = document.getElementById("rescheduleTanggal");
  const mulaiInput = document.getElementById("rescheduleJamMulai");
  const selesaiInput = document.getElementById("rescheduleJamSelesai");
  const statusSelect = document.getElementById("rescheduleStatusSelect");
  const feedbackEl = document.getElementById("sessionRescheduleFeedback");

  panel.classList.remove("is-hidden");
  feedbackEl.innerHTML = "";
  metaEl.textContent = `${item.program || "-"} • ${item.jenisSesi || "-"} • ${item.kelompok || "-"} • Jadwal saat ini: ${item.tanggalRaw} (${item.jamMulaiRaw} - ${item.jamSelesaiRaw})`;

  tglInput.value = toIsoDateInputValue(item.tanggalRaw);
  mulaiInput.value = toTimeInputValue(item.jamMulaiRaw);
  selesaiInput.value = toTimeInputValue(item.jamSelesaiRaw);
  statusSelect.value = "Reschedule";

  renderRescheduleZoomPreview();
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function closeSessionReschedulePanel() {
  state.reschedulingScheduleRow = null;
  const panel = document.getElementById("sessionReschedulePanel");
  if (panel) panel.classList.add("is-hidden");
  const previewEl = document.getElementById("rescheduleZoomPreview");
  if (previewEl) previewEl.innerHTML = "";
  const feedbackEl = document.getElementById("sessionRescheduleFeedback");
  if (feedbackEl) feedbackEl.innerHTML = "";
}

async function handleSessionRescheduleSubmit(event) {
  event.preventDefault();
  const targetRow = state.reschedulingScheduleRow;
  if (!targetRow) return;

  const isoTanggal = document.getElementById("rescheduleTanggal").value.trim();
  const jamMulaiInput = document.getElementById("rescheduleJamMulai").value.trim();
  const jamSelesaiInput = document.getElementById("rescheduleJamSelesai").value.trim();
  const newStatus = document.getElementById("rescheduleStatusSelect").value.trim() || "Reschedule";
  const feedbackEl = document.getElementById("sessionRescheduleFeedback");

  if (!isoTanggal || !jamMulaiInput || !jamSelesaiInput) {
    feedbackEl.innerHTML = `<div class="feedback-box warn">Mohon lengkapi tanggal baru, jam mulai baru, dan jam selesai baru.</div>`;
    return;
  }

  const rowIndex = state.calendarRows.indexOf(targetRow);
  const oldMatch = {
    Tanggal: getField(targetRow, ["Tanggal"]),
    "Jam Mulai": getField(targetRow, ["Jam Mulai"]),
    "Jam Selesai": getField(targetRow, ["Jam Selesai"]),
    Program: getField(targetRow, ["Program", "Jenis Program", "_sourceProgram"]),
    "Jenis Sesi": getSessionTypeValue(targetRow),
    Kelompok: getField(targetRow, ["Kelompok"]),
    "Tema Kelas": getField(targetRow, ["Tema Kelas"]),
    matchKey: buildRowMatchKey(targetRow),
    rowIndex: rowIndex >= 0 ? rowIndex + 2 : null
  };

  const enriched = detectConflicts(state.calendarRows);
  const currentItem = enriched.find((x) => x.row === targetRow);
  const check = evaluateRescheduleCandidate(
    currentItem || {
      program: getField(targetRow, ["Program", "_sourceProgram"]),
      jenisSesi: getSessionTypeValue(targetRow),
      tema: getField(targetRow, ["Tema Kelas"]),
      kelompok: getField(targetRow, ["Kelompok"]),
      tanggalRaw: getField(targetRow, ["Tanggal"]),
      jamMulaiRaw: getField(targetRow, ["Jam Mulai"]),
      jamSelesaiRaw: getField(targetRow, ["Jam Selesai"]),
      fasilTim: getField(targetRow, ["Fasil/Tim Pembinaan"]),
      mentorNarasumber: getField(targetRow, ["Mentor/Narasumber"]),
      zoomId: getField(targetRow, ["ZOOM ID"]),
      zoomInfo: resolveZoomLink(targetRow),
      row: targetRow
    },
    isoTanggal,
    jamMulaiInput,
    jamSelesaiInput
  );

  const tanggalFormatted = formatIndoDateFromInput(isoTanggal);
  const jamMulaiFormatted = formatTime12h(jamMulaiInput);
  const jamSelesaiFormatted = formatTime12h(jamSelesaiInput);
  const waktuUpdate = new Date().toLocaleString("id-ID");

  targetRow.Tanggal = tanggalFormatted;
  targetRow["Jam Mulai"] = jamMulaiFormatted;
  targetRow["Jam Selesai"] = jamSelesaiFormatted;
  targetRow.Status = newStatus;
  targetRow["Butuh Zoom Alternatif"] = check.butuhZoomAlternatif;
  targetRow["ZOOM ID"] = check.zoomId;
  targetRow["LINK ZOOM"] = check.linkZoom;
  targetRow["Waktu Update"] = waktuUpdate;

  renderCalendarPage();
  renderRescheduleZoomPreview();

  const updatesPayload = {
    Tanggal: tanggalFormatted,
    "Jam Mulai": jamMulaiFormatted,
    "Jam Selesai": jamSelesaiFormatted,
    Status: newStatus,
    "Butuh Zoom Alternatif": check.butuhZoomAlternatif,
    "ZOOM ID": check.zoomId,
    "LINK ZOOM": check.linkZoom,
    "Waktu Update": waktuUpdate
  };

  try {
    const syncRes = await postToAppsScript({
      action: "reschedule_schedule",
      sheetName: "Data Calendar",
      match: oldMatch,
      updates: updatesPayload,
      row: { ...targetRow, ...updatesPayload }
    });

    const waDetails = {
      program: getField(targetRow, ["Program", "_sourceProgram"]),
      jenisSesi: getSessionTypeValue(targetRow),
      temaKelas: getField(targetRow, ["Tema Kelas"]),
      kelompok: getField(targetRow, ["Kelompok"]),
      tanggal: tanggalFormatted,
      jamMulai: jamMulaiFormatted,
      jamSelesai: jamSelesaiFormatted,
      mentor: getField(targetRow, ["Mentor/Narasumber"]),
      fasil: getField(targetRow, ["Fasil/Tim Pembinaan"])
    };

    if (check.roomCheck.busy) {
      feedbackEl.innerHTML = `
        <div class="feedback-box warn">
          <strong>Jadwal berhasil di-reschedule (${escapeHtml(newStatus)}) — Terdeteksi Bentrok Zoom (Butuh Zoom Alternatif = Ya).</strong><br/>
          ${escapeHtml(check.roomCheck.reason)}<br/>
          ${renderAdminWaLinkHtml(waDetails, "feedback")}<br/>
          <span class="kpi-sub">${escapeHtml(syncRes.message)}</span>
        </div>
      `;
    } else {
      feedbackEl.innerHTML = `
        <div class="feedback-box ok">
          <strong>Jadwal berhasil di-reschedule (${escapeHtml(newStatus)}) — Ruang Zoom Aman / Tersedia.</strong><br/>
          Jadwal baru: <strong>${escapeHtml(tanggalFormatted)}</strong> (${escapeHtml(jamMulaiFormatted)} - ${escapeHtml(jamSelesaiFormatted)})<br/>
          <span class="kpi-sub">${escapeHtml(syncRes.message)}</span>
        </div>
      `;
    }
  } catch (err) {
    console.error(err);
    feedbackEl.innerHTML = `<div class="feedback-box info">Jadwal diperbarui di dashboard, namun gagal mengirim perubahan ke Google Spreadsheet.</div>`;
  }
}

function openSessionUpdatePanel(item) {
  closeSessionReschedulePanel();
  state.editingScheduleRow = item.row;
  const panel = document.getElementById("sessionUpdatePanel");
  const metaEl = document.getElementById("updateSessionMeta");
  const statusSelect = document.getElementById("updateStatusSelect");
  const pengisiInput = document.getElementById("updateNamaPengisiInput");
  const recordInput = document.getElementById("updateLinkRecordInput");
  const modulInput = document.getElementById("updateLinkModulInput");
  const dokumentasiInput = document.getElementById("updateLinkDokumentasiInput");
  const realisasiInput = document.getElementById("updateRealisasiWaktuInput");
  const hadirInput = document.getElementById("updateJumlahHadirInput");
  const mediaInput = document.getElementById("updateMediaAlatInput");
  const ringkasanInput = document.getElementById("updateRingkasanMateriInput");
  const highlightInput = document.getElementById("updateHighlightPesertaInput");
  const kendalaInput = document.getElementById("updateKendalaInput");
  const actionPlanInput = document.getElementById("updateActionPlanInput");
  const feedbackEl = document.getElementById("sessionUpdateFeedback");

  panel.classList.remove("is-hidden");
  feedbackEl.innerHTML = "";
  metaEl.textContent = `${item.program || "-"} • ${item.jenisSesi || "-"} • ${item.kelompok || "-"} • ${item.tanggalRaw} (${item.jamMulaiRaw} - ${item.jamSelesaiRaw})`;

  const docNames = buildStandardDocNames(item);
  const materiCodeEl = document.getElementById("suggestedMateriName");
  const fotoCodeEl = document.getElementById("suggestedFotoName");
  if (materiCodeEl) materiCodeEl.textContent = docNames.materiName;
  if (fotoCodeEl) fotoCodeEl.textContent = docNames.fotoName;

  const currentStatus = item.status || "Terjadwal";
  if ([...statusSelect.options].some((o) => o.value === currentStatus)) {
    statusSelect.value = currentStatus;
  } else {
    statusSelect.value = "Terlaksana";
  }

  if (pengisiInput) pengisiInput.value = item.namaPengisi && item.namaPengisi !== "-" ? item.namaPengisi : (item.fasilTim || "");
  recordInput.value = item.linkRecord && item.linkRecord !== "-" ? item.linkRecord : "";
  modulInput.value = item.linkModul && item.linkModul !== "-" ? item.linkModul : "";
  if (dokumentasiInput) dokumentasiInput.value = item.linkDokumentasi && item.linkDokumentasi !== "-" ? item.linkDokumentasi : "";
  if (realisasiInput) realisasiInput.value = item.realisasiWaktu && item.realisasiWaktu !== "-" ? item.realisasiWaktu : "";
  if (hadirInput) hadirInput.value = item.jumlahHadir && item.jumlahHadir !== "-" ? item.jumlahHadir : "";
  if (mediaInput) mediaInput.value = item.mediaAlat && item.mediaAlat !== "-" ? item.mediaAlat : "";
  if (ringkasanInput) ringkasanInput.value = item.ringkasanMateri && item.ringkasanMateri !== "-" ? item.ringkasanMateri : "";
  if (highlightInput) highlightInput.value = item.highlightPeserta && item.highlightPeserta !== "-" ? item.highlightPeserta : "";
  if (kendalaInput) kendalaInput.value = item.kendalaPelaksanaan && item.kendalaPelaksanaan !== "-" ? item.kendalaPelaksanaan : "";
  if (actionPlanInput) actionPlanInput.value = item.actionPlan && item.actionPlan !== "-" ? item.actionPlan : "";

  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function closeSessionUpdatePanel() {
  state.editingScheduleRow = null;
  document.getElementById("sessionUpdatePanel").classList.add("is-hidden");
  document.getElementById("sessionUpdateFeedback").innerHTML = "";
}

async function handleSessionUpdateSubmit(event) {
  event.preventDefault();
  const targetRow = state.editingScheduleRow;
  if (!targetRow) return;

  const newStatus = document.getElementById("updateStatusSelect").value.trim();
  const newNamaPengisi = document.getElementById("updateNamaPengisiInput")?.value.trim() || "";
  const newLinkRecord = document.getElementById("updateLinkRecordInput").value.trim();
  const newLinkModul = document.getElementById("updateLinkModulInput").value.trim();
  const newLinkDokumentasi = document.getElementById("updateLinkDokumentasiInput")?.value.trim() || "";
  const newRealisasiWaktu = document.getElementById("updateRealisasiWaktuInput")?.value.trim() || "";
  const newJumlahHadir = document.getElementById("updateJumlahHadirInput")?.value.trim() || "";
  const newMediaAlat = document.getElementById("updateMediaAlatInput")?.value.trim() || "";
  const newEvaluasiMentor = document.getElementById("updateRingkasanMateriInput")?.value.trim() || "";
  const newHighlightPeserta = document.getElementById("updateHighlightPesertaInput")?.value.trim() || "";
  const newKendala = document.getElementById("updateKendalaInput")?.value.trim() || "";
  const newActionPlan = document.getElementById("updateActionPlanInput")?.value.trim() || "";
  const waktuUpdate = new Date().toLocaleString("id-ID");
  const feedbackEl = document.getElementById("sessionUpdateFeedback");

  const rowIndex = state.calendarRows.indexOf(targetRow);
  const matchCriteria = {
    Tanggal: getField(targetRow, ["Tanggal"]),
    "Jam Mulai": getField(targetRow, ["Jam Mulai"]),
    "Jam Selesai": getField(targetRow, ["Jam Selesai"]),
    Program: getField(targetRow, ["Program", "Jenis Program", "_sourceProgram"]),
    "Jenis Sesi": getSessionTypeValue(targetRow),
    Kelompok: getField(targetRow, ["Kelompok"]),
    "Tema Kelas": getField(targetRow, ["Tema Kelas"]),
    matchKey: buildRowMatchKey(targetRow),
    rowIndex: rowIndex >= 0 ? rowIndex + 2 : null
  };

  targetRow.Status = newStatus;
  targetRow["Nama Pengisi"] = newNamaPengisi;
  targetRow.Rekord = newLinkRecord;
  targetRow["Link Record"] = newLinkRecord;
  targetRow["Link Modul"] = newLinkModul;
  targetRow["Link Dokumentasi"] = newLinkDokumentasi;
  targetRow["Realisasi Waktu"] = newRealisasiWaktu;
  targetRow["Media & Alat Bantu"] = newMediaAlat;
  targetRow["Evaluasi Mentor"] = newEvaluasiMentor;
  targetRow["Highlight Peserta Aktif"] = newHighlightPeserta;
  targetRow["Jumlah Peserta Hadir"] = newJumlahHadir;
  targetRow["Kendala Pelaksanaan"] = newKendala;
  targetRow["Action Plan Berikutnya"] = newActionPlan;
  targetRow["Waktu Update"] = waktuUpdate;

  renderCalendarPage();

  const updatesPayload = {
    Status: newStatus,
    "Nama Pengisi": newNamaPengisi,
    Rekord: newLinkRecord,
    "Link Record": newLinkRecord,
    "Link Modul": newLinkModul,
    "Link Dokumentasi": newLinkDokumentasi,
    "Realisasi Waktu": newRealisasiWaktu,
    "Media & Alat Bantu": newMediaAlat,
    "Evaluasi Mentor": newEvaluasiMentor,
    "Highlight Peserta Aktif": newHighlightPeserta,
    "Jumlah Peserta Hadir": newJumlahHadir,
    "Kendala Pelaksanaan": newKendala,
    "Action Plan Berikutnya": newActionPlan,
    "Waktu Update": waktuUpdate
  };

  try {
    const syncRes = await postToAppsScript({
      action: "update_session_result",
      sheetName: "Data Calendar",
      match: matchCriteria,
      updates: updatesPayload,
      row: { ...targetRow, ...updatesPayload }
    });

    feedbackEl.innerHTML = `
      <div class="feedback-box ok">
        <strong>Hasil sesi, tautan dokumentasi &amp; berita acara berhasil disimpan!</strong><br/>
        ${escapeHtml(syncRes.message)}
      </div>
    `;
  } catch (err) {
    console.error(err);
    feedbackEl.innerHTML = `<div class="feedback-box info">Perubahan tampil di dashboard, namun gagal mengirim update ke Google Spreadsheet.</div>`;
  }
}

function renderCalendarPage() {
  const enriched = detectConflicts(state.calendarRows);
  populateCalendarFilters(enriched);
  renderZoomRoomsPanel(enriched);

  const selProg = document.getElementById("calendarProgramFilter").value;
  const selSes = document.getElementById("calendarSessionFilter").value;
  const selMonth = document.getElementById("calendarMonthFilter").value;
  const selGrp = document.getElementById("calendarGroupFilter").value;

  const filtered = enriched.filter((item) => {
    const matchProg = selProg === "ALL" || item.program === selProg;
    const matchSes = selSes === "ALL" || item.jenisSesi === selSes;
    const matchMonth = selMonth === "ALL" || item.monthKey === selMonth;
    const matchGrp = selGrp === "ALL" || item.kelompok === selGrp;
    return matchProg && matchSes && matchMonth && matchGrp;
  });

  renderMiniCalendarGrid(filtered);

  const activeMonthKey = getActiveConflictMonthKey(selMonth);
  const monthScoped = filtered.filter((item) => item.monthKey === activeMonthKey);

  const conflictByDate = new Map();
  const crossByDate = new Map();

  monthScoped.forEach((item) => {
    const dayKey = item.dateKey || item.tanggalRaw;
    const internalPartners = item.conflicts
      .filter((c) => c.type === "internal")
      .map((c) => c.other);

    if (internalPartners.length) {
      if (!conflictByDate.has(dayKey)) {
        conflictByDate.set(dayKey, {
          tanggalRaw: item.tanggalRaw,
          sessionsMap: new Map()
        });
      }
      const grp = conflictByDate.get(dayKey);
      [item, ...internalPartners].forEach((sess) => {
        if (!grp.sessionsMap.has(sess.idx)) {
          grp.sessionsMap.set(sess.idx, sess);
        }
      });
    }

    const hasCross = item.conflicts.some((c) => c.type === "cross");
    if (hasCross) {
      if (!crossByDate.has(dayKey)) {
        crossByDate.set(dayKey, {
          tanggalRaw: item.tanggalRaw,
          programs: new Set()
        });
      }
      if (item.program) crossByDate.get(dayKey).programs.add(item.program);
      item.conflicts
        .filter((c) => c.type === "cross" && c.other && c.other.program)
        .forEach((c) => crossByDate.get(dayKey).programs.add(c.other.program));
    }
  });

  const blocks = [];
  [...conflictByDate.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([, data]) => {
      const sessions = [...data.sessionsMap.values()].sort(
        (a, b) => (a.startMin ?? 0) - (b.startMin ?? 0)
      );
      const linesHtml = sessions
        .map(
          (s, idx) =>
            `${idx + 1}) [${escapeHtml(s.program || "-")}] ${escapeHtml(s.kelompok || "-")} (${escapeHtml(s.jamMulaiRaw)} - ${escapeHtml(s.jamSelesaiRaw)}) — Link Zoom: ${escapeHtml(s.zoomInfo.text)}`
        )
        .join("<br/>");

      blocks.push(`
        <div class="conflict-item internal">
          <strong>BENTROK PROGRAM</strong> — ${escapeHtml(data.tanggalRaw)}<br/>
          ${linesHtml}
        </div>
      `);
    });

  [...crossByDate.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([, data]) => {
      const progNames = [...data.programs].join(" & ");
      blocks.push(`
        <div class="conflict-item cross">
          <strong>INFO LINTAS PROGRAM</strong> — ${escapeHtml(data.tanggalRaw)} (Terdapat kegiatan pada program: <strong>${escapeHtml(progNames)}</strong>)
        </div>
      `);
    });

  const conflictListEl = document.getElementById("conflictList");
  if (!monthScoped.length) {
    conflictListEl.innerHTML = `<div class="empty-note">Tidak ada jadwal pada bulan ini (${escapeHtml(activeMonthKey)}) untuk filter yang dipilih.</div>`;
  } else if (!blocks.length) {
    conflictListEl.innerHTML = `<div class="empty-note">Tidak ada bentrok maupun info lintas program pada bulan ini (${escapeHtml(activeMonthKey)}).</div>`;
  } else {
    conflictListEl.innerHTML = blocks.join("");
  }

  const tbody = document.getElementById("calendarTableBody");
  if (!monthScoped.length) {
    tbody.innerHTML = `<tr><td colspan="15" class="empty-cell">Tidak ada jadwal pada bulan ${escapeHtml(activeMonthKey)}. Pilih filter Bulan lain untuk melihat bulan lainnya.</td></tr>`;
    return;
  }

  tbody.innerHTML = monthScoped.map((item) => {
    const isAltNeeded = item.butuhZoomAlt.toLowerCase() === "ya";
    const zoomAltBadge = isAltNeeded
      ? `<span class="badge badge-warn">Ya</span>`
      : `<span class="badge badge-ok">${escapeHtml(item.butuhZoomAlt || "Tidak")}</span>`;

    const waTableBtnHtml = isAltNeeded
      ? renderAdminWaLinkHtml({
          program: item.program,
          jenisSesi: item.jenisSesi,
          temaKelas: item.tema,
          kelompok: item.kelompok,
          tanggal: item.tanggalRaw,
          jamMulai: item.jamMulaiRaw,
          jamSelesai: item.jamSelesaiRaw,
          mentor: item.mentorNarasumber,
          fasil: item.fasilTim
        }, "table")
      : "";

    const zoomLinkHtml = item.zoomInfo.url
      ? `<a href="${escapeAttr(item.zoomInfo.url)}" target="_blank" rel="noopener noreferrer" class="zoom-link">${escapeHtml(item.zoomInfo.text)} ↗</a>`
      : escapeHtml(item.zoomInfo.text);

    const hasRecordUrl = /^https?:\/\//i.test(item.linkRecord);
    const recordHtml = hasRecordUrl
      ? `<a href="${escapeAttr(item.linkRecord)}" target="_blank" rel="noopener noreferrer" class="zoom-link">Buka Record ↗</a>`
      : escapeHtml(item.linkRecord || "-");

    const hasModulUrl = /^https?:\/\//i.test(item.linkModul);
    const modulHtml = hasModulUrl
      ? `<a href="${escapeAttr(item.linkModul)}" target="_blank" rel="noopener noreferrer" class="zoom-link">Buka Materi ↗</a>`
      : escapeHtml(item.linkModul || "-");

    const hasDokUrl = /^https?:\/\//i.test(item.linkDokumentasi);
    const dokCellHtml = hasDokUrl
      ? `<a href="${escapeAttr(item.linkDokumentasi)}" target="_blank" rel="noopener noreferrer" class="zoom-link">${escapeHtml(item.linkDokumentasi)} ↗</a>`
      : escapeHtml(item.linkDokumentasi || "-");

    const completeness = evaluateSessionCompleteness(item);
    const kelengkapanBadgeHtml = completeness.isComplete
      ? `<span class="badge badge-ok">Lengkap</span>`
      : `<span class="badge badge-warn">Dokumen tidak lengkap</span>`;

    const baCheckHtml = completeness.hasBa
      ? `<span class="ba-check" title="Berita Acara sudah diisi">✓</span>`
      : `<span class="ba-empty">-</span>`;

    return `
      <tr>
        <td>${escapeHtml(item.tanggalRaw)}</td>
        <td>${escapeHtml(item.jamMulaiRaw)} - ${escapeHtml(item.jamSelesaiRaw)}</td>
        <td>${escapeHtml(item.program)}</td>
        <td>${escapeHtml(item.jenisSesi)}</td>
        <td>${escapeHtml(item.tema)}</td>
        <td>${escapeHtml(item.kelompok)}</td>
        <td>
          <div class="action-cell-group">
            ${zoomAltBadge}
            ${waTableBtnHtml}
          </div>
        </td>
        <td>${zoomLinkHtml}</td>
        <td>${escapeHtml(item.status || "Terjadwal")}</td>
        <td>${recordHtml}</td>
        <td>${modulHtml}</td>
        <td class="doc-link-cell">${dokCellHtml}</td>
        <td class="ba-check-cell">${baCheckHtml}</td>
        <td class="no-print">
          <div class="action-cell-group">
            <button type="button" class="btn-mini btn-update-session" data-idx="${item.idx}">
              Update Hasil
            </button>
            <button type="button" class="btn-mini btn-mini-reschedule btn-reschedule-session" data-idx="${item.idx}">
              Edit Jadwal
            </button>
          </div>
        </td>
        <td>${kelengkapanBadgeHtml}</td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll(".btn-update-session").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetIdx = Number(btn.dataset.idx);
      const found = enriched.find((x) => x.idx === targetIdx);
      if (found) openSessionUpdatePanel(found);
    });
  });

  tbody.querySelectorAll(".btn-reschedule-session").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetIdx = Number(btn.dataset.idx);
      const found = enriched.find((x) => x.idx === targetIdx);
      if (found) openSessionReschedulePanel(found);
    });
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll("'", "&#39;");
}

// --- Load Data dari Banyak Sumber CSV ---
async function loadAllData() {
  const statusEl = document.getElementById("syncStatus");
  const activeSources = DATA_SOURCES.filter((s) => s && s.url && s.url.trim());

  if (!activeSources.length) {
    statusEl.textContent = "Isi URL CSV di DATA_SOURCES pada app.js lalu klik Muat Ulang Data.";
    return;
  }

  statusEl.textContent = `Memuat ${activeSources.length} sumber CSV...`;

  const buckets = {
    awardee: [],
    talenta: [],
    calendar: [],
    mentoring: [],
    training: [],
    fasil: [],
    rekap_feedback: [],
    monitoring: []
  };

  let rekapMatrix = [];

  try {
    const results = await Promise.all(
      activeSources.map(async (src) => {
        if (src.kind === "rekap_feedback") {
          const matrix = await fetchCsvRaw(src.url.trim());
          const rows = await fetchCsv(src.url.trim());
          return { src, rows, matrix };
        }
        const rows = await fetchCsv(src.url.trim());
        return { src, rows, matrix: null };
      })
    );

    results.forEach(({ src, rows, matrix }) => {
      if (src.kind === "rekap_feedback" && matrix) {
        rekapMatrix = matrix;
      }
      if (!buckets[src.kind]) return;
      const taggedRows = rows.map((r) => ({
        ...r,
        _sourceProgram: src.program || ""
      }));
      if (src.kind === "calendar") {
        buckets.calendar.push(...taggedRows.filter(isValidCalendarRow));
      } else {
        buckets[src.kind].push(...taggedRows);
      }
    });

    state.awardeeRows = buckets.awardee;
    state.talentaRows = buckets.talenta;
    state.calendarRows = buckets.calendar;
    state.mentoringRows = buckets.mentoring;
    state.trainingRows = buckets.training;
    state.beritaAcaraRows = buckets.fasil;
    state.rekapFeedbackRows = buckets.rekap_feedback;
    state.rekapRawMatrix = rekapMatrix;
    state.monitoringRows = buckets.monitoring;

    populateAwardeeFilters();
    renderAwardeePage();
    populateTalentaFilters();
    renderTalentaPage();
    renderMentorPage();
    renderMonitoringPage();
    renderCalendarPage();

    const now = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    statusEl.textContent = `Update ${now}: ${state.awardeeRows.length} awardee, ${state.talentaRows.length} talenta, ${state.monitoringRows.length} monitoring, ${state.calendarRows.length} jadwal`;
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Gagal memuat salah satu CSV. Cek link Publish to web (.csv).";
  }
}

loadAllData();

if (AUTO_REFRESH_MINUTES > 0) {
  setInterval(loadAllData, AUTO_REFRESH_MINUTES * 60 * 1000);
}