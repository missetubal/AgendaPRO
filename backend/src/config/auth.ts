import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from './env.js';
import type { JwtPayload } from '../types/index.js';

const signOptions = (expiresIn: string): SignOptions => ({
  expiresIn: expiresIn as SignOptions['expiresIn'],
});

export function gerarAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwt.secret, signOptions(env.jwt.expiresIn));
}

export function gerarRefreshToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwt.refreshSecret, signOptions(env.jwt.refreshExpiresIn));
}

export function verificarAccessToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwt.secret) as JwtPayload;
}

export function verificarRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwt.refreshSecret) as JwtPayload;
}

export function extrairTokenDoHeader(authorization?: string): string | null {
  if (!authorization?.startsWith('Bearer ')) {
    return null;
  }
  return authorization.slice(7);
}
