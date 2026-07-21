import { body, ValidationChain } from 'express-validator';

const validateRegister: ValidationChain[] = [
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

const validateLogin: ValidationChain[] = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email é obrigatório')
        .isEmail().withMessage('Email inválido')
        .normalizeEmail(),

    body('password')
        .notEmpty().withMessage('Senha é obrigatória')
];

const validateChangePassword: ValidationChain[] = [
    body('currentPassword')
        .notEmpty().withMessage('Senha atual é obrigatória'),
  
    body('newPassword')
        .notEmpty().withMessage('Nova senha é obrigatória')
        .isLength({ min: 6 }).withMessage('Nova senha deve ter no mínimo 6 caracteres')
        .matches(/^(?=.*[A-Za-z])(?=.*\d)/).withMessage('Nova senha deve conter letras e números'),

    body('confirmNewPassword')
        .notEmpty().withMessage('Confirmação de nova senha é obrigatória')
        .custom((value, { req }) => value === req.body.newPassword)
        .withMessage('As senhas não coincidem')
];

// Exportando com o middleware de validação
export { 
    validateRegister, 
    validateLogin, 
    validateChangePassword 
};