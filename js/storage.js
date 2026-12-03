(function (global) {
  'use strict';

  var KEYS = {
    BOOKMARKS: 'jihadiyah_bookmarks_v1',
    HISTORY: 'jihadiyah_history_v1',
    SCHOOL_BOOKS: 'jihadiyah_school_books_v1',
    SCHOOL_INIT: 'jihadiyah_school_books_init_v1',
    THEME: 'jihadiyah_theme_v1'
  };

  var MAX_HISTORY = 30;

  function safeGet(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getBookmarks() {
    var list = safeGet(KEYS.BOOKMARKS, []);
    return Array.isArray(list) ? list.map(String) : [];
  }

  function isBookmarked(bookId) {
    var id = String(bookId);
    return getBookmarks().indexOf(id) !== -1;
  }

  function toggleBookmark(bookId) {
    var id = String(bookId);
    var list = getBookmarks();
    var idx = list.indexOf(id);
    var added = false;
    if (idx === -1) {
      list.unshift(id);
      added = true;
    } else {
      list.splice(idx, 1);
      added = false;
    }
    safeSet(KEYS.BOOKMARKS, list);
    return { added: added, bookmarks: list };
  }

  function getHistory() {
    var list = safeGet(KEYS.HISTORY, []);
    return Array.isArray(list) ? list : [];
  }

  function recordHistory(bookSummary) {
    if (!bookSummary || !bookSummary.id) return getHistory();
    var id = String(bookSummary.id);
    var list = getHistory().filter(function (item) {
      return String(item.id) !== id;
    });
    list.unshift({
      id: id,
      judul: String(bookSummary.judul || ''),
      unit: String(bookSummary.unit || ''),
      kelas: String(bookSummary.kelas || ''),
      mapel: String(bookSummary.mapel || ''),
      kurikulumLabel: String(bookSummary.kurikulumLabel || ''),
      image: String(bookSummary.image || ''),
      source: String(bookSummary.source || 'sibi'),
      openedAt: new Date().toISOString()
    });
    if (list.length > MAX_HISTORY) {
      list = list.slice(0, MAX_HISTORY);
    }
    safeSet(KEYS.HISTORY, list);
    return list;
  }

  function clearHistory() {
    safeSet(KEYS.HISTORY, []);
    return [];
  }

  var LEGACY_SEEDED_IDS = [
    'sch-kemenag-qh-mi',
    'sch-kemenag-akidah-mi',
    'sch-kemenag-fikih-mi',
    'sch-kemenag-ski-mi',
    'sch-kemenag-arab-mi',
    'sch-smp-tahfidz'
  ];

  function getDefaultSchoolBooks() {
    var defaults = global.SCHOOL_DEFAULT_BOOKS;
    return Array.isArray(defaults) ? JSON.parse(JSON.stringify(defaults)) : [];
  }

  function getSchoolBooks() {
    var initialized = null;
    try {
      initialized = global.localStorage.getItem(KEYS.SCHOOL_INIT);
    } catch (e) {
      initialized = null;
    }
    if (!initialized) {
      var seeded = getDefaultSchoolBooks();
      safeSet(KEYS.SCHOOL_BOOKS, seeded);
      try {
        global.localStorage.setItem(KEYS.SCHOOL_INIT, '1');
      } catch (e) {
        // Ignore storage quota / privacy mode errors
      }
      return seeded;
    }
    var list = safeGet(KEYS.SCHOOL_BOOKS, []);
    if (!Array.isArray(list)) return [];
    var cleaned = list.filter(function (item) {
      return item && LEGACY_SEEDED_IDS.indexOf(String(item.id)) === -1;
    });
    if (cleaned.length !== list.length) {
      safeSet(KEYS.SCHOOL_BOOKS, cleaned);
    }
    return cleaned;
  }

  function saveSchoolBook(book) {
    var list = getSchoolBooks();
    var now = new Date().toISOString();
    var id = book.id ? String(book.id) : 'sch-' + Date.now();
    var record = {
      id: id,
      judul: String(book.judul || '').trim(),
      unit: String(book.unit || 'MIS').toUpperCase(),
      kelas: String(book.kelas || '').trim(),
      mapel: String(book.mapel || 'PAI & Bahasa Arab').trim(),
      peruntukan: book.peruntukan === 'guru' ? 'guru' : 'siswa',
      jenis_buku: String(book.jenis_buku || 'kemenag'),
      tipe_file: String(book.tipe_file || 'pdf'),
      writer: String(book.writer || 'Tim Penyusun').trim(),
      publisher: String(book.publisher || 'MIS & SMP Jihadiyah Palembang').trim(),
      published_year: String(book.published_year || new Date().getFullYear()),
      isbn: String(book.isbn || '').trim(),
      attachment: String(book.attachment || '').trim(),
      image: String(book.image || '').trim(),
      description: String(book.description || '').trim(),
      source: 'sekolah',
      updatedAt: now
    };

    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === id) {
        idx = i;
        break;
      }
    }
    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.unshift(record);
    }
    safeSet(KEYS.SCHOOL_BOOKS, list);
    try {
      global.localStorage.setItem(KEYS.SCHOOL_INIT, '1');
    } catch (e) {
      // Ignore
    }
    return { saved: record, list: list };
  }

  function deleteSchoolBook(id) {
    var target = String(id);
    var list = getSchoolBooks().filter(function (item) {
      return String(item.id) !== target;
    });
    safeSet(KEYS.SCHOOL_BOOKS, list);
    return list;
  }

  function exportSchoolBooksJSON() {
    var payload = {
      app: 'Katalog Buku Digital MIS & SMP Jihadiyah Palembang',
      exportedAt: new Date().toISOString(),
      books: getSchoolBooks()
    };
    return JSON.stringify(payload, null, 2);
  }

  function importSchoolBooksJSON(jsonString) {
    var parsed = JSON.parse(jsonString);
    var incoming = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.books) ? parsed.books : null);
    if (!incoming) {
      throw new Error('Format JSON tidak valid. Harus berisi array buku atau properti "books".');
    }
    var current = getSchoolBooks();
    var byId = {};
    current.forEach(function (item) {
      byId[String(item.id)] = item;
    });
    var addedOrUpdated = 0;
    incoming.forEach(function (raw) {
      if (!raw || !raw.judul) return;
      var saved = saveSchoolBook(raw);
      if (saved && saved.saved) {
        addedOrUpdated++;
      }
    });
    return { count: addedOrUpdated, list: getSchoolBooks() };
  }

  function resetSchoolBooks() {
    var seeded = getDefaultSchoolBooks();
    safeSet(KEYS.SCHOOL_BOOKS, seeded);
    try {
      global.localStorage.setItem(KEYS.SCHOOL_INIT, '1');
    } catch (e) {
      // Ignore
    }
    return seeded;
  }

  function getTheme() {
    try {
      var saved = global.localStorage.getItem(KEYS.THEME);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {
      // Ignore
    }
    return 'light';
  }

  function setTheme(theme) {
    var val = theme === 'dark' ? 'dark' : 'light';
    try {
      global.localStorage.setItem(KEYS.THEME, val);
    } catch (e) {
      // Ignore
    }
    return val;
  }

  global.SchoolStorage = {
    getBookmarks: getBookmarks,
    isBookmarked: isBookmarked,
    toggleBookmark: toggleBookmark,
    getHistory: getHistory,
    recordHistory: recordHistory,
    clearHistory: clearHistory,
    getSchoolBooks: getSchoolBooks,
    saveSchoolBook: saveSchoolBook,
    deleteSchoolBook: deleteSchoolBook,
    exportSchoolBooksJSON: exportSchoolBooksJSON,
    importSchoolBooksJSON: importSchoolBooksJSON,
    resetSchoolBooks: resetSchoolBooks,
    getTheme: getTheme,
    setTheme: setTheme
  };
})(typeof window !== 'undefined' ? window : globalThis);
