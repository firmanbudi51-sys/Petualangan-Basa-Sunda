import {QUESTION_BANK} from './questionBank';
import type {LevelData, QuestionEnrichment, QuizQuestion} from '../types/game';

/**
 * Sistem Pembaruan Soal Otomatis Setiap 3 Hari Sekali.
 * Setiap siklus 3 hari (72 jam), satu paket soal segar (edisi baru) otomatis
 * digabungkan ke dalam Level 1–5 agar latihan terus relevan dan tidak membosankan.
 */
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

interface RotatingQuestionPack {
  packName: string;
  byLevel: Record<number, Array<{question: QuizQuestion; enrichment: QuestionEnrichment}>>;
}

export const ROTATING_PACKS: RotatingQuestionPack[] = [
  {
    packName: 'Edisi Lembur Priangan',
    byLevel: {
      1: [
        {
          question: {
            id: 'upd_p1_l1',
            type: 'multiple_choice',
            category: 'Soal Baru · Vokal eu',
            question: "Kata bahasa Sunda untuk 'hutan' yang menggunakan vokal ganda 'eu' adalah...",
            options: ['léwéng', 'leuweung', 'leweng', 'leuweng'],
            answer: 'leuweung',
            explanation:
              "'Leuweung' menggunakan dua vokal 'eu' khas Sunda dan berarti hutan.",
            isFreshUpdate: true,
          },
          enrichment: {
            audioText: 'leuweung',
            audioLabel: 'Dengarkan bunyi kata',
            hint: "Kedua suku katanya memakai vokal 'eu', bukan 'é' maupun 'e' pepet.",
            vowelCompare: ['é', 'e', 'eu'],
            answerAudio: 'leuweung',
          },
        },
      ],
      2: [
        {
          question: {
            id: 'upd_p1_l2',
            type: 'multiple_choice',
            category: 'Soal Baru · Angka',
            question: 'Angka 6, 7, dan 8 dalam Bahasa Sunda secara berurutan adalah...',
            options: [
              'lima, genep, tujuh',
              'genep, tujuh, dalapan',
              'tujuh, dalapan, salapan',
              'opat, lima, genep',
            ],
            answer: 'genep, tujuh, dalapan',
            explanation: '6 = genep, 7 = tujuh, 8 = dalapan, 9 = salapan, 10 = sapuluh.',
            isFreshUpdate: true,
          },
          enrichment: {
            hint: "Angka 6 dimulai dengan huruf G ('genep'), diikuti tujuh dan dalapan.",
            answerAudio: 'genep, tujuh, dalapan',
          },
        },
      ],
      3: [
        {
          question: {
            id: 'upd_p1_l3',
            type: 'multiple_choice',
            category: 'Soal Baru · Undak Usuk',
            question:
              "Bentuk halus untuk menghormati orang tua (lemes keur ka batur) dari kata 'saré' (tidur) adalah...",
            options: ['mondok', 'kulem', 'saré', 'héés'],
            answer: 'kulem',
            explanation:
              "Tidur: loma = saré, lemes keur sorangan = mondok, lemes keur ka batur = kulem.",
            isFreshUpdate: true,
          },
          enrichment: {
            hint: "'Mondok' digunakan untuk diri sendiri, sedangkan satu kata lain dipakai untuk menghormati orang lain.",
            answerAudio: 'kulem',
          },
        },
      ],
      4: [
        {
          question: {
            id: 'upd_p1_l4',
            type: 'dialog_npc',
            npc: 'Tetangga',
            question:
              "Saat berpapasan di sore hari dengan tetangga yang lebih tua, sapaan paling santun adalah...",
            options: [
              'Manéh rék ka mana?',
              'Wilujeng sonten, Pa!',
              'Wilujeng énjing, Pa!',
              'Héy, kumaha damang?',
            ],
            answer: 'Wilujeng sonten, Pa!',
            explanation:
              "'Wilujeng sonten' berarti selamat sore dalam ragam halus (lemes).",
            isFreshUpdate: true,
          },
          enrichment: {
            npcKey: 'tetangga',
            npcRegister: 'Soal Baru · Sapaan Sore',
            hint: 'Sore dalam Bahasa Sunda adalah sonten.',
            answerAudio: 'Wilujeng sonten, Pa!',
          },
        },
      ],
      5: [
        {
          question: {
            id: 'upd_p1_l5',
            type: 'multiple_choice',
            category: 'Soal Baru · Aksara Ngalagena',
            question: "Aksara Sunda 'ᮙ' dibaca...",
            options: ['Pa', 'Ma', 'Na', 'Ba'],
            answer: 'Ma',
            explanation: 'ᮙ dibaca Ma, sedangkan ᮕ = Pa, ᮔ = Na, dan ᮘ = Ba.',
            isFreshUpdate: true,
          },
          enrichment: {
            accentScript: 'ᮙ',
            hint: 'Ingat urutan ngalagena: pa, ba, ma — aksara ini terlihat menyerupai kurva datar dengan tiang di kanan.',
            answerAudio: 'Ma',
          },
        },
      ],
    },
  },
  {
    packName: 'Edisi Sawah & Alam',
    byLevel: {
      1: [
        {
          question: {
            id: 'upd_p2_l1',
            type: 'multiple_choice',
            category: 'Soal Baru · Vokal eu',
            question: "Kata Bahasa Sunda untuk 'api' yang benar penulisannya adalah...",
            options: ['seneu', 'seuneu', 'séné', 'sene'],
            answer: 'seuneu',
            explanation: "'Seuneu' menggunakan vokal ganda 'eu' dan berarti api.",
            isFreshUpdate: true,
          },
          enrichment: {
            audioText: 'seuneu',
            audioLabel: 'Dengarkan bunyi kata',
            hint: "Perhatikan kedua suku kata sama-sama berbunyi 'eu'.",
            vowelCompare: ['é', 'e', 'eu'],
            answerAudio: 'seuneu',
          },
        },
      ],
      2: [
        {
          question: {
            id: 'upd_p2_l2',
            type: 'multiple_choice',
            category: 'Soal Baru · Kata Tanya',
            question: "Jika ingin bertanya 'Mengapa kamu tidak datang?', kata tanya yang tepat adalah...",
            options: ['Saha', 'Iraha', 'Kunaon', 'Di mana'],
            answer: 'Kunaon',
            explanation: "'Kunaon' berarti mengapa/kenapa, sedangkan 'saha' siapa dan 'iraha' kapan.",
            isFreshUpdate: true,
          },
          enrichment: {
            hint: "Berasal dari kata 'naon' (apa) yang diberi awalan 'ku-'.",
            answerAudio: 'Kunaon',
          },
        },
      ],
      3: [
        {
          question: {
            id: 'upd_p2_l3',
            type: 'multiple_choice',
            category: 'Soal Baru · Lemes Sorangan',
            question: "Kata 'pulang' dalam ragam lemes untuk diri sendiri adalah...",
            options: ['mulih', 'wangsul', 'balik', 'indit'],
            answer: 'wangsul',
            explanation:
              "Pulang: loma = balik, lemes keur sorangan = wangsul, lemes keur ka batur = mulih.",
            isFreshUpdate: true,
          },
          enrichment: {
            hint: "'Mulih' dipakai untuk orang yang dihormati. Untuk diri sendiri gunakan kata berawalan W.",
            answerAudio: 'wangsul',
          },
        },
      ],
      4: [
        {
          question: {
            id: 'upd_p2_l4',
            type: 'reading',
            passage:
              'Saban poé Minggu, Budi jeung keluargana sok olahraga di lapangan. Sanggeus capé, maranéhna nginum cai hérang jeung dahar cau.',
            question: 'Apa yang diminum dan dimakan keluarga Budi setelah berolahraga?',
            options: [
              'Kopi dan roti',
              'Air jernih dan pisang',
              'Teh manis dan singkong',
              'Susu dan jagung',
            ],
            answer: 'Air jernih dan pisang',
            explanation: "'Cai hérang' artinya air jernih/air putih dan 'cau' artinya pisang.",
            isFreshUpdate: true,
          },
          enrichment: {
            passageAudio:
              'Saban poé Minggu, Budi jeung keluargana sok olahraga di lapangan. Sanggeus capé, maranéhna nginum cai hérang jeung dahar cau.',
            hint: "Perhatikan dua kata terakhir di bacaan: 'cai hérang' dan 'cau'.",
            answerAudio: 'cai hérang jeung cau',
          },
        },
      ],
      5: [
        {
          question: {
            id: 'upd_p2_l5',
            type: 'multiple_choice',
            category: 'Soal Baru · Paribasa',
            question: "Arti dari babasan 'panjang leungeun' adalah...",
            options: ['Suka menolong', 'Suka mencuri / mengambil barang orang', 'Rajin bekerja', 'Sabar'],
            answer: 'Suka mencuri / mengambil barang orang',
            explanation: "'Panjang leungeun' bermakna kiasan suka mengambil barang milik orang lain.",
            isFreshUpdate: true,
          },
          enrichment: {
            audioText: 'panjang leungeun',
            audioLabel: 'Dengar: panjang leungeun',
            hint: 'Sama seperti ungkapan kiasan dalam Bahasa Indonesia "panjang tangan".',
            answerAudio: 'panjang leungeun',
          },
        },
      ],
    },
  },
  {
    packName: 'Edisi Budaya Pasundan',
    byLevel: {
      1: [
        {
          question: {
            id: 'upd_p3_l1',
            type: 'multiple_choice',
            category: 'Soal Baru · Vokal é (taling)',
            question: "Kata 'pélak' (tanam) memiliki huruf é yang dibaca sama dengan huruf e pada kata...",
            options: ['perut', 'emas', 'meja', 'enam'],
            answer: 'meja',
            explanation: "Tanda é (taling) berbunyi terbuka dan jernih seperti pada kata 'meja' dan 'sate'.",
            isFreshUpdate: true,
          },
          enrichment: {
            audioText: 'pélak',
            audioLabel: 'Dengar: pélak',
            hint: 'Pilih kata Indonesia yang bunyi vokal e-nya tidak lemah/pepet.',
            vowelCompare: ['é', 'e'],
            answerAudio: 'meja',
          },
        },
      ],
      2: [
        {
          question: {
            id: 'upd_p3_l2',
            type: 'multiple_choice',
            category: 'Soal Baru · Keluarga',
            question: 'Dalam Bahasa Sunda, sebutan sopan untuk kakak laki-laki dan kakak perempuan adalah...',
            options: ['adi dan lanceuk', 'aa dan tétéh', 'aki dan nini', 'emang dan bibi'],
            answer: 'aa dan tétéh',
            explanation: "'Aa' atau 'Akang' untuk kakak laki-laki, sedangkan 'Tétéh' untuk kakak perempuan.",
            isFreshUpdate: true,
          },
          enrichment: {
            hint: 'Sapaan akrab khas Jawa Barat yang sangat terkenal di Bandung.',
            answerAudio: 'aa jeung tétéh',
          },
        },
      ],
      3: [
        {
          question: {
            id: 'upd_p3_l3',
            type: 'multiple_choice',
            category: 'Soal Baru · Tata Bahasa',
            question: "Bagaimana terjemahan sopan untuk 'Rumah Bapak sangat besar'?",
            options: [
              'Imah Bapa gedé pisan.',
              'Bumi Bapa ageung pisan.',
              'Rorompok Bapa gedé pisan.',
              'Imah manéh ageung pisan.',
            ],
            answer: 'Bumi Bapa ageung pisan.',
            explanation:
              "Untuk menghormati orang lain gunakan 'bumi' (rumah, lemes ka batur) dan 'ageung' (besar, lemes).",
            isFreshUpdate: true,
          },
          enrichment: {
            hint: "'Rorompok' untuk rumah sendiri, sedangkan untuk rumah Bapak/Ibu gunakan kata 'bumi'.",
            answerAudio: 'Bumi Bapa ageung pisan.',
          },
        },
      ],
      4: [
        {
          question: {
            id: 'upd_p3_l4',
            type: 'multiple_choice',
            category: 'Soal Baru · Dongéng Sunda',
            question: 'Dalam legenda Gunung Tangkuban Parahu, tokoh anak yang membuat perahu dalam semalam adalah...',
            options: ['Lutung Kasarung', 'Sangkuriang', 'Kabayan', 'Ciung Wanara'],
            answer: 'Sangkuriang',
            explanation:
              'Sangkuriang menendang perahu buatannya hingga terbalik menjadi Gunung Tangkuban Parahu.',
            isFreshUpdate: true,
          },
          enrichment: {
            hint: 'Kisah ini berasal dari daerah Bandung Utara dan sangat erat dengan Dayang Sumbi.',
            answerAudio: 'Sangkuriang',
          },
        },
      ],
      5: [
        {
          question: {
            id: 'upd_p3_l5',
            type: 'multiple_choice',
            category: 'Soal Baru · Aksara Ngalagena',
            question: "Aksara Sunda 'ᮠ' dibaca...",
            options: ['Sa', 'Ha', 'Ka', 'La'],
            answer: 'Ha',
            explanation: 'ᮠ adalah aksara ngalagena terakhir dari 18 aksara dasar: Ha.',
            isFreshUpdate: true,
          },
          enrichment: {
            accentScript: 'ᮠ',
            hint: 'Aksara terakhir dalam urutan baku ka-ga-nga-...-wa-sa-ha.',
            answerAudio: 'Ha',
          },
        },
      ],
    },
  },
];

export interface ActiveQuestionBankInfo {
  cycle: number;
  packName: string;
  nextUpdateLabel: string;
  levels: LevelData[];
  extraEnrichments: Record<string, QuestionEnrichment>;
}

export function getCycleInfo(nowMs = Date.now()) {
  const cycle = Math.floor(nowMs / THREE_DAYS_MS);
  const nextCycleStartMs = (cycle + 1) * THREE_DAYS_MS;
  const remainingMs = Math.max(0, nextCycleStartMs - nowMs);
  const days = Math.floor(remainingMs / (24 * 60 * 60 * 1000));
  const hours = Math.floor((remainingMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const packIndex = cycle % ROTATING_PACKS.length;
  const pack = ROTATING_PACKS[packIndex];
  const nextUpdateLabel =
    days > 0 ? `${days} hari ${hours} jam lagi` : `${Math.max(1, hours)} jam lagi`;
  return {cycle, packIndex, pack, nextUpdateLabel, nextCycleStartMs};
}

export function getActiveQuestionBank(nowMs = Date.now()): ActiveQuestionBankInfo {
  const {cycle, pack, nextUpdateLabel} = getCycleInfo(nowMs);
  const extraEnrichments: Record<string, QuestionEnrichment> = {};

  const levels: LevelData[] = QUESTION_BANK.levels.map((lvl) => {
    const freshItems = pack.byLevel[lvl.level] ?? [];
    freshItems.forEach((item) => {
      extraEnrichments[item.question.id] = item.enrichment;
    });
    const combinedQuestions = [...lvl.questions, ...freshItems.map((i) => i.question)];
    const minPass = Math.ceil(combinedQuestions.length * 0.8);
    return {
      ...lvl,
      passRuleText: `Minimal 80% benar (${minPass} dari ${combinedQuestions.length} misi)`,
      questions: combinedQuestions,
    };
  });

  return {
    cycle,
    packName: pack.packName,
    nextUpdateLabel,
    levels,
    extraEnrichments,
  };
}
