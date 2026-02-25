import React, { useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';

interface ExportTreeDialogProps {
    treeId: string;
    rfInstance?: any;
}

export function ExportTreeDialog({ treeId, rfInstance }: ExportTreeDialogProps) {
    const [open, setOpen] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [size, setSize] = useState('A4');
    const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');
    const [style, setStyle] = useState('default');

    const handleExport = async () => {
        try {
            setIsExporting(true);

            const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api';
            const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;

            // Try to capture SVG
            let svgContent = '';
            if (rfInstance) {
                const domNode = document.querySelector('.react-flow__viewport');
                if (domNode) {
                    // Capture the HTML of the viewport which contains the rendered nodes and edges
                    // We clone the node to inject styles if needed later, but outerHTML is fine for now
                    svgContent = domNode.outerHTML;
                }
            }

            const res = await fetch(`${API_BASE_URL}/export/family-tree/${treeId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ size, orientation, style, htmlContent: svgContent })
            });

            if (!res.ok) {
                throw new Error('Failed to export family tree');
            }

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `family-tree-${treeId}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            setOpen(false);
        } catch (error) {
            console.error('Failed to export family tree:', error);
            alert('Failed to export. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 text-white rounded-md border border-white/10 transition-colors"
            >
                <Download className="w-4 h-4" />
                Xuất PDF
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-slate-900 border border-white/10 rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-white/10">
                            <h2 className="text-lg font-semibold text-white">Xuất Gia Phả PDF</h2>
                            <button
                                onClick={() => setOpen(false)}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-4 space-y-4">
                            <p className="text-sm text-gray-400">
                                Tạo tệp PDF chất lượng cao của gia phả để in ấn hoặc chia sẻ.
                            </p>

                            <div className="space-y-3">
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <label className="text-sm font-medium text-gray-300 text-right">Khổ giấy</label>
                                    <select
                                        value={size}
                                        onChange={(e) => setSize(e.target.value)}
                                        className="col-span-2 w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                    >
                                        <option value="A4">A4 (Tiêu chuẩn)</option>
                                        <option value="A3">A3 (Lớn)</option>
                                        <option value="A0">A0 (Poster)</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-3 items-center gap-4">
                                    <label className="text-sm font-medium text-gray-300 text-right">Hướng giấy</label>
                                    <select
                                        value={orientation}
                                        onChange={(e: any) => setOrientation(e.target.value)}
                                        className="col-span-2 w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                    >
                                        <option value="landscape">Ngang (Landscape)</option>
                                        <option value="portrait">Dọc (Portrait)</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-3 items-center gap-4">
                                    <label className="text-sm font-medium text-gray-300 text-right">Giao diện</label>
                                    <select
                                        value={style}
                                        onChange={(e) => setStyle(e.target.value)}
                                        className="col-span-2 w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                    >
                                        <option value="default">Mặc định</option>
                                        <option value="traditional">Cổ điển</option>
                                        <option value="modern">Hiện đại</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 p-4 border-t border-white/10 bg-slate-800/50">
                            <button
                                onClick={() => setOpen(false)}
                                disabled={isExporting}
                                className="px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 bg-slate-800 border border-white/10 rounded-lg transition-colors"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleExport}
                                disabled={isExporting}
                                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors flex items-center justify-center gap-2 min-w-[100px]"
                            >
                                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Xuất'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
