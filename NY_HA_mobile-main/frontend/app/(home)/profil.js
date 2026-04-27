import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  Alert, 
  Switch,
  ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router'; 
import { logout, getClientData } from '../../services/auth'; 
import styles from '../_styles/profil.style';
import ProfilePhoto from '../components/photoprofile';

export default function Profil() {
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await getClientData();
      
      if (data) {
        setClient(data);
      } else {
        Alert.alert('Session expirée', 'Veuillez vous reconnecter', [
          { text: 'OK', onPress: () => router.replace('/login') }
        ]);
      }
    } catch (error) {
      console.error('Erreur chargement profil:', error);
      Alert.alert('Erreur', 'Impossible de charger vos informations');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnecter',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await logout();
              if (result.success) {
                router.replace('/login'); 
              } else {
                Alert.alert('Erreur', result.error || 'Échec de la déconnexion');
              }
            } catch (error) {
              console.error('Erreur logout:', error);
              Alert.alert('Erreur', 'Impossible de se déconnecter');
            }
          },
        },
      ]
    );
  };

  const updateProfilePhoto = (newPhotoUri) => {
    setClient(prev => ({ ...prev, photo: newPhotoUri }));
      // savePhotoToBackend(newPhotoUri);
  };

  // const savePhotoToBackend = async (photoUri) => {
  //   try {
  //     console.log('Sauvegarde de la photo:', photoUri);
  //   } catch (error) {
  //     console.error('Erreur sauvegarde:', error);
  //   }
  // };

  const MenuSection = ({ title, children }) => (
    <View style={styles.menuSection}>
      <Text style={styles.menuSectionTitle}>{title}</Text>
      <View style={styles.menuContent}>{children}</View>
    </View>
  );

  const MenuItem = ({ icon, iconColor, label, value, onPress, showArrow = false }) => (
    <TouchableOpacity 
      style={styles.menuItem} 
      onPress={onPress} 
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.menuItemLeft}>
        <Ionicons name={icon} size={20} color={iconColor || '#666'} />
        <Text style={styles.menuItemLabel}>{label}</Text>
      </View>
      <View style={styles.menuItemRight}>
        {value !== undefined && value !== null && (
          <Text style={styles.menuItemValue} numberOfLines={1}>{value}</Text>
        )}
        {showArrow && <Ionicons name="chevron-forward" size={20} color="#ccc" />}
      </View>
    </TouchableOpacity>
  );

  const ToggleItem = ({ icon, label, value, onValueChange }) => (
    <View style={styles.menuItem}>
      <View style={styles.menuItemLeft}>
        <Ionicons name={icon} size={20} color="#666" />
        <Text style={styles.menuItemLabel}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#ddd', true: '#e63946' }}
        thumbColor="#fff"
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e63946" />
        <Text style={{ marginTop: 10, color: '#666' }}>Chargement du profil...</Text>
      </View>
    );
  }

  if (!client) {
    return (
      <View style={styles.centered}>
        <Ionicons name="person-outline" size={48} color="#ccc" />
        <Text style={{ marginTop: 10, color: '#666' }}>Aucune donnée client</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => router.replace('/login')}
        >
          <Text style={styles.retryText}>Retour au login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Non renseigné';
    try {
      return new Date(dateString).toLocaleDateString('fr-FR');
    } catch {
      return dateString;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>         
          <View style={styles.photoContainer}>
            {client.photo ? (
              <Image source={{ uri: client.photo }} style={styles.photo} />
            ) : (
              <View style={[styles.photo, styles.photoPlaceholder]}>
                <Ionicons name="person" size={32} color="#fff" />
              </View>
            )}
            <ProfilePhoto
              currentPhoto={client.photo}
              onPhotoUpdate={updateProfilePhoto}
            />
          </View>
        
        <Text style={styles.clientName}>{client.nom || 'Client'}</Text>
        <Text style={styles.clientEmail}>{client.email || 'Email non renseigné'}</Text>
      </View>

      <MenuSection title="Informations personnelles">
        <MenuItem icon="person" label="Nom complet" value={client.nom} />
        <MenuItem icon="mail" label="Email" value={client.email || 'Non renseigné'} />
        <MenuItem icon="call" label="Téléphone" value={client.telephone} />
        <MenuItem icon="location" label="Adresse" value={client.adresse} />
        <MenuItem icon="card" label="N° CIN" value={client.num_cin || 'Non renseigné'} />
        <MenuItem icon="transgender" label="Sexe" value={client.sexe === 'M' ? 'Masculin' : client.sexe === 'F' ? 'Féminin' : client.sexe} />
        <MenuItem icon="calendar" label="Date de naissance" value={client.date_naissance ? formatDate(client.date_naissance) : 'Non renseigné'} />
        {client.profession && (
          <>
            <View style={styles.divider} />
            <MenuItem icon="briefcase" label="Profession" value={client.profession} />
          </>
        )}
      </MenuSection>

      <MenuSection title="Mes assurances">
        <MenuItem 
          icon="document-text"
          label="Voir toutes mes assurances"
          showArrow={true}
          onPress={() => router.push('/accueil')} 
        />
      </MenuSection>

      {/* <MenuSection title="Paramètres">
        <ToggleItem 
          icon="notifications"
          label="Notifications push"
          value={notifications}
          onValueChange={setNotifications}
        />
        <View style={styles.divider} />
        <ToggleItem 
          icon="moon"
          label="Mode sombre"
          value={darkMode}
          onValueChange={setDarkMode}
        />
        {/* <View style={styles.divider} />
        <MenuItem icon="lock-closed" label="Changer le mot de passe" onPress={() => Alert.alert('Bientôt', 'Fonctionnalité en développement')} /> */}
      {/* </MenuSection> */}

      {/*  Section : Aide */}
      {/* <MenuSection title="Aide & Support">
        <MenuItem 
          icon="help-circle"
          label="FAQ"
          iconColor="#e63946"
          onPress={() => Alert.alert('FAQ', 'Questions fréquentes disponibles sur notre site web')}
        />
        <View style={styles.divider} />
        <MenuItem 
          icon="call"
          label="Nous appeler"
          iconColor="#2a9d8f"
          onPress={() => Alert.alert('Contact', 'Composez le +261 34 00 000 00')}
        />
      </MenuSection> */}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
        <Ionicons name="log-out-outline" size={20} color="#e63946" />
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>

      <View style={{ paddingVertical: 20, alignItems: 'center' }}>
        <Text style={styles.versionText}>Version 1.0.0</Text>
        <Text style={styles.copyrightText}>© 2025 Ny Havana Assurance</Text>
      </View>
      
    </ScrollView>
  );
}
