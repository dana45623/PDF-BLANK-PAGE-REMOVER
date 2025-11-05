import { PDFDocument, PDFPage } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.mjs';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';

// Set worker source for pdf.js. Using a CDN is the simplest way for this setup.
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.mjs`;

/**
 * Checks if a PDF page is blank by rendering it to a canvas and analyzing pixel data.
 * @param pdfPage The PDFPageProxy object from pdf.js.
 * @param threshold The ratio of non-white pixels required to be considered not blank.
 * @returns A promise that resolves to true if the page is blank, false otherwise.
 */
async function isPageBlank(pdfPage: PDFPageProxy, threshold: number = 0.005): Promise<boolean> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;

  // Use a low-resolution viewport for performance
  const viewport = pdfPage.getViewport({ scale: 0.5 });
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  await pdfPage.render({ canvasContext: ctx, viewport }).promise;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const totalPixels = canvas.width * canvas.height;
  let nonWhitePixelCount = 0;

  // Iterate through pixel data (RGBA). A pixel is considered non-white if any R, G, or B is not 255.
  for (let i = 0; i < data.length; i += 4) {
    // A more lenient check for "white" to account for slight off-white scans
    if (data[i] < 250 || data[i + 1] < 250 || data[i + 2] < 250) {
      nonWhitePixelCount++;
    }
  }

  const nonWhiteRatio = nonWhitePixelCount / totalPixels;
  return nonWhiteRatio < threshold;
}

/**
 * Removes blank pages from a PDF file.
 * @param file The PDF file to process.
 * @param onProgress A callback function to report progress.
 * @returns A promise that resolves to a Uint8Array of the new PDF file.
 */
export async function removeBlankPages(
  file: File,
  onProgress: (progress: { current: number, total: number }) => void
): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer();

  // Use pdf.js to read the PDF and analyze pages for blankness.
  // We pass a copy of the ArrayBuffer (.slice(0)) because pdf.js transfers the buffer
  // to a web worker, which detaches it from the main thread. We need the original
  // buffer to remain accessible for pdf-lib to use later.
  const pdfjsDoc: PDFDocumentProxy = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer.slice(0)) }).promise;
  const numPages = pdfjsDoc.numPages;
  const nonBlankPageIndices: number[] = [];
  
  onProgress({ current: 0, total: numPages });

  for (let i = 1; i <= numPages; i++) {
    const page = await pdfjsDoc.getPage(i);
    const isBlank = await isPageBlank(page);
    if (!isBlank) {
      nonBlankPageIndices.push(i - 1); // pdf-lib is 0-indexed, pdf.js is 1-indexed
    }
    // Update progress after each page analysis
    onProgress({ current: i, total: numPages });
  }

  // If all pages were blank, return an empty PDF
  if (nonBlankPageIndices.length === 0) {
    const newPdfDoc = await PDFDocument.create();
    return await newPdfDoc.save();
  }

  // If no pages were removed, return the original file bytes to save processing
  if (nonBlankPageIndices.length === numPages) {
      return new Uint8Array(arrayBuffer);
  }

  // Use pdf-lib to create the new PDF without the blank pages
  const sourcePdfDoc = await PDFDocument.load(arrayBuffer);
  const newPdfDoc = await PDFDocument.create();
  
  const pagesToCopy = await newPdfDoc.copyPages(sourcePdfDoc, nonBlankPageIndices);
  pagesToCopy.forEach((page: PDFPage) => newPdfDoc.addPage(page));

  const pdfBytes = await newPdfDoc.save();
  return pdfBytes;
}
