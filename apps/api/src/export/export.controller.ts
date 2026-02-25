import { Controller, Post, Param, Body, Res, UseGuards, Req } from '@nestjs/common';
import { Response, Request } from 'express';
import { ExportService, ExportOptions } from './export.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('export')
@UseGuards(JwtAuthGuard)
export class ExportController {
    constructor(private readonly exportService: ExportService) { }

    @Post('family-tree/:id')
    async exportFamilyTree(
        @Param('id') id: string,
        @Body() body: ExportOptions,
        @Res() res: Response,
        @Req() req: Request & { user: any }
    ) {
        try {
            const pdfBuffer = await this.exportService.generateFamilyTreePdf(id, body);

            res.set({
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="family-tree-${id}.pdf"`,
                'Content-Length': pdfBuffer.length,
            });
            res.end(pdfBuffer);
        } catch (error: any) {
            res.status(500).json({ message: 'Failed to generate PDF', error: error.message });
        }
    }
}
