
import React, { useState, useCallback } from 'react';
import { Box, Sun, Moon, Languages } from 'lucide-react';
import { STLViewer } from './components/STLViewer';
import { Sidebar } from './components/Sidebar';
import { FileDropZone } from './components/FileDropZone';
import { STLMetadata, TransformState, Language, Theme } from './types';
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { PLYExporter } from 'three/examples/jsm/exporters/PLYExporter.js';
import { SimplifyModifier } from 'three/examples/jsm/modifiers/SimplifyModifier.js';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [originalGeometry, setOriginalGeometry] = useState<THREE.BufferGeometry | null>(null);
  const [processedGeometry, setProcessedGeometry] = useState<THREE.BufferGeometry | null>(null);
  const [metadata, setMetadata] = useState<STLMetadata | null>(null);
  const [transform, setTransform] = useState<TransformState>({
    scale: 1,
    rotation: { x: 0, y: 0, z: 0 }
  });
  const [reduction, setReduction] = useState(0); 
  const [isReductionEnabled, setIsReductionEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [exportFormat, setExportFormat] = useState<'stl' | 'obj' | 'ply'>('stl');
  
  const [language, setLanguage] = useState<Language>('zh');
  const [theme, setTheme] = useState<Theme>('light');

  const getFaceCount = (geom: THREE.BufferGeometry) => {
    if (geom.index) return geom.index.count / 3;
    return geom.attributes.position.count / 3;
  };

  const processFile = useCallback((file: File) => {
    setIsLoading(true);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer;
      const loader = new STLLoader();
      let geom = loader.parse(arrayBuffer);
      const rawFaceCount = getFaceCount(geom);
      
      geom = BufferGeometryUtils.mergeVertices(geom);
      geom.computeBoundingBox();
      
      const box = geom.boundingBox!;
      const size = new THREE.Vector3();
      box.getSize(size);

      setOriginalGeometry(geom.clone());
      setProcessedGeometry(geom.clone());
      setMetadata({
        fileName: file.name,
        fileSize: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        originalFaceCount: rawFaceCount,
        faceCount: rawFaceCount,
        dimensions: {
          x: Number(size.x.toFixed(2)),
          y: Number(size.y.toFixed(2)),
          z: Number(size.z.toFixed(2))
        }
      });
      setIsLoading(false);
    };

    reader.readAsArrayBuffer(file);
    setFile(file);
    setTransform({ scale: 1, rotation: { x: 0, y: 0, z: 0 } });
    setReduction(0);
    setIsReductionEnabled(false);
  }, []);

  const handleSimplify = useCallback(() => {
    if (!originalGeometry) return;
    if (reduction === 0) {
      setProcessedGeometry(originalGeometry.clone());
      setMetadata(prev => prev ? { ...prev, faceCount: prev.originalFaceCount } : null);
      return;
    }

    setIsProcessing(true);
    requestAnimationFrame(() => {
      setTimeout(() => {
        try {
          const modifier = new SimplifyModifier();
          const currentVertexCount = originalGeometry.attributes.position.count;
          const countToRemove = Math.floor(currentVertexCount * reduction);
          
          if (countToRemove <= 0) {
            setProcessedGeometry(originalGeometry.clone());
          } else {
            const simplified = modifier.modify(originalGeometry, countToRemove);
            setProcessedGeometry(simplified);
            setMetadata(prev => prev ? {
              ...prev,
              faceCount: getFaceCount(simplified)
            } : null);
          }
        } catch (err) {
          console.error("Simplification failed:", err);
        } finally {
          setIsProcessing(false);
        }
      }, 50);
    });
  }, [originalGeometry, reduction]);

  const handleExport = useCallback(() => {
    if (!processedGeometry) return;
    const mesh = new THREE.Mesh(processedGeometry);
    mesh.scale.set(transform.scale, transform.scale, transform.scale);
    mesh.rotation.set(
      THREE.MathUtils.degToRad(transform.rotation.x),
      THREE.MathUtils.degToRad(transform.rotation.y),
      THREE.MathUtils.degToRad(transform.rotation.z)
    );
    mesh.updateMatrixWorld();

    let data: string | Uint8Array | ArrayBuffer;
    let extension = exportFormat;
    let mime = 'application/octet-stream';

    switch (exportFormat) {
      case 'obj':
        const objExporter = new OBJExporter();
        data = objExporter.parse(mesh);
        mime = 'text/plain';
        break;
      case 'ply':
        const plyExporter = new PLYExporter();
        data = plyExporter.parse(mesh, () => {}, { binary: true });
        break;
      default:
        const stlExporter = new STLExporter();
        data = stlExporter.parse(mesh, { binary: true });
    }

    const blob = new Blob([data], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `optimized_${metadata?.fileName.split('.')[0] || 'model'}.${extension}`;
    link.click();
    URL.revokeObjectURL(url);
  }, [processedGeometry, transform, metadata, exportFormat]);

  const resetFile = () => {
    setFile(null);
    setOriginalGeometry(null);
    setProcessedGeometry(null);
    setMetadata(null);
    setReduction(0);
    setIsReductionEnabled(false);
  };

  return (
    <div className={`flex h-screen w-full transition-colors duration-300 ${
      theme === 'light' ? 'bg-[#f8f8f9] text-gray-800' : 'bg-[#0f0f12] text-gray-200'
    }`}>
      <Sidebar 
        metadata={metadata} 
        transform={transform} 
        setTransform={setTransform}
        reduction={reduction}
        setReduction={setReduction}
        isReductionEnabled={isReductionEnabled}
        setIsReductionEnabled={setIsReductionEnabled}
        onSimplify={handleSimplify}
        isProcessing={isProcessing}
        onExport={handleExport}
        onReset={resetFile}
        language={language}
        theme={theme}
        exportFormat={exportFormat}
        setExportFormat={setExportFormat}
      />

      <main className="flex-1 relative overflow-hidden flex flex-col">
        <header className="absolute top-0 left-0 w-full p-6 z-10 flex justify-between items-start pointer-events-none">
          <div className="pointer-events-auto">
            <h1 className={`text-xl font-bold tracking-tight flex items-center gap-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
              <Box size={24} className="text-[#0696D7]" />
              STL REFINE
            </h1>
          </div>
          
          <div className="pointer-events-auto flex gap-3">
             <button 
              onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
              className={`p-2 rounded-lg border transition-all ${theme === 'light' ? 'bg-white border-gray-200 text-gray-600 shadow-sm' : 'bg-gray-800 border-gray-700 text-gray-300'}`}
              title={language === 'zh' ? '切换语言' : 'Toggle Language'}
            >
              <Languages size={20} />
            </button>
            <button 
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className={`p-2 rounded-lg border transition-all ${theme === 'light' ? 'bg-white border-gray-200 text-gray-600 shadow-sm' : 'bg-gray-800 border-gray-700 text-gray-300'}`}
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {metadata && (
              <div className={`backdrop-blur-md border px-5 py-3 rounded shadow-lg flex flex-col items-end min-w-[140px] ${
                theme === 'light' ? 'bg-white/90 border-gray-200' : 'bg-gray-900/90 border-gray-700'
              }`}>
                <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">
                  {language === 'zh' ? '当前面数' : 'FACE COUNT'}
                </span>
                <span className="text-2xl font-bold mono-font text-[#0696D7]">
                  {metadata.faceCount.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </header>

        <div className={`flex-1 w-full h-full transition-all duration-500 ${theme === 'light' ? 'canvas-gradient' : 'bg-[#0a0a0d]'}`}>
          {!file ? (
            <FileDropZone onFileDrop={processFile} isLoading={isLoading} language={language} theme={theme} />
          ) : (
            <div className="w-full h-full relative">
              {processedGeometry && (
                <STLViewer 
                  geometry={processedGeometry} 
                  transform={transform}
                  theme={theme}
                />
              )}
              {isProcessing && (
                <div className={`absolute inset-0 z-30 flex items-center justify-center backdrop-blur-sm ${
                  theme === 'light' ? 'bg-white/60' : 'bg-black/60'
                }`}>
                  <div className={`p-8 rounded-lg shadow-2xl border flex flex-col items-center ${
                    theme === 'light' ? 'bg-white border-gray-100' : 'bg-gray-900 border-gray-800'
                  }`}>
                    <div className="w-10 h-10 border-[3px] border-[#0696D7] border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className={`text-[11px] font-bold uppercase tracking-[0.2em] ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                      {language === 'zh' ? '正在重算几何拓扑...' : 'RECOMPUTING TOPOLOGY...'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <footer className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className={`pointer-events-auto flex gap-6 px-6 py-2.5 shadow-xl border rounded-full text-[10px] uppercase tracking-wider font-semibold backdrop-blur-md transition-all ${
            theme === 'light' ? 'bg-white/90 border-gray-200 text-gray-500' : 'bg-gray-900/90 border-gray-700 text-gray-400'
          }`}>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-500"/> {language === 'zh' ? '中键旋转' : 'MB ROTATE'}</span>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"/> {language === 'zh' ? '右键平移' : 'RB PAN'}</span>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-orange-500"/> {language === 'zh' ? '滚轮缩放' : 'SCROLL ZOOM'}</span>
          </div>
        </footer>

        {/* Credit declaration in the bottom right */}
        <div className={`absolute bottom-6 right-6 z-10 text-[9px] font-bold uppercase tracking-[0.2em] flex flex-col items-end pointer-events-none opacity-40 hover:opacity-100 transition-opacity duration-300 ${
          theme === 'light' ? 'text-gray-400' : 'text-gray-600'
        }`}>
          <span>Powered by Gemini 2.5 Flash</span>
          <span>Built on Google AI Studio</span>
        </div>
      </main>
    </div>
  );
};

export default App;
