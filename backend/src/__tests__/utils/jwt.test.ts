import { generateToken, verifyToken, decodeToken } from '../../utils/jwt';

describe('JWT Utils', () => {
    const payload = {
        id: '123456',
        email: 'test@example.com',
        name: 'Test User'
    };

    beforeAll(() => {
        process.env.JWT_SECRET = 'test-secret';
        process.env.JWT_EXPIRE = '1h';
    });

    describe('generateToken', () => {
        it('deve gerar um token válido', () => {
        const result = generateToken(payload);
        
        expect(result).toHaveProperty('token');
        expect(result).toHaveProperty('expiresIn', '1h');
        expect(result.token).toBeDefined();
        expect(typeof result.token).toBe('string');
        });

        it('deve gerar tokens diferentes para chamadas diferentes', () => {
            const token1 = generateToken(payload);
            const token2 = generateToken(payload);
            
            expect(token1.token).not.toBe(token2.token);
        });
    });

    describe('verifyToken', () => {
        it('deve verificar token válido', () => {
        const { token } = generateToken(payload);
        const decoded = verifyToken(token);
        
        expect(decoded).toHaveProperty('id', payload.id);
        expect(decoded).toHaveProperty('email', payload.email);
        expect(decoded).toHaveProperty('name', payload.name);
        });

        it('deve lançar erro para token inválido', () => {
            expect(() => {
                verifyToken('token-invalido');
            }).toThrow('Token inválido ou expirado');
        });

        it('deve lançar erro para token expirado', async () => {
        process.env.JWT_EXPIRE = '0s';
        const { token } = generateToken(payload);
        
        // Esperar 1ms para o token expirar
        await new Promise(resolve => setTimeout(resolve, 10));
        
        expect(() => {
            verifyToken(token);
        }).toThrow('Token inválido ou expirado');
        
        // Resetar
        process.env.JWT_EXPIRE = '1h';
        });
    });

    describe('decodeToken', () => {
        it('deve decodificar token sem verificar', () => {
        const { token } = generateToken(payload);
        const decoded = decodeToken(token);
        
        expect(decoded).toHaveProperty('id', payload.id);
        expect(decoded).toHaveProperty('email', payload.email);
        expect(decoded).toHaveProperty('name', payload.name);
        });

        it('deve retornar null para token inválido', () => {
        const decoded = decodeToken('token-invalido');
        expect(decoded).toBeNull();
        });
    });
});