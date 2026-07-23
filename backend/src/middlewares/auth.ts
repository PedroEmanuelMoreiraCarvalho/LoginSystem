import { Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { IAuthRequest } from '../types';

const authenticate = async (
  req: IAuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers['authorization']; 
  try {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error = new Error('Token não fornecido');
      (error as any).status = 401;
      throw error;
    }

    const token = authHeader.split(' ')[1];

    try{
      verifyToken(token as string);
    } catch (error) {
      const error_inv = new Error('Token inválido');
      (error_inv as any).status = 401;
      throw error_inv;
    }
    const user_payload = verifyToken(token as string);
    req.user = user_payload;
    next();
  } catch (error) {
    next(error);
  }
};

export { authenticate };