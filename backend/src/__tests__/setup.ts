import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { beforeAll, afterAll, afterEach } from '@jest/globals';

dotenv.config();

let mongoServer: MongoMemoryServer;

// Configuração global antes de todos os testes
beforeAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    await mongoose.connect(mongoUri);
});

// Limpar dados após cada teste
afterEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        await collections[key].deleteMany({});
    }
});

// Fechar conexão após todos os testes
afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_EXPIRE = '1h';