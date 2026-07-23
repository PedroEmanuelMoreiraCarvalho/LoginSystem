import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';

// Array com as regras de validação
const validateRegisterRules = [
    // Validar nome
    body('name')
        .trim()
        .notEmpty().withMessage('Nome é obrigatório')
        .isLength({ min: 3, max: 50 }).withMessage('Nome deve ter entre 3 e 50 caracteres')
        .matches(/^[a-zA-ZÀ-ÿ\s']+$/).withMessage('Nome deve conter apenas letras'),

    // Validar email
    body('email')
        .trim()
        .notEmpty().withMessage('Email é obrigatório')
        .isEmail().withMessage('Email inválido')
        .normalizeEmail(),

    // Validar senha
    body('password')
        .notEmpty().withMessage('Senha é obrigatória')
        .isLength({ min: 6 }).withMessage('Senha deve ter no mínimo 6 caracteres')
        .matches(/^(?=.*[A-Za-z])(?=.*\d)/).withMessage('Senha deve conter letras e números'),

    // Validar confirmação de senha
    body('confirmPassword')
        .notEmpty().withMessage('Confirmação de senha é obrigatória')
        .custom((value, { req }) => value === req.body.password)
        .withMessage('As senhas não coincidem')
];

// Função middleware que executa as validações
const validateRegister = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // Executa todas as validações
        await Promise.all(validateRegisterRules.map(validation => validation.run(req)));
        
        // Verifica se houve erros de validação
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            // Retorna erro 400 com os detalhes das validações
            res.status(400).json({
                success: false,
                message: 'Erro de validação',
                errors: errors.array().map(error => ({
                    message: error.msg
                }))
            });
            return;
        }
        
        next();
    } catch (error) {
        next(error);
    }
};

const validateLoginRules = [
    // Validar email
    body('email')
        .trim()
        .notEmpty().withMessage('Email é obrigatório')
        .isEmail().withMessage('Email inválido')
        .normalizeEmail(),

    // Validar senha
    body('password')
        .notEmpty().withMessage('Senha é obrigatória')
];

const validateLogin = async (
    req: Request,
    res: Response,
    next: NextFunction
    ): Promise<void> => {
    try {
        // Executa todas as validações
        await Promise.all(validateLoginRules.map(validation => validation.run(req)));
        
        // Verifica se houve erros de validação
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            // Retorna erro 400 com os detalhes das validações
            res.status(400).json({
                success: false,
                message: 'Erro de validação',
                errors: errors.array().map(error => ({
                    message: error.msg
                }))
            });
            return;
        }
        
        next();
    } catch (error) {
        next(error);
    }
};

const validateChangePasswordRules = [
    // Validar senha antiga
    body('currentPassword')
        .notEmpty().withMessage('Senha antiga é obrigatória'),

    // Validar nova senha
    body('newPassword')
        .notEmpty().withMessage('Nova senha é obrigatória')
        .isLength({ min: 6 }).withMessage('Nova senha deve ter no mínimo 6 caracteres')
        .matches(/^(?=.*[A-Za-z])(?=.*\d)/).withMessage('Nova senha deve conter letras e números'),

    // Validar confirmação de nova senha
    body('confirmNewPassword')
        .notEmpty().withMessage('Confirmação de nova senha é obrigatória')
        .custom((value, { req }) => value === req.body.newPassword)
        .withMessage('As senhas não coincidem')
];

const validateChangePassword = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // Executa todas as validações
        await Promise.all(validateChangePasswordRules.map(validation => validation.run(req)));
        // Verifica se houve erros de validação
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            res.status(400).json({
                success: false,
                message: 'Erro de validação',
                errors: errors.array().map(error => ({
                    message: error.msg
                }))
            });
            return;
        }
        
        next();
    } catch (error) {
        next(error);
    }
};


export { validateRegister, validateLogin, validateChangePassword };