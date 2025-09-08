export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
}

export interface GoogleAuthResponse {
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  user: User;
}