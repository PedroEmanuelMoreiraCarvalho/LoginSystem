import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';

dotenv.config();
dns.setServers([
  '1.1.1.1',
  '8.8.8.8'
])

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    
    if (!mongoURI) {
      throw new Error('MONGODB_URI não está definida no .env');
    }

    const conn = await mongoose.connect(mongoURI);
    
    console.log(`✅ MongoDB Conectado: ${conn.connection.host}`);
    
    // Eventos de conexão
    mongoose.connection.on('error', (err) => {
        console.error('❌ Erro no MongoDB:', err);
    });

    mongoose.connection.on('disconnected', () => {
        console.log('⚠️ MongoDB desconectado');
    });

    process.on('SIGINT', async () => {
        await mongoose.connection.close();
        console.log('🔴 Conexão MongoDB fechada devido ao encerramento da aplicação');
        process.exit(0);
    });

  } catch (error) {
        console.error('❌ Erro ao conectar ao MongoDB:', error);
        process.exit(1);
  }
};

export default connectDB;