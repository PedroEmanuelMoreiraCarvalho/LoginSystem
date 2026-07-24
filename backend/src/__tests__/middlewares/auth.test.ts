import { NextFunction } from 'express';
import { authenticate } from '../../middlewares/auth';
import { generateToken } from '../../utils/jwt';
import User from '../../models/User';

jest.mock('../../models/User');

describe('Auth Middleware', () => {
    let req: any;
    let res: any;
    let next: NextFunction;

    beforeEach(() => {
        req = {
            headers: {},
            user: undefined
        };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        next = jest.fn();
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('deve autenticar com token válido', async () => {
        const mockUser = {
            _id: 'id-existente',
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        };

        (User.findById as jest.Mock).mockResolvedValue(mockUser);

        const tokenData = generateToken({
            id: 'id-existente',
            name: 'Test User',
            email: 'test@example.com'
        });

        req.headers.authorization = `Bearer ${tokenData.token}`;

        await authenticate(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.user).toBeDefined();
        expect(req.user?.id).toBe('id-existente');
        expect(req.user?.name).toBe('Test User');
        expect(req.user?.email).toBe('test@example.com');
    });

    it('deve rejeitar sem token', async () => {
        await authenticate(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Token não fornecido'
        });
        expect(next).not.toHaveBeenCalled();
    });

    it('deve rejeitar com token inválido', async () => {
        req.headers.authorization = 'Bearer token-invalido';

        await authenticate(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Token inválido ou expirado'
        });
        expect(next).not.toHaveBeenCalled();
    });

    it('deve rejeitar com formato de token incorreto', async () => {
        req.headers.authorization = 'InvalidFormat';

        await authenticate(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Token não fornecido'
        });
    });

    it('deve rejeitar quando usuário não existe mais', async () => {
        (User.findById as jest.Mock).mockResolvedValue(null);

        const tokenDataInexistente = generateToken({
            id: 'id-inexistente',
            name: 'Test User',
            email: 'test@example.com'
        });

        req.headers.authorization = `Bearer ${tokenDataInexistente.token}`;

        await authenticate(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Usuário não encontrado'
        });
    });
});