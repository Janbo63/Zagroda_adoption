/**
 * Certificate Generator Utility
 * Generates personalized adoption certificates as crisp print-ready A4 PDFs
 */

import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export interface CertificateData {
    adoptionId: string;
    adopterName: string;
    alpacaName: string;
    adoptionDate: string;
    tier: 'bronze' | 'silver' | 'gold';
    locale: 'en' | 'pl';
}

export class CertificateGenerator {
    private logoPath: string;
    private alpacasDir: string;
    private outputDir: string;
    private fontRegular: string;
    private fontBold: string;
    private fontOblique: string;
    private hasBundledFonts: boolean;

    constructor() {
        this.logoPath = path.join(process.cwd(), 'public', 'images', 'zagrodanewlogo.png');
        this.alpacasDir = path.join(process.cwd(), 'public', 'images', 'Alpacas');
        this.outputDir = process.env.CERTIFICATE_STORAGE_PATH || path.join(process.cwd(), 'public', 'certificates');

        const fontsDir = path.join(process.cwd(), 'public', 'fonts');
        const reg = path.join(fontsDir, 'DejaVuSans.ttf');
        const bold = path.join(fontsDir, 'DejaVuSans-Bold.ttf');
        const oblique = path.join(fontsDir, 'DejaVuSans-Oblique.ttf');
        this.hasBundledFonts = fs.existsSync(reg) && fs.existsSync(bold) && fs.existsSync(oblique);
        this.fontRegular = this.hasBundledFonts ? reg : 'Helvetica';
        this.fontBold = this.hasBundledFonts ? bold : 'Helvetica-Bold';
        this.fontOblique = this.hasBundledFonts ? oblique : 'Helvetica-Oblique';

        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    private resolveAlpacaPortrait(alpacaName: string): string | null {
        if (!fs.existsSync(this.alpacasDir)) return null;
        const target = alpacaName.trim().toLowerCase();
        const files = fs.readdirSync(this.alpacasDir);
        const match = files.find((f) => {
            const ext = path.extname(f).toLowerCase();
            if (!['.jpg', '.jpeg', '.png'].includes(ext)) return false;
            return path.basename(f, ext).toLowerCase() === target;
        });
        return match ? path.join(this.alpacasDir, match) : null;
    }

    /**
     * Generate a personalized certificate PDF
     */
    async generateCertificate(data: CertificateData): Promise<{ filePath: string; publicUrl: string }> {
        const fileName = `${data.adoptionId}.pdf`;
        const filePath = path.join(this.outputDir, fileName);

        // Create PDF document (A4 Landscape: 842 x 595 pt)
        const docOptions: any = {
            size: [842, 595],
            margins: { top: 0, bottom: 0, left: 0, right: 0 }
        };
        if (this.hasBundledFonts) {
            docOptions.font = this.fontRegular;
        }
        const doc = new PDFDocument(docOptions);

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        const width = 842;
        const height = 595;
        const text = this.getLocalizedText(data.locale);
        const formattedDate = this.formatDate(data.adoptionDate, data.locale);
        const parsedYear = new Date(data.adoptionDate).getFullYear();
        const yearLabel = String(Number.isNaN(parsedYear) ? new Date().getFullYear() : parsedYear);

        // Background parchment & double ornamental border
        doc.rect(0, 0, width, height).fill('#FCF8F0');
        doc.rect(24, 24, width - 48, height - 48).lineWidth(3).stroke('#2F4A3F');
        doc.rect(34, 34, width - 68, height - 68).lineWidth(1.2).stroke('#C59B43');

        for (const [cx, cy] of [[31, 31], [width - 37, 31], [31, height - 37], [width - 37, height - 37]]) {
            doc.rect(cx, cy, 6, 6).fill('#C59B43');
        }

        // Top-left logo
        if (fs.existsSync(this.logoPath)) {
            doc.image(this.logoPath, 54, 48, { width: 96 });
        }

        // Top-center circular alpaca portrait
        const cx = width / 2;
        const cy = 105;
        const r = 52;
        const portraitPath = this.resolveAlpacaPortrait(data.alpacaName);
        if (portraitPath) {
            doc.save();
            doc.circle(cx, cy, r).clip();
            doc.image(portraitPath, cx - r, cy - r, {
                cover: [r * 2, r * 2],
                align: 'center',
                valign: 'center'
            });
            doc.restore();
        } else {
            doc.circle(cx, cy, r).fill('#F3EBD8');
        }
        doc.circle(cx, cy, r + 1).lineWidth(2.5).stroke('#C59B43');
        doc.circle(cx, cy, r + 5).lineWidth(0.8).stroke('#2F4A3F');

        // Top-right Tier pill
        const tierStyles = {
            gold: { fill: '#FFF8E6', stroke: '#C59B43', text: '#8A6518', label: text.tiers.gold },
            silver: { fill: '#F5F5F4', stroke: '#78716C', text: '#44403C', label: text.tiers.silver },
            bronze: { fill: '#FDF4EC', stroke: '#B45309', text: '#92400E', label: text.tiers.bronze },
        };
        const tierStyle = tierStyles[data.tier] || tierStyles.bronze;
        doc.roundedRect(634, 58, 152, 28, 14).fillAndStroke(tierStyle.fill, tierStyle.stroke);
        doc.font(this.fontBold)
            .fontSize(9.5)
            .fillColor(tierStyle.text)
            .text(tierStyle.label, 634, 66, { width: 152, align: 'center', characterSpacing: 1 });

        // Title Block
        doc.font(this.fontBold)
            .fontSize(9.5)
            .fillColor('#8A6518')
            .text(text.eyebrow, 60, 174, { width: width - 120, align: 'center', characterSpacing: 2 });

        doc.font(this.fontBold)
            .fontSize(25)
            .fillColor('#2F4A3F')
            .text(text.title, 60, 192, { width: width - 120, align: 'center', characterSpacing: 1.2 });

        doc.moveTo(271, 230).lineTo(571, 230).lineWidth(1).stroke('#C59B43');

        // Recipient & Body
        doc.font(this.fontOblique)
            .fontSize(13)
            .fillColor('#5C4A3B')
            .text(text.certifiesThat, 60, 246, { width: width - 120, align: 'center' });

        doc.font(this.fontBold)
            .fontSize(30)
            .fillColor('#1F2937')
            .text(data.adopterName.toUpperCase(), 60, 272, { width: width - 120, align: 'center', characterSpacing: 0.8 });

        doc.moveTo(221, 314).lineTo(621, 314).lineWidth(0.9).stroke('#C59B43');

        doc.font(this.fontRegular)
            .fontSize(13.5)
            .fillColor('#4B3B2E')
            .text(`${text.adoptedText} ${formattedDate}`, 60, 328, { width: width - 120, align: 'center' });

        // Alpaca Highlight Card
        doc.roundedRect(241, 366, 360, 66, 8).lineWidth(1.2).fillAndStroke('#FFFFFF', '#C59B43');
        doc.font(this.fontBold)
            .fontSize(9.5)
            .fillColor('#8A6518')
            .text(text.alpacaNameLabel, 241, 378, { width: 360, align: 'center', characterSpacing: 1.5 });
        doc.font(this.fontBold)
            .fontSize(22)
            .fillColor('#2F4A3F')
            .text(data.alpacaName.toUpperCase(), 241, 396, { width: 360, align: 'center', characterSpacing: 1 });

        // Footer Left: Founders signature
        doc.moveTo(64, 500).lineTo(284, 500).lineWidth(0.8).stroke('#8A6518');
        doc.font(this.fontBold)
            .fontSize(11)
            .fillColor('#2F4A3F')
            .text(text.founders, 64, 507, { width: 250, align: 'left' });
        doc.font(this.fontRegular)
            .fontSize(8.5)
            .fillColor('#6B5B4E')
            .text('Zagroda Alpakoterapii • Orłowice 24, 59-630 Mirsk', 64, 523, { width: 260, align: 'left' });

        // Footer Center: Double Gold Seal
        doc.circle(cx, 505, 25).fill('#C59B43');
        doc.circle(cx, 505, 21).lineWidth(1).stroke('#FCF8F0');
        doc.font(this.fontBold)
            .fontSize(11)
            .fillColor('#FFFFFF')
            .text(yearLabel, cx - 25, 495, { width: 50, align: 'center' });
        doc.font(this.fontBold)
            .fontSize(7)
            .fillColor('#FFFFFF')
            .text('ZAT', cx - 25, 510, { width: 50, align: 'center', characterSpacing: 1 });

        // Footer Right: ID, Date, Domain
        doc.font(this.fontBold)
            .fontSize(10)
            .fillColor('#2F4A3F')
            .text(`${text.adoptionIdLabel}: ${data.adoptionId}`, 530, 490, { width: 248, align: 'right' });
        doc.font(this.fontRegular)
            .fontSize(9.5)
            .fillColor('#5C4A3B')
            .text(`${text.dateLabel}: ${formattedDate}`, 530, 506, { width: 248, align: 'right' });
        doc.font(this.fontRegular)
            .fontSize(9)
            .fillColor('#8A6518')
            .text('zagrodaalpakoterapii.com', 530, 522, { width: 248, align: 'right' });

        doc.end();

        await new Promise((resolve, reject) => {
            stream.on('finish', resolve);
            stream.on('error', reject);
        });

        const publicUrl = this.getPublicUrl(fileName);
        return { filePath, publicUrl };
    }

    private getLocalizedText(locale: 'en' | 'pl') {
        const texts = {
            en: {
                eyebrow: 'ZAGRODA ALPAKOTERAPII • IZERA MOUNTAINS, POLAND',
                title: 'ALPACA ADOPTION CERTIFICATE',
                certifiesThat: 'This is to proudly certify that',
                adoptedText: 'has proudly adopted an alpaca from our herd on',
                alpacaNameLabel: 'ADOPTED ALPACA',
                adoptionIdLabel: 'Adoption ID',
                dateLabel: 'Date',
                founders: 'Dorota & Jan Fura',
                tiers: {
                    gold: 'GOLD TIER',
                    silver: 'SILVER TIER',
                    bronze: 'BRONZE TIER'
                }
            },
            pl: {
                eyebrow: 'ZAGRODA ALPAKOTERAPII • ORŁOWICE 24, GÓRY IZERSKIE',
                title: 'CERTYFIKAT ADOPCJI ALPAKI',
                certifiesThat: 'Niniejszym zaświadcza się, że',
                adoptedText: 'z dumą adoptuje alpakę z naszego stada w dniu',
                alpacaNameLabel: 'ADOPTOWANA ALPAKA',
                adoptionIdLabel: 'ID Adopcji',
                dateLabel: 'Data',
                founders: 'Dorota i Jan Fura',
                tiers: {
                    gold: 'PAKIET ZŁOTY',
                    silver: 'PAKIET SREBRNY',
                    bronze: 'PAKIET BRĄZOWY'
                }
            }
        };

        return texts[locale] || texts.en;
    }

    private formatDate(dateString: string, locale: 'en' | 'pl'): string {
        const date = new Date(dateString);

        if (locale === 'pl') {
            return date.toLocaleDateString('pl-PL', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }

        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    private getPublicUrl(fileName: string): string {
        const baseUrl = process.env.CERTIFICATE_PUBLIC_URL || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        return `${baseUrl}/certificates/${fileName}`;
    }

    async deleteCertificate(adoptionId: string): Promise<boolean> {
        const fileName = `${adoptionId}.pdf`;
        const filePath = path.join(this.outputDir, fileName);

        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error deleting certificate:', error);
            return false;
        }
    }
}

export const certificateGenerator = new CertificateGenerator();
