import { Request } from 'express';
import { Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IUserResponse {
  id: string;
  name: string;
  email: string;
}

export interface IJwtPayload {
  id: string;
  email: string;
  name: string;
}

export interface IAuthRequest extends Request {
  user?: IUserResponse;
}

export interface IUpdateProfileRequest extends IAuthRequest {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export interface IChangePasswordRequest extends IAuthRequest {
  currentPassword?: string;
  newPassword?: string;
  confirmNewPassword?: string;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IRegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

export interface IApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any;
}

export interface ITokenUserResponse {
  user: IUserResponse;
  token: string;
  expiresIn: string;
  tokenId: string;
}

export interface ITokenResponse {
  token: string;
  expiresIn: string;
  tokenId: string;
}