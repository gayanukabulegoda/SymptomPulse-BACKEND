import {Request, Response, NextFunction} from 'express';
import {ZodError, ZodType} from 'zod';
import {ApiError} from '../utils/apiError';
import logger from "../utils/logger";
/**
 * @description Middleware to validate request data against a schema
 * @param schema - Zod schema to validate request data against
 * @returns `{Function}` Express middleware function
 * @throws `{ApiError}` 400 - Validation failed
 * @throws `{Error}` Any other error
 */
export const validateRequest = (schema: ZodType) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params
            });
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const message = error.issues.map(err => `${err.path.join('.')} - ${err.message}`).join(', ');
                next(new ApiError(400, `Validation failed: ${message}`));
                logger.error('Validation error:', message);
            }
            next(error);
        }
    };
};