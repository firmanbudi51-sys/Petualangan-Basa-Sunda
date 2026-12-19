import {AUTHOR_NAME} from './storage';
import {GAME_ASSETS} from '../data/assets';

export interface CertificateData {
  fullName: string;
  averageScore: number;
  totalScore: number;
  rankTitle: string;
  completedLevels: number;
  editionName: string;
  issuedDate: string;
}

function loadLogoImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Menggambar sertifikat kelulusan resmi Petualangan Basa Sunda pada canvas resolusi tinggi
 * (1600 x 1130 px) lengkap dengan logo YU DIAJAR dan mengunduhnya sebagai file PNG.
 */
export async function downloadCertificatePng(data: CertificateData) {
  const width = 1600;
  const height = 1130;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm parchment background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#FCFBF6');
  bg.addColorStop(0.5, '#F6F1E4');
  bg.addColorStop(1, '#EFE8D4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative forest frame
  ctx.strokeStyle = '#143D2B';
  ctx.lineWidth = 22;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Inner gold hairline border
  ctx.strokeStyle = '#C49222';
  ctx.lineWidth = 4;
  ctx.strokeRect(72, 72, width - 144, height - 144);

  ctx.strokeStyle = '#174530';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(86, 86, width - 172, height - 172);

  // Four corner diamond ornaments
  const corners = [
    [98, 98],
    [width - 98, 98],
    [98, height - 98],
    [width - 98, height - 98],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#C49222';
    ctx.fillRect(-10, -10, 20, 20);
    ctx.fillStyle = '#143D2B';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  });

  // Top YU DIAJAR logo (with crest fallback)
  const logoImg = await loadLogoImage(GAME_ASSETS.gameLogo);
  if (logoImg) {
    ctx.drawImage(logoImg, width / 2 - 64, 108, 128, 128);
  } else {
    ctx.save();
    ctx.translate(width / 2, 178);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#174530';
    ctx.strokeStyle = '#D4A024';
    ctx.lineWidth = 4;
    ctx.fillRect(-34, -34, 68, 68);
    ctx.strokeRect(-34, -34, 68, 68);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5E6BF';
    ctx.font = 'bold 28px "Noto Sans Sundanese", Georgia, serif';
    ctx.fillText('ᮞ', width / 2, 189);
  }

  ctx.textAlign = 'center';

  // Subtitle
  ctx.fillStyle = '#8A6112';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PIAGAM PENGHARGAAN BELAJAR', width / 2, 268);

  // Main Title
  ctx.fillStyle = '#143D2B';
  ctx.font = '700 66px "Fraunces", Georgia, serif';
  ctx.fillText('Sertifikat Kelulusan', width / 2, 350);

  ctx.fillStyle = '#4B5C53';
  ctx.font = '500 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Dengan bangga diberikan kepada:', width / 2, 424);

  // Recipient Name
  ctx.fillStyle = '#10251A';
  ctx.font = '700 60px "Fraunces", Georgia, serif';
  const safeName = data.fullName.length > 32 ? `${data.fullName.slice(0, 31)}…` : data.fullName;
  ctx.fillText(safeName, width / 2, 514);

  // Golden underline beneath name
  ctx.strokeStyle = '#C49222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 330, 542);
  ctx.lineTo(width / 2 + 330, 542);
  ctx.stroke();

  // Body statement
  ctx.fillStyle = '#2E3F36';
  ctx.font = '500 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'Atas keberhasilannya menyelesaikan pembelajaran interaktif pada game',
    width / 2,
    604,
  );
  ctx.fillStyle = '#143D2B';
  ctx.font = '700 30px "Fraunces", Georgia, serif';
  ctx.fillText(`Petualangan Basa Sunda — ${data.editionName}`, width / 2, 650);

  // Score Summary Band
  ctx.fillStyle = '#143D2B';
  ctx.fillRect(width / 2 - 430, 700, 860, 128);
  ctx.strokeStyle = '#D4A024';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(width / 2 - 430, 700, 860, 128);

  const cols = [
    {label: 'NILAI AKHIR', value: `${data.averageScore} / 100`, x: width / 2 - 270},
    {label: 'TOTAL POIN', value: `${data.totalScore} / 500`, x: width / 2},
    {label: 'PERINGKAT / PREDIKAT', value: data.rankTitle, x: width / 2 + 270},
  ];
  cols.forEach((c) => {
    ctx.fillStyle = '#E7C266';
    ctx.font = '600 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(c.label, c.x, 742);
    ctx.fillStyle = '#FBF9F2';
    ctx.font =
      c.value.length > 13
        ? '700 24px "Fraunces", Georgia, serif'
        : '700 34px "Fraunces", Georgia, serif';
    ctx.fillText(c.value, c.x, 792);
  });

  // Bottom details & signature
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4B5C53';
  ctx.font = '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Level Selesai: ${data.completedLevels} dari 5 Level`, 160, 938);
  ctx.fillText(`Tanggal Terbit: ${data.issuedDate}`, 160, 974);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#4B5C53';
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Penyusun & Author Game', width - 160, 916);

  ctx.fillStyle = '#143D2B';
  ctx.font = '700 36px "Fraunces", Georgia, serif';
  ctx.fillText(AUTHOR_NAME, width - 160, 968);

  ctx.strokeStyle = '#C49222';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width - 420, 982);
  ctx.lineTo(width - 160, 982);
  ctx.stroke();

  // Trigger download
  const slug = data.fullName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const link = document.createElement('a');
  link.download = `Sertifikat_Petualangan_Basa_Sunda_${slug || 'Peserta'}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
