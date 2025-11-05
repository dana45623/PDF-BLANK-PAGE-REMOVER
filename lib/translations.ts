export type Language = 'zh-TW' | 'en-US';

type Translations = {
  [key in Language]: {
    [key: string]: string;
  };
};

const translations: Translations = {
  'zh-TW': {
    title: 'PDF 空白頁移除工具\nPDF Blank Page Remover',
    description: '自動刪除 PDF 中的空白頁，完全免費。',
    userPainPoint: '一次掃了很多文件，但文件中間穿插空白頁，一張一張刪掉好麻煩...',
    reassurance: '你來對地方了！',
    dragAndDrop: '將 PDF 檔案拖放到此處',
    or: '或',
    selectFile: '選擇檔案',
    fileUploadConstraints: '最多 20 個檔案, 單檔上限 50MB',
    processingTitle: '正在處理您的檔案...',
    processingFileText: '檔案 {currentFileNumber}/{totalFiles}: {fileName}',
    progressText: '正在分析頁面 {current} / {total}',
    successTitle: '處理完成！',
    successBatchSummary: '已成功處理 {count} 個檔案。',
    downloadButton: '下載',
    downloadAllButton: '下載全部 (.zip)',
    zippingButton: '正在壓縮...',
    processAnotherButton: '處理其他檔案',
    errorTitle: '發生錯誤',
    errorTooManyFiles: '上傳失敗。一次最多只能處理 20 個檔案。',
    errorFileSize: '檔案 "{fileName}" 太大，單一檔案不能超過 50MB。',
    errorProcessing: '處理檔案 "{fileName}" 時發生錯誤。檔案可能已損壞或格式不受支援。',
    errorZipping: '壓縮檔案時發生錯誤。',
    tryAgainButton: '再試一次',
    footerCopyright: 'PDF 空白頁移除工具 / PDF Blank Page Remover. All rights reserved',
    footerPrivacy: '您的檔案在您的瀏覽器中處理，絕不會上傳到我們的伺-服器。',
    reportButton: '回報問題',
    // Report Modal
    reportModalTitle: '回報問題或提供建議',
    reportModalMessageLabel: '您的訊息：',
    reportModalPlaceholder: '請在此描述您遇到的問題或您的建議...',
    reportModalCancel: '取消',
    reportModalSend: '傳送',
    reportEmailSubject: '來自 PDF 空白頁移除工具的回報',
    // Table headers
    headerFileName: '檔案名稱',
    headerOriginal: '原始',
    headerRemoved: '移除',
    headerFinal: '最終',
    headerAction: '操作',
  },
  'en-US': {
    title: 'PDF 空白頁移除工具\nPDF Blank Page Remover',
    description: 'Automatically delete blank pages from your PDF, completely free.',
    userPainPoint: "I've scanned a lot of documents, but they have blank pages in between, and it's so tedious to delete them one by one...",
    reassurance: "You've come to the right place!",
    dragAndDrop: 'Drag and drop PDF files here',
    or: 'or',
    selectFile: 'Select Files',
    fileUploadConstraints: 'Up to 20 files, 50MB each',
    processingTitle: 'Processing Your Files...',
    processingFileText: 'File {currentFileNumber} of {totalFiles}: {fileName}',
    progressText: 'Analyzing page {current} of {total}',
    successTitle: 'Processing Complete!',
    successBatchSummary: 'Successfully processed {count} files.',
    downloadButton: 'Download',
    downloadAllButton: 'Download All (.zip)',
    zippingButton: 'Zipping...',
    processAnotherButton: 'Process More Files',
    errorTitle: 'An Error Occurred',
    errorTooManyFiles: 'Upload failed. You can process a maximum of 20 files at a time.',
    errorFileSize: 'File "{fileName}" is too large. The maximum size for a single file is 50MB.',
    errorProcessing: 'An error occurred processing "{fileName}". The file might be corrupted or in an unsupported format.',
    errorZipping: 'An error occurred while zipping the files.',
    tryAgainButton: 'Try Again',
    footerCopyright: 'PDF 空白頁移除工具 / PDF Blank Page Remover. All rights reserved',
    footerPrivacy: 'Your files are processed in your browser and are never uploaded to our servers.',
    reportButton: 'Report an Issue',
    // Report Modal
    reportModalTitle: 'Report an Issue or Send Feedback',
    reportModalMessageLabel: 'Your Message:',
    reportModalPlaceholder: 'Please describe the issue or your feedback here...',
    reportModalCancel: 'Cancel',
    reportModalSend: 'Send',
    reportEmailSubject: 'Feedback from PDF Blank Page Remover',
    // Table headers
    headerFileName: 'File Name',
    headerOriginal: 'Original',
    headerRemoved: 'Removed',
    headerFinal: 'Final',
    headerAction: 'Action',
  },
};

export const t = (lang: Language, key: string): string => {
  return translations[lang][key] || translations['en-US'][key] || key;
};