import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Linking,
  Platform,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import Layout from '../components/layout';
import styles from '../_styles/agences.style';
import { getAgences } from '../../services/api'; 

const { width, height } = Dimensions.get('window');

export default function Agences() {
  const [location, setLocation] = useState(null);
  const [agences, setAgences] = useState([]);
  const [filteredAgences, setFilteredAgences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgence, setSelectedAgence] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchAgences();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredAgences(agences);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = agences.filter(agence => 
        agence.nom.toLowerCase().includes(query) ||
        agence.adresse?.toLowerCase().includes(query)
      );
      setFilteredAgences(filtered);
    }
  }, [searchQuery, agences]);

  const fetchAgences = async () => {
    try {
      setLoading(true);
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission refusée', 'La localisation est nécessaire pour calculer les distances');
      }
      let currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation.coords);

      const response = await getAgences();
      const agencesData = response.data || response || [];

      const agencesWithDistance = agencesData.map(agence => ({
        ...agence,
        latitude: agence.latitude || agence.lat || agence.LATITUDE,
        longitude: agence.longitude || agence.lng || agence.LONGITUDE,
        distance: calculateDistance(
          currentLocation.coords.latitude,
          currentLocation.coords.longitude,
          agence.latitude || agence.lat || agence.LATITUDE,
          agence.longitude || agence.lng || agence.LONGITUDE
        ),
      })).sort((a, b) => a.distance - b.distance);

      setAgences(agencesWithDistance);
      setFilteredAgences(agencesWithDistance);
      
    } catch (err) {
      console.error('Erreur chargement agences:', err);
      Alert.alert('Erreur', 'Impossible de charger les agences');
      setAgences(agencesData);
      setFilteredAgences(agencesData);
    } finally {
      setLoading(false);
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return Infinity;
    
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const callAgence = (telephone) => {
    Linking.openURL(`tel:${telephone}`);
  };

  const renderAgenceCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.agenceCard, { width: width * 0.75 }]}
      onPress={() => setSelectedAgence(item)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Ionicons name="business" size={24} color="#fff" />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.agenceNom} numberOfLines={1}>{item.nom}</Text>
          <Text style={styles.agenceAdresse} numberOfLines={1}>{item.adresse}</Text>
          <Text style={styles.agenceVille}>{item.ville}</Text>
          <Text style={styles.agenceVille}>{item.telephone}</Text>
        </View>
      </View>
      
      <View style={styles.cardFooter}>
        <View style={styles.distanceBadge}>
          <Ionicons name="location" size={14} color="#e63946" />
          <Text style={styles.distanceText}>
            {item.distance && item.distance < Infinity ? `${item.distance.toFixed(1)} km` : '-- km'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <Layout title="Ny Havana">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#e63946" />
          <Text style={styles.loadingText}>Chargement des agences...</Text>
        </View>
      </Layout>
    );
  }

  return (
    <Layout title="Ny Havana">
      <View style={styles.container}>
        
        <View style={styles.header}>
          <Text style={styles.title}>Nos agences</Text>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher une agence..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={[styles.mapContainer, { height: height * 0.4 }]}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            showsUserLocation={true}
            showsMyLocationButton={true}
            initialRegion={
              location
                ? {
                    latitude: location.latitude,
                    longitude: location.longitude,
                    latitudeDelta: 0.5,  
                    longitudeDelta: 0.5,
                  }
                : {
                    latitude: -18.8792,
                    longitude: 47.5079,
                    latitudeDelta: 2,
                    longitudeDelta: 2,
                  }
            }
          >
            {location && (
              <Marker
                coordinate={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                }}
                title="Ma position"
                pinColor="blue"
              />
            )}
          </MapView>
        </View>

        <View style={styles.listContainer}>
          <FlatList
            data={filteredAgences} 
            renderItem={renderAgenceCard}
            keyExtractor={(item) => String(item.id)}
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={48} color="#ddd" />
                <Text style={styles.emptyText}>Aucune agence trouvée</Text>
                <Text style={styles.emptySubtext}>
                  Essayez avec un autre nom ou ville
                </Text>
              </View>
            }
          />
        </View>

        {selectedAgence && (
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { maxHeight: height * 0.75 }]}>
              <View style={styles.modalHeader}>
                <View style={styles.modalIcon}>
                  <Ionicons name="business" size={32} color="#fff" />
                </View>
                <Text style={styles.modalTitle}>{selectedAgence.nom}</Text>
              </View>

              <View style={styles.modalBody}>
                <View style={styles.infoRow}>
                  <Ionicons name="location" size={18} color="#e63946" />
                  <Text style={styles.infoText}>{selectedAgence.adresse}</Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Ionicons name="call" size={18} color="#e63946" />
                  <Text style={styles.infoText}>{selectedAgence.telephone}</Text>
                </View>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.actionBtn, styles.callBtn]}
                  onPress={() => callAgence(selectedAgence.telephone)}
                >
                  <Ionicons name="call" size={20} color="#fff" />
                  <Text style={styles.actionBtnText}>Appeler</Text>
                </TouchableOpacity>
              
                {/* <TouchableOpacity 
                  style={[styles.actionBtn, styles.emailBtn]}
                  onPress={() => emailAgence(selectedAgence.email)}
                >
                  <Ionicons name="mail" size={20} color="#fff" />
                  <Text style={styles.actionBtnText}>Email</Text>
                </TouchableOpacity> */}
              </View>

              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setSelectedAgence(null)}
              >
                <Text style={styles.closeButtonText}>Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </Layout>
  );
}
