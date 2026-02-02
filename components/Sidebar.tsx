
import React from 'react';
import { TransformState, STLMetadata, Language, Theme } from '../types';
import { Info, Maximize2, Download, Trash2, Box, Scissors, ToggleLeft, ToggleRight, Play, AlertTriangle, Github, ChevronDown } from 'lucide-react';

const t = {
  zh: {
    general: "基本信息",
    compName: "组件名称",
    filesize: "文件大小",
    origFacets: "原始面数",
    dims: "包围盒尺寸 (mm)",
    waiting: "等待导入",
    decimation: "网格减面",
    strength: "减面强度",
    target: "目标预估",
    faces: "面",
    compute: "执行计算",
    transform: "全局变换",
    scale: "统一比例",
    orientation: "角度调整",
    export: "导出模型",
    clear: "清除并新建",
    noticeTitle: "性能提示",
    noticeBody: "当前模型面数较多，减面计算可能需要数秒。",
    engine: "重构引擎 v2.3",
    topology: "优化索引拓扑",
    author: "作者主页",
    format: "导出格式"
  },
  en: {
    general: "General Information",
    compName: "Component Name",
    filesize: "Filesize",
    origFacets: "Original Facets",
    dims: "Bound Box (mm)",
    waiting: "Awaiting Import",
    decimation: "Mesh Decimation",
    strength: "Reduction Strength",
    target: "Target Estimate",
    faces: "Faces",
    compute: "Compute Result",
    transform: "Global Transform",
    scale: "Uniform Scale",
    orientation: "Orientation (Deg)",
    export: "Export Model",
    clear: "Discard & New",
    noticeTitle: "Performance Notice",
    noticeBody: "This is a high-poly model. Simplification may take several seconds.",
    engine: "Refinement Engine v2.3",
    topology: "Optimized for indexed topology",
    author: "Author Profile",
    format: "Format"
  }
};

interface SidebarProps {
  metadata: STLMetadata | null;
  transform: TransformState;
  setTransform: React.Dispatch<React.SetStateAction<TransformState>>;
  reduction: number;
  setReduction: (val: number) => void;
  isReductionEnabled: boolean;
  setIsReductionEnabled: (val: boolean) => void;
  onSimplify: () => void;
  isProcessing: boolean;
  onExport: () => void;
  onReset: () => void;
  language: Language;
  theme: Theme;
  exportFormat: 'stl' | 'obj' | 'ply';
  setExportFormat: (f: 'stl' | 'obj' | 'ply') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  metadata, transform, setTransform, reduction, setReduction, 
  isReductionEnabled, setIsReductionEnabled, onSimplify, 
  isProcessing, onExport, onReset, language, theme,
  exportFormat, setExportFormat
}) => {
  const cur = t[language];
  
  const handleScaleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTransform(prev => ({ ...prev, scale: parseFloat(e.target.value) }));
  };

  const handleRotationChange = (axis: 'x' | 'y' | 'z', value: string) => {
    setTransform(prev => ({
      ...prev,
      rotation: { ...prev.rotation, [axis]: parseFloat(value) || 0 }
    }));
  };

  const estimatedFaces = metadata ? Math.floor(metadata.originalFaceCount * (1 - reduction)) : 0;
  const isHighPoly = metadata && metadata.originalFaceCount > 150000;

  const sidebarBg = theme === 'light' ? 'bg-white border-gray-200' : 'bg-[#0d0d12] border-gray-800';
  const labelColor = theme === 'light' ? 'text-gray-400' : 'text-gray-500';
  const valColor = theme === 'light' ? 'text-gray-700' : 'text-gray-300';
  const cardBg = theme === 'light' ? 'bg-gray-50/50 border-gray-100' : 'bg-gray-800/40 border-gray-800';

  return (
    <aside className={`w-80 h-full border-r flex flex-col z-20 overflow-y-auto shadow-sm transition-all duration-300 ${sidebarBg}`}>
      <div className="p-6 space-y-10">
        {/* Properties Section */}
        <section>
          <div className={`flex items-center gap-2 mb-4 border-b pb-2 ${theme === 'light' ? 'text-gray-800 border-gray-100' : 'text-gray-200 border-gray-800'}`}>
            <Info size={14} className="text-[#0696D7]" />
            <h2 className="text-[10px] font-bold uppercase tracking-widest">{cur.general}</h2>
          </div>
          
          {metadata ? (
            <div className="space-y-3">
              <div className={`p-3 rounded border ${cardBg}`}>
                <p className={`text-[9px] uppercase tracking-widest mb-1 font-bold ${labelColor}`}>{cur.compName}</p>
                <p className={`text-xs font-semibold truncate ${valColor}`}>{metadata.fileName}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded border ${cardBg}`}>
                  <p className={`text-[9px] uppercase tracking-widest mb-1 font-bold ${labelColor}`}>{cur.filesize}</p>
                  <p className={`text-xs font-semibold ${valColor}`}>{metadata.fileSize}</p>
                </div>
                <div className={`p-3 rounded border ${cardBg}`}>
                  <p className={`text-[9px] uppercase tracking-widest mb-1 font-bold ${labelColor}`}>{cur.origFacets}</p>
                  <p className={`text-xs font-semibold ${valColor}`}>{metadata.originalFaceCount.toLocaleString()}</p>
                </div>
              </div>
              <div className={`p-3 rounded border ${cardBg}`}>
                <p className={`text-[9px] uppercase tracking-widest mb-1 font-bold ${labelColor}`}>{cur.dims}</p>
                <div className="flex justify-between text-[10px] mono-font pt-1">
                  <span className={labelColor}>X <span className={`font-bold ml-1 ${valColor}`}>{metadata.dimensions.x}</span></span>
                  <span className={labelColor}>Y <span className={`font-bold ml-1 ${valColor}`}>{metadata.dimensions.y}</span></span>
                  <span className={labelColor}>Z <span className={`font-bold ml-1 ${valColor}`}>{metadata.dimensions.z}</span></span>
                </div>
              </div>
            </div>
          ) : (
            <div className={`flex flex-col items-center justify-center py-8 border border-dashed rounded ${theme === 'light' ? 'border-gray-200' : 'border-gray-800'}`}>
              <Box className={`${theme === 'light' ? 'text-gray-200' : 'text-gray-800'} mb-2`} size={24} />
              <p className={`text-[9px] uppercase tracking-widest font-bold ${labelColor}`}>{cur.waiting}</p>
            </div>
          )}
        </section>

        {metadata && (
          <section className="space-y-8">
            {/* Decimation Tool */}
            <div className={`transition-opacity ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}>
              <div className={`flex items-center justify-between mb-4 border-b pb-2 ${theme === 'light' ? 'border-gray-100 text-gray-800' : 'border-gray-800 text-gray-200'}`}>
                <div className="flex items-center gap-2">
                  <Scissors size={14} className="text-[#0696D7]" />
                  <h2 className="text-[10px] font-bold uppercase tracking-widest">{cur.decimation}</h2>
                </div>
                <button 
                  onClick={() => setIsReductionEnabled(!isReductionEnabled)}
                  className="text-[#0696D7] transition-transform active:scale-90"
                >
                  {isReductionEnabled ? <ToggleRight size={24} /> : <ToggleLeft size={24} className={theme === 'light' ? 'text-gray-300' : 'text-gray-700'} />}
                </button>
              </div>
              
              {isReductionEnabled && (
                <div className="space-y-5 pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className={`text-[10px] uppercase font-bold ${labelColor}`}>{cur.strength}</label>
                      <span className="text-[10px] font-bold text-[#0696D7]">{(reduction * 100).toFixed(0)}%</span>
                    </div>
                    <input 
                      type="range" min="0" max="0.98" step="0.01" value={reduction}
                      onChange={(e) => setReduction(parseFloat(e.target.value))}
                      className="w-full accent-[#0696D7] h-1.5 rounded-full appearance-none cursor-pointer bg-gray-200/50"
                    />
                  </div>
                  <div className={`p-3 border rounded ${theme === 'light' ? 'bg-blue-50/50 border-blue-100' : 'bg-blue-900/20 border-blue-900/40'}`}>
                     <p className="text-[9px] text-blue-400 uppercase font-bold mb-1">{cur.target}</p>
                     <p className={`text-xs font-bold ${theme === 'light' ? 'text-blue-700' : 'text-blue-300'}`}>{estimatedFaces.toLocaleString()} {cur.faces}</p>
                  </div>
                  {isHighPoly && (
                    <div className={`flex items-start gap-2 p-3 border rounded ${theme === 'light' ? 'bg-amber-50 border-amber-100' : 'bg-amber-900/20 border-amber-900/40'}`}>
                      <AlertTriangle size={14} className="text-amber-500 shrink-0" />
                      <p className={`text-[9px] leading-normal ${theme === 'light' ? 'text-amber-700' : 'text-amber-300'}`}>
                        <strong>{cur.noticeTitle}:</strong> {cur.noticeBody}
                      </p>
                    </div>
                  )}
                  <button onClick={onSimplify} className="w-full py-2.5 bg-[#0696D7] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#0581b8] transition-all rounded shadow-md flex items-center justify-center gap-2">
                    <Play size={12} fill="currentColor"/> {cur.compute}
                  </button>
                </div>
              )}
            </div>

            {/* Transform Tool */}
            <div>
              <div className={`flex items-center gap-2 mb-4 border-b pb-2 ${theme === 'light' ? 'border-gray-100 text-gray-800' : 'border-gray-800 text-gray-200'}`}>
                <Maximize2 size={14} className="text-[#0696D7]" />
                <h2 className="text-[10px] font-bold uppercase tracking-widest">{cur.transform}</h2>
              </div>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between mb-2">
                    <label className={`text-[10px] uppercase font-bold ${labelColor}`}>{cur.scale}</label>
                    <span className={`text-[10px] font-bold ${valColor}`}>{transform.scale.toFixed(2)}x</span>
                  </div>
                  <input type="range" min="0.1" max="10" step="0.05" value={transform.scale}
                    onChange={handleScaleChange} className="w-full accent-[#0696D7] h-1.5 rounded-full appearance-none cursor-pointer bg-gray-200/50"
                  />
                </div>
                <div className="space-y-3">
                  <label className={`text-[10px] uppercase font-bold block ${labelColor}`}>{cur.orientation}</label>
                  {['x', 'y', 'z'].map((axis) => (
                    <div key={axis} className="flex items-center gap-3">
                      <span className={`text-[10px] uppercase font-bold w-3 ${labelColor}`}>{axis}</span>
                      <input type="range" min="0" max="360" value={transform.rotation[axis as 'x' | 'y' | 'z']}
                        onChange={(e) => handleRotationChange(axis as 'x' | 'y' | 'z', e.target.value)}
                        className="flex-1 accent-[#0696D7] h-1.5 rounded-full appearance-none cursor-pointer bg-gray-200/50"
                      />
                      <input type="number" value={transform.rotation[axis as 'x' | 'y' | 'z']}
                        onChange={(e) => handleRotationChange(axis as 'x' | 'y' | 'z', e.target.value)}
                        className={`w-11 bg-transparent text-center text-[10px] font-bold border-b outline-none py-1 ${theme === 'light' ? 'border-gray-200 focus:border-[#0696D7]' : 'border-gray-700 focus:border-[#0696D7] text-gray-300'}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center mb-1">
                  <label className={`text-[9px] uppercase font-bold tracking-widest ${labelColor}`}>{cur.format}</label>
                </div>
                <div className="relative group">
                  <select 
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as any)}
                    className={`w-full appearance-none px-4 py-2.5 rounded border text-[10px] font-bold uppercase tracking-widest outline-none transition-all cursor-pointer ${
                      theme === 'light' ? 'bg-white border-gray-200 text-gray-700 hover:border-gray-300' : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'
                    }`}
                  >
                    <option value="stl">STL (Standard)</option>
                    <option value="obj">OBJ (Wavefront)</option>
                    <option value="ply">PLY (Polygon)</option>
                  </select>
                  <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${labelColor}`} />
                </div>
              </div>

              <div className="space-y-2">
                <button onClick={onExport} className="w-full flex items-center justify-center gap-2 py-3 bg-[#0696D7] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#0581b8] transition-all rounded shadow-lg active:scale-[0.98]">
                  <Download size={12} /> {cur.export}
                </button>
                <button onClick={onReset} className="w-full flex items-center justify-center gap-2 py-3 bg-transparent border border-gray-300/30 text-gray-500 text-[10px] font-bold uppercase tracking-widest hover:bg-gray-500/10 transition-colors rounded">
                  <Trash2 size={12} /> {cur.clear}
                </button>
              </div>
            </div>
          </section>
        )}
      </div>

      <div className={`mt-auto p-6 border-t ${theme === 'light' ? 'bg-gray-50/80 border-gray-100' : 'bg-[#0a0a0e] border-gray-800'}`}>
        <a 
          href="https://github.com/Lain-Ego0" 
          target="_blank" 
          rel="noopener noreferrer"
          className={`flex items-center gap-2 mb-4 p-2 rounded transition-all hover:translate-x-1 ${
            theme === 'light' ? 'bg-white border border-gray-200 shadow-sm hover:shadow-md' : 'bg-gray-800 border border-gray-700 hover:bg-gray-700'
          }`}
        >
          <Github size={16} className="text-[#0696D7]" />
          <span className={`text-[10px] font-bold uppercase tracking-wider ${valColor}`}>{cur.author}</span>
        </a>

        <p className="text-[9px] text-gray-400 font-bold uppercase leading-relaxed tracking-widest">
          {cur.engine}<br/>
          <span className="font-normal opacity-60 italic">{cur.topology}</span>
        </p>
      </div>
    </aside>
  );
};
