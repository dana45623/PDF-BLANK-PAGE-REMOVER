import React, { useState, useCallback, useEffect } from 'react';
import JSZip from 'jszip';
import { removeBlankPages } from './services/pdfProcessor';
import AdSenseBlock from './components/AdSenseBlock';
import LanguageSwitcher from './components/LanguageSwitcher';
import FileUpload, { FileUploadTranslations } from './components/FileUpload';
import ReportIssueModal, { ReportModalTranslations } from './components/ReportIssueModal';
import { DownloadIcon, CheckCircleIcon, XCircleIcon, MagicWandIcon, EnvelopeIcon } from './components/Icons';
import { t, Language } from './lib/translations';


type AppState = 'IDLE' | 'PROCESSING' | 'SUCCESS' | 'ERROR';

interface ProcessResult {
  originalFileName: string;
  processedFileName: string;
  originalPages: number;
  finalPages: number;
  removedCount: number;
  downloadUrl: string;
}

interface ProgressState {
  currentFileNumber: number;
  totalFiles: number;
  fileName: string;
  currentPage: number;
  totalPages: number;
}

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('IDLE');
  const [lang, setLang] = useState<Language>('zh-TW');
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [results, setResults] = useState<ProcessResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  useEffect(() => {
    document.title = t(lang, 'title');
    document.documentElement.lang = lang === 'zh-TW' ? 'zh-Hant' : 'en';
  }, [lang]);
  
  const processFiles = useCallback(async (selectedFiles: File[]) => {
    if (selectedFiles.length > 20) {
      setError(t(lang, 'errorTooManyFiles'));
      setAppState('ERROR');
      return;
    }
    for (const file of selectedFiles) {
      if (file.size > 50 * 1024 * 1024) {
        setError(t(lang, 'errorFileSize').replace('{fileName}', file.name));
        setAppState('ERROR');
        return;
      }
    }
      
    setAppState('PROCESSING');
    setProgress(null);
    setError(null);
    setResults(null);
    const allResults: ProcessResult[] = [];

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const currentFile = selectedFiles[i];
        let totalPages = 0;
        
        const progressCallback = (p: {current: number, total: number}) => {
            setProgress({
                currentFileNumber: i + 1,
                totalFiles: selectedFiles.length,
                fileName: currentFile.name,
                currentPage: p.current,
                totalPages: p.total,
            });
            if (p.total > 0) totalPages = p.total;
        };

        const pdfBytes = await removeBlankPages(currentFile, progressCallback);
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        let finalPageCount = 0;
        if (pdfBytes.length > 0) {
          try {
            const { PDFDocument } = await import('pdf-lib');
            const processedPdfDoc = await PDFDocument.load(pdfBytes);
            finalPageCount = processedPdfDoc.getPageCount();
          } catch (e) {
              console.error("Could not parse processed PDF to get page count.", e);
              finalPageCount = 0;
          }
        }
        
        allResults.push({
            originalFileName: currentFile.name,
            processedFileName: `processed_${currentFile.name}`,
            originalPages: totalPages,
            finalPages: finalPageCount,
            removedCount: totalPages - finalPageCount,
            downloadUrl: url,
        });
      }
      setResults(allResults);
      setAppState('SUCCESS');
    } catch (err) {
      console.error(err);
      // Clean up any URLs created before the error
      allResults.forEach(res => URL.revokeObjectURL(res.downloadUrl));
      const failedFileName = progress?.fileName || selectedFiles[0]?.name || 'unknown file';
      setError(t(lang, 'errorProcessing').replace('{fileName}', failedFileName));
      setAppState('ERROR');
    } finally {
      setProgress(null);
    }
  }, [lang, progress?.fileName]);

  const handleFileSelect = (selectedFiles: File[]) => {
    processFiles(selectedFiles);
  };
  
  const resetApp = () => {
    if (results) {
      results.forEach(res => URL.revokeObjectURL(res.downloadUrl));
    }
    setResults(null);
    setError(null);
    setProgress(null);
    setAppState('IDLE');
  };

  const handleDownloadAll = async () => {
    if (!results || results.length === 0) return;
    setIsZipping(true);
    try {
        const zip = new JSZip();
        for (const res of results) {
            const response = await fetch(res.downloadUrl);
            const blob = await response.blob();
            zip.file(res.processedFileName, blob);
        }
        const content = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'processed_pdfs.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (err) {
        console.error("Error zipping files:", err);
        setError(t(lang, 'errorZipping'));
    } finally {
        setIsZipping(false);
    }
  };

  const getFileUploadTranslations = (): FileUploadTranslations => ({
      dragAndDrop: t(lang, 'dragAndDrop'),
      or: t(lang, 'or'),
      selectFile: t(lang, 'selectFile'),
      fileUploadConstraints: t(lang, 'fileUploadConstraints'),
  });

  const getReportModalTranslations = (): ReportModalTranslations => ({
      modalTitle: t(lang, 'reportModalTitle'),
      messageLabel: t(lang, 'reportModalMessageLabel'),
      placeholder: t(lang, 'reportModalPlaceholder'),
      cancelButton: t(lang, 'reportModalCancel'),
      sendButton: t(lang, 'reportModalSend'),
      emailSubject: t(lang, 'reportEmailSubject'),
  });

  const renderContent = () => {
    switch (appState) {
      case 'PROCESSING':
        return (
          <div className="text-center p-8 bg-white rounded-xl">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">{t(lang, 'processingTitle')}</h3>
            {progress && (
                <>
                    <p className="text-gray-600 mb-2 truncate">
                        {t(lang, 'processingFileText')
                            .replace('{currentFileNumber}', String(progress.currentFileNumber))
                            .replace('{totalFiles}', String(progress.totalFiles))
                            .replace('{fileName}', progress.fileName)
                        }
                    </p>
                    {progress.totalPages > 0 && (
                        <>
                            <div className="w-full bg-gray-200 rounded-full h-4 my-4 overflow-hidden">
                                <div
                                    className="bg-blue-600 h-4 rounded-full transition-all duration-500"
                                    style={{ width: `${(progress.currentPage / progress.totalPages) * 100}%` }}
                                ></div>
                            </div>
                             <p className="text-sm text-gray-500">
                                {t(lang, 'progressText')
                                    .replace('{current}', String(progress?.currentPage || 0))
                                    .replace('{total}', String(progress?.totalPages || '...'))
                                }
                            </p>
                        </>
                    )}
                </>
            )}
          </div>
        );
      case 'SUCCESS':
        return results && (
          <div className="p-4 sm:p-8 bg-white rounded-xl shadow-lg">
            <div className="text-center mb-6">
              <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 mb-2">{t(lang, 'successTitle')}</h3>
              <p className="text-gray-700">{t(lang, 'successBatchSummary').replace('{count}', String(results.length))}</p>
            </div>
            
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">{t(lang, 'headerFileName')}</th>
                    <th className="px-4 py-3 text-center font-medium text-gray-600">{t(lang, 'headerOriginal')}</th>
                    <th className="px-4 py-3 text-center font-medium text-gray-600">{t(lang, 'headerRemoved')}</th>
                    <th className="px-4 py-3 text-center font-medium text-gray-600">{t(lang, 'headerFinal')}</th>
                    <th className="px-4 py-3 text-center font-medium text-gray-600">{t(lang, 'headerAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {results.map((res, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 text-gray-800 truncate max-w-xs">{res.originalFileName}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{res.originalPages}</td>
                      <td className="px-4 py-3 text-center text-red-500 font-medium">{res.removedCount}</td>
                      <td className="px-4 py-3 text-center text-green-600 font-medium">{res.finalPages}</td>
                      <td className="px-4 py-3 text-center">
                        <a
                          href={res.downloadUrl}
                          download={res.processedFileName}
                          className="inline-flex items-center gap-1.5 bg-green-600 text-white font-bold py-1.5 px-3 rounded-md hover:bg-green-700 transition-colors text-xs"
                        >
                          <DownloadIcon className="w-4 h-4" />
                          {t(lang, 'downloadButton')}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="my-8">
              <AdSenseBlock client="ca-pub-0000000000000000" slot="2345678901" format="auto" />
            </div>

            <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
               {results.length > 1 && (
                <button
                    onClick={handleDownloadAll}
                    disabled={isZipping}
                    className="flex items-center justify-center gap-2 bg-gray-700 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-wait w-full sm:w-auto"
                >
                    <DownloadIcon className="w-5 h-5" />
                    {isZipping ? t(lang, 'zippingButton') : t(lang, 'downloadAllButton')}
                </button>
               )}
              <button
                onClick={resetApp}
                className="flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto"
              >
                <MagicWandIcon className="w-5 h-5" />
                {t(lang, 'processAnotherButton')}
              </button>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-200">
              <FileUpload onFileSelect={handleFileSelect} disabled={appState === 'PROCESSING'} translations={getFileUploadTranslations()} />
            </div>
          </div>
        );
      case 'ERROR':
        return (
            <div className="text-center p-8 bg-white rounded-xl shadow-lg border border-red-200">
                <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-800 mb-2">{t(lang, 'errorTitle')}</h3>
                <p className="text-red-600 my-4">{error}</p>
                <button
                    onClick={resetApp}
                    className="flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors mx-auto"
                >
                    <MagicWandIcon className="w-5 h-5" />
                    {t(lang, 'tryAgainButton')}
                </button>
            </div>
        );
      case 'IDLE':
      default:
        return (
          <div>
            <div className="my-8 text-center">
              <p className="p-4 bg-gray-100 border-l-4 border-gray-300 text-gray-600 italic rounded-r-lg inline-block text-left max-w-xl">
                "{t(lang, 'userPainPoint')}"
              </p>
              <p className="mt-4 text-xl font-bold text-blue-600">
                {t(lang, 'reassurance')}
              </p>
            </div>
            <FileUpload onFileSelect={handleFileSelect} disabled={appState === 'PROCESSING'} translations={getFileUploadTranslations()} />
            <div className="mt-8">
              <AdSenseBlock client="ca-pub-0000000000000000" slot="2345678901" format="auto" />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto relative">
        <div className="absolute top-0 right-0 z-10 p-4">
          <LanguageSwitcher currentLang={lang} setLang={setLang} />
        </div>
        <header className="text-center mb-8 pt-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 whitespace-pre-line">{t(lang, 'title')}</h1>
          <p className="text-gray-600 mt-2 text-lg">{t(lang, 'description')}</p>
        </header>
        
        <main className="w-full max-w-3xl mx-auto">
          {renderContent()}
        </main>
        
        <div className="mt-8">
          <AdSenseBlock client="ca-pub-0000000000000000" slot="1234567890" format="auto" />
        </div>
        
        <footer className="text-center mt-12 text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} {t(lang, 'footerCopyright')}.</p>
          <p className="mt-1">{t(lang, 'footerPrivacy')}</p>
          <div className="mt-4">
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 text-gray-600 hover:text-blue-600 hover:underline transition-colors"
            >
              <EnvelopeIcon className="w-4 h-4" />
              {t(lang, 'reportButton')}
            </button>
          </div>
        </footer>
      </div>
      <ReportIssueModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        translations={getReportModalTranslations()}
      />
    </div>
  );
};

export default App;