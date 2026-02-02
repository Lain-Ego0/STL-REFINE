
import React, { useState } from 'react';
import { Upload, Box, FileText, ChevronRight } from 'lucide-react';
import { Language, Theme } from '../types';

const t = {
  zh: {
    start: "准备分析模型",
    desc: "支持二进制及 ASCII 格式 STL",
    btn: "导入 3D 组件",
    limit: "最大 50MB",
    format: "自动顶点焊接"
  },
  en: {
    start: "Ready for Analysis",
    desc: "Standard Tessellation Language (.STL)",
    btn: "Import 3D Component",
    limit: "Max 50MB",
    format: "Auto-Welded Topology"
  }
};

interface FileDropZoneProps {
  onFileDrop: (file: File) => void;
  isLoading: boolean;
  language: Language;
  theme: Theme;
}

export const FileDropZone: React.FC<FileDropZoneProps> = ({ onFileDrop, isLoading, language, theme }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const cur = t[language];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = () => {
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.name.toLowerCase().endsWith('.stl'))) {
      onFileDrop(file);
    } else {
      alert('Please upload a valid STL file.');
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileDrop(file);
    }
  };

  const zoneBg = theme === 'light' ? 'bg-white/40 border-gray-300' : 'bg-gray-900/40 border-gray-800';
  const textTitle = theme === 'light' ? 'text-gray-800' : 'text-gray-200';

  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          w-full max-w-xl aspect-video rounded-lg border-2 border-dashed flex flex-col items-center justify-center transition-all duration-300
          ${isDragActive ? 'border-[#0696D7] bg-white/80 scale-[1.02]' : `${zoneBg} hover:border-gray-400 shadow-sm`}
          ${isLoading ? 'opacity-50 pointer-events-none' : ''}
        `}
      >
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-[#0696D7] blur-3xl opacity-10 rounded-full"></div>
          <div className={`relative border p-6 rounded-2xl shadow-sm ${theme === 'light' ? 'bg-white border-gray-100' : 'bg-gray-800 border-gray-700'}`}>
            <Box size={40} className={`text-[#0696D7] ${isLoading ? 'animate-bounce' : ''}`} />
          </div>
        </div>

        <h3 className={`text-xl font-bold tracking-tight mb-2 ${textTitle}`}>
          {isLoading ? (language === 'zh' ? '正在读取...' : 'Processing...') : cur.start}
        </h3>
        <p className="text-gray-500 text-[10px] mono-font mb-8 text-center max-w-xs uppercase tracking-widest font-bold">
          {cur.desc}
        </p>

        <label className="group relative cursor-pointer">
          <input 
            type="file" 
            className="hidden" 
            accept=".stl"
            onChange={handleFileInput}
          />
          <div className="px-10 py-3 bg-[#0696D7] text-white text-[10px] font-bold uppercase tracking-widest rounded shadow-md hover:bg-[#0581b8] transition-all flex items-center gap-2">
            {cur.btn} <ChevronRight size={14}/>
          </div>
        </label>
        
        <div className="mt-10 flex gap-6 text-[9px] text-gray-400 font-bold uppercase tracking-widest">
          <span className="flex items-center gap-2"><Upload size={12} className="text-[#0696D7]"/> {cur.limit}</span>
          <span className="flex items-center gap-2"><FileText size={12} className="text-[#0696D7]"/> {cur.format}</span>
        </div>
      </div>
    </div>
  );
};
