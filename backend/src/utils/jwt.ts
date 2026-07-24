import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { IJwtPayload, ITokenResponse } from '../types';
import { generateSalt, hashPassword } from './bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const generateToken = (payload: IJwtPayload): ITokenResponse => {
    const {id, email, name} = payload;

    const tokenId = crypto.randomUUID();
    const now = Math.floor(Date.now() / 1000);
    
    // Combinação de múltiplos fatores para garantir unicidade
    const salt = generateSalt();
    const nonce = hashPassword(tokenId + salt);
    const timestamp = now;

    const token = jwt.sign(
        { 
            id, 
            email, 
            name,
            jti: tokenId,           // Identificador único
            iat: timestamp,          // Issued at
            nonce: nonce,            // Nonce aleatório
        }, 
        process.env.JWT_SECRET as string, 
        { 
            expiresIn: process.env.JWT_EXPIRE as jwt.SignOptions['expiresIn'], 
        }
    );

    return { token, expiresIn: process.env.JWT_EXPIRE as string, tokenId };
};

const verifyToken = (token: string): IJwtPayload => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET as string) as IJwtPayload;
    } catch (error) {
        throw new Error('Token inválido ou expirado');
    }
};

const decodeToken = (token: string): IJwtPayload => {
    try {
        return jwt.decode(token) as IJwtPayload;
    } catch (error) {
        throw new Error('Token inválido');
    }
};

export { generateToken, verifyToken, decodeToken };