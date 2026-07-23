import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import { generateToken } from '../utils/jwt';
import { 
    IRegisterRequest, 
    ILoginRequest, 
    IApiResponse, 
    IAuthRequest,
    IUserResponse, 
    ITokenResponse
} from '../types';

const authController = {
    // Registrar novo usuário
    register: async (
        req: Request<{}, {}, IRegisterRequest>,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const user_to_create = req.body;

            if(user_to_create.password !== user_to_create.confirmPassword) {
                const error = new Error('As senhas não coincidem');
                (error as any).status = 400;
                throw error;
            }

            // Verificar se o email já está em uso
            const existingUser = await User.findOne({ email: user_to_create.email });
            if (existingUser) {
                const error = new Error('Email já está em uso');
                (error as any).status = 400;
                throw error;
            }

            // Criar novo usuário
            const newUser = new User({
                name: user_to_create.name,
                email: user_to_create.email,
                password: user_to_create.password
            });

            await newUser.save();

            // gerar token JWT para o usuário recém-criado

            const new_user_payload: IUserResponse = {
                id: newUser._id.toString(),
                name: newUser.name,
                email: newUser.email
            };

            const { token, expiresIn } = generateToken(new_user_payload);

            const response: IApiResponse<ITokenResponse> = {
                success: true,
                message: 'Usuário registrado com sucesso',
                data: { token, expiresIn }
            };

            // usuário criado com sucesso, retornando token JWT
            res.status(201).json(response);
        } catch (error) {
            next(error);
        }
    },

    // Login do usuário
    login: async (
        req: Request<{}, {}, ILoginRequest>,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const login_data = req.body;

            // Verificar se o usuário existe
            const user = await User.findOne({ email: login_data.email });
            if (!user) {
                const error = new Error('Credenciais inválidas');
                (error as any).status = 401;
                throw error;
            }

            // Verificar se a senha está correta
            const isMatch = await user.comparePassword(login_data.password);
            if (!isMatch) {
                const error = new Error('Credenciais inválidas');
                (error as any).status = 401;
                throw error;
            }

            // gerar token JWT para o usuário
            const user_payload: IUserResponse = {
                id: user._id.toString(),
                name: user.name,
                email: user.email
            };

            const { token, expiresIn } = generateToken(user_payload);

            const response: IApiResponse<ITokenResponse> = {
                success: true,
                message: 'Login realizado com sucesso',
                data: { token, expiresIn }
            };

            res.json(response);

        } catch (error) {
            next(error);
        }
    },

    // Obter perfil do usuário
    getProfile: async (
        req: IAuthRequest,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            if(!req.user) {
                const error = new Error('Usuário não autenticado');
                (error as any).status = 401;
                throw error;
            }
            
            const user = await User.findById(req.user.id);
            if (!user) {
                const error = new Error('Usuário não encontrado');
                (error as any).status = 404;
                throw error;
            }

            res.json({
                success: true,
                message: 'Perfil do usuário obtido com sucesso',
                user: {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email
                }
            });

        } catch (error) {
            next(error);
        }
    },

    // Atualizar perfil
    updateProfile: async (
        _req: IAuthRequest,
        _res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            // Implementar update profile
        } catch (error) {
            next(error);
        }
    },

    // Logout (opcional - apenas cliente)
    logout: async (
        _req: IAuthRequest,
        _res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
        // Implementar logout (apenas resposta)
        } catch (error) {
            next(error);
        }
    },

    // Alterar senha
    changePassword: async (
        _req: IAuthRequest,
        _res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
        // Implementar change password
        } catch (error) {
            next(error);
        }
    }
};

export default authController;