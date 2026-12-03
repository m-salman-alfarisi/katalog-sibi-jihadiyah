(function (global) {
  'use strict';

  var PAGE_SIZE = 24;

  var state = {
    sibiBooks: [],
    schoolBooks: [],
    allBooks: [],
    filteredBooks: [],
    activeTab: 'ALL',
    rackMode: 'bookmarks',
    viewMode: 'grid',
    page: 1,
    syncSource: 'loading',
    syncedAt: null,
    filters: {
      query: '',
      kurikulum: '',
      kelas: '',
      peruntukan: '',
      mapel: '',
      format: '',
      sort: 'default'
    }
  };

  var els = {};
  var searchTimer = null;

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    var raw = String(url || '').trim();
    if (!raw) return '';
    try {
      var parsed = new URL(raw, 'https://buku.kemendikdasmen.go.id');
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch (e) {
      return '';
    }
    return '';
  }

  function formatRupiah(amount) {
    if (!amount || isNaN(amount)) return '-';
    return 'Rp ' + Number(amount).toLocaleString('id-ID');
  }

  function formatDateTime(isoStr) {
    if (!isoStr) return '-';
    try {
      return new Date(isoStr).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoStr;
    }
  }

  function showToast(message, isWarn) {
    var box = els.toastContainer;
    if (!box) return;
    var item = document.createElement('div');
    item.className = 'toast' + (isWarn ? ' warn' : '');
    item.textContent = message;
    box.appendChild(item);
    setTimeout(function () {
      if (item.parentNode) item.parentNode.removeChild(item);
    }, 3400);
  }

  function applyTheme(theme) {
    var val = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', val);
    if (els.iconMoon && els.iconSun) {
      els.iconMoon.hidden = val === 'dark';
      els.iconSun.hidden = val !== 'dark';
    }
  }

  function getBookById(id) {
    var target = String(id);
    for (var i = 0; i < state.sibiBooks.length; i++) {
      if (String(state.sibiBooks[i].id) === target) return state.sibiBooks[i];
    }
    for (var j = 0; j < state.schoolBooks.length; j++) {
      if (String(state.schoolBooks[j].id) === target) return state.schoolBooks[j];
    }
    return null;
  }

  function rebuildMergedCatalog() {
    var rawSchool = global.SchoolStorage.getSchoolBooks();
    state.schoolBooks = rawSchool
      .map(function (b) {
        return global.SibiService.normalizeBook(b);
      })
      .filter(Boolean);
    state.allBooks = state.sibiBooks.slice();
  }

  function updateSyncBadge() {
    var pill = els.syncPill;
    var text = els.syncText;
    var footer = els.lastSyncFooter;
    if (!pill || !text) return;

    pill.classList.remove('is-loading', 'is-fallback');
    if (state.syncSource === 'loading') {
      pill.classList.add('is-loading');
      text.textContent = 'Menghubungkan SIBI...';
    } else if (state.syncSource === 'live') {
      text.textContent = 'Terhubung SIBI Live';
      if (footer) footer.textContent = 'Sinkronisasi SIBI Live: ' + formatDateTime(state.syncedAt);
    } else if (state.syncSource === 'cache') {
      text.textContent = 'SIBI Tersinkron (Cache)';
      if (footer) footer.textContent = 'Cache SIBI terakhir: ' + formatDateTime(state.syncedAt);
    } else {
      pill.classList.add('is-fallback');
      text.textContent = 'Mode Cadangan Offline';
      if (footer) footer.textContent = 'Mode Offline: Menampilkan katalog cadangan terkurasi';
    }
  }

  function updateCounts() {
    var mis = 0;
    var smp = 0;
    var lit = 0;
    var sch = state.schoolBooks.length;

    state.allBooks.forEach(function (b) {
      if (b.unit === 'MIS') mis++;
      else if (b.unit === 'SMP') smp++;
      else if (b.unit === 'LITERASI') lit++;
    });

    var bookmarks = global.SchoolStorage.getBookmarks().length;

    els.countAll.textContent = state.allBooks.length;
    els.countMis.textContent = mis;
    els.countSmp.textContent = smp;
    els.countLiterasi.textContent = lit;
    els.countRak.textContent = bookmarks;
    els.countSekolah.textContent = sch;

    els.statMis.textContent = mis;
    els.statSmp.textContent = smp;
    els.statLiterasi.textContent = lit;
    els.statTotal.textContent = state.sibiBooks.length;
  }

  function getTabScopedBooks() {
    var tab = state.activeTab;
    if (tab === 'MIS') {
      return state.allBooks.filter(function (b) { return b.unit === 'MIS'; });
    }
    if (tab === 'SMP') {
      return state.allBooks.filter(function (b) { return b.unit === 'SMP'; });
    }
    if (tab === 'LITERASI') {
      return state.allBooks.filter(function (b) { return b.unit === 'LITERASI'; });
    }
    if (tab === 'SEKOLAH') {
      return state.schoolBooks.slice();
    }
    if (tab === 'RAK') {
      if (state.rackMode === 'history') {
        var hist = global.SchoolStorage.getHistory();
        return hist
          .map(function (h) {
            return getBookById(h.id) || global.SibiService.normalizeBook(h);
          })
          .filter(Boolean);
      }
      var savedIds = global.SchoolStorage.getBookmarks();
      return savedIds
        .map(function (id) { return getBookById(id); })
        .filter(Boolean);
    }
    return state.allBooks.slice();
  }

  function populateDynamicFilterOptions() {
    var scoped = getTabScopedBooks();

    // Kelas options based on active tab
    var currentKelas = state.filters.kelas;
    var kelasOptions = [];
    if (state.activeTab === 'MIS') {
      kelasOptions = ['1', '2', '3', '4', '5', '6'];
    } else if (state.activeTab === 'SMP') {
      kelasOptions = ['7', '8', '9'];
    } else if (state.activeTab === 'LITERASI') {
      kelasOptions = ['A', 'B1', 'B2', 'B3', 'C', 'D'];
    } else {
      kelasOptions = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B1', 'B2', 'B3', 'C', 'D'];
    }

    var kelasHtml = '<option value="">Semua Kelas / Level</option>';
    kelasOptions.forEach(function (k) {
      var label = /^[0-9]+$/.test(k) ? 'Kelas ' + k : 'Jenjang Baca ' + k;
      kelasHtml += '<option value="' + escapeHtml(k) + '">' + escapeHtml(label) + '</option>';
    });
    els.filterKelas.innerHTML = kelasHtml;
    if (kelasOptions.indexOf(currentKelas) !== -1) {
      els.filterKelas.value = currentKelas;
    } else {
      state.filters.kelas = '';
      els.filterKelas.value = '';
    }

    // Mapel options derived from scoped books
    var mapelSet = {};
    scoped.forEach(function (b) {
      if (b.mapel) mapelSet[b.mapel] = true;
    });
    var mapels = Object.keys(mapelSet).sort();
    var currentMapel = state.filters.mapel;
    var mapelHtml = '<option value="">Semua Mata Pelajaran</option>';
    mapels.forEach(function (m) {
      mapelHtml += '<option value="' + escapeHtml(m) + '">' + escapeHtml(m) + '</option>';
    });
    els.filterMapel.innerHTML = mapelHtml;
    if (mapelSet[currentMapel]) {
      els.filterMapel.value = currentMapel;
    } else {
      state.filters.mapel = '';
      els.filterMapel.value = '';
    }
  }

  function applyFiltersAndSort() {
    var base = getTabScopedBooks();
    var q = state.filters.query.trim().toLowerCase();
    var kur = state.filters.kurikulum;
    var kls = state.filters.kelas;
    var per = state.filters.peruntukan;
    var mapel = state.filters.mapel;
    var fmt = state.filters.format;

    var filtered = base.filter(function (b) {
      if (q) {
        var hay = (b.judul + ' ' + b.mapel + ' ' + b.kurikulumLabel + ' ' + b.jenjang + ' kelas ' + b.kelas).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      if (kur && b.jenis_buku !== kur) return false;
      if (kls && b.kelas !== kls) return false;
      if (per && b.peruntukan !== per) return false;
      if (mapel && b.mapel !== mapel) return false;
      if (fmt && b.tipe_file !== fmt) return false;
      return true;
    });

    var sortMode = state.filters.sort;
    if (sortMode === 'title-asc') {
      filtered.sort(function (a, b) { return a.judul.localeCompare(b.judul, 'id'); });
    } else if (sortMode === 'title-desc') {
      filtered.sort(function (a, b) { return b.judul.localeCompare(a.judul, 'id'); });
    } else if (sortMode === 'kelas-asc') {
      filtered.sort(function (a, b) {
        var na = parseInt(a.kelas, 10);
        var nb = parseInt(b.kelas, 10);
        if (!isNaN(na) && !isNaN(nb)) return na - nb || a.judul.localeCompare(b.judul, 'id');
        if (!isNaN(na)) return -1;
        if (!isNaN(nb)) return 1;
        return String(a.kelas).localeCompare(String(b.kelas));
      });
    }

    state.filteredBooks = filtered;
  }

  function renderActiveChips() {
    var chips = [];
    if (state.filters.query) {
      chips.push({ key: 'query', label: 'Cari: "' + state.filters.query + '"' });
    }
    if (state.filters.kurikulum) {
      var kurLabels = {
        kurmer: 'Kurikulum Merdeka',
        k13: 'Kurikulum 2013',
        nonteks: 'Non-Teks',
        kemenag: 'Kemenag / Lokal'
      };
      chips.push({ key: 'kurikulum', label: kurLabels[state.filters.kurikulum] || state.filters.kurikulum });
    }
    if (state.filters.kelas) {
      chips.push({
        key: 'kelas',
        label: /^[0-9]+$/.test(state.filters.kelas) ? 'Kelas ' + state.filters.kelas : 'Level ' + state.filters.kelas
      });
    }
    if (state.filters.peruntukan) {
      chips.push({ key: 'peruntukan', label: state.filters.peruntukan === 'guru' ? 'Buku Guru' : 'Buku Siswa' });
    }
    if (state.filters.mapel) {
      chips.push({ key: 'mapel', label: state.filters.mapel });
    }
    if (state.filters.format) {
      chips.push({ key: 'format', label: 'Format: ' + state.filters.format.toUpperCase() });
    }

    els.activeChips.innerHTML = chips
      .map(function (c) {
        return (
          '<span class="active-chip">' +
          escapeHtml(c.label) +
          ' <button type="button" data-clear-filter="' +
          escapeHtml(c.key) +
          '" aria-label="Hapus filter">&times;</button></span>'
        );
      })
      .join('');
  }

  function renderSkeletons() {
    var cards = [];
    for (var i = 0; i < 8; i++) {
      cards.push(
        '<div class="skeleton-card">' +
          '<div class="skeleton-box" style="aspect-ratio:3/4;"></div>' +
          '<div style="padding:14px;display:flex;flex-direction:column;gap:10px;">' +
            '<div class="skeleton-box" style="height:14px;width:60%;border-radius:6px;"></div>' +
            '<div class="skeleton-box" style="height:18px;width:95%;border-radius:6px;"></div>' +
            '<div class="skeleton-box" style="height:32px;width:100%;border-radius:8px;margin-top:6px;"></div>' +
          '</div>' +
        '</div>'
      );
    }
    els.booksContainer.className = 'books-grid';
    els.booksContainer.innerHTML = cards.join('');
    els.paginationContainer.innerHTML = '';
  }

  function buildCoverMarkup(book) {
    var unitLabel = book.unit === 'MIS' ? 'MIS Jihadiyah' : book.unit === 'SMP' ? 'SMP Jihadiyah' : 'Literasi';
    var kelasText = book.kelas
      ? (/^[0-9]+$/.test(book.kelas) ? 'Kelas ' + book.kelas : 'Jenjang ' + book.kelas)
      : book.jenjang;
    var fallbackHtml =
      '<div class="book-cover-fallback">' +
        '<div class="cover-fb-top">' + escapeHtml(unitLabel) + ' • ' + escapeHtml(kelasText) + '</div>' +
        '<div class="cover-fb-title">' + escapeHtml(book.judul) + '</div>' +
        '<div class="cover-fb-foot">' + escapeHtml(book.kurikulumLabel) + '</div>' +
      '</div>';

    var imgUrl = safeUrl(book.image);
    if (!imgUrl) return fallbackHtml;

    return (
      '<img class="book-cover-img" src="' +
      escapeHtml(imgUrl) +
      '" alt="Sampul ' +
      escapeHtml(book.judul) +
      '" loading="lazy" data-cover-fallback="1" />' +
      '<div class="book-cover-fallback" style="display:none;">' +
        '<div class="cover-fb-top">' + escapeHtml(unitLabel) + ' • ' + escapeHtml(kelasText) + '</div>' +
        '<div class="cover-fb-title">' + escapeHtml(book.judul) + '</div>' +
        '<div class="cover-fb-foot">' + escapeHtml(book.kurikulumLabel) + '</div>' +
      '</div>'
    );
  }

  function renderBooks() {
    applyFiltersAndSort();
    renderActiveChips();

    var total = state.filteredBooks.length;
    var totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;

    var startIdx = (state.page - 1) * PAGE_SIZE;
    var pageItems = state.filteredBooks.slice(startIdx, startIdx + PAGE_SIZE);

    if (total === 0) {
      els.resultSummary.innerHTML = 'Menampilkan <strong>0</strong> buku';
      els.booksContainer.className = 'books-grid';
      var emptyMsg =
        state.activeTab === 'RAK'
          ? state.rackMode === 'history'
            ? 'Belum ada riwayat baca. Buka buku apa saja untuk mencatat riwayat.'
            : 'Rak Saya masih kosong. Tekan ikon simpan pada buku untuk menambahkannya.'
          : 'Tidak ada buku yang cocok dengan kata kunci atau filter yang dipilih.';
      els.booksContainer.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1;">' +
          '<h3>Belum Ada Buku Ditampilkan</h3>' +
          '<p>' + escapeHtml(emptyMsg) + '</p>' +
          '<button class="btn btn-primary" type="button" id="btnEmptyReset">Tampilkan Semua Buku</button>' +
        '</div>';
      els.paginationContainer.innerHTML = '';
      var emptyBtn = $('btnEmptyReset');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', resetAllFilters);
      }
      return;
    }

    var endIdx = Math.min(startIdx + pageItems.length, total);
    els.resultSummary.innerHTML =
      'Menampilkan <strong>' + (startIdx + 1) + '–' + endIdx + '</strong> dari <strong>' + total + '</strong> buku';

    els.booksContainer.className = 'books-grid' + (state.viewMode === 'list' ? ' is-list' : '');

    var html = pageItems
      .map(function (b) {
        var saved = global.SchoolStorage.isBookmarked(b.id);
        var unitBadgeClass =
          b.source === 'sekolah'
            ? 'badge-sekolah'
            : b.unit === 'MIS'
            ? 'badge-mis'
            : b.unit === 'SMP'
            ? 'badge-smp'
            : 'badge-literasi';
        var unitBadgeText =
          b.source === 'sekolah'
            ? b.unit + ' • Sekolah'
            : b.unit === 'MIS'
            ? 'MIS (SD/MI)'
            : b.unit === 'SMP'
            ? 'SMP (SMP/MTs)'
            : 'Literasi';
        var kelasPill = b.kelas
          ? (/^[0-9]+$/.test(b.kelas) ? 'Kelas ' + b.kelas : 'Jenjang ' + b.kelas)
          : b.jenjang;
        var formatBadge = b.tipe_file === 'audio' ? 'AUDIO' : b.tipe_file === 'interactive' ? 'INTERAKTIF' : 'PDF';

        var schoolEditBtns =
          state.activeTab === 'SEKOLAH' && b.source === 'sekolah'
            ? '<button class="btn btn-sm" type="button" data-edit-school="' + escapeHtml(b.id) + '" title="Ubah buku">Ubah</button>' +
              '<button class="btn btn-sm btn-danger" type="button" data-del-school="' + escapeHtml(b.id) + '" title="Hapus buku">Hapus</button>'
            : '';

        return (
          '<article class="book-card">' +
            '<div class="book-cover-wrap" data-open-detail="' + escapeHtml(b.id) + '">' +
              buildCoverMarkup(b) +
              '<div class="cover-badges">' +
                '<span class="badge ' + unitBadgeClass + '">' + escapeHtml(unitBadgeText) + '</span>' +
                '<span class="badge badge-format">' + escapeHtml(formatBadge) + '</span>' +
              '</div>' +
              '<button class="bookmark-fab ' + (saved ? 'saved' : '') + '" type="button" data-toggle-bookmark="' + escapeHtml(b.id) + '" title="' + (saved ? 'Hapus dari Rak Saya' : 'Simpan ke Rak Saya') + '" aria-label="Simpan buku">' +
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="' + (saved ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>' +
              '</button>' +
            '</div>' +
            '<div class="book-body">' +
              '<div class="book-meta-tags">' +
                '<span class="meta-pill">' + escapeHtml(kelasPill) + '</span>' +
                '<span class="meta-pill">' + escapeHtml(b.kurikulumLabel) + '</span>' +
                (b.peruntukan === 'guru' ? '<span class="meta-pill guru">Panduan Guru</span>' : '') +
              '</div>' +
              '<h3 class="book-title" data-open-detail="' + escapeHtml(b.id) + '">' + escapeHtml(b.judul) + '</h3>' +
              '<div class="book-subject">' + escapeHtml(b.mapel) + '</div>' +
              '<div class="book-actions">' +
                '<button class="btn btn-primary btn-sm" type="button" data-open-detail="' + escapeHtml(b.id) + '">Detail &amp; Baca</button>' +
                schoolEditBtns +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');

    els.booksContainer.innerHTML = html;

    // Attach cover fallback error handler cleanly without inline JS
    var imgs = els.booksContainer.querySelectorAll('img[data-cover-fallback="1"]');
    imgs.forEach(function (img) {
      img.addEventListener('error', function () {
        img.style.display = 'none';
        if (img.nextElementSibling) {
          img.nextElementSibling.style.display = 'flex';
        }
      });
    });

    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    if (totalPages <= 1) {
      els.paginationContainer.innerHTML = '';
      return;
    }

    var current = state.page;
    var pages = [];
    pages.push(1);
    for (var p = Math.max(2, current - 2); p <= Math.min(totalPages - 1, current + 2); p++) {
      pages.push(p);
    }
    if (totalPages > 1) pages.push(totalPages);

    var uniquePages = [];
    pages.forEach(function (num) {
      if (uniquePages.indexOf(num) === -1) uniquePages.push(num);
    });

    var html = '<button class="page-btn" type="button" data-page="' + (current - 1) + '"' + (current <= 1 ? ' disabled' : '') + '>&lsaquo; Sebelumnya</button>';
    var prev = 0;
    uniquePages.forEach(function (num) {
      if (prev && num - prev > 1) {
        html += '<span style="padding:0 4px;color:var(--text-muted);">...</span>';
      }
      html += '<button class="page-btn ' + (num === current ? 'active' : '') + '" type="button" data-page="' + num + '">' + num + '</button>';
      prev = num;
    });
    html += '<button class="page-btn" type="button" data-page="' + (current + 1) + '"' + (current >= totalPages ? ' disabled' : '') + '>Berikutnya &rsaquo;</button>';

    els.paginationContainer.innerHTML = html;
  }

  function switchTab(tab) {
    state.activeTab = tab;
    state.page = 1;

    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
    });

    els.schoolToolbar.hidden = tab !== 'SEKOLAH';
    els.rackSubtabs.hidden = tab !== 'RAK';

    populateDynamicFilterOptions();
    renderBooks();
  }

  function resetAllFilters() {
    state.filters.query = '';
    state.filters.kurikulum = '';
    state.filters.kelas = '';
    state.filters.peruntukan = '';
    state.filters.mapel = '';
    state.filters.format = '';
    state.filters.sort = 'default';
    state.page = 1;

    els.searchInput.value = '';
    els.btnClearSearch.hidden = true;
    els.filterKurikulum.value = '';
    els.filterPeruntukan.value = '';
    els.filterFormat.value = '';
    els.sortSelect.value = 'default';

    if (state.activeTab === 'RAK' || state.activeTab === 'SEKOLAH') {
      switchTab('ALL');
    } else {
      populateDynamicFilterOptions();
      renderBooks();
    }
  }

  function openReaderModal(title, url) {
    var safe = safeUrl(url);
    if (!safe) {
      showToast('Tautan berkas buku tidak tersedia.', true);
      return;
    }
    els.readerModalTitle.textContent = title || 'Pembaca Buku Digital';
    els.readerOpenTab.href = safe;
    els.readerDownload.href = safe;
    els.readerFrame.src = safe;
    els.readerModal.hidden = false;
  }

  function closeReaderModal() {
    els.readerModal.hidden = true;
    els.readerFrame.src = 'about:blank';
  }

  async function openDetailModal(bookId) {
    var book = getBookById(bookId);
    if (!book) return;

    els.detailModalTitle.textContent = book.judul;
    els.detailModalBody.innerHTML =
      '<div style="padding:32px;text-align:center;color:var(--text-secondary);">Memuat metadata resmi dari SIBI Kemendikdasmen...</div>';
    els.detailModal.hidden = false;

    var res = await global.SibiService.fetchBookDetail(book);
    var d = res.detail;
    var saved = global.SchoolStorage.isBookmarked(book.id);
    var attachUrl = safeUrl(d.attachment);
    var sibiPortalUrl = safeUrl(d.sibiUrl);
    var isPdf = attachUrl && (d.type === 'pdf' || d.type === 'audio' || /\.pdf(\?|$)/i.test(attachUrl));
    var isInteractive = attachUrl && d.type === 'interactive';

    var coverHtml = safeUrl(d.image || book.image)
      ? '<img src="' + escapeHtml(safeUrl(d.image || book.image)) + '" alt="Sampul ' + escapeHtml(d.title) + '" />'
      : buildCoverMarkup(book);

    var audioHtml = '';
    if (d.audioAttachments && d.audioAttachments.length > 0) {
      audioHtml =
        '<div class="audio-box"><h4>Bab Buku Audio SIBI (' + d.audioAttachments.length + ' berkas)</h4>' +
        d.audioAttachments
          .slice(0, 8)
          .map(function (aud, idx) {
            var audioSrc = safeUrl(aud.attachment || aud.url || aud.file);
            var audioTitle = aud.title || aud.name || 'Bagian ' + (idx + 1);
            if (!audioSrc) return '';
            return (
              '<div class="audio-item">' +
                '<div class="audio-item-title">' + escapeHtml(audioTitle) + '</div>' +
                '<audio controls preload="none" src="' + escapeHtml(audioSrc) + '"></audio>' +
              '</div>'
            );
          })
          .join('') +
        '</div>';
    }

    var readBtnHtml = '';
    if (isPdf) {
      readBtnHtml =
        '<button class="btn btn-primary" type="button" id="modalBtnReadPdf">Baca Online (PDF)</button>' +
        '<a class="btn btn-gold" href="' + escapeHtml(attachUrl) + '" target="_blank" rel="noopener noreferrer" download id="modalBtnDownload">Unduh PDF Resmi</a>';
    } else if (isInteractive || attachUrl) {
      readBtnHtml =
        '<a class="btn btn-primary" href="' + escapeHtml(attachUrl) + '" target="_blank" rel="noopener noreferrer" id="modalBtnOpenExternal">Buka Buku / Portal</a>';
    }

    var sibiLinkHtml =
      book.source === 'sibi' && sibiPortalUrl
        ? '<a class="btn" href="' + escapeHtml(sibiPortalUrl) + '" target="_blank" rel="noopener noreferrer">Halaman Resmi SIBI</a>'
        : '';

    els.detailModalBody.innerHTML =
      '<div class="detail-layout">' +
        '<div>' +
          '<div class="detail-cover">' + coverHtml + '</div>' +
          '<div class="detail-actions">' +
            readBtnHtml +
            sibiLinkHtml +
            '<button class="btn" type="button" id="modalBtnBookmark">' +
              (saved ? 'Tersimpan di Rak Saya' : 'Simpan ke Rak Saya') +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="book-meta-tags">' +
            '<span class="meta-pill">' + escapeHtml(book.unit === 'MIS' ? 'MIS Jihadiyah (SD/MI)' : book.unit === 'SMP' ? 'SMP Jihadiyah (SMP/MTs)' : 'Literasi') + '</span>' +
            '<span class="meta-pill">' + escapeHtml(book.kurikulumLabel) + '</span>' +
            '<span class="meta-pill">' + escapeHtml(book.mapel) + '</span>' +
          '</div>' +
          '<h3 class="detail-heading">' + escapeHtml(d.title) + '</h3>' +
          (d.description ? '<p class="detail-desc">' + escapeHtml(d.description) + '</p>' : '') +
          '<table class="meta-table">' +
            '<tr><th>Kelas / Jenjang</th><td>' + escapeHtml(d.classNum ? 'Kelas ' + d.classNum + ' (' + d.level + ')' : d.level || '-') + '</td></tr>' +
            '<tr><th>Peruntukan</th><td>' + escapeHtml(book.peruntukan === 'guru' ? 'Buku Panduan Guru' : 'Buku Siswa') + '</td></tr>' +
            '<tr><th>Penulis</th><td>' + escapeHtml(d.writer) + '</td></tr>' +
            '<tr><th>Penerbit</th><td>' + escapeHtml(d.publisher) + '</td></tr>' +
            '<tr><th>ISBN / Kode</th><td>' + escapeHtml(d.isbn) + '</td></tr>' +
            '<tr><th>Tahun Terbit</th><td>' + escapeHtml(d.publishedYear) + '</td></tr>' +
            (d.hetZona2 ? '<tr><th>HET Zona 2 (Sumsel)</th><td>' + escapeHtml(formatRupiah(d.hetZona2)) + ' (Versi digital gratis)</td></tr>' : '') +
            (d.totalRead || d.totalDownload
              ? '<tr><th>Statistik SIBI</th><td>' + d.totalRead.toLocaleString('id-ID') + ' dibaca • ' + d.totalDownload.toLocaleString('id-ID') + ' diunduh</td></tr>'
              : '') +
          '</table>' +
          audioHtml +
          '<div class="share-row">' +
            '<button class="btn btn-sm" type="button" id="modalBtnShareWa">Bagikan ke WhatsApp</button>' +
            '<button class="btn btn-sm" type="button" id="modalBtnCopyLink">Salin Tautan</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var btnReadPdf = $('modalBtnReadPdf');
    if (btnReadPdf) {
      btnReadPdf.addEventListener('click', function () {
        global.SchoolStorage.recordHistory(book);
        openReaderModal(d.title, attachUrl);
      });
    }

    var btnDownload = $('modalBtnDownload');
    if (btnDownload) {
      btnDownload.addEventListener('click', function () {
        global.SchoolStorage.recordHistory(book);
      });
    }

    var btnOpenExt = $('modalBtnOpenExternal');
    if (btnOpenExt) {
      btnOpenExt.addEventListener('click', function () {
        global.SchoolStorage.recordHistory(book);
      });
    }

    var btnBm = $('modalBtnBookmark');
    if (btnBm) {
      btnBm.addEventListener('click', function () {
        var r = global.SchoolStorage.toggleBookmark(book.id);
        btnBm.textContent = r.added ? 'Tersimpan di Rak Saya' : 'Simpan ke Rak Saya';
        updateCounts();
        renderBooks();
        showToast(r.added ? 'Disimpan ke Rak Saya' : 'Dihapus dari Rak Saya');
      });
    }

    var btnWa = $('modalBtnShareWa');
    if (btnWa) {
      btnWa.addEventListener('click', function () {
        var shareTarget = attachUrl || sibiPortalUrl || global.location.href;
        var msg =
          '*Katalog Buku Digital MIS & SMP Jihadiyah Palembang*\n' +
          'Judul: ' + d.title + '\n' +
          'Jenjang: ' + (book.unit === 'MIS' ? 'MIS Jihadiyah' : book.unit === 'SMP' ? 'SMP Jihadiyah' : 'Literasi') +
          (book.kelas ? ' (Kelas ' + book.kelas + ')' : '') + '\n' +
          'Akses resmi SIBI: ' + shareTarget;
        global.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
      });
    }

    var btnCopy = $('modalBtnCopyLink');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var shareTarget = sibiPortalUrl || attachUrl || global.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareTarget).then(function () {
            showToast('Tautan buku berhasil disalin');
          });
        } else {
          showToast('Tautan: ' + shareTarget);
        }
      });
    }
  }

  function closeDetailModal() {
    els.detailModal.hidden = true;
    els.detailModalBody.innerHTML = '';
  }

  function openSchoolFormModal(existingId) {
    els.schoolBookForm.reset();
    if (existingId) {
      var target = state.schoolBooks.filter(function (b) { return String(b.id) === String(existingId); })[0];
      if (!target) return;
      els.schoolFormTitle.textContent = 'Ubah Buku Koleksi Sekolah';
      $('sbId').value = target.id;
      $('sbJudul').value = target.judul;
      $('sbUnit').value = target.unit === 'SMP' ? 'SMP' : 'MIS';
      $('sbKelas').value = target.kelas || '';
      $('sbMapel').value = target.mapel || '';
      $('sbPeruntukan').value = target.peruntukan || 'siswa';
      $('sbWriter').value = target.writer || '';
      $('sbYear').value = target.published_year || '';
      $('sbAttachment').value = target.attachment || '';
      $('sbImage').value = target.image || '';
      $('sbDescription').value = target.description || '';
    } else {
      els.schoolFormTitle.textContent = 'Tambah Buku / Modul Sekolah';
      $('sbId').value = '';
      $('sbYear').value = String(new Date().getFullYear());
    }
    els.schoolFormModal.hidden = false;
  }

  function closeSchoolFormModal() {
    els.schoolFormModal.hidden = true;
  }

  async function loadCatalog(forceRefresh) {
    state.syncSource = 'loading';
    updateSyncBadge();
    renderSkeletons();

    var result = await global.SibiService.fetchCatalog({ forceRefresh: !!forceRefresh });
    state.sibiBooks = result.books || [];
    state.syncSource = result.source;
    state.syncedAt = result.syncedAt;

    rebuildMergedCatalog();
    updateSyncBadge();
    updateCounts();
    populateDynamicFilterOptions();
    renderBooks();

    if (forceRefresh) {
      if (result.source === 'live') {
        showToast('Katalog SIBI berhasil disinkronkan (' + state.sibiBooks.length + ' buku relevan).');
      } else {
        showToast('Gagal menghubungi SIBI, menggunakan data cadangan.', true);
      }
    }
  }

  function bindEvents() {
    els.btnTheme.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = global.SchoolStorage.setTheme(current === 'dark' ? 'light' : 'dark');
      applyTheme(next);
    });

    els.btnSyncSibi.addEventListener('click', function () {
      loadCatalog(true);
    });

    document.querySelectorAll('.nav-tab').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        switchTab(tabBtn.getAttribute('data-tab'));
      });
    });

    els.searchInput.addEventListener('input', function () {
      var val = els.searchInput.value;
      els.btnClearSearch.hidden = !val;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        state.filters.query = val;
        state.page = 1;
        renderBooks();
      }, 180);
    });

    els.btnClearSearch.addEventListener('click', function () {
      els.searchInput.value = '';
      els.btnClearSearch.hidden = true;
      state.filters.query = '';
      state.page = 1;
      renderBooks();
      els.searchInput.focus();
    });

    document.querySelectorAll('.quick-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var q = chip.getAttribute('data-quick');
        els.searchInput.value = q;
        els.btnClearSearch.hidden = false;
        state.filters.query = q;
        state.page = 1;
        renderBooks();
        els.catalogAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    els.filterKurikulum.addEventListener('change', function () {
      state.filters.kurikulum = els.filterKurikulum.value;
      state.page = 1;
      renderBooks();
    });

    els.filterKelas.addEventListener('change', function () {
      state.filters.kelas = els.filterKelas.value;
      state.page = 1;
      renderBooks();
    });

    els.filterPeruntukan.addEventListener('change', function () {
      state.filters.peruntukan = els.filterPeruntukan.value;
      state.page = 1;
      renderBooks();
    });

    els.filterMapel.addEventListener('change', function () {
      state.filters.mapel = els.filterMapel.value;
      state.page = 1;
      renderBooks();
    });

    els.filterFormat.addEventListener('change', function () {
      state.filters.format = els.filterFormat.value;
      state.page = 1;
      renderBooks();
    });

    els.sortSelect.addEventListener('change', function () {
      state.filters.sort = els.sortSelect.value;
      state.page = 1;
      renderBooks();
    });

    els.btnResetFilters.addEventListener('click', resetAllFilters);

    els.activeChips.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-clear-filter]');
      if (!btn) return;
      var key = btn.getAttribute('data-clear-filter');
      state.filters[key] = '';
      if (key === 'query') {
        els.searchInput.value = '';
        els.btnClearSearch.hidden = true;
      } else if (key === 'kurikulum') els.filterKurikulum.value = '';
      else if (key === 'kelas') els.filterKelas.value = '';
      else if (key === 'peruntukan') els.filterPeruntukan.value = '';
      else if (key === 'mapel') els.filterMapel.value = '';
      else if (key === 'format') els.filterFormat.value = '';
      state.page = 1;
      renderBooks();
    });

    els.btnViewGrid.addEventListener('click', function () {
      state.viewMode = 'grid';
      els.btnViewGrid.classList.add('active');
      els.btnViewList.classList.remove('active');
      renderBooks();
    });

    els.btnViewList.addEventListener('click', function () {
      state.viewMode = 'list';
      els.btnViewList.classList.add('active');
      els.btnViewGrid.classList.remove('active');
      renderBooks();
    });

    els.booksContainer.addEventListener('click', function (e) {
      var bmBtn = e.target.closest('[data-toggle-bookmark]');
      if (bmBtn) {
        e.stopPropagation();
        var id = bmBtn.getAttribute('data-toggle-bookmark');
        var res = global.SchoolStorage.toggleBookmark(id);
        updateCounts();
        renderBooks();
        showToast(res.added ? 'Disimpan ke Rak Saya' : 'Dihapus dari Rak Saya');
        return;
      }

      var editBtn = e.target.closest('[data-edit-school]');
      if (editBtn) {
        e.stopPropagation();
        openSchoolFormModal(editBtn.getAttribute('data-edit-school'));
        return;
      }

      var delBtn = e.target.closest('[data-del-school]');
      if (delBtn) {
        e.stopPropagation();
        var delId = delBtn.getAttribute('data-del-school');
        if (global.confirm('Hapus buku ini dari Koleksi Sekolah?')) {
          global.SchoolStorage.deleteSchoolBook(delId);
          rebuildMergedCatalog();
          updateCounts();
          populateDynamicFilterOptions();
          renderBooks();
          showToast('Buku dihapus dari Koleksi Sekolah');
        }
        return;
      }

      var detailTrigger = e.target.closest('[data-open-detail]');
      if (detailTrigger) {
        openDetailModal(detailTrigger.getAttribute('data-open-detail'));
      }
    });

    els.paginationContainer.addEventListener('click', function (e) {
      var pageBtn = e.target.closest('[data-page]');
      if (!pageBtn || pageBtn.disabled) return;
      var targetPage = parseInt(pageBtn.getAttribute('data-page'), 10);
      if (!isNaN(targetPage) && targetPage >= 1) {
        state.page = targetPage;
        renderBooks();
        els.catalogAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Rack subtabs
    els.btnRackBookmarks.addEventListener('click', function () {
      state.rackMode = 'bookmarks';
      state.page = 1;
      els.btnRackBookmarks.classList.add('btn-primary');
      els.btnRackHistory.classList.remove('btn-primary');
      els.btnClearHistory.hidden = true;
      renderBooks();
    });

    els.btnRackHistory.addEventListener('click', function () {
      state.rackMode = 'history';
      state.page = 1;
      els.btnRackHistory.classList.add('btn-primary');
      els.btnRackBookmarks.classList.remove('btn-primary');
      els.btnClearHistory.hidden = false;
      renderBooks();
    });

    els.btnClearHistory.addEventListener('click', function () {
      global.SchoolStorage.clearHistory();
      renderBooks();
      showToast('Riwayat baca dibersihkan');
    });

    // School collection actions
    els.btnAddSchoolBook.addEventListener('click', function () {
      openSchoolFormModal(null);
    });

    els.schoolBookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var payload = {
        id: $('sbId').value || undefined,
        judul: $('sbJudul').value,
        unit: $('sbUnit').value,
        kelas: $('sbKelas').value,
        mapel: $('sbMapel').value || 'PAI & Bahasa Arab',
        peruntukan: $('sbPeruntukan').value,
        jenis_buku: 'kemenag',
        tipe_file: /\.pdf(\?|$)/i.test($('sbAttachment').value) ? 'pdf' : 'interactive',
        writer: $('sbWriter').value,
        published_year: $('sbYear').value,
        attachment: $('sbAttachment').value,
        image: $('sbImage').value,
        description: $('sbDescription').value
      };
      global.SchoolStorage.saveSchoolBook(payload);
      closeSchoolFormModal();
      rebuildMergedCatalog();
      updateCounts();
      populateDynamicFilterOptions();
      renderBooks();
      showToast('Buku berhasil disimpan ke Koleksi Sekolah');
    });

    els.btnExportSchool.addEventListener('click', function () {
      var json = global.SchoolStorage.exportSchoolBooksJSON();
      var blob = new Blob([json], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'koleksi-buku-jihadiyah-palembang.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Koleksi Sekolah berhasil diekspor ke JSON');
    });

    els.importSchoolFile.addEventListener('change', function () {
      var file = els.importSchoolFile.files && els.importSchoolFile.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var res = global.SchoolStorage.importSchoolBooksJSON(String(reader.result || ''));
          rebuildMergedCatalog();
          updateCounts();
          populateDynamicFilterOptions();
          renderBooks();
          showToast('Berhasil mengimpor ' + res.count + ' buku ke Koleksi Sekolah');
        } catch (err) {
          showToast('Gagal mengimpor JSON: ' + err.message, true);
        }
        els.importSchoolFile.value = '';
      };
      reader.readAsText(file);
    });

    // Modals close
    els.closeDetailModal.addEventListener('click', closeDetailModal);
    els.detailModal.addEventListener('click', function (e) {
      if (e.target === els.detailModal) closeDetailModal();
    });

    els.closeReaderModal.addEventListener('click', closeReaderModal);
    els.readerModal.addEventListener('click', function (e) {
      if (e.target === els.readerModal) closeReaderModal();
    });

    els.closeSchoolFormModal.addEventListener('click', closeSchoolFormModal);
    els.btnCancelSchoolForm.addEventListener('click', closeSchoolFormModal);
    els.schoolFormModal.addEventListener('click', function (e) {
      if (e.target === els.schoolFormModal) closeSchoolFormModal();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!els.readerModal.hidden) closeReaderModal();
        else if (!els.schoolFormModal.hidden) closeSchoolFormModal();
        else if (!els.detailModal.hidden) closeDetailModal();
        return;
      }
      if (e.key === '/') {
        var tag = document.activeElement && document.activeElement.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          e.preventDefault();
          els.searchInput.focus();
        }
      }
    });
  }

  function cacheDom() {
    els.syncPill = $('syncPill');
    els.syncText = $('syncText');
    els.btnSyncSibi = $('btnSyncSibi');
    els.btnTheme = $('btnTheme');
    els.iconMoon = $('iconMoon');
    els.iconSun = $('iconSun');

    els.countAll = $('countAll');
    els.countMis = $('countMis');
    els.countSmp = $('countSmp');
    els.countLiterasi = $('countLiterasi');
    els.countRak = $('countRak');
    els.countSekolah = $('countSekolah');

    els.statMis = $('statMis');
    els.statSmp = $('statSmp');
    els.statLiterasi = $('statLiterasi');
    els.statTotal = $('statTotal');

    els.searchInput = $('searchInput');
    els.btnClearSearch = $('btnClearSearch');
    els.catalogAnchor = $('catalogAnchor');

    els.schoolToolbar = $('schoolToolbar');
    els.btnAddSchoolBook = $('btnAddSchoolBook');
    els.btnExportSchool = $('btnExportSchool');
    els.importSchoolFile = $('importSchoolFile');

    els.rackSubtabs = $('rackSubtabs');
    els.btnRackBookmarks = $('btnRackBookmarks');
    els.btnRackHistory = $('btnRackHistory');
    els.btnClearHistory = $('btnClearHistory');

    els.filterKurikulum = $('filterKurikulum');
    els.filterKelas = $('filterKelas');
    els.filterPeruntukan = $('filterPeruntukan');
    els.filterMapel = $('filterMapel');
    els.filterFormat = $('filterFormat');
    els.btnResetFilters = $('btnResetFilters');
    els.resultSummary = $('resultSummary');
    els.sortSelect = $('sortSelect');
    els.btnViewGrid = $('btnViewGrid');
    els.btnViewList = $('btnViewList');
    els.activeChips = $('activeChips');

    els.booksContainer = $('booksContainer');
    els.paginationContainer = $('paginationContainer');
    els.lastSyncFooter = $('lastSyncFooter');

    els.detailModal = $('detailModal');
    els.detailModalTitle = $('detailModalTitle');
    els.detailModalBody = $('detailModalBody');
    els.closeDetailModal = $('closeDetailModal');

    els.readerModal = $('readerModal');
    els.readerModalTitle = $('readerModalTitle');
    els.readerOpenTab = $('readerOpenTab');
    els.readerDownload = $('readerDownload');
    els.readerFrame = $('readerFrame');
    els.closeReaderModal = $('closeReaderModal');

    els.schoolFormModal = $('schoolFormModal');
    els.schoolFormTitle = $('schoolFormTitle');
    els.schoolBookForm = $('schoolBookForm');
    els.closeSchoolFormModal = $('closeSchoolFormModal');
    els.btnCancelSchoolForm = $('btnCancelSchoolForm');

    els.toastContainer = $('toastContainer');
  }

  document.addEventListener('DOMContentLoaded', function () {
    cacheDom();
    applyTheme(global.SchoolStorage.getTheme());
    bindEvents();
    loadCatalog(false);
  });
})(typeof window !== 'undefined' ? window : globalThis);
