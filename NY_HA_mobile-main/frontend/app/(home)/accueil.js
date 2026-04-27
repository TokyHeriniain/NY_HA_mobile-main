import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  FlatList,
  Platform,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Layout from '../components/layout';
import { router, useFocusEffect } from 'expo-router';
import styles from '../_styles/accueil.style';
import { getAssurances } from '../../services/api';
import { isAuthenticated, getClientData, getClientIdentifier } from '../../services/auth';

export default function Accueil() {
  const [assurances, setAssurances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [menuVisible, setMenuVisible] = useState(null); 
  const [searchQuery, setSearchQuery] = useState('');

  const checkAuth = useCallback(async () => {
    try {
      const auth = await isAuthenticated();
      const client = await getClientData();
      const hasId = getClientIdentifier(client);
      
      if (!auth || !hasId) {
        router.replace('/login');
        return false;
      }
      return true;
    } catch {
      router.replace('/login');
      return false;
    }
  }, []);

  const getTypeIcon = (nom) => {
    const n = (nom || '').toLowerCase();
    if (n.includes('sant') || n.includes('maladie') || n.includes('health')) return 'heart';
    if (n.includes('vie') || n.includes('décès') || n.includes('life')) return 'person';
    if (n.includes('scolaire') || n.includes('école') || n.includes('education')) return 'book';
    if (n.includes('auto') || n.includes('véhicule') || n.includes('car')) return 'car';
    if (n.includes('habitation') || n.includes('logement') || n.includes('home')) return 'home';
    if (n.includes('voyage') || n.includes('déplacement') || n.includes('travel')) return 'airplane';
    return 'document';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };
  
  const fetchAssurances = useCallback(async (isRefresh = false) => {
    if (!isRefresh) {
      const authOk = await checkAuth();
      if (!authOk) return;
    }

    try {
      if (!isRefresh) setLoading(true);
      if (isRefresh) setRefreshing(true);
      setError(null);

      const response = await getAssurances();
      const rawData = response?.data || response || [];
      const data = Array.isArray(rawData) ? rawData : [];

      const formatted = data.map(item => ({
        id: String(item.numero_police || item.id || item.NUMEPOLI || `POL_${Date.now()}`),
        nom: item.categorie_nom || item.nom_client || item.nom || 'Assurance',
        sousTitre: item.inter_nom || item.duree || `Police #${item.numero_police || '???'}`,
        dateEffet: item.date_effet,
        dateEcheance: item.date_echeance,
        codeCategorie: item.code_categorie,
        icon: getTypeIcon(item.categorie_nom || item.nom),
        raw: item,
      }));

      setAssurances(formatted);
      
    } catch (err) {
      if (__DEV__) {
        console.error('Erreur chargement assurances:', err.message);
      }
      
      const msg = err.message || 'Impossible de charger vos assurances';
      
      if (msg.includes('non connecté') || msg.includes('CODEASSU') || msg.includes('Utilisateur')) {
        Alert.alert('Session expirée', 'Veuillez vous reconnecter', [
          { text: 'OK', onPress: () => router.replace('/login') }
        ]);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [checkAuth]);

  useFocusEffect(
    useCallback(() => {
      fetchAssurances();
    }, [fetchAssurances])
  );

  const onRefresh = useCallback(() => {
    fetchAssurances(true);
  }, [fetchAssurances]);

  const closeMenu = () => setMenuVisible(null);

  const filteredData = assurances.filter(item => 
    item.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.sousTitre.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.raw?.numero_police?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderAssurance = ({ item }) => (
    <TouchableOpacity 
      style={styles.assuranceItem} 
      onPress={() => {
        closeMenu();
        router.push({
          pathname: '/historique',
          params: { id: item.id, nom: item.nom }
        });
      }}
      onLongPress={() => setMenuVisible(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.avatar}>
        <Ionicons name={item.icon || 'document'} size={22} color="#fff" />
      </View>

      <View style={styles.assuranceInfo}>
        <Text style={styles.assuranceNom} numberOfLines={1}>{item.nom}</Text>
        <Text style={styles.assuranceSousTitre} numberOfLines={1}>{item.sousTitre}</Text>
        
        {(item.dateEffet || item.dateEcheance) && (
          <Text>
            {item.dateEffet && `Début: ${formatDate(item.dateEffet)}`}
            {item.dateEffet && item.dateEcheance && ' • '}
            {item.dateEcheance && `Échéance: ${formatDate(item.dateEcheance)}`}
          </Text>
        )}
      </View>

      {menuVisible === item.id ? (
        <View style={styles.contextMenu}>
          <TouchableOpacity 
            style={styles.menuOption} 
            onPress={() => {
              Alert.alert('Supprimer', 'Cette fonctionnalité sera disponible prochainement', [
                { text: 'OK', style: 'cancel' }
              ]);
              closeMenu();
            }}
          >
            <Ionicons name="trash-outline" size={18} color="#e63946" />
            <Text style={[styles.menuText, { color: '#e63946' }]}>Supprimer</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.menuOption} 
            onPress={() => {
              Alert.alert('Modifier', 'Cette fonctionnalité sera disponible prochainement', [
                { text: 'OK', style: 'cancel' }
              ]);
              closeMenu();
            }}
          >
            <Ionicons name="create-outline" size={18} color="#333" />
            <Text style={styles.menuText}>Modifier</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity 
          onPress={(e) => { 
            e.stopPropagation(); 
            setMenuVisible(item.id); 
          }}
          style={styles.menuButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="ellipsis-vertical" size={20} color="#666" />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  if (loading && !refreshing) {
    return (
      <Layout title="Ny Havana">
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#e63946" />
          <Text style={{ marginTop: 10, color: '#666' }}>Chargement de vos assurances...</Text>
        </View>
      </Layout>
    );
  }

  if (error && assurances.length === 0) {
    return (
      <Layout title="Ny Havana">
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Ionicons name="alert-circle-outline" size={48} color="#e63946" />
          <Text style={{ marginTop: 10, color: '#666', textAlign: 'center' }}>{error}</Text>
          <TouchableOpacity 
            onPress={() => fetchAssurances()}
            style={{ 
              marginTop: 20, 
              backgroundColor: '#e63946', 
              paddingVertical: 12, 
              paddingHorizontal: 24,
              borderRadius: 8 
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '600' }}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      </Layout>
    );
  }

  return (
    <Layout title="Ny Havana">
      <View style={styles.container}>
        
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mes Assurances</Text>
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearFilters}>Effacer</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher une assurance..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
        </View>

        <FlatList
          data={filteredData}
          renderItem={renderAssurance}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContainer, 
            { paddingBottom: Platform.OS === 'ios' ? 100 : 80 }
          ]}
          showsVerticalScrollIndicator={false}
          onScroll={() => closeMenu()}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#e63946']}
              tintColor="#e63946"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons 
                name={searchQuery ? "search-outline" : "shield-checkmark-outline"} 
                size={48} 
                color="#ccc" 
              />
              <Text style={styles.emptyText}>
                {searchQuery ? 'Aucun résultat pour cette recherche' : 'Aucune assurance trouvée'}
              </Text>
              {!searchQuery && (
                <Text style={styles.emptySubText}>
                  Vos assurances apparaîtront ici une fois souscrites
                </Text>
              )}
            </View>
          }
        />

      </View>
    </Layout>
  );
}

