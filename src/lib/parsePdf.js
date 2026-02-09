import * as pdfjsLib from 'pdfjs-dist';

const MAX_PAGES_TO_PARSE = 2;
const MAX_PAGE_DIMENSION = 3500;
const MAX_RENDER_PIXELS = 12_000_000;
const MAX_IMAGE_DIMENSION = 2200;

// Serve worker from /public to avoid bundler/runtime worker URL issues.
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

function validateViewport(viewport) {
  if (
    viewport.width > MAX_PAGE_DIMENSION ||
    viewport.height > MAX_PAGE_DIMENSION
  ) {
    throw new Error('PDF page dimensions are too large');
  }
}

function assertPixelBudget(width, height) {
  if (width * height > MAX_RENDER_PIXELS) {
    throw new Error('PDF page is too complex to render safely');
  }
}

/**
 * Render a single PDF page to a base64 PNG string.
 * @param {import('pdfjs-dist').PDFPageProxy} page
 * @param {number} scale
 * @returns {Promise<string>}
 */
async function renderPageToBase64(page, scale = 2) {
  const viewport = page.getViewport({ scale });
  validateViewport(viewport);
  assertPixelBudget(viewport.width, viewport.height);

  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context');
  }

  await page.render({ canvasContext: ctx, viewport }).promise;

  const base64 = canvas.toDataURL('image/png').split(',')[1];
  canvas.width = 0;
  canvas.height = 0;
  return base64;
}

/**
 * Parse an Inito PDF file into base64 page images.
 * @param {File} file
 * @returns {Promise<{ pages: Array<{ base64: string, width: number, height: number }>, pageCount: number }>}
 */
export async function parsePdf(file) {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pages = [];
  const pagesToRead = Math.min(pdf.numPages, MAX_PAGES_TO_PARSE);
  for (let i = 1; i <= pagesToRead; i += 1) {
    const page = await pdf.getPage(i);
    const baseViewport = page.getViewport({ scale: 1 });
    validateViewport(baseViewport);

    const base64 = await renderPageToBase64(page);
    pages.push({
      base64,
      width: baseViewport.width,
      height: baseViewport.height,
    });
  }

  return { pages, pageCount: pdf.numPages };
}

/**
 * Render a PDF page to a canvas element for preview display.
 * @param {File} file
 * @param {number} pageNumber
 * @param {HTMLCanvasElement} canvas
 * @param {number} maxWidth
 */
export async function renderPageToCanvas(file, pageNumber, canvas, maxWidth = 400) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  if (pageNumber < 1 || pageNumber > pdf.numPages) {
    throw new Error('Invalid page number');
  }

  const page = await pdf.getPage(pageNumber);
  const baseViewport = page.getViewport({ scale: 1 });
  validateViewport(baseViewport);

  const scale = Math.min(maxWidth / baseViewport.width, 2);
  const viewport = page.getViewport({ scale });
  assertPixelBudget(viewport.width, viewport.height);

  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context');
  }

  await page.render({ canvasContext: ctx, viewport }).promise;
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not load image'));
    };
    image.src = objectUrl;
  });
}

/**
 * Parse a single uploaded image into the same output shape used for PDFs.
 * Useful for mobile screenshots of chart exports.
 *
 * @param {File} file
 * @returns {Promise<{ pages: Array<{ base64: string, width: number, height: number }>, pageCount: number }>}
 */
export async function parseImageFile(file) {
  const image = await loadImageFromFile(file);
  if (!Number.isFinite(image.width) || !Number.isFinite(image.height)) {
    throw new Error('Invalid image dimensions');
  }

  const largestDimension = Math.max(image.width, image.height);
  const scale = largestDimension > MAX_IMAGE_DIMENSION ? MAX_IMAGE_DIMENSION / largestDimension : 1;

  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  assertPixelBudget(width, height);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context');
  }

  ctx.drawImage(image, 0, 0, width, height);
  const base64 = canvas.toDataURL('image/png').split(',')[1];
  canvas.width = 0;
  canvas.height = 0;

  return {
    pages: [{ base64, width, height }],
    pageCount: 1,
  };
}
