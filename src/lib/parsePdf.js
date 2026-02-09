import * as pdfjsLib from 'pdfjs-dist';

// Use the CDN worker for Next.js compatibility
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

/**
 * Render a single PDF page to a base64 PNG string.
 * @param {import('pdfjs-dist').PDFPageProxy} page
 * @param {number} scale - Render scale (2 = 2x resolution)
 * @returns {Promise<string>} base64 PNG data (no data: prefix)
 */
async function renderPageToBase64(page, scale = 2) {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');

  await page.render({ canvasContext: ctx, viewport }).promise;

  // Return base64 without the data:image/png;base64, prefix
  return canvas.toDataURL('image/png').split(',')[1];
}

/**
 * Parse an Inito PDF file into base64 page images.
 * Inito exports typically have 2 pages:
 *  - Page 1: Visual hormone chart
 *  - Page 2: Data table
 *
 * @param {File} file - PDF file from input/drop
 * @returns {Promise<{ pages: Array<{ base64: string, width: number, height: number }>, pageCount: number }>}
 */
export async function parsePdf(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const base64 = await renderPageToBase64(page);

    const viewport = page.getViewport({ scale: 1 });
    pages.push({
      base64,
      width: viewport.width,
      height: viewport.height,
    });
  }

  return { pages, pageCount: pdf.numPages };
}

/**
 * Render a PDF page to a canvas element for preview display.
 * @param {File} file
 * @param {number} pageNumber - 1-indexed
 * @param {HTMLCanvasElement} canvas
 * @param {number} maxWidth - Max width in pixels for the preview
 */
export async function renderPageToCanvas(file, pageNumber, canvas, maxWidth = 400) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const page = await pdf.getPage(pageNumber);

  const baseViewport = page.getViewport({ scale: 1 });
  const scale = maxWidth / baseViewport.width;
  const viewport = page.getViewport({ scale });

  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');

  await page.render({ canvasContext: ctx, viewport }).promise;
}
