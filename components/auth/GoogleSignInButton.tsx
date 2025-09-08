import React, { useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthService } from '../../services/auth';
import { router } from 'expo-router';

interface GoogleSignInButtonProps {
  onSignIn?: (user: any) => void;
}

export default function GoogleSignInButton({ onSignIn }: GoogleSignInButtonProps) {
  const authService = AuthService.getInstance();
  const { request, response, promptAsync } = authService.useGoogleAuth();

  useEffect(() => {
    if (response) {
      handleSignInResponse();
    }
  }, [response]);

  const handleSignInResponse = async () => {
    try {
      const result = await authService.handleGoogleSignIn(response);
      if (result) {
        onSignIn?.(result.user);
        router.replace('/camera');
      }
    } catch (error) {
      console.error('Sign in error:', error);
      Alert.alert('Sign In Error', 'Failed to sign in with Google. Please try again.');
    }
  };

  const handleSignIn = () => {
    promptAsync();
  };

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handleSignIn}
      disabled={!request}
    >
      <Ionicons name="logo-google" size={24} color="#fff" style={styles.icon} />
      <Text style={styles.text}>Continue with Google</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285F4',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 200,
  },
  icon: {
    marginRight: 12,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});