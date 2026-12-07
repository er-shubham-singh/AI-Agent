import type { RequestHandler } from 'express';
import multer from 'multer';
import { HttpError } from '../../utils/http-error';

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

const upload = multer({
  // The file is held in memory only while the request runs; the controller then stores it in GridFS.
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  // The file type is not checked here. Android's document picker reports PDFs
  // as "application/octet-stream", so trusting the declared type would reject
  // valid documents. The controller checks the real content instead.
});

/** Reads one file from the form field "file" and turns multer errors into 400s. */
export const uploadSingleFile: RequestHandler = (req, res, next) => {
  upload.single('file')(req, res, (err: unknown) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? 'File is too large (10 MB maximum)' : 'Invalid upload';
      return next(HttpError.badRequest(message));
    }
    next(err);
  });
};