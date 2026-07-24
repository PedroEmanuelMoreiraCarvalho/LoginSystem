import { Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { IAuthRequest } from '../types';
import User from '../models/User';

const authenticate = async (
  req: IAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers['authorization'];
  
  try {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Token não fornecido'
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    
    let user_payload;
    try {
      user_payload = verifyToken(token as string);
    } catch (error) {
      res.status(401).json({
        success: false,
        message: 'Token inválido ou expirado'
      });
      return;
    }

    // Verifica se o usuário existe no banco
    const user = await User.findById(user_payload.id);
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Usuário não encontrado'
      });
      return;
    }

    req.user = user_payload;
    next();
  } catch (error) {
    // Qualquer erro inesperado
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

export { authenticate };