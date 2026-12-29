import { jwtDecode } from 'jwt-decode';
import { useQueryClient } from '@tanstack/react-query';
import { useState, useEffect, useContext, createContext } from 'react';

import { useRouter } from 'src/routes/hooks';

import { socket } from 'src/utils/socket';

type AuthContextType = {
  user: any;
  loading: boolean;
  saveToken: (token: string) => void;
  logout: () => void;
  setUser: React.Dispatch<React.SetStateAction<any>>;
};

const AuthContext = createContext<AuthContextType | null>(null);

// Kết nối socket và vào phòng của user để nhận thông báo
let joinRoom: (() => void) | null = null;

const connectSocket = (userId: number) => {
  // Bỏ lượt join của user trước (nếu có)
  if (joinRoom) socket.off('connect', joinRoom);

  joinRoom = () => {
    socket.emit('join', userId);
  };

  // Dùng on thay cho once: rớt mạng rồi nối lại thì phải join lại mới nhận được thông báo
  socket.on('connect', joinRoom);

  if (socket.connected) {
    joinRoom();
  } else {
    socket.connect();
  }
};

export const AuthProvider = ({ children }: any) => {
  const [user, setUser] = useState<any | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const decoded: any = jwtDecode(token);
      setUser(decoded);

      connectSocket(decoded.data.userId);
    } catch {
      localStorage.removeItem('accessToken');
    }

    setLoading(false);
  }, []);

  const saveToken = (token: string) => {
    localStorage.setItem('accessToken', token);

    // Xoá dữ liệu đã cache của người đăng nhập trước (nếu có)
    queryClient.removeQueries();

    const decoded: any = jwtDecode(token);
    setUser(decoded);
    connectSocket(decoded.data.userId);
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    socket.disconnect();
    setUser(null);
    router.push('/sign-in');
  };

  return (
    <AuthContext.Provider value={{ user, saveToken, logout, loading, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
