import React, { useState } from 'react';
import {
  View, 
  Text, 
  TextInput, 
  TouchableOpacity,
  StyleSheet, 
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { router } from 'expo-router';
import { login } from '../services/auth'; 

export default function Login() {  
  const [telephone, setTelephone] = useState('');
  const [nom, setNom] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async () => {
    Keyboard.dismiss();
    setErrorMessage('');

    if (!telephone.trim() || !nom.trim()) {
      setErrorMessage('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);

    try {
      const result = await login(telephone.trim(), nom.trim());
      
      if (result.success) {
        router.replace('/accueil');
      } else {
        setErrorMessage(result.error || result.message || 'Numéro de téléphone ou nom incorrect');
      }
    } catch (error) {
      console.error('Erreur login:', error);
      setErrorMessage('Problème de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.logo}>Ny Havana</Text>
            <Text style={styles.subtitle}>Assurance</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.title}>Connexion</Text>
            <Text style={styles.description}>
              Entrez votre numéro de téléphone et votre nom
            </Text>

            {errorMessage ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}> {errorMessage}</Text>
              </View>
            ) : null}

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Numéro de téléphone</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 0325051094"
                placeholderTextColor="#999"
                value={telephone}
                onChangeText={setTelephone}
                keyboardType="phone-pad"
                editable={!loading}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nom de l'assuré</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: JEANNIN ARTHUR PIERRE"
                placeholderTextColor="#999"
                value={nom}
                onChangeText={setNom}
                autoCapitalize="words"
                editable={!loading}
              />
            </View>

            <TouchableOpacity 
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Connexion...' : 'Se connecter'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.footer}>
              Application réservée aux assurés Ny Havana
            </Text>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  header: { alignItems: 'center', marginBottom: 40 },
  logo: { fontSize: 36, fontWeight: 'bold', color: '#e63946' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 5 },
  form: {},
  title: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  description: { fontSize: 14, color: '#666', marginBottom: 25 },
  errorContainer: {
    backgroundColor: '#fff5f5',
    borderLeftWidth: 4,
    borderLeftColor: '#e63946',
    padding: 12,
    marginBottom: 20,
    borderRadius: 5,
  },
  errorText: { color: '#e63946', fontSize: 14 },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  button: {
    backgroundColor: '#e63946',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: { backgroundColor: '#ff9999' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  footer: { textAlign: 'center', color: '#999', fontSize: 12, marginTop: 30 },
});