import type { RequestHandler } from 'express';
import multer from 'multer';
import { HttpError } from '../../utils/http-error';

export const AVATAR_MAX_BYTES = 1024 * 1024; // 1 MB

const upload = multer({
  // The picture is held in memory only while the request runs; the route then
  // stores it in GridFS, exactly like the extraction documents.
  storage: multer.memoryStorage(),
  limits: { fileSize: AVATAR_MAX_BYTES, files: 1 },
  // The type is not checked here. The route looks at the real content instead.
});

/** Reads one picture from the form field "file" and turns multer errors into 400s. */
export const uploadSingleAvatar: RequestHandler = (req, res, next) => {
  upload.single('file')(req, res, (err: unknown) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'The picture is too large (1 MB maximum)'
          : 'Invalid upload';
      return next(HttpError.badRequest(message));
    }
    next(err);
  });
};
