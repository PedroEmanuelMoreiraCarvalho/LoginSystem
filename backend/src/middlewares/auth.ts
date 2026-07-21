import { Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { IAuthRequest } from '../types';

const authenticate = async (
  req: IAuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const { authorization } = req.headers;
  try {
    const user_payload = verifyToken(authorization as string);
    req.user = user_payload;
    next();
  } catch (error) {
    next(error);
  }
};

export { authenticate };