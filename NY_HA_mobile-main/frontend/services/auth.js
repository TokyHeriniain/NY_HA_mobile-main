import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = '@nyhavana:authToken';
const CLIENT_DATA_KEY = '@nyhavana:clientData';
const API_URL = 'http://192.168.1.129:5000/api';

export const login = async (telephone, nom) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ telephone, nom }),
    });

    const data = await response.json();

    if (data.success && data.data) {
      const { token, client } = data.data;
      
      if (token) await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
      if (client) await AsyncStorage.setItem(CLIENT_DATA_KEY, JSON.stringify(client));
    }

    return data;
  } catch (error) {
    console.error('Erreur login:', error);
    return { success: false, error: error.message };
  }
};

export const getToken = async () => {
  try { 
    return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  } catch (error) {
    return null;
  }
};

export const getClientData = async () => {
  try {
    const data = await AsyncStorage.getItem(CLIENT_DATA_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    return null;
  }
};

export const getClientIdentifier = (client) => {
  if (!client || typeof client !== 'object') return null;
  return client.id || client.CODEASSU || client.codeAssu || client._id || null;
};

export const isAuthenticated = async () => {
  const token = await getToken();
  const client = await getClientData();
  return !!(token && getClientIdentifier(client));
};

export const logout = async () => {
  try {
    await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, CLIENT_DATA_KEY]);
    return { success: true };
  } catch (error) {
    console.error('Erreur logout:', error);
    return { success: false, error: error.message };
  }
};