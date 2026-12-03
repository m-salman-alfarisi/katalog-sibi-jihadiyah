(function (global) {
  'use strict';

  var API_BASE = 'https://api.buku.cloudapp.web.id';
  var SIBI_WEB_BASE = 'https://buku.kemendikdasmen.go.id/katalog/';
  var CACHE_KEY = 'jihadiyah_sibi_catalog_v1';
  var CACHE_TTL_MS = 6 * 60 * 60 * 1000;

  var detailCache = {};

  var ROMAN_TO_NUM = {
    IX: '9',
    VIII: '8',
    VII: '7',
    VI: '6',
    V: '5',
    IV: '4',
    III: '3',
    II: '2',
    I: '1'
  };

  var KURIKULUM_MAP = {
    kurmer: 'Kurikulum Merdeka',
    k13: 'Kurikulum 2013',
    nonteks: 'Buku Nonteks',
    kemenag: 'Kemenag / Lokal'
  };

  function mapUnit(jenjangRaw) {
    var norm = String(jenjangRaw || '').trim().toUpperCase();
    if (norm === 'SD/MI' || norm === 'SD') return 'MIS';
    if (norm === 'SMP/MTS' || norm === 'SMP') return 'SMP';
    if (
      norm === 'A' ||
      norm === 'B1' ||
      norm === 'B2' ||
      norm === 'B3' ||
      norm === 'C' ||
      norm === 'D' ||
      norm === 'D1'
    ) {
      return 'LITERASI';
    }
    return null;
  }

  function parseKelas(judul, unit, jenjangRaw) {
    if (unit === 'LITERASI') {
      var code = String(jenjangRaw || '').trim().toUpperCase();
      return code === 'D1' ? 'D' : code;
    }
    var text = String(judul || '');
    // Match longer Roman numerals first so VII does not match V or I
    var match = text.match(/\b(?:kelas|kls)\s*(IX|VIII|VII|VI|IV|V|III|II|I|9|8|7|6|5|4|3|2|1)\b/i);
    if (!match) {
      // Fallback: match standalone "SD/MI VI" or "SMP VIII"
      match = text.match(/\b(?:SD\/MI|SMP\/MTs|SD|SMP)\s+(IX|VIII|VII|VI|IV|V|III|II|I|9|8|7|6|5|4|3|2|1)\b/i);
    }
    if (!match) return '';
    var token = match[1].toUpperCase();
    return ROMAN_TO_NUM[token] || token;
  }

  function parsePeruntukan(judul, explicit) {
    if (explicit === 'guru' || explicit === 'siswa') return explicit;
    var text = String(judul || '');
    if (/panduan\s+guru|buku\s+guru|\bbg\b/i.test(text)) {
      return 'guru';
    }
    return 'siswa';
  }

  function parseMapel(judul, jenisBuku, explicitMapel) {
    if (explicitMapel) return String(explicitMapel);
    if (jenisBuku === 'nonteks') return 'Literasi & Pengayaan';

    var t = String(judul || '').toLowerCase();
    if (/\bmatematika\b/.test(t)) return 'Matematika';
    if (/bahasa\s+indonesia/.test(t)) return 'Bahasa Indonesia';
    if (/bahasa\s+inggris|english\s+for\s+nusantara|my\s+next\s+words/.test(t)) return 'Bahasa Inggris';
    if (/ilmu\s+pengetahuan\s+alam\s+dan\s+sosial|\bipas\b/.test(t)) return 'IPAS';
    if (/ilmu\s+pengetahuan\s+alam|\bipa\b/.test(t)) return 'IPA';
    if (/ilmu\s+pengetahuan\s+sosial|\bips\b/.test(t)) return 'IPS';
    if (/pendidikan\s+agama\s+islam|\bpai\b|budi\s+pekerti/.test(t)) return 'PAI & Budi Pekerti';
    if (/pendidikan\s+pancasila|\bppkn\b|pancasila\s+dan\s+kewarganegaraan/.test(t)) return 'Pendidikan Pancasila';
    if (/jasmani|\bpjok\b|olahraga/.test(t)) return 'PJOK';
    if (/\binformatika\b|\bkoding\b|kecerdasan\s+artifisial/.test(t)) return 'Informatika & Koding';
    if (/seni\s+(rupa|musik|tari|teater|budaya)/.test(t)) return 'Seni Budaya';
    if (/\bprakarya\b/.test(t)) return 'Prakarya';
    if (/\btematik\b|\btema\s+\d+/.test(t)) return 'Tematik K-13';
    if (/kepercayaan\s+terhadap\s+tuhan|agama\s+(kristen|katolik|hindu|buddha|khonghucu)/.test(t)) {
      return 'Pendidikan Agama Lainnya';
    }
    if (/bahasa\s+(sunda|jawa|bali|madura|daerah)/.test(t)) return 'Bahasa Daerah';
    return 'Mata Pelajaran Lainnya';
  }

  function normalizeBook(raw) {
    if (!raw || !raw.id || !raw.judul) return null;
    var source = raw.source === 'sekolah' ? 'sekolah' : 'sibi';
    var jenjangNorm = String(raw.jenjang || '').trim();
    var unit = raw.unit ? String(raw.unit).toUpperCase() : mapUnit(jenjangNorm);
    if (!unit) return null;

    var jenis = String(raw.jenis_buku || (source === 'sekolah' ? 'kemenag' : 'kurmer')).toLowerCase();
    var kelas = raw.kelas ? String(raw.kelas) : parseKelas(raw.judul, unit, jenjangNorm);
    var peruntukan = parsePeruntukan(raw.judul, raw.peruntukan);
    var mapel = parseMapel(raw.judul, jenis, raw.mapel);
    var tipeFile = String(raw.tipe_file || 'pdf').toLowerCase();

    return {
      id: String(raw.id),
      judul: String(raw.judul).trim(),
      image: String(raw.image || '').trim(),
      tipe_file: tipeFile,
      jenis_buku: jenis,
      kurikulumLabel: KURIKULUM_MAP[jenis] || 'Kurikulum Merdeka',
      jenjang: jenjangNorm || (unit === 'MIS' ? 'SD/MI' : unit === 'SMP' ? 'SMP/MTs' : kelas),
      unit: unit,
      kelas: kelas,
      peruntukan: peruntukan,
      mapel: mapel,
      slug: raw.slug ? String(raw.slug) : '',
      attachment: raw.attachment ? String(raw.attachment) : '',
      writer: raw.writer ? String(raw.writer) : '',
      publisher: raw.publisher ? String(raw.publisher) : '',
      published_year: raw.published_year ? String(raw.published_year) : '',
      isbn: raw.isbn ? String(raw.isbn).trim() : '',
      description: raw.description ? String(raw.description) : '',
      source: source
    };
  }

  function computeCounts(books) {
    var counts = { total: 0, MIS: 0, SMP: 0, LITERASI: 0, kurmer: 0, k13: 0, nonteks: 0 };
    books.forEach(function (b) {
      counts.total++;
      if (b.unit === 'MIS') counts.MIS++;
      else if (b.unit === 'SMP') counts.SMP++;
      else if (b.unit === 'LITERASI') counts.LITERASI++;

      if (b.jenis_buku === 'kurmer') counts.kurmer++;
      else if (b.jenis_buku === 'k13') counts.k13++;
      else if (b.jenis_buku === 'nonteks') counts.nonteks++;
    });
    return counts;
  }

  function normalizeList(rawList) {
    var out = [];
    if (!Array.isArray(rawList)) return out;
    for (var i = 0; i < rawList.length; i++) {
      var norm = normalizeBook(rawList[i]);
      if (norm) out.push(norm);
    }
    return out;
  }

  function readCache() {
    try {
      var raw = global.localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items) || !parsed.syncedAt) return null;
      var age = Date.now() - Number(parsed.syncedAt);
      if (age > CACHE_TTL_MS) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function writeCache(rawFilteredItems) {
    try {
      var compact = rawFilteredItems.map(function (r) {
        return {
          id: r.id,
          judul: r.judul,
          image: r.image,
          tipe_file: r.tipe_file,
          jenis_buku: r.jenis_buku,
          jenjang: r.jenjang
        };
      });
      global.localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          syncedAt: Date.now(),
          items: compact
        })
      );
      return true;
    } catch (e) {
      return false;
    }
  }

  async function fetchCatalog(options) {
    var forceRefresh = options && options.forceRefresh;
    if (!forceRefresh && typeof global.localStorage !== 'undefined') {
      var cached = readCache();
      if (cached) {
        var cachedBooks = normalizeList(cached.items);
        if (cachedBooks.length > 0) {
          return {
            books: cachedBooks,
            source: 'cache',
            syncedAt: new Date(cached.syncedAt).toISOString(),
            counts: computeCounts(cachedBooks)
          };
        }
      }
    }

    try {
      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;
      var response = await fetch(API_BASE + '/katalog/books', {
        method: 'GET',
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);

      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      var data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Format respon SIBI tidak sesuai');
      }

      var relevantRaw = data.filter(function (item) {
        return item && mapUnit(item.jenjang) !== null;
      });
      var books = normalizeList(relevantRaw);
      if (typeof global.localStorage !== 'undefined') {
        writeCache(relevantRaw);
      }

      return {
        books: books,
        source: 'live',
        syncedAt: new Date().toISOString(),
        counts: computeCounts(books)
      };
    } catch (err) {
      var fallbackRaw = Array.isArray(global.SIBI_FALLBACK_BOOKS) ? global.SIBI_FALLBACK_BOOKS : [];
      var fallbackBooks = normalizeList(fallbackRaw);
      return {
        books: fallbackBooks,
        source: 'fallback',
        syncedAt: null,
        error: err && err.message ? err.message : 'Gagal menghubungi server SIBI',
        counts: computeCounts(fallbackBooks)
      };
    }
  }

  function sanitizeYear(publishedYear) {
    var val = String(publishedYear || '').trim();
    if (!val || val.indexOf('0000') === 0) return '-';
    var m = val.match(/^(\d{4})/);
    return m ? m[1] : val;
  }

  function extractHetZona2(hetArray) {
    if (!Array.isArray(hetArray) || hetArray.length === 0) return null;
    for (var i = 0; i < hetArray.length; i++) {
      if (String(hetArray[i].zone) === '2') {
        return Number(hetArray[i].price) || null;
      }
    }
    return Number(hetArray[0].price) || null;
  }

  function sanitizeDetail(raw, fallbackBook) {
    var slug = raw.slug ? String(raw.slug) : (fallbackBook && fallbackBook.slug ? fallbackBook.slug : '');
    var type = String(raw.type || (fallbackBook ? fallbackBook.tipe_file : 'pdf')).toLowerCase();
    var audioList = Array.isArray(raw.audio_attachment) ? raw.audio_attachment : [];

    return {
      id: String(raw.id || (fallbackBook ? fallbackBook.id : '')),
      title: String(raw.title || (fallbackBook ? fallbackBook.judul : '')).trim(),
      slug: slug,
      sibiUrl: slug ? SIBI_WEB_BASE + encodeURIComponent(slug) : SIBI_WEB_BASE,
      image: String(raw.image || (fallbackBook ? fallbackBook.image : '')).trim(),
      attachment: String(raw.attachment || (fallbackBook ? fallbackBook.attachment : '')).trim(),
      description: String(raw.description || (fallbackBook ? fallbackBook.description : '')).trim(),
      publishedYear: sanitizeYear(raw.published_year),
      classNum: String(raw.class || (fallbackBook ? fallbackBook.kelas : '')).trim(),
      level: String(raw.level || (fallbackBook ? fallbackBook.jenjang : '')).trim(),
      writer: String(raw.writer || (fallbackBook ? fallbackBook.writer : '')).trim() || '-',
      reviewer: String(raw.reviewer || '').trim(),
      editor: String(raw.editor || '').trim(),
      illustrator: String(raw.ilustrator || '').trim(),
      publisher: String(raw.publisher || (fallbackBook ? fallbackBook.publisher : 'Pusat Perbukuan')).trim() || 'Pusat Perbukuan',
      isbn: String(raw.isbn || (fallbackBook ? fallbackBook.isbn : '')).trim() || '-',
      edition: String(raw.edition || '').trim(),
      type: type,
      bookType: String(raw.book_type || '').trim(),
      hetZona2: extractHetZona2(raw.het),
      audioAttachments: audioList,
      totalRead: Number(raw.total_read) || 0,
      totalDownload: Number(raw.total_download) || 0
    };
  }

  async function fetchBookDetail(book) {
    var id = typeof book === 'object' && book !== null ? String(book.id) : String(book);
    var fallbackBook = typeof book === 'object' && book !== null ? book : null;

    if (fallbackBook && fallbackBook.source === 'sekolah') {
      return {
        detail: {
          id: fallbackBook.id,
          title: fallbackBook.judul,
          slug: '',
          sibiUrl: fallbackBook.attachment || 'https://madrasah.kemenag.go.id/buku/',
          image: fallbackBook.image || '',
          attachment: fallbackBook.attachment || '',
          description: fallbackBook.description || 'Koleksi buku digital internal MIS & SMP Jihadiyah Palembang.',
          publishedYear: sanitizeYear(fallbackBook.published_year),
          classNum: fallbackBook.kelas || '-',
          level: fallbackBook.unit === 'MIS' ? 'MIS Jihadiyah (SD/MI)' : 'SMP Jihadiyah (SMP/MTs)',
          writer: fallbackBook.writer || 'Tim Penyusun',
          reviewer: '',
          editor: '',
          illustrator: '',
          publisher: fallbackBook.publisher || 'MIS & SMP Jihadiyah Palembang',
          isbn: fallbackBook.isbn || '-',
          edition: '',
          type: fallbackBook.tipe_file || 'pdf',
          bookType: fallbackBook.peruntukan === 'guru' ? 'buku_guru' : 'buku_siswa',
          hetZona2: null,
          audioAttachments: [],
          totalRead: 0,
          totalDownload: 0
        },
        live: false
      };
    }

    if (detailCache[id]) {
      return { detail: detailCache[id], live: true };
    }

    try {
      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 10000) : null;
      var res = await fetch(API_BASE + '/api/catalogue/getDetails?id=' + encodeURIComponent(id), {
        method: 'GET',
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);

      if (!res.ok) throw new Error('HTTP ' + res.status);
      var json = await res.json();
      if (!json || !json.results) throw new Error('Detail buku kosong');

      var detail = sanitizeDetail(json.results, fallbackBook);
      detailCache[id] = detail;
      return { detail: detail, live: true };
    } catch (err) {
      return {
        detail: sanitizeDetail({}, fallbackBook || { id: id }),
        live: false,
        error: err && err.message ? err.message : 'Gagal memuat detail SIBI'
      };
    }
  }

  global.SibiService = {
    API_BASE: API_BASE,
    SIBI_WEB_BASE: SIBI_WEB_BASE,
    CACHE_KEY: CACHE_KEY,
    CACHE_TTL_MS: CACHE_TTL_MS,
    mapUnit: mapUnit,
    parseKelas: parseKelas,
    parsePeruntukan: parsePeruntukan,
    parseMapel: parseMapel,
    normalizeBook: normalizeBook,
    fetchCatalog: fetchCatalog,
    fetchBookDetail: fetchBookDetail
  };
})(typeof window !== 'undefined' ? window : globalThis);
