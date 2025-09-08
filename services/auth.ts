import { makeRedirectUri } from 'expo-auth-session';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthResponse, User } from '../types/auth';

WebBrowser.maybeCompleteAuthSession();

export class AuthService {
  private static instance: AuthService;
  private user: User | null = null;

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  public useGoogleAuth() {
    const [request, response, promptAsync] = Google.useAuthRequest({
      clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
      scopes: ['openid', 'profile', 'email'],
      redirectUri: makeRedirectUri({
        useProxy: true,
      }),
    });

    return { request, response, promptAsync };
  }

  public async handleGoogleSignIn(response: any): Promise<GoogleAuthResponse | null> {
    if (response?.type === 'success') {
      const { authentication } = response;
      
      // Fetch user info from Google
      const userInfoResponse = await fetch(
        'https://www.googleapis.com/userinfo/v2/me',
        {
          headers: { Authorization: `Bearer ${authentication.accessToken}` },
        }
      );
      
      const userInfo = await userInfoResponse.json();
      
      const user: User = {
        id: userInfo.id,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
      };

      this.user = user;

      return {
        accessToken: authentication.accessToken,
        refreshToken: authentication.refreshToken,
        idToken: authentication.idToken,
        user,
      };
    }
    return null;
  }

  public getCurrentUser(): User | null {
    return this.user;
  }

  public async signOut(): Promise<void> {
    this.user = null;
  }

  public isSignedIn(): boolean {
    return this.user !== null;
  }
}