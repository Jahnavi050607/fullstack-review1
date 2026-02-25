import { createContext, useContext, useState, ReactNode } from 'react';

interface Profile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: 'student' | 'teacher';
  created_at: string;
  updated_at: string;
}

interface MockUser {
  id: string;
  email: string;
}

interface AuthContextType {
  user: MockUser | null;
  session: unknown;
  profile: Profile | null;
  userRole: 'student' | 'teacher' | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, role: 'student' | 'teacher') => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users database (in-memory)
const mockUsers: Map<string, { password: string; fullName: string; role: 'student' | 'teacher' }> = new Map();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userRole, setUserRole] = useState<'student' | 'teacher' | null>(null);
  const [loading] = useState(false);

  const createMockProfile = (email: string, fullName: string, role: 'student' | 'teacher'): Profile => {
    const id = crypto.randomUUID();
    return {
      id,
      user_id: id,
      email,
      full_name: fullName,
      role,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  };

  const signUp = async (email: string, password: string, fullName: string, role: 'student' | 'teacher') => {
    if (mockUsers.has(email)) {
      return { error: new Error('This email is already registered. Please login instead.') };
    }
    if (password.length < 6) {
      return { error: new Error('Password must be at least 6 characters.') };
    }
    mockUsers.set(email, { password, fullName, role });
    const mockProfile = createMockProfile(email, fullName, role);
    setUser({ id: mockProfile.user_id, email });
    setProfile(mockProfile);
    setUserRole(role);
    return { error: null };
  };

  const signIn = async (email: string, password: string) => {
    const stored = mockUsers.get(email);
    if (!stored || stored.password !== password) {
      return { error: new Error('Invalid login credentials') };
    }
    const mockProfile = createMockProfile(email, stored.fullName, stored.role);
    setUser({ id: mockProfile.user_id, email });
    setProfile(mockProfile);
    setUserRole(stored.role);
    return { error: null };
  };

  const signOut = async () => {
    setUser(null);
    setProfile(null);
    setUserRole(null);
  };

  const resetPassword = async (_email: string) => {
    return { error: null };
  };

  return (
    <AuthContext.Provider value={{ user, session: null, profile, userRole, loading, signUp, signIn, signOut, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
