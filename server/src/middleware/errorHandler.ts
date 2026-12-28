import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { AppError } from '../utils/errors.js';
import { env } from '../config/env.js';

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ message: 'API endpoint not found.' });
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      message: err.message,
      ...(err.details ? { errors: err.details } : {}),
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    const isVideo = req.path.includes('/video');
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? isVideo
          ? 'Video exceeds maximum size of 40 MB.'
          : 'Image exceeds maximum size of 2.5 MB.'
        : `Upload error: ${err.message}`;
    res.status(400).json({ message });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    res.status(400).json({ message: 'Database validation failed.', errors: err.errors });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({ message: 'Invalid resource identifier.' });
    return;
  }

  const maybeMongo = err as { code?: number; keyValue?: Record<string, unknown>; message?: string };
  if (maybeMongo?.code === 11000) {
    const field = Object.keys(maybeMongo.keyValue ?? {})[0] ?? 'field';
    res.status(409).json({ message: `A record with that ${field} already exists.` });
    return;
  }

  if (!env.isProduction) {
    console.error('[Server Error]', err);
  } else {
    console.error('[Server Error]', maybeMongo?.message ?? 'Unexpected error');
  }

  res.status(500).json({ message: 'An unexpected server error occurred.' });
}
