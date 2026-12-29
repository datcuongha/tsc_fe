import type { ReactNode } from 'react';

import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';

import { forceLogout } from 'src/utils/force-logout';

import { lamMoiToken } from 'src/apis/fetcher';

import { LoadingBackdrop } from 'src/components/loading';

type AuthGuardProps = {
  children: ReactNode;
  permissions?: string[];
  requireAll?: boolean;
};

type TokenUser = {
  userId: number;
  vaiTroId?: number | null;
  email?: string | null;
  logo?: string | null;
  fullName?: string | null;
  authType?: string | null;
  permissions?: string[];
};

type TokenPayload = {
  data?: TokenUser;
  iat?: number;
  exp?: number;
};

const getAccessToken = () => localStorage.getItem('accessToken') ?? localStorage.getItem('token');

const decodeToken = (token: string): TokenPayload | null => {
  try {
    const payloadPart = token.split('.')[1];

    if (!payloadPart) {
      return null;
    }

    const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/');

    const padding = '='.repeat((4 - (normalized.length % 4)) % 4);

    const binary = window.atob(normalized + padding);

    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));

    const json = new TextDecoder().decode(bytes);

    return JSON.parse(json) as TokenPayload;
  } catch (error) {
    console.error('Không thể đọc access token:', error);

    return null;
  }
};

const clearAuthStorage = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

// Token hết hạn vẫn đọc được: AuthGuard và fetcher sẽ tự làm mới, máy chủ mới là nơi chặn
export const getCurrentUser = (): TokenUser | null => {
  const token = getAccessToken();

  if (!token) {
    return null;
  }

  const payload = decodeToken(token);

  if (!payload?.data?.userId) {
    return null;
  }

  return payload.data;
};

export const getUserPermissions = (): string[] => getCurrentUser()?.permissions ?? [];

export const hasPermission = (permission: string): boolean =>
  getUserPermissions().includes(permission);

export function AuthGuard({ children, permissions = [], requireAll = true }: AuthGuardProps) {
  const token = getAccessToken();
  const payload = token ? decodeToken(token) : null;

  const user = payload?.data;
  const hetHan = !!user?.userId && !!payload?.exp && payload.exp * 1000 <= Date.now();

  // Tăng lên để vẽ lại sau khi có token mới
  const [, setLanLamMoi] = useState(0);

  useEffect(() => {
    if (!hetHan) return;
    lamMoiToken()
      .then(() => setLanLamMoi((n) => n + 1))
      .catch(() => forceLogout('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại'));
  }, [hetHan]);

  if (!token || !user?.userId) {
    clearAuthStorage();

    return <Navigate to="/sign-in" replace />;
  }

  if (hetHan) {
    return <LoadingBackdrop open message="Đang tải, vui lòng chờ..." />;
  }

  if (permissions.length === 0) {
    return children;
  }

  const userPermissions = user.permissions ?? [];

  const allowed = requireAll
    ? permissions.every((permission) => userPermissions.includes(permission))
    : permissions.some((permission) => userPermissions.includes(permission));

  if (!allowed) {
    return <Navigate to="/" replace />;
  }

  return children;
}
