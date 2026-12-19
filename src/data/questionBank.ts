import type {QuestionBankData, QuestionEnrichment, VowelKey} from '../types/game';

/**
 * Bank Soal Utama (QUESTION_BANK) — 30 soal inti dari pengguna (6 soal x 5 level)
 * ditambah tantangan interaktif mencocokkan pasangan di Level 2 dan Aksara di Level 5.
 */
export const QUESTION_BANK: QuestionBankData = {
  gameTitle: 'Petualangan Basa Sunda',
  passingScorePercent: 80,
  levels: [
    {
      level: 1,
      title: 'Ceuli & Sora',
      subtitle: 'Pendengaran & Vokal',
      description: 'Mengenal perbedaan bunyi vokal é (taling), e (pepet), dan eu.',
      focusLabel: '7 vokal Sunda (a, i, u, é, e, eu, o)',
      passRuleText: 'Minimal 80% benar (5 dari 6 soal)',
      mapPosition: {x: 19, y: 72},
      questions: [
        {
          id: 'l1_q1',
          type: 'multiple_choice',
          category: 'Vokal eu',
          question: "Kata bahasa Sunda untuk 'merah' yang menggunakan vokal 'eu' adalah...",
          options: ['béreum', 'beureum', 'berem', 'béréum'],
          answer: 'beureum',
          explanation:
            "Vokal 'eu' diucapkan di tengah rongga mulut dengan bibir rileks. 'Beureum' berarti merah.",
        },
        {
          id: 'l1_q2',
          type: 'multiple_choice',
          category: 'Vokal é (taling)',
          question:
            "Pada kata 'béas' (beras), huruf 'é' diucapkan seperti huruf 'e' pada kata bahasa Indonesia...",
          options: ['emas', 'enam', 'sate', 'kelapa'],
          answer: 'sate',
          explanation:
            "Tanda é (taling) berbunyi jelas dan terbuka seperti pada kata 'sate', 'meja', atau 'bebek'.",
        },
        {
          id: 'l1_q3',
          type: 'multiple_choice',
          category: 'Vokal eu',
          question: "Apa arti kata 'euweuh' dalam bahasa Indonesia?",
          options: ['Ada', 'Tidak ada', 'Banyak', 'Sedikit'],
          answer: 'Tidak ada',
          explanation:
            "'Euweuh' (ragam loma) artinya tidak ada. Bentuk halusnya (lemes) adalah 'teu aya'.",
        },
        {
          id: 'l1_q4',
          type: 'multiple_choice',
          category: 'Vokal e (pepet)',
          question:
            "Kata 'entong' (jangan) menggunakan vokal 'e' pepet. Manakah kata yang bunyi vokalnya sama dengan 'e' pada 'entong'?",
          options: ['héjo', 'béas', 'emas', 'sore'],
          answer: 'emas',
          explanation:
            "Vokal 'e' pepet (tanpa tanda aksen) diucapkan ringan di tengah, seperti pada 'emas', 'kelas', atau 'entong'.",
        },
        {
          id: 'l1_q5',
          type: 'multiple_choice',
          category: 'Vokal é & e',
          question: "Kata bahasa Sunda untuk warna 'hijau' yang benar penulisannya adalah...",
          options: ['heujo', 'héjo', 'hejo', 'héju'],
          answer: 'héjo',
          explanation:
            "'Héjo' menggunakan vokal é (taling), sehingga diucapkan seperti 'e' pada kata 'sate'.",
        },
        {
          id: 'l1_q6',
          type: 'multiple_choice',
          category: 'Vokal eu',
          question:
            'Makanan khas Jawa Barat berupa tape singkong ditulis dengan ejaan yang benar yaitu...',
          options: ['peyeum', 'péyeum', 'peuyeum', 'peyem'],
          answer: 'peuyeum',
          explanation: "Ejaan yang benar adalah 'peuyeum' dengan dua vokal 'eu'.",
        },
      ],
    },
    {
      level: 2,
      title: 'Sampurasun!',
      subtitle: 'Sapaan & Kosakata',
      description: 'Sapaan sopan santun, angka, keluarga, kata tanya, dan kata tunjuk.',
      focusLabel: 'Sapaan, angka 1–10, keluarga, kata tanya',
      passRuleText: 'Minimal 80% benar (6 dari 7 misi)',
      mapPosition: {x: 38, y: 60},
      questions: [
        {
          id: 'l2_q1',
          type: 'multiple_choice',
          category: 'Sapaan',
          question: "Jika seseorang menyapa 'Sampurasun!', jawaban yang tepat adalah...",
          options: ['Hatur nuhun', 'Rampés', 'Mangga', 'Punten'],
          answer: 'Rampés',
          explanation: "'Sampurasun' adalah salam khas Sunda yang dijawab dengan 'Rampés'.",
        },
        {
          id: 'l2_q2',
          type: 'multiple_choice',
          category: 'Sapaan Waktu',
          question: "Bagaimana cara mengucapkan 'Selamat sore' dalam bahasa Sunda?",
          options: ['Wilujeng énjing', 'Wilujeng siang', 'Wilujeng sonten', 'Wilujeng wengi'],
          answer: 'Wilujeng sonten',
          explanation: 'Énjing = pagi, siang = siang, sonten = sore, dan wengi = malam.',
        },
        {
          id: 'l2_pair',
          type: 'pair_match',
          category: 'Pasangkan Sapaan',
          question: 'Pasangkan sapaan atau ungkapan Sunda di kiri dengan balasan atau artinya di kanan.',
          explanation:
            'Sampurasun dijawab Rampés, Hatur nuhun dijawab Sami-sami, Wilujeng énjing berarti selamat pagi, dan Kumaha damang dijawab Alhamdulillah, pangésto.',
          pairs: [
            {
              id: 'p1',
              left: 'Sampurasun!',
              right: 'Rampés',
              leftAudio: 'Sampurasun',
              rightAudio: 'Rampés',
            },
            {
              id: 'p2',
              left: 'Hatur nuhun',
              right: 'Sami-sami',
              leftAudio: 'Hatur nuhun',
              rightAudio: 'Sami-sami',
            },
            {
              id: 'p3',
              left: 'Wilujeng énjing',
              right: 'Selamat pagi',
              leftAudio: 'Wilujeng énjing',
            },
            {
              id: 'p4',
              left: 'Kumaha damang?',
              right: 'Pangésto',
              leftAudio: 'Kumaha damang',
              rightAudio: 'Pangésto',
            },
          ],
        },
        {
          id: 'l2_q3',
          type: 'multiple_choice',
          category: 'Kata Tanya',
          question: "Kata tanya 'iraha' digunakan untuk menanyakan...",
          options: ['Siapa', 'Kapan', 'Mengapa', 'Bagaimana'],
          answer: 'Kapan',
          explanation: 'Saha = siapa, iraha = kapan, kunaon = mengapa, dan kumaha = bagaimana.',
        },
        {
          id: 'l2_q4',
          type: 'multiple_choice',
          category: 'Angka',
          question: 'Urutan angka 3, 4, 5 dalam bahasa Sunda adalah...',
          options: [
            'dua, tilu, opat',
            'tilu, opat, lima',
            'opat, lima, genep',
            'hiji, dua, tilu',
          ],
          answer: 'tilu, opat, lima',
          explanation:
            '1=hiji, 2=dua, 3=tilu, 4=opat, 5=lima, 6=genep, 7=tujuh, 8=dalapan, 9=salapan, 10=sapuluh.',
        },
        {
          id: 'l2_q5',
          type: 'multiple_choice',
          category: 'Keluarga',
          question: "Dalam bahasa Sunda, sebutan untuk 'nenek' dan 'kakek' secara berurutan adalah...",
          options: ['nini dan aki', 'ema dan bapa', 'aa dan tétéh', 'adi dan lanceuk'],
          answer: 'nini dan aki',
          explanation: "'Nini' berarti nenek dan 'aki' berarti kakek.",
        },
        {
          id: 'l2_q6',
          type: 'multiple_choice',
          category: 'Kata Tunjuk',
          question:
            "Kata tunjuk tempat untuk 'di sana' (jauh dari pembicara dan lawan bicara) adalah...",
          options: ['di dieu', 'di dinya', 'di ditu', 'ka dieu'],
          answer: 'di ditu',
          explanation:
            "'Dieu' = sini, 'dinya' = dekat situ (dekat lawan bicara), 'ditu' = sana (jauh).",
        },
      ],
    },
    {
      level: 3,
      title: 'Ragam Basa',
      subtitle: 'Undak Usuk & Kalimat',
      description: 'Membedakan undak usuk basa (loma vs lemes) dan pola kalimat dasar.',
      focusLabel: 'Loma, Lemes Sorangan, Lemes Ka Batur & K-S-P-O-K',
      passRuleText: 'Minimal 80% benar (5 dari 6 soal)',
      mapPosition: {x: 53, y: 46},
      questions: [
        {
          id: 'l3_q1',
          type: 'dialog_npc',
          npc: 'Guru (Ragam Lemes)',
          question:
            "Guru bertanya: 'Rék angkat ka mana?' Bagaimana jawaban yang paling sopan untuk diri sendiri?",
          options: [
            'Urang indit ka pasar.',
            'Abdi badé mios ka pasar.',
            'Manéh rék ka mana?',
            'Abdi badé angkat ka pasar.',
          ],
          answer: 'Abdi badé mios ka pasar.',
          explanation:
            "Untuk diri sendiri dalam ragam lemes gunakan 'abdi' (saya) dan 'mios' (pergi). 'Angkat' digunakan untuk menghormati orang lain.",
        },
        {
          id: 'l3_q2',
          type: 'dialog_npc',
          npc: 'Teman Sebaya (Ragam Loma)',
          question: "Bagaimana cara bertanya 'Kamu mau makan apa?' kepada teman akrab?",
          options: [
            'Bapa badé tuang naon?',
            'Manéh rék dahar naon?',
            'Abdi badé neda naon?',
            'Anjeun rék tuang naon?',
          ],
          answer: 'Manéh rék dahar naon?',
          explanation:
            "Kepada teman sebaya/akrab (loma), gunakan 'manéh' (kamu), 'rék' (mau), dan 'dahar' (makan).",
        },
        {
          id: 'l3_q3',
          type: 'multiple_choice',
          category: 'Kata Ganti Milik',
          question: "Terjemahan yang benar untuk 'rumah saya' (ragam lemes) adalah...",
          options: ['abdi rorompok', 'rorompok abdi', 'imah manéh', 'kuring imah'],
          answer: 'rorompok abdi',
          explanation:
            "Dalam bahasa Sunda, kata benda diletakkan sebelum pemilik: 'rorompok abdi' (rumah saya, lemes keur sorangan).",
        },
        {
          id: 'l3_q4',
          type: 'sentence_builder',
          category: 'Pola K-S-P-O-K',
          question:
            'Susun kata berikut menjadi kalimat yang benar: [di imah] [Ali] [buku] [isuk-isuk] [maca]',
          tokens: ['di imah', 'Ali', 'buku', 'isuk-isuk', 'maca'],
          answer: 'Isuk-isuk Ali maca buku di imah',
          explanation:
            'Pola K-S-P-O-K: Keterangan waktu (Isuk-isuk) + Subjek (Ali) + Predikat (maca) + Objek (buku) + Keterangan tempat (di imah).',
        },
        {
          id: 'l3_q5',
          type: 'multiple_choice',
          category: 'Lemes Sorangan vs Batur',
          question:
            "Saat kamu hendak pamit makan kepada orang tua, kata 'makan' yang sopan untuk dirimu sendiri adalah...",
          options: ['tuang', 'neda', 'dahar', 'emam'],
          answer: 'neda',
          explanation:
            "'Neda' adalah ragam lemes untuk diri sendiri, sedangkan 'tuang' digunakan untuk orang lain yang dihormati.",
        },
        {
          id: 'l3_q6',
          type: 'multiple_choice',
          category: 'Undak Usuk Basa',
          question:
            "Kata 'indit' (pergi) dalam ragam loma setara dengan kata apa untuk menghormati orang lain (lemes keur ka batur)?",
          options: ['mios', 'angkat', 'saré', 'wangsul'],
          answer: 'angkat',
          explanation:
            'Pergi: loma = indit, lemes untuk diri sendiri = mios, lemes untuk orang lain = angkat.',
        },
      ],
    },
    {
      level: 4,
      title: 'Nyarita & Maca',
      subtitle: 'Percakapan & Dongéng',
      description: 'Simulasi percakapan sehari-hari dan pemahaman bacaan singkat.',
      focusLabel: 'Roleplay warung, tetangga & bacaan',
      passRuleText: 'Minimal 80% benar (5 dari 6 soal)',
      mapPosition: {x: 72, y: 58},
      questions: [
        {
          id: 'l4_q1',
          type: 'dialog_npc',
          npc: 'Penjual Warung',
          question:
            'Kamu ingin memesan satu mangkuk bakso dengan sopan di warung. Kalimat mana yang paling tepat?',
          options: [
            'Punten, abdi badé mesen baso samangkok.',
            'Cik ka dieu baso hiji.',
            'Manéh jualan baso teu?',
            'Hatur nuhun, baso hiji.',
          ],
          answer: 'Punten, abdi badé mesen baso samangkok.',
          explanation:
            "Awali dengan 'Punten' (permisi), gunakan 'abdi badé mesen' (saya mau pesan), dan 'samangkok' (semangkuk).",
        },
        {
          id: 'l4_q2',
          type: 'dialog_npc',
          npc: 'Tetangga',
          question: "Tetangga bertanya: 'Kumaha damang?' Jawaban paling tepat adalah...",
          options: ['Sami-sami.', 'Alhamdulillah, pangésto.', 'Hatur nuhun.', 'Mangga.'],
          answer: 'Alhamdulillah, pangésto.',
          explanation:
            "'Pangésto' artinya baik-baik saja/sehat (ragam lemes). Dapat dilanjutkan dengan bertanya balik 'Kumaha sawangsulna?'",
        },
        {
          id: 'l4_q3',
          type: 'reading',
          passage:
            "Isuk-isuk Rina indit ka warung rék meuli béas jeung endog. Di jalan, manéhna panggih jeung Bu Éti. Rina nyapa sopan, 'Wilujeng énjing, Bu! Badé angkat ka mana?'",
          question: 'Apa yang hendak dibeli Rina di warung?',
          options: ['Ikan dan sayur', 'Beras dan telur', 'Tape dan pisang', 'Buku dan pensil'],
          answer: 'Beras dan telur',
          explanation: "'Béas' artinya beras dan 'endog' artinya telur.",
        },
        {
          id: 'l4_q4',
          type: 'reading',
          passage:
            "Isuk-isuk Rina indit ka warung rék meuli béas jeung endog. Di jalan, manéhna panggih jeung Bu Éti. Rina nyapa sopan, 'Wilujeng énjing, Bu! Badé angkat ka mana?'",
          question: "Mengapa Rina mengucapkan 'Badé angkat ka mana?' kepada Bu Éti?",
          options: [
            'Karena Bu Éti lebih tua/dihormati',
            'Karena Bu Éti adalah teman sebaya',
            'Karena Rina sedang marah',
            'Karena Rina meminta bantuan',
          ],
          answer: 'Karena Bu Éti lebih tua/dihormati',
          explanation:
            "'Badé angkat' adalah ragam lemes keur ka batur untuk menghormati orang yang lebih tua.",
        },
        {
          id: 'l4_q5',
          type: 'multiple_choice',
          category: 'Kosakata Cerita',
          question:
            "Dalam dongéng Sunda klasik 'Lutung Kasarung', tokoh utamanya dikutuk berubah wujud menjadi...",
          options: ['Kera hitam (lutung)', 'Harimau putih', 'Burung elang', 'Rusa emas'],
          answer: 'Kera hitam (lutung)',
          explanation: "Lutung berarti kera berbulu hitam, sedangkan 'kasarung' berarti tersesat.",
        },
        {
          id: 'l4_q6',
          type: 'dialog_npc',
          npc: 'Pemilik Toko',
          question:
            "Setelah membayar, penjual berkata 'Hatur nuhun.' Jawaban sopan yang kamu ucapkan adalah...",
          options: ['Punten', 'Sami-sami', 'Rampés', 'Kumaha'],
          answer: 'Sami-sami',
          explanation: "'Hatur nuhun' (terima kasih) dijawab dengan 'sami-sami' (sama-sama).",
        },
      ],
    },
    {
      level: 5,
      title: 'Aksara & Sastra',
      subtitle: 'Ngalagena & Paribasa',
      description: 'Pengenalan 18 aksara ngalagena dasar, sisindiran, dan paribasa Sunda.',
      focusLabel: 'Aksara Sunda, rarangkén, paribasa & sisindiran',
      passRuleText: 'Minimal 80% benar (6 dari 7 misi)',
      mapPosition: {x: 80, y: 34},
      questions: [
        {
          id: 'l5_q1',
          type: 'multiple_choice',
          category: 'Aksara Ngalagena',
          question: "Aksara Sunda 'ᮊ' dibaca...",
          options: ['Ga', 'Ka', 'Nga', 'Ca'],
          answer: 'Ka',
          explanation: 'ᮊ adalah aksara ngalagena pertama dalam urutan baku: Ka.',
        },
        {
          id: 'l5_q2',
          type: 'multiple_choice',
          category: 'Aksara Ngalagena',
          question: "Manakah aksara Sunda yang dibaca 'Sa'?",
          options: ['ᮞ', 'ᮠ', 'ᮙ', 'ᮕ'],
          answer: 'ᮞ',
          explanation: 'ᮞ = Sa, ᮠ = Ha, ᮙ = Ma, dan ᮕ = Pa.',
        },
        {
          id: 'l5_pair',
          type: 'pair_match',
          category: 'Cocokkan Aksara',
          question: 'Pasangkan Aksara Sunda ngalagena di kiri dengan bacaan Latinnya di kanan.',
          explanation: 'Urutan dasar ngalagena: ᮊ (Ka), ᮌ (Ga), ᮞ (Sa), dan ᮠ (Ha).',
          pairs: [
            {id: 'a1', left: 'ᮊ', right: 'Ka', isLeftSundaneseScript: true, rightAudio: 'Ka'},
            {id: 'a2', left: 'ᮌ', right: 'Ga', isLeftSundaneseScript: true, rightAudio: 'Ga'},
            {id: 'a3', left: 'ᮞ', right: 'Sa', isLeftSundaneseScript: true, rightAudio: 'Sa'},
            {id: 'a4', left: 'ᮠ', right: 'Ha', isLeftSundaneseScript: true, rightAudio: 'Ha'},
          ],
        },
        {
          id: 'l5_q3',
          type: 'multiple_choice',
          category: 'Rarangkén',
          question: "Dalam Aksara Sunda, tanda baca (rarangkén) 'pamaéh' berfungsi untuk...",
          options: [
            'Mengubah vokal /a/ menjadi /i/',
            'Menghilangkan bunyi vokal /a/ pada aksara ngalagena',
            'Mengubah vokal /a/ menjadi /u/',
            'Menambahkan bunyi /ng/ di akhir suku kata',
          ],
          answer: 'Menghilangkan bunyi vokal /a/ pada aksara ngalagena',
          explanation:
            "Pamaéh berfungsi mematikan vokal bawaan /a/ (misal 'Ka' menjadi 'k').",
        },
        {
          id: 'l5_q4',
          type: 'multiple_choice',
          category: 'Paribasa & Babasan',
          question: "Apa arti dari ungkapan 'hampang birit' dalam bahasa Sunda?",
          options: [
            'Pemalas',
            'Rajin dan mudah disuruh/dimintai tolong',
            'Pelit',
            'Cepat marah',
          ],
          answer: 'Rajin dan mudah disuruh/dimintai tolong',
          explanation:
            "'Hampang' = ringan, 'birit' = pantat. Secara kiasan bermakna orang yang ringan tangan/rajin.",
        },
        {
          id: 'l5_q5',
          type: 'multiple_choice',
          category: 'Paribasa & Babasan',
          question: "Peribahasa 'Caina hérang laukna beunang' memiliki makna...",
          options: [
            'Hasil tercapai tanpa menimbulkan masalah atau keributan',
            'Air yang tenang belum tentu dangkal',
            'Sesuatu yang sulit didapat akan terasa berharga',
            'Orang yang rajin akan selalu beruntung',
          ],
          answer: 'Hasil tercapai tanpa menimbulkan masalah atau keributan',
          explanation:
            "Secara harfiah berarti 'airnya tetap jernih, ikannya tertangkap'—masalah selesai dengan damai dan tujuan tercapai.",
        },
        {
          id: 'l5_q6',
          type: 'multiple_choice',
          category: 'Sisindiran',
          question:
            'Karya sastra Sunda yang berbentuk seperti pantun (terdiri dari cangkang/sampiran dan eusi/isi) disebut...',
          options: ['Dongéng', 'Sisindiran', 'Carpon', 'Biantara'],
          answer: 'Sisindiran',
          explanation:
            'Sisindiran adalah puisi tradisional Sunda yang terdiri dari sampiran (cangkang) dan isi (eusi), contohnya rarakitan, paparikan, dan wawangsalan.',
        },
      ],
    },
  ],
};

/**
 * Pengayaan audio, petunjuk fonetik, avatar NPC, dan hint per soal
 * tanpa mengubah isi teks asli QUESTION_BANK pengguna.
 */
export const QUESTION_ENRICHMENTS: Record<string, QuestionEnrichment> = {
  l1_q1: {
    audioText: 'beureum',
    audioLabel: 'Dengarkan bunyi kata',
    phoneticGuide: 'Pilih ejaan yang sesuai dengan bunyi yang kamu dengar',
    hint: "Perhatikan ejaan ganda 'eu' pada kedua suku kata, tanpa tanda aksen é.",
    vowelCompare: ['é', 'e', 'eu'],
    answerAudio: 'beureum',
  },
  l1_q2: {
    audioText: 'béas',
    audioLabel: 'Dengar: béas',
    phoneticGuide: 'bé-as · bunyi terang seperti pada meja & sate',
    hint: "Huruf 'é' bertanda aksen tajam selalu dibaca terbuka dan jelas di bagian depan mulut.",
    vowelCompare: ['é', 'e', 'eu'],
    answerAudio: 'sate',
  },
  l1_q3: {
    audioText: 'euweuh',
    audioLabel: 'Dengar: euweuh',
    phoneticGuide: 'eu-weuh · lawan kata dari aya (ada)',
    hint: "Dalam percakapan santai, orang sering berkata 'euweuh' untuk menyatakan sesuatu tidak tersedia.",
    vowelCompare: ['eu', 'e'],
    answerAudio: 'euweuh',
  },
  l1_q4: {
    audioText: 'entong',
    audioLabel: 'Dengar: entong',
    phoneticGuide: 'en-tong · vokal e pendek dan ringan (pepet)',
    hint: "Cari kata bahasa Indonesia yang bunyi huruf 'e'-nya lembut dan pendek, bukan terbuka seperti 'sate'.",
    vowelCompare: ['é', 'e', 'eu'],
    answerAudio: 'emas',
  },
  l1_q5: {
    audioText: 'héjo',
    audioLabel: 'Dengarkan bunyi kata',
    phoneticGuide: 'Dengarkan apakah vokalnya é (taling), e (pepet), atau eu',
    hint: "Bunyi awalnya cerah seperti huruf 'e' pada kata 'bebek' atau 'meja', ditandai dengan aksen é.",
    vowelCompare: ['é', 'e', 'eu'],
    answerAudio: 'héjo',
  },
  l1_q6: {
    audioText: 'peuyeum',
    audioLabel: 'Dengarkan bunyi kata',
    phoneticGuide: 'Perhatikan kedua vokal di tengah kata',
    hint: "Makanan khas Bandung ini memakai vokal 'eu' pada kedua suku katanya.",
    vowelCompare: ['é', 'e', 'eu'],
    answerAudio: 'peuyeum',
  },

  l2_q1: {
    audioText: 'Sampurasun!',
    audioLabel: 'Dengar: Sampurasun!',
    hint: 'Balasan salam khas Sunda ini pendek, ramah, dan dimulai dengan huruf R.',
    answerAudio: 'Rampés',
  },
  l2_q2: {
    hint: 'Énjing = pagi, siang = siang, wengi = malam. Pilih kata yang tersisa untuk sore.',
    answerAudio: 'Wilujeng sonten',
  },
  l2_pair: {
    hint: 'Gunakan tombol suara di sebelah ungkapan Sunda jika ingin mendengar bunyinya sebelum memasangkan.',
  },
  l2_q3: {
    audioText: 'iraha',
    audioLabel: 'Dengar: iraha',
    hint: "'Saha' menanyakan orang, 'kunaon' menanyakan sebab, 'kumaha' menanyakan cara/kabar.",
    answerAudio: 'iraha',
  },
  l2_q4: {
    hint: 'Urutan berawal dari hiji (1), dua (2), lalu berlanjut ke angka 3, 4, dan 5.',
    answerAudio: 'tilu, opat, lima',
  },
  l2_q5: {
    hint: "'Ema' dan 'bapa' adalah ibu & ayah; 'aa' dan 'tétéh' adalah kakak laki-laki & perempuan.",
    answerAudio: 'nini jeung aki',
  },
  l2_q6: {
    hint: "Ingat urutan jarak: 'dieu' (paling dekat), 'dinya' (dekat lawan bicara), 'ditu' (jauh).",
    answerAudio: 'di ditu',
  },

  l3_q1: {
    npcKey: 'guru',
    npcRegister: 'Ragam Lemes · Keur Sorangan',
    audioText: 'Rék angkat ka mana?',
    audioLabel: 'Dengar ucapan Guru',
    hint: "Bedakan! 'Angkat' dipakai untuk orang yang dihormati. Untuk diri sendiri, pakai kata halus 'mios'.",
    answerAudio: 'Abdi badé mios ka pasar.',
  },
  l3_q2: {
    npcKey: 'teman',
    npcRegister: 'Ragam Loma · Teman Sebaya',
    hint: "Kepada teman sebaya/akrab gunakan kosakata loma: 'manéh' (kamu), 'rék' (mau), dan 'dahar' (makan).",
    answerAudio: 'Manéh rék dahar naon?',
  },
  l3_q3: {
    hint: 'Sama seperti Bahasa Indonesia, sebutkan benda dulu baru pemiliknya (rumah + saya).',
    answerAudio: 'rorompok abdi',
  },
  l3_q4: {
    hint: 'Mulailah dari keterangan waktu (isuk-isuk), lalu siapa pelakunya (Ali), kata kerja (maca), objek (buku), dan tempat (di imah).',
    sentenceSlots: ['K (Waktu)', 'S (Subjek)', 'P (Predikat)', 'O (Objek)', 'K (Tempat)'],
    answerAudio: 'Isuk-isuk Ali maca buku di imah',
  },
  l3_q5: {
    hint: "Gunakan ragam 'lemes keur sorangan' (merendah untuk diri sendiri), bukan kata untuk tamu/orang tua.",
    answerAudio: 'neda',
  },
  l3_q6: {
    hint: "'Mios' dipakai untuk diri sendiri, sedangkan satu kata lagi dipakai untuk menghormati orang lain.",
    answerAudio: 'angkat',
  },

  l4_q1: {
    npcKey: 'warung',
    npcRegister: 'Roleplay Warung · Ragam Lemes',
    hint: "Kalimat paling sopan di warung dibuka dengan kata permisi 'Punten'.",
    answerAudio: 'Punten, abdi badé mesen baso samangkok.',
  },
  l4_q2: {
    npcKey: 'tetangga',
    npcRegister: 'Roleplay Tetangga · Ragam Lemes',
    audioText: 'Kumaha damang?',
    audioLabel: 'Dengar sapaan Tetangga',
    hint: "'Kumaha damang?' artinya apa kabar/sehatkah? Cari balasan yang berarti sehat/baik-baik saja.",
    answerAudio: 'Alhamdulillah, pangésto.',
  },
  l4_q3: {
    passageAudio:
      'Isuk-isuk Rina indit ka warung rék meuli béas jeung endog. Di jalan, manéhna panggih jeung Bu Éti. Rina nyapa sopan, Wilujeng énjing, Bu! Badé angkat ka mana?',
    hint: "Perhatikan kalimat pertama: '...rék meuli béas jeung endog.'",
    answerAudio: 'béas jeung endog',
  },
  l4_q4: {
    passageAudio:
      'Isuk-isuk Rina indit ka warung rék meuli béas jeung endog. Di jalan, manéhna panggih jeung Bu Éti. Rina nyapa sopan, Wilujeng énjing, Bu! Badé angkat ka mana?',
    hint: "Bu Éti dipanggil dengan sapaan 'Bu' dan kata kerja halus 'angkat'.",
    answerAudio: 'Wilujeng énjing, Bu! Badé angkat ka mana?',
  },
  l4_q5: {
    audioText: 'Lutung Kasarung',
    audioLabel: 'Dengar: Lutung Kasarung',
    hint: "Kata 'lutung' juga dipakai dalam Bahasa Indonesia untuk menyebut sejenis primata berbulu hitam.",
    answerAudio: 'Lutung Kasarung',
  },
  l4_q6: {
    npcKey: 'toko',
    npcRegister: 'Roleplay Toko · Sopan Santun',
    audioText: 'Hatur nuhun.',
    audioLabel: 'Dengar ucapan penjual',
    hint: 'Pilih balasan yang berarti sama-sama dalam Bahasa Sunda.',
    answerAudio: 'Sami-sami',
  },

  l5_q1: {
    accentScript: 'ᮊ',
    hint: "Bentuknya menyerupai dua tiang menyambung seperti huruf 'K' atau 'H' bergaris melengkung — inilah aksara ngalagena pertama.",
    answerAudio: 'Ka',
  },
  l5_q2: {
    audioText: 'Sa',
    audioLabel: 'Dengar bunyi: Sa',
    hint: "Aksara 'Sa' dalam Sunda tampak mirip angka 7 yang diikuti garis lengkung kecil menyerupai huruf S tegak.",
    answerAudio: 'Sa',
  },
  l5_pair: {
    hint: "Perhatikan: ᮊ = Ka, ᮌ = Ga (seperti '77' melengkung), ᮞ = Sa, dan ᮠ = Ha (bentuk sederhana berombak).",
  },
  l5_q3: {
    audioText: 'pamaéh',
    audioLabel: 'Dengar: pamaéh',
    hint: "Kata 'paéh' dalam Bahasa Sunda artinya mati/mematikan — tanda ini mematikan vokal bawaan /a/.",
    answerAudio: 'pamaéh',
  },
  l5_q4: {
    audioText: 'hampang birit',
    audioLabel: 'Dengar: hampang birit',
    hint: "'Hampang' berarti ringan (tidak berat/tidak malas bergerak saat diminta tolong).",
    answerAudio: 'hampang birit',
  },
  l5_q5: {
    audioText: 'Caina hérang laukna beunang',
    audioLabel: 'Dengar peribahasa',
    hint: "Bayangkan memancing tanpa membuat air kolam keruh — tujuan tercapai tanpa kekacauan.",
    answerAudio: 'Caina hérang laukna beunang',
  },
  l5_q6: {
    hint: "Istilah ini berasal dari kata 'sindir' — menyampaikan maksud secara halus lewat sampiran dan isi.",
    answerAudio: 'Sisindiran',
  },
};

export interface VowelGuideItem {
  key: 'a' | 'i' | 'u' | 'é' | 'e' | 'eu' | 'o';
  name: string;
  ipa: string;
  tip: string;
  examples: Array<{word: string; meaning: string}>;
  demoKey?: VowelKey;
}

export const SUNDANESE_VOWELS: VowelGuideItem[] = [
  {
    key: 'é',
    name: 'é (Taling)',
    ipa: '/e/ – /ɛ/',
    tip: 'Lidah agak ke depan, mulut sedikit terbuka dan terang — sama seperti pada kata Indonesia "sate", "meja", atau "bebek".',
    examples: [
      {word: 'béas', meaning: 'beras'},
      {word: 'héjo', meaning: 'hijau'},
      {word: 'énjing', meaning: 'pagi'},
    ],
    demoKey: 'é',
  },
  {
    key: 'e',
    name: 'e (Pepet)',
    ipa: '/ə/',
    tip: 'Bunyi netral, pendek, dan ringan di tengah mulut — sama seperti pada kata Indonesia "emas", "kelas", atau "enam".',
    examples: [
      {word: 'entong', meaning: 'jangan'},
      {word: 'endog', meaning: 'telur'},
      {word: 'genep', meaning: 'enam'},
    ],
    demoKey: 'e',
  },
  {
    key: 'eu',
    name: 'eu (Vokal Khas Sunda)',
    ipa: '/ɤ/ – /ɨ/',
    tip: 'Bibir rileks tidak membulat, lidah agak mundur ke tengah-belakang. Diucapkan satu bunyi utuh (bukan "e-u").',
    examples: [
      {word: 'beureum', meaning: 'merah'},
      {word: 'peuyeum', meaning: 'tape singkong'},
      {word: 'euweuh', meaning: 'tidak ada'},
    ],
    demoKey: 'eu',
  },
  {
    key: 'a',
    name: 'a',
    ipa: '/a/',
    tip: 'Terbuka jernih seperti "a" pada kata "makan" atau "sapa".',
    examples: [{word: 'abdi', meaning: 'saya (lemes)'}],
  },
  {
    key: 'i',
    name: 'i',
    ipa: '/i/',
    tip: 'Jelas di depan atas seperti pada kata "ikan" atau "hijau".',
    examples: [{word: 'imah', meaning: 'rumah (loma)'}],
  },
  {
    key: 'u',
    name: 'u',
    ipa: '/u/',
    tip: 'Bibir membulat ke depan seperti pada kata "suku" atau "buku".',
    examples: [{word: 'urang', meaning: 'saya/kita (loma)'}],
  },
  {
    key: 'o',
    name: 'o',
    ipa: '/o/ – /ɔ/',
    tip: 'Bulat mantap seperti pada kata "toko" atau "sore".',
    examples: [{word: 'sonten', meaning: 'sore'}],
  },
];

export const UNDAK_USUK_TABLE = [
  {arti: 'Saya', loma: 'urang / kuring', sorangan: 'abdi / sim kuring', batur: '—'},
  {arti: 'Kamu / Anda', loma: 'manéh', sorangan: '—', batur: 'anjeun / Bapa / Ibu'},
  {arti: 'Pergi', loma: 'indit', sorangan: 'mios', batur: 'angkat'},
  {arti: 'Makan', loma: 'dahar', sorangan: 'neda', batur: 'tuang'},
  {arti: 'Rumah', loma: 'imah', sorangan: 'rorompok', batur: 'bumi'},
  {arti: 'Tidak ada', loma: 'euweuh', sorangan: 'teu aya', batur: 'teu aya'},
  {arti: 'Pulang', loma: 'balik', sorangan: 'wangsul', batur: 'mulih'},
  {arti: 'Tidur', loma: 'saré', sorangan: 'mondok', batur: 'kulem'},
];

export const AKSARA_NGALAGENA = [
  {glyph: 'ᮊ', latin: 'ka'},
  {glyph: 'ᮌ', latin: 'ga'},
  {glyph: 'ᮍ', latin: 'nga'},
  {glyph: 'ᮎ', latin: 'ca'},
  {glyph: 'ᮏ', latin: 'ja'},
  {glyph: 'ᮑ', latin: 'nya'},
  {glyph: 'ᮒ', latin: 'ta'},
  {glyph: 'ᮓ', latin: 'da'},
  {glyph: 'ᮔ', latin: 'na'},
  {glyph: 'ᮕ', latin: 'pa'},
  {glyph: 'ᮘ', latin: 'ba'},
  {glyph: 'ᮙ', latin: 'ma'},
  {glyph: 'ᮚ', latin: 'ya'},
  {glyph: 'ᮛ', latin: 'ra'},
  {glyph: 'ᮜ', latin: 'la'},
  {glyph: 'ᮝ', latin: 'wa'},
  {glyph: 'ᮞ', latin: 'sa'},
  {glyph: 'ᮠ', latin: 'ha'},
];
