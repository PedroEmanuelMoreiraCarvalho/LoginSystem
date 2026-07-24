import request from 'supertest';
import app from '../../app';

describe('Fluxo de Autenticação - Integração', () => {
    describe('Fluxo completo de registro e login', () => {
        it('deve completar o fluxo de registro -> login -> perfil', async () => {
            // 1. Registrar
            const registerData = {
                name: 'Integration Test',
                email: 'integration@example.com',
                password: 'password123',
                confirmPassword: 'password123'
            };

            const registerResponse = await request(app)
                .post('/api/auth/register')
                .send(registerData)
                .expect(201);

            expect(registerResponse.body.success).toBe(true);
            const token = registerResponse.body.data.token;

            // 2. Fazer login com o mesmo usuário
            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send({
                email: 'integration@example.com',
                password: 'password123'
                })
                .expect(200);

            expect(loginResponse.body.success).toBe(true);
            expect(loginResponse.body.data.token).toBeDefined();

            // 3. Obter perfil
            const profileResponse = await request(app)
                .get('/api/auth/profile')
                .set('Authorization', `Bearer ${token}`)
                .expect(200);

            expect(profileResponse.body.success).toBe(true);
            expect(profileResponse.body.user.email).toBe('integration@example.com');
            expect(profileResponse.body.user.name).toBe('Integration Test');

            // 4. Atualizar perfil
            const updateResponse = await request(app)
                .put('/api/auth/profile')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Integration Test',
                    password: 'password123',
                    confirmPassword: 'password123'
                })
                .expect(200);

            expect(updateResponse.body.success).toBe(true);
            expect(updateResponse.body.user.name).toBe('Updated Integration Test');

            // 5. Alterar senha
            const changePasswordResponse = await request(app)
                .post('/api/auth/change-password')
                .set('Authorization', `Bearer ${token}`)
                .send({
                currentPassword: 'password123',
                newPassword: 'newPassword456',
                confirmNewPassword: 'newPassword456'
                })
                .expect(200);

            expect(changePasswordResponse.body.success).toBe(true);
        });

        it('deve rejeitar acesso à rota protegida sem token', async () => {
            const response = await request(app)
                .get('/api/auth/profile')
                .expect(401);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Token não fornecido');
        });
    });

    describe('Testes de concorrência', () => {
        it('não deve permitir registro simultâneo com mesmo email', async () => {
        const userData = {
            name: 'Concurrent Test',
            email: 'concurrent@example.com',
            password: 'password123',
            confirmPassword: 'password123'
        };

        // Criar primeiro usuário
        await request(app)
            .post('/api/auth/register')
            .send(userData)
            .expect(201);

        // Tentar criar com mesmo email
        const response = await request(app)
            .post('/api/auth/register')
            .send(userData)
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Usuário já existe com este email');
        });
    });
});