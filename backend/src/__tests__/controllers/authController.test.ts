import request from 'supertest';
import app from '../../app';
import User from '../../models/User';
import { generateToken } from '../../utils/jwt';

describe('Auth Controller', () => {
    const validUser = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        confirmPassword: 'password123'
    };

    const validLogin = {
        email: 'test@example.com',
        password: 'password123'
    };

    describe('POST /api/auth/register', () => {
        it('deve registrar um novo usuário com sucesso', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(validUser)
            .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Usuário registrado com sucesso');
        expect(response.body.data).toHaveProperty('user');
        expect(response.body.data).toHaveProperty('token');
        expect(response.body.data.user).toHaveProperty('id');
        expect(response.body.data.user).toHaveProperty('name', validUser.name);
        expect(response.body.data.user).toHaveProperty('email', validUser.email);
        expect(response.body.data.user).not.toHaveProperty('password');
        });

        it('não deve registrar com email já existente', async () => {
        await User.create({
            name: 'Existing User',
            email: 'test@example.com',
            password: 'password123'
        });

        const response = await request(app)
            .post('/api/auth/register')
            .send(validUser)
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Usuário já existe com este email');
        });

        it('deve validar campos obrigatórios', async () => {
        const invalidUser = {
            name: 'Test',
            // email e password faltando
        };

        const response = await request(app)
            .post('/api/auth/register')
            .send(invalidUser)
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.errors).toBeDefined();
        });

        it('deve validar formato de email', async () => {
        const invalidEmail = {
            ...validUser,
            email: 'email-invalido'
        };

        const response = await request(app)
            .post('/api/auth/register')
            .send(invalidEmail)
            .expect(400);

        expect(response.body.success).toBe(false);
        });

        it('deve validar tamanho da senha', async () => {
        const shortPassword = {
            ...validUser,
            password: '123',
            confirmPassword: '123'
        };

        const response = await request(app)
            .post('/api/auth/register')
            .send(shortPassword)
            .expect(400);

        expect(response.body.success).toBe(false);
        });

        it('deve validar confirmação de senha', async () => {
        const mismatchPassword = {
            ...validUser,
            confirmPassword: 'different123'
        };

        const response = await request(app)
            .post('/api/auth/register')
            .send(mismatchPassword)
            .expect(400);

        expect(response.body.success).toBe(false);
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
        await User.create({
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        });
        });

        it('deve fazer login com sucesso', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send(validLogin)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Login realizado com sucesso');
        expect(response.body.data).toHaveProperty('token');
        expect(response.body.data).toHaveProperty('user');
        expect(response.body.data.user.email).toBe(validLogin.email);
        });

        it('não deve fazer login com email incorreto', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
            email: 'wrong@example.com',
            password: 'password123'
            })
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Credenciais inválidas');
        });

        it('não deve fazer login com senha incorreta', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
            email: 'test@example.com',
            password: 'wrongpassword'
            })
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Credenciais inválidas');
        });

        it('deve validar campos obrigatórios no login', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: 'test@example.com' }) // Sem senha
            .expect(400);

        expect(response.body.success).toBe(false);
        });
    });

    describe('GET /api/auth/profile', () => {
        let token: string;

        beforeEach(async () => {
        const user = await User.create({
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        });

        const tokenData = generateToken({
            id: user.id,
            email: user.email,
            name: user.name
        });
        token = tokenData.token;
        });

        it('deve obter perfil com token válido', async () => {
        const response = await request(app)
            .get('/api/auth/profile')
            .set('Authorization', `Bearer ${token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.user).toHaveProperty('email', 'test@example.com');
        expect(response.body.user).toHaveProperty('name', 'Test User');
        expect(response.body.user).not.toHaveProperty('password');
        });

        it('não deve obter perfil sem token', async () => {
        const response = await request(app)
            .get('/api/auth/profile')
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Token não fornecido');
        });

        it('não deve obter perfil com token inválido', async () => {
        const response = await request(app)
            .get('/api/auth/profile')
            .set('Authorization', 'Bearer token-invalido')
            .expect(401);

        expect(response.body.success).toBe(false);
        });
    });

    describe('PUT /api/auth/profile', () => {
        let token: string;

        beforeEach(async () => {
        const user = await User.create({
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        });

        const tokenData = generateToken({
            id: user.id,
            email: user.email,
            name: user.name
        });
        token = tokenData.token;
        });

        it('deve atualizar perfil com sucesso', async () => {
        const response = await request(app)
            .put('/api/auth/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({
            name: 'Updated Name',
            email: 'updated@example.com',
            password: 'password123',
            confirmPassword: 'password123'
            })
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.user.name).toBe('Updated Name');
        expect(response.body.user.email).toBe('updated@example.com');
        });

        it('não deve atualizar perfil com sucesso com a senha incorreta', async () => {
        const response = await request(app)
            .put('/api/auth/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({
            name: 'Updated Name',
            email: 'updated@example.com',
            password: 'password_incorreta',
            confirmPassword: 'password_incorreta'
            })
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Credenciais inválidas');
        });

        it('não deve atualizar para email já existente', async () => {
        // Criar outro usuário
        await User.create({
            name: 'Another User',
            email: 'another@example.com',
            password: 'password123'
        });

        const response = await request(app)
            .put('/api/auth/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({
            email: 'another@example.com'
            })
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Este email já está em uso');
        });

        it('não deve atualizar sem token', async () => {
        const response = await request(app)
            .put('/api/auth/profile')
            .send({ name: 'Updated Name' })
            .expect(401);

        expect(response.body.success).toBe(false);
        });
    });

    describe('POST /api/auth/change-password', () => {
        let token: string;

        beforeEach(async () => {
        const user = await User.create({
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        });

        const tokenData = generateToken({
            id: user.id,
            email: user.email,
            name: user.name
        });
        token = tokenData.token;
        });

        it('deve alterar senha com sucesso', async () => {
        const response = await request(app)
            .post('/api/auth/change-password')
            .set('Authorization', `Bearer ${token}`)
            .send({
            currentPassword: 'password123',
            newPassword: 'newPassword123',
            confirmNewPassword: 'newPassword123'
            })
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Senha alterada com sucesso');
        });

        it('não deve alterar com senha atual incorreta', async () => {
        const response = await request(app)
            .post('/api/auth/change-password')
            .set('Authorization', `Bearer ${token}`)
            .send({
            currentPassword: 'wrongpassword',
            newPassword: 'newPassword123',
            confirmNewPassword: 'newPassword123'
            })
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Senha atual incorreta');
        });

        it('deve validar confirmação da nova senha', async () => {
        const response = await request(app)
            .post('/api/auth/change-password')
            .set('Authorization', `Bearer ${token}`)
            .send({
            currentPassword: 'password123',
            newPassword: 'newPassword123',
            confirmNewPassword: 'different123'
            })
            .expect(400);

        expect(response.body.success).toBe(false);
        });
    });
});