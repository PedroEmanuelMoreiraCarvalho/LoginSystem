import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { IApiResponse } from '../types';

const validate = (validations: ValidationChain[]) => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        // Executa todas as validações
        await Promise.all(validations.map(validation => validation.run(req)));

        const errors = validationResult(req);

        if (errors.isEmpty()) {
            return next();
        }

        const response: IApiResponse = {
            success: false,
            message: 'Erro de validação',
            errors: errors.array()
        };

        res.status(400).json(response);
    };
};

export { validate };