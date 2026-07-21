import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/database';
import authRoutes from './routes/authRoutes';
import { IApiResponse } from './types';

dotenv.config();

const app: Express = express();

// Conectar ao MongoDB
connectDB();

// Middlewares
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging de requisições (opcional)
app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// Rotas
app.use('/api/auth', authRoutes);

// Rota de saúde
app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: 'API está funcionando!',
        data: {
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV
        }
    });
});

// Middleware de erro global
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('❌ Erro:', err);
  
    const response: IApiResponse = {
        success: false,
        message: err.message || 'Erro interno do servidor',
        errors: err.errors || undefined
    };

  res.status(err.status || 500).json(response);
});

// Rota 404
app.use((_req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: 'Rota não encontrada'
    });
});

export default app;