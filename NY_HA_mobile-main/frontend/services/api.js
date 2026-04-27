import { getToken, getClientData, getClientIdentifier } from './auth';

const API_URL = 'http://192.168.1.129:5000/api';

const authFetch = async (endpoint, options = {}) => {
  const token = await getToken();
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || data.error || 'Erreur serveur');
  }

  return data;
};

export const getAssurances = async () => {
  const client = await getClientData();
  const codeAssu = getClientIdentifier(client);
  
  if (!codeAssu) throw new Error('Utilisateur non connecté');

  return await authFetch(`/assurances/client/${codeAssu}`);
};

export const getProfil = async () => {
  const client = await getClientData();
  const codeAssu = getClientIdentifier(client);
  
  if (!codeAssu) throw new Error('Utilisateur non connecté');
  
  return await authFetch(`/assure/${codeAssu}`);
};

export const getEcheances = async () => {
  const client = await getClientData();
  const codeAssu = getClientIdentifier(client);

  if (!codeAssu) {
    throw new Error('Utilisateur non connecté');
  }
  
  return await authFetch(`/echeances/client/${codeAssu}`);
};

export const getAgences = async () => {
  try {
    const response = await fetch(`${API_URL}/agences`);
    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Erreur getAgences:', error);
    throw error;
  }
};