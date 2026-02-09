'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FileUp, X, FileText, AlertCircle, Loader2 } from 'lucide-react';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const SUPPORTED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

function isPdfFile(file) {
  return file?.type === 'application/pdf';
}

function isImageFile(file) {
  return SUPPORTED_IMAGE_TYPES.has(file?.type);
}

export default function PdfUploader({ onUpload, isAnalyzing = false }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [previews, setPreviews] = useState([]);
  const [parsing, setParsing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const validateFile = (f) => {
    if (!f) return 'No file selected';
    if (!isPdfFile(f) && !isImageFile(f)) {
      return 'Please upload a PDF or image file (PNG, JPG, WEBP)';
    }
    if (f.size > MAX_FILE_SIZE) return 'File is too large (max 10 MB)';
    return null;
  };

  const processFile = useCallback(async (f) => {
    const validationError = validateFile(f);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setFile(f);
    setParsing(true);
    setPreviews([]);

    try {
      const { parsePdf, parseImageFile } = await import('@/lib/parsePdf');
      const result = isPdfFile(f) ? await parsePdf(f) : await parseImageFile(f);

      if (result.pageCount < 1) {
        setError('This file appears to be empty');
        setFile(null);
        setParsing(false);
        return;
      }

      setPreviews(result.pages);
      setParsing(false);
    } catch (err) {
      console.error('File parse error:', err);
      setError(
        'Could not read this file. Please re-export from Inito or upload a clear screenshot.',
      );
      setFile(null);
      setParsing(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragActive(false);
      const f = e.dataTransfer?.files?.[0];
      if (f) processFile(f);
    },
    [processFile],
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleFileInput = (e) => {
    const f = e.target.files?.[0];
    if (f) processFile(f);
  };

  const handleRemove = () => {
    setFile(null);
    setPreviews([]);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSubmit = () => {
    if (previews.length === 0) return;

    // Page 1 = chart image, Page 2 = data table (if it exists)
    const chartImageBase64 = previews[0].base64;
    const dataTableBase64 = previews.length > 1 ? previews[1].base64 : null;
    onUpload({ chartImageBase64, dataTableBase64 });
  };

  return (
    <div className="space-y-6">
      {/* Drop zone */}
      {!file && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer rounded-lg border-2 border-dashed p-10 text-center transition-colors sm:p-12 ${
            dragActive
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/40 hover:bg-secondary/30'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            onChange={handleFileInput}
            className="hidden"
          />
          <FileUp
            className={`mx-auto mb-4 h-10 w-10 ${dragActive ? 'text-primary' : 'text-muted-foreground'}`}
          />
          <p className="text-base font-medium">
            {dragActive ? 'Drop your file here' : 'Drag and drop your Inito PDF or screenshot'}
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            or click to browse (PDF, PNG, JPG, WEBP - max 10 MB)
          </p>
        </div>
      )}

      {/* Error message */}
      {error && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="flex items-start gap-3 px-4 pb-3 pt-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Parsing spinner */}
      {parsing && (
        <div className="flex items-center justify-center gap-3 py-8">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Reading your PDF...</p>
        </div>
      )}

      {/* File info + preview */}
      {file && !parsing && previews.length > 0 && (
        <div className="space-y-4">
          {/* File header */}
          <div className="flex items-center justify-between rounded-lg bg-secondary/40 px-4 py-3">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(0)} KB &middot; {previews.length}{' '}
                  {previews.length === 1 ? 'page' : 'pages'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Page previews */}
          <div className="grid gap-4 sm:grid-cols-2">
            {previews.map((page, i) => (
              <div key={i} className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Page {i + 1}: {i === 0 ? 'Hormone Chart' : 'Data Table'}
                </p>
                <div className="overflow-hidden rounded-lg border bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element -- base64 data URIs can't use next/image optimization */}
                  <img
                    src={`data:image/png;base64,${page.base64}`}
                    alt={`Page ${i + 1}`}
                    className="w-full"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Page count info */}
          {previews.length === 1 && (
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="px-4 pb-3 pt-3">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Tip:</strong> A screenshot upload is fully
                  supported. If only one page/image is provided, analysis will use the chart image
                  alone.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Submit */}
          <div className="flex justify-end">
            <Button
              type="button"
              size="lg"
              className="px-8"
              onClick={handleSubmit}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Generate My Report'
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
