import User from '../../models/User';

describe('User Model', () => {
    const validUserData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
    };

    describe('Criação de usuário', () => {
        it('deve criar um usuário com dados válidos', async () => {
        const user = await User.create(validUserData);
        
        expect(user.name).toBe(validUserData.name);
        expect(user.email).toBe(validUserData.email);
        expect(user.password).not.toBe(validUserData.password); // Senha deve ser hasheada
        expect(user).toHaveProperty('_id');
        expect(user).toHaveProperty('createdAt');
        });

        it('não deve criar usuário com email duplicado', async () => {
        await User.create(validUserData);
        
        await expect(User.create(validUserData))
            .rejects
            .toThrow();
        });

        it('deve validar campos obrigatórios', async () => {
        const invalidUser = new User({
            name: 'John'
            // email e password faltando
        });

        await expect(invalidUser.save()).rejects.toThrow();
        });

        it('deve validar formato de email', async () => {
        const invalidEmail = {
            ...validUserData,
            email: 'email-invalido'
        };

        await expect(User.create(invalidEmail)).rejects.toThrow();
        });

        it('deve fazer hash da senha antes de salvar', async () => {
        const user = await User.create(validUserData);
        
        expect(user.password).toBeDefined();
        expect(user.password).not.toBe(validUserData.password);
        expect(user.password.length).toBeGreaterThan(20); // Hash é mais longo que senha original
        });
    });

    describe('Métodos da model', () => {
        it('deve comparar senha corretamente', async () => {
        const user = await User.create(validUserData);
        
        const isMatch = await user.comparePassword('password123');
        expect(isMatch).toBe(true);
        
        const isNotMatch = await user.comparePassword('wrongpassword');
        expect(isNotMatch).toBe(false);
        });

        it('deve encontrar usuário por email', async () => {
        await User.create(validUserData);
        
        const user = await User.findOne({ email: 'john@example.com' });
        expect(user).toBeDefined();
        expect(user?.email).toBe('john@example.com');
        });

        it('deve retornar null para email não encontrado', async () => {
        const user = await User.findOne({ email: 'naoexiste@example.com' });
        expect(user).toBeNull();
        });
    });

    describe('Transformação de dados', () => {
        it('não deve retornar senha ao converter para JSON', async () => {
        const user = await User.create(validUserData);
        const userJSON = user.toJSON();
        
        expect(userJSON).not.toHaveProperty('password');
        expect(userJSON).not.toHaveProperty('__v');
        });
    });
});