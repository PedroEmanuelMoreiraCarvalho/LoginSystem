import jwt from 'jsonwebtoken';
import { IJwtPayload, ITokenResponse } from '../types';

const generateToken = (payload: IJwtPayload): ITokenResponse => {
    const {id, email, name} = payload;

    const token = jwt.sign({ id, email, name }, process.env.JWT_SECRET as string, { expiresIn: '1h' });

    return { token, expiresIn: '1h' };
};

const verifyToken = (token: string): IJwtPayload => {
    return jwt.verify(token, process.env.JWT_SECRET as string) as IJwtPayload;
};

const decodeToken = (token: string): IJwtPayload => {
    try {
        return jwt.decode(token) as IJwtPayload;
    } catch (error) {
        throw new Error('Token inválido');
    }
};

export { generateToken, verifyToken, decodeToken };