import { hashPassword, comparePassword, generateSalt } from '../../utils/bcrypt';

describe('BCrypt Utils', () => {
    const password = 'password123';

    describe('hashPassword', () => {
        it('deve gerar hash da senha', async () => {
        const hashed = await hashPassword(password);
        
        expect(hashed).toBeDefined();
        expect(hashed).not.toBe(password);
        expect(hashed.length).toBeGreaterThan(20);
        });

        it('deve gerar hashes diferentes para mesma senha', async () => {
        const hash1 = await hashPassword(password);
        const hash2 = await hashPassword(password);
        
        expect(hash1).not.toBe(hash2);
        });
    });

    describe('comparePassword', () => {
        it('deve comparar senha correta com hash', async () => {
        const hashed = await hashPassword(password);
        const isMatch = await comparePassword(password, hashed);
        
        expect(isMatch).toBe(true);
        });

        it('deve rejeitar senha incorreta', async () => {
        const hashed = await hashPassword(password);
        const isMatch = await comparePassword('wrongpassword', hashed);
        
        expect(isMatch).toBe(false);
        });
    });

    describe('generateSalt', () => {
        it('deve gerar salt', async () => {
        const salt = await generateSalt();
        expect(salt).toBeDefined();
        expect(salt.length).toBeGreaterThan(20);
        });

        it('deve gerar salts diferentes', async () => {
        const salt1 = await generateSalt();
        const salt2 = await generateSalt();
        
        expect(salt1).not.toBe(salt2);
        });
    });
});