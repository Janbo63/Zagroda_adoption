/**
 * Voucher Generator Utility
 * Generates personalized gift vouchers as PDFs
 */

import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export interface VoucherPDFData {
    code: string;
    amount: number;
    currency: 'EUR' | 'PLN';
    buyerName: string;
    recipientName?: string;
    personalMessage?: string;
    expiryDate: string;
}

export class VoucherGenerator {
    private outputDir: string;
    private logoPath: string;
    private fontRegular: string;
    private fontBold: string;
    private fontOblique: string;
    private hasBundledFonts: boolean;

    constructor() {
        // Output directory for generated vouchers
        this.outputDir = process.env.VOUCHER_STORAGE_PATH || path.join(process.cwd(), 'public', 'vouchers');
        this.logoPath = path.join(process.cwd(), 'public', 'images', 'zagrodanewlogo.png');

        const fontsDir = path.join(process.cwd(), 'public', 'fonts');
        const reg = path.join(fontsDir, 'DejaVuSans.ttf');
        const bold = path.join(fontsDir, 'DejaVuSans-Bold.ttf');
        const oblique = path.join(fontsDir, 'DejaVuSans-Oblique.ttf');
        this.hasBundledFonts = fs.existsSync(reg) && fs.existsSync(bold) && fs.existsSync(oblique);
        this.fontRegular = this.hasBundledFonts ? reg : 'Helvetica';
        this.fontBold = this.hasBundledFonts ? bold : 'Helvetica-Bold';
        this.fontOblique = this.hasBundledFonts ? oblique : 'Helvetica-Oblique';

        // Ensure output directory exists
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    /**
     * Generate a personalized voucher PDF
     */
    async generateVoucher(data: VoucherPDFData): Promise<{ filePath: string; fileName: string }> {
        const fileName = `Voucher-${data.code}.pdf`;
        const filePath = path.join(this.outputDir, fileName);

        // Create PDF document (A5 Landscape: 595.28 x 419.53 points)
        const docOptions: any = {
            size: 'A5',
            layout: 'landscape',
            margins: { top: 40, bottom: 40, left: 40, right: 40 }
        };
        if (this.hasBundledFonts) {
            docOptions.font = this.fontRegular;
        }
        const doc = new PDFDocument(docOptions);

        // Pipe to file
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // --- Background & Border ---
        const width = doc.page.width;
        const height = doc.page.height;

        // Light cream background
        doc.rect(0, 0, width, height).fill('#FFFBF0');

        // Ornamental border
        doc.rect(20, 20, width - 40, height - 40)
            .lineWidth(2)
            .stroke('#D97706'); // Orange-600

        doc.rect(25, 25, width - 50, height - 50)
            .lineWidth(1)
            .stroke('#FCD34D'); // Amber-300

        // --- Design Elements ---

        // Logo (if exists)
        if (fs.existsSync(this.logoPath)) {
            doc.image(this.logoPath, width / 2 - 28, 36, { width: 56 });
        }

        // Title
        doc.font(this.fontBold)
            .fontSize(22)
            .fillColor('#78350F') // Amber-900
            .text('ZAGRODA ALPAKOTERAPII', 40, 88, { align: 'center', width: width - 80 });

        doc.font(this.fontRegular)
            .fontSize(10)
            .text('Alpaca Therapy Farm', 40, 114, { align: 'center', width: width - 80, characterSpacing: 2 });

        // "GIFT VOUCHER"
        doc.font(this.fontBold)
            .fontSize(15)
            .fillColor('#D97706') // Orange-600
            .text('GIFT VOUCHER', 40, 138, { align: 'center', width: width - 80, characterSpacing: 4 });

        // --- Value Section ---
        const amountDisplay = `${data.amount / 100} ${data.currency === 'EUR' ? '€' : 'zł'}`;

        doc.font(this.fontBold)
            .fontSize(46)
            .fillColor('#78350F')
            .text(amountDisplay, 40, 168, { align: 'center', width: width - 80 });

        // --- Details Section ---
        const startY = 242;

        doc.font(this.fontBold).fontSize(12).fillColor('#4B5563').text('To:', 60, startY);
        doc.font(this.fontRegular).text(data.recipientName || 'You', 90, startY, { width: 245 });

        doc.font(this.fontBold).text('From:', 350, startY);
        doc.font(this.fontRegular).text(data.buyerName, 400, startY, { width: 155 });

        // Message (if exists)
        if (data.personalMessage) {
            doc.font(this.fontOblique)
                .fontSize(11)
                .fillColor('#4B5563')
                .text(`"${data.personalMessage}"`, 60, 272, {
                    align: 'center',
                    width: width - 120
                });
        }

        // --- Footer / Code ---
        const bottomY = height - 90;

        // Voucher Code Box
        doc.rect(width / 2 - 100, bottomY, 200, 30)
            .lineWidth(1)
            .stroke('#D97706');

        doc.fontSize(14)
            .font(this.fontBold)
            .fillColor('#000000')
            .text(data.code, 0, bottomY + 7, { align: 'center', width: width });

        // Valid until
        doc.fontSize(9)
            .font(this.fontRegular)
            .fillColor('#6B7280')
            .text(`Valid until: ${data.expiryDate}`, 0, bottomY + 38, { align: 'center', width: width });

        // Finalize PDF
        doc.end();

        // Wait for file to be written
        await new Promise((resolve, reject) => {
            stream.on('finish', resolve);
            stream.on('error', reject);
        });

        return { filePath, fileName };
    }
}

export const voucherGenerator = new VoucherGenerator();
