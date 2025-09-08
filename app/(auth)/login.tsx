import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Image } from 'react-native';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';

export default function LoginScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>📄</Text>
          <Text style={styles.title}>Ledgy</Text>
          <Text style={styles.subtitle}>Smart Receipt Scanner</Text>
        </View>

        <View style={styles.description}>
          <Text style={styles.descriptionText}>
            Scan receipts, track expenses, and get insights with AI-powered analytics
          </Text>
        </View>

        <View style={styles.authSection}>
          <GoogleSignInButton />
          
          <Text style={styles.termsText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logo: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  description: {
    marginBottom: 48,
  },
  descriptionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  authSection: {
    alignItems: 'center',
  },
  termsText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 24,
    paddingHorizontal: 32,
    lineHeight: 16,
  },
});