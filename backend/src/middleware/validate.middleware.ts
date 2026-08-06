import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { sendError } from '../utils/response.utils';

export const validate = (schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      sendError(res, firstError?.message || 'Validation failed', 400);
      return;
    }
    req[source] = parsed.data;
    next();
  };
};
