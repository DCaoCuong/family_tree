import { Injectable, Logger } from '@nestjs/common';
import puppeteer from 'puppeteer';

export interface ExportOptions {
    size?: string;
    orientation?: 'portrait' | 'landscape';
    style?: string;
    htmlContent?: string;
}

@Injectable()
export class ExportService {
    private readonly logger = new Logger(ExportService.name);

    async generateFamilyTreePdf(id: string, options: ExportOptions): Promise<Buffer> {
        this.logger.log(`Generating PDF for family tree ${id} with options: ${JSON.stringify(options)}`);

        let browser;
        try {
            browser = await puppeteer.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
            });
            const page = await browser.newPage();

            const treeHtml = options.htmlContent || '<p>No tree content provided.</p>';

            const html = `
                <!DOCTYPE html>
                <html>
                    <head>
                        <meta charset="UTF-8">
                        <title>Family Tree ${id}</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <style>
                            body { font-family: sans-serif; background: #0f172a; padding: 0; margin: 0; color: white;}
                            /* Base React Flow styles needed for rendering */
                            .react-flow__viewport { transform-origin: 0 0; }
                            .react-flow__node { position: absolute; }
                            .react-flow__edge { position: absolute; pointer-events: none; }
                            .react-flow__edge-path { stroke-width: 2; fill: none; }
                        </style>
                    </head>
                    <body>
                        <div style="padding: 20px; text-align: center;">
                            <h1 style="font-size: 24px; font-weight: bold; margin-bottom: 10px;">Gia Phả Dòng Họ</h1>
                        </div>
                        <div style="width: 100%; height: 100%; position: relative; overflow: visible;">
                            \${treeHtml}
                        </div>
                    </body>
                </html>
            `;

            await page.setContent(html, { waitUntil: 'load' });

            const format = (options.size as any) || 'A4';
            const landscape = options.orientation === 'landscape';

            const pdf = await page.pdf({
                format,
                landscape,
                printBackground: true,
                margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
            });

            return Buffer.from(pdf);
        } catch (error: any) {
            this.logger.error(`Failed to generate PDF: ${error.message}`, error.stack);
            throw error;
        } finally {
            if (browser) {
                await browser.close();
            }
        }
    }
}
