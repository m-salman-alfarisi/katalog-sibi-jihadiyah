(function (global) {
  'use strict';

  /**
   * Data cadangan resmi SIBI Kemendikdasmen (aktif saat offline atau API SIBI tidak terjangkau).
   * Seluruh ID, judul, sampul, slug, dan tautan PDF berasal langsung dari endpoint SIBI.
   */
  global.SIBI_FALLBACK_BOOKS = [
    {
      id: '3257',
      judul: 'Bahasa Indonesia Aku Bisa! untuk SD/MI Kelas I (Edisi Revisi)',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Bahasa_Indonesia_BS_KLS_I_Rev_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'bahasa-indonesia-aku-bisa-untuk-sd-mi-kelas-i-edisi-revisi',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Bahasa_Indonesia_BS_KLS_I_Rev.pdf',
      writer: 'Sofie Dewayani',
      isbn: '978-623-118-362-0'
    },
    {
      id: '3700',
      judul: 'Pendidikan Jasmani, Olahraga, dan Kesehatan untuk SD/MI Kelas I',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/PJOK_R_BS_KLS_I_Rev_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'pendidikan-jasmani-olahraga-dan-kesehatan-untuk-sd-mi-kelas-i',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/PJOK_R_BS_KLS_I_Rev.pdf',
      writer: 'Puji Rahayu, Umi Hariyani',
      isbn: '978-623-388-543-0'
    },
    {
      id: '3701',
      judul: 'Panduan Guru Pendidikan Jasmani, Olahraga, dan Kesehatan untuk SD/MI Kelas I',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/PJOK_R_BG_KLS_I_Rev_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'panduan-guru-pendidikan-jasmani-olahraga-dan-kesehatan-untuk-sd-mi-kelas-i-',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/PJOK_R_BG_KLS_I_Rev.pdf',
      writer: 'Umi Hariyani, Puji Rahayu',
      isbn: '978-623-388-556-0'
    },
    {
      id: '3821',
      judul: 'Panduan Guru Pendidikan Jasmani, Olahraga, dan Kesehatan untuk SD/MI Kelas II',
      image: 'https://files.cloudapp.web.id/buku/Cover/PJOK_BG_KLS_II_Cover.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'panduan-guru-pendidikan-jasmani-olahraga-dan-kesehatan-untuk-sdmi-kelas-ii',
      attachment: 'https://files.cloudapp.web.id/buku/BukuPendidikan/PJOK_BG_KLS_II.pdf',
      writer: 'Puji Rahayu, Agung Sudaryono',
      isbn: '978-623-388-557-7'
    },
    {
      id: '3942',
      judul: 'Bahasa Indonesia: Kawan Seiring untuk SD/MI Kelas III (Edisi Revisi)',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Indonesia_BS_KLS_III_Rev_Cover.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'bahasa-indonesia-kawan-seiring-untuk-sdmi-kelas-iii-edisi-revisi',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Indonesia_BS_KLS_III_Revv.pdf',
      writer: 'Gantino Habibi, S. Nailul Muna Aljamaliah',
      isbn: '978-634-00-3315-1'
    },
    {
      id: '3709',
      judul: 'Panduan Guru Bahasa Inggris: English for Nusantara Kids untuk SD/MI Kelas III',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Inggris_FN_BG_KLS_III_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'panduan-guru-bahasa-inggris-english-for-nusantara-kids-untuk-sdmi-kelas-iii',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Inggris_FN_BG_KLS_III_Rev.pdf',
      writer: 'Iyen Nurlaelawati, Tina Priyantin, Deden Rahmat Hidayat, Lintang Indira Nadianti, Ika Lestari Damayanti',
      isbn: '978-623-388-252-1'
    },
    {
      id: '1500',
      judul: 'Matematika untuk SD/MI Kelas IV',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Matematika-BS-KLS-IV-cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'Matematika-untuk-SDMI-Kelas-IV',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Matematika-BS-KLS-IV.pdf',
      writer: 'Hobri, Susanto, Arika Indah Kristiana, Arif Fatahillah, Eko Waluyo, Ridho Alfarisi, Haris Setiya Budi, Moh. Iqbal Helmi',
      isbn: '978-602-244-908-9'
    },
    {
      id: '1503',
      judul: 'Buku Panduan Guru Matematika untuk SD/MI Kelas IV',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Matematika-BG-KLS-IV-cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'Buku-Panduan-Guru-Matematika-untuk-SDMI-Kelas-IV',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Matematika-BG-KLS-IV.pdf',
      writer: 'Hobri, Susanto, Arika Indah Kristiana, Arif Fatahillah, Eko Waluyo, Ridho Alfarisi, Haris Setiya Budi, Moh. Iqbal Helmi',
      isbn: '978-602-244-909-6'
    },
    {
      id: '3261',
      judul: 'Bahasa Indonesia Lihat Sekitar untuk SD/MI Kelas IV (Edisi Revisi)',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Bahasa_Indonesia_BS_KLS_IV_Rev_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'bahasa-indonesia-lihat-sekitar-untuk-sdmi-kelas-iv-edisi-revisi',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Bahasa_Indonesia_BS_KLS_IV_Rev.pdf',
      writer: 'Eva Yulia Nukman, Cicilia Erni Setyowati',
      isbn: '978-623-118-363-7'
    },
    {
      id: '3848',
      judul: 'Koding dan Kecerdasan Artifisial untuk SD/MI Kelas V',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/KKA_BS_KLS_5_Cover.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'koding-dan-kecerdasan-artifisial-untuk-sdmi-kelas-v',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/KKA_BS_KLS_5.pdf',
      writer: 'Cahaya Arifin, Fedora, Muhammad Muslim Machbub Sulthony',
      isbn: '978-634-00-2037-3'
    },
    {
      id: '3849',
      judul: 'Panduan Guru Koding dan Kecerdasan Artifisial untuk SD/MI Kelas V',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/KKA_BG_KLS_5_Cover.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'panduan-guru-koding-dan-kecerdasan-artifisial-untuk-sdmi-kelas-v',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/KKA_BG_KLS_5.pdf',
      writer: 'Cahaya Arifin, Fedora, Muhammad Muslim Machbub Sulthony',
      isbn: '978-634-002-039-7'
    },
    {
      id: '3885',
      judul: 'Ilmu Pengetahuan Alam dan Sosial untuk SD/MI Kelas VI (Edisi Revisi)',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/IPAS_BS_KLS_VI_Rev_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'ilmu-pengetahuan-alam-dan-sosial-untuk-sdmi-kelas-vi-edisi-revisi',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/IPAS_BS_KLS_VI_Rev_.pdf',
      writer: 'Amalia Fitri, Ati Haviati Oktora, Ekatannia Tresnasari, Maria Jeanindya Wahyudi',
      isbn: '978-634-00-2164-6'
    },
    {
      id: '3916',
      judul: 'Panduan Guru Bahasa Indonesia: Anak-Anak yang Mengubah Dunia untuk SD/MI Kelas VI',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Indonesia_BG_KLS_VI_Rev_Cover.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'panduan-guru-bahasa-indonesia-anak-anak-yang-mengubah-dunia-untuk-sdmi-kelas-vi',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Indonesia_BG_KLS_VI_Rev.pdf',
      writer: 'Nisa Yustisia, Darwanto, M. Arif',
      isbn: '978-634-00-2484-5'
    },
    {
      id: '2481',
      judul: 'Buku Panduan Guru Pendidikan Jasmani, Olahraga, dan Kesehatan untuk SD/MI Kelas VI',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/PJOK_BG_KLS_VI_Cover.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SD/MI',
      slug: 'buku-panduan-guru-pendidikan-jasmani-olahraga-dan-kesehatan-untuk-sdmi-kelas-vi',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/PJOK_BG_KLS_VI_.pdf',
      writer: 'Tri Agus Prasetijo, Alda Indrawan',
      isbn: '978-634-00-3177-5'
    },
    {
      id: '1535',
      judul: 'English for Nusantara untuk SMP/MTs Kelas VII',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Bahasa-Inggris-BS-KLS-VII-cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'English-for-Nusantara-untuk-SMPMTs-Kelas-VII',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Bahasa-Inggris-BS-KLS-VII.pdf',
      writer: 'Ika Lestari Damayanti, Iyen Nurlaelawati, Yusnita Febrianti, Pipit Prihartanti, Aji Jehan Fellani, Raymon Rahmadhani',
      isbn: '978-602-244-885-3'
    },
    {
      id: '1538',
      judul: 'Buku Panduan Guru English for Nusantara untuk SMP/MTs Kelas VII',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Bahasa-Inggris-BG-KLS-VII-cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'Buku-Panduan-Guru-English-for-Nusantara-untuk-SMPMTs-Kelas-VII',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Bahasa-Inggris-BG-KLS-VII.pdf',
      writer: 'Ika Lestari Damayanti, Iyen Nurlaelawati, Yusnita Febrianti, Pipit Prihartanti, Aji Jehan Fellani, Raymon Rahmadhani',
      isbn: '978-602-244-887-7'
    },
    {
      id: '3861',
      judul: 'Koding dan Kecerdasan Artifisial untuk SMP/MTs Kelas VII',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/KKA_BS_KLS_7_Cover_.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'koding-dan-kecerdasan-artifisial-untuk-smpmts-kelas-vii',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/KKA_BS_KLS_7.pdf',
      writer: 'Indra Budi Aji, Iman Budiman, Des Erita Fenti',
      isbn: '978-634-00-2043-4'
    },
    {
      id: '1844',
      judul: 'English for Nusantara untuk SMP/MTs Kelas VIII',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Bahasa-inggris-BS-KLS-VIII-nsn-Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'english-for-nusantara-untuk-smpmts-kelas-viii',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Bahasa-Inggris-BS-KLS-VIII-nsn.pdf',
      writer: 'Ika Lestari Damayanti, Iyen Nurlaelawati, Mahmud Layan Hutasuhut, Yusnita Febrianti, Raymon Rahmadhani, Gilang Asri Devianty',
      isbn: '978-602-427-941-7'
    },
    {
      id: '1841',
      judul: 'Buku Panduan Guru English for Nusantara untuk SMP/MTs Kelas VIII',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Bahasa-inggris-BG-KLS-VIII-nsn-Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'buku-panduan-guru-english-for-nusantara-untuk-smpmts-kelas-viii',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Bahasa-Inggris-BG-KLS-VIII-nsn.pdf',
      writer: 'Ika Lestari Damayanti, Yusnita Febrianti, Iyen Nurlaelawati, Raymon Rahmadhani, Mahmud Layan Hutasuhut, Gilang Asri Devianty',
      isbn: '978-602-427-920-2'
    },
    {
      id: '2484',
      judul: 'Matematika untuk SMP/MTs Kelas IX',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Matematika_BS_KLS_IX_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'matematika-untuk-smpmts-kelas-ix',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Matematika_BS_KLS_IX.pdf',
      writer: 'Yosep Dwi Kristanto, Muhammad Taqiyuddin, Elyda Yulfiana, Indra Rukmana',
      isbn: '978-602-427-918-9'
    },
    {
      id: '2487',
      judul: 'Buku Panduan Guru Matematika untuk SMP/MTs Kelas IX',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Matematika_BG_KLS_IX_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'buku-panduan-guru-matematika-untuk-smpmts-kelas-ix',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Matematika_BG_KLS_IX.pdf',
      writer: 'Yosep Dwi Kristanto, Muhammad Taqiyuddin, Elyda Yulfiana, Indra Rukmana',
      isbn: '978-602-427-901-1'
    },
    {
      id: '3953',
      judul: 'Ilmu Pengetahuan Sosial untuk SMP/MTs Kelas IX (Edisi Revisi)',
      image: 'https://static.sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/IPS_BS_KLS_IX_Rev_Cover.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'ilmu-pengetahuan-sosial-untuk-smpmts-kelas-ix-edisi-revisi',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/IPS_BS_KLS_IX_Rev_.pdf',
      writer: 'Nurul Ratnawati, Bayu Kurniawan, Yeni Fitriani Agus, Purnomo',
      isbn: '978-634-00-3140-9'
    },
    {
      id: '3952',
      judul: 'Panduan Guru Ilmu Pengetahuan Sosial untuk SMP/MTs Kelas IX (Edisi Revisi)',
      image: 'https://static.sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/IPS_BG_KLS_IX_Rev_Cover.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'panduan-guru-ilmu-pengetahuan-sosial-untuk-smpmts-kelas-ix-edisi-revisi',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/IPS_BG_KLS_IX_Rev_.pdf',
      writer: 'Agus Purnomo, Yeni Fitriani, Bayu Kurniawan, Nurul Ratnawati',
      isbn: '978-634-00-3138-6'
    },
    {
      id: '3923',
      judul: 'Informatika untuk SMP/MTs Kelas IX (Edisi Revisi)',
      image: 'https://static.sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Informatika_BS_IX_Rev.PNG',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'informatika-untuk-smpmts-kelas-ix-edisi-revisi',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Informatika_BS_KLS_IX_Rev.pdf',
      writer: 'Erna Piantari, Erlangga, Khairur Rosyidi',
      isbn: '978-634-00-3299-4'
    },
    {
      id: '2490',
      judul: 'English for Nusantara untuk SMP/MTs Kelas IX',
      image: 'https://static-sc.cloudapp.web.id/content/image/coverteks/coverkurikulum21/Inggris_BS_KLS_IX_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'kurmer',
      jenjang: 'SMP/MTS',
      slug: 'english-for-nusantara-untuk-smpmts-kelas-ix',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Inggris_BS_KLS_IX.pdf',
      writer: 'Ika Lestari Damayanti, Yusnita Febrianti, Pipit Prihartanti, Suharto, Iyen Nurlaelawati, Aji Jehan Fellani',
      isbn: '978-602-427-942-4'
    },
    {
      id: '3341',
      judul: 'Pulang',
      image: 'https://static-sc.cloudapp.web.id/content/image/covernonteks/coverpusbuk/Pulang_Cover.png',
      tipe_file: 'pdf',
      jenis_buku: 'nonteks',
      jenjang: 'A',
      slug: 'pulang',
      attachment: 'https://static-sc.cloudapp.web.id/content/pdf/bukunonteks/pusbuk/Pulang_Rev.pdf',
      writer: 'Sketsa Ultra Pelangi',
      isbn: '978-623-118-713-0'
    }
  ];

  /**
   * Koleksi awal internal sekolah kosong secara bawaan agar katalog utama murni menampilkan buku SIBI.
   * Admin/pustakawan tetap dapat menambah modul internal di tab Koleksi Sekolah.
   */
  global.SCHOOL_DEFAULT_BOOKS = [];
})(typeof window !== 'undefined' ? window : globalThis);
