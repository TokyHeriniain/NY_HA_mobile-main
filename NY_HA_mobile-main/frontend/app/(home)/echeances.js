import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Layout from '../components/layout';
import { router, useFocusEffect } from 'expo-router';
import styles from '../_styles/echeances.style';
import { getEcheances } from '../../services/api';
import { isAuthenticated, getClientData, getClientIdentifier } from '../../services/auth';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function Echeances() {
  const [echeances, setEcheances] = useState([]);
  const [summary, setSummary] = useState({ total: 0, echues: 0, a_echoir: 0, actives: 0 });
  const [filter, setFilter] = useState('toutes');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [dateFilterEnabled, setDateFilterEnabled] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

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

  const fetchEcheances = useCallback(async (isRefresh = false) => {
    const authOk = await checkAuth();
    if (!authOk) return;

    try {
      if (!isRefresh) setLoading(true);
      if (isRefresh) setRefreshing(true);
      setError(null);

      const response = await getEcheances();
      
      if (response?.success && response?.data) {
        const mapped = response.data.toutes.map(item => ({
          ...item,
          statut: item.statut_echeance === 'a_echoir' ? 'bientot' : item.statut_echeance,
          icon: getTypeIcon(item.categorie_nom || item.nom),
          color: getTypeColor(item.categorie_nom || item.nom),
        }));

        setEcheances(mapped);
        setSummary(response.summary || { total: 0, echues: 0, a_echoir: 0, actives: 0 });
      } else {
        setError('Aucune donnée reçue');
      }
    } catch (err) {
      console.error('Erreur chargement échéances:', err);
      setError(err.message || 'Impossible de charger les échéances');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [checkAuth]);

  useFocusEffect(
    useCallback(() => {
      fetchEcheances();
    }, [fetchEcheances])
  );

  const onRefresh = useCallback(() => {
    fetchEcheances(true);
  }, [fetchEcheances]);

  const getTypeIcon = (nom) => {
    const n = (nom || '').toLowerCase();
    if (n.includes('sant') || n.includes('maladie')) return 'heart';
    if (n.includes('vie') || n.includes('décès')) return 'person';
    if (n.includes('scolaire') || n.includes('école')) return 'book';
    if (n.includes('auto') || n.includes('véhicule')) return 'car';
    if (n.includes('habitation') || n.includes('logement')) return 'home';
    if (n.includes('voyage')) return 'airplane';
    if (n.includes('pro') || n.includes('entreprise')) return 'briefcase';
    if (n.includes('retraite')) return 'wallet';
    return 'document';
  };

  const getTypeColor = (nom) => {
    const n = (nom || '').toLowerCase();
    if (n.includes('sant') || n.includes('maladie')) return '#e63946';
    if (n.includes('vie') || n.includes('retraite')) return '#2a9d8f';
    if (n.includes('auto')) return '#ebb327';
    if (n.includes('scolaire')) return '#f4a261';
    if (n.includes('habitation')) return '#44aad2';
    return '#3374ae';
  };

  const clearDateFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setDateFilterEnabled(false);
  };

const onDateChange = (event, selectedDate, type) => {
  if (event.type === 'dismissed') return;
  
  if (selectedDate) {
    if (type === 'start') {
      setStartDate(selectedDate);
      setShowStartPicker(false);
      setDateFilterEnabled(true);
    } else {
      setEndDate(selectedDate);
      setShowEndPicker(false);
      setDateFilterEnabled(true);
    }
  }
};

  const filteredData = useMemo(() => {
    let filtered = echeances;
    if (filter !== 'toutes') {
      const filterKey = filter === 'bientot' ? 'a_echoir' : filter;
      filtered = echeances.filter(item => item.statut_echeance === filterKey || item.statut === filter);
    }
    if (dateFilterEnabled && (startDate || endDate)) {
      filtered = filtered.filter(item => {
        const itemDate = new Date(item.date_echeance);
        itemDate.setHours(0, 0, 0, 0);
        
        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          if (itemDate < start) return false;
        }
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          if (itemDate > end) return false;
        }
        return true;
      });
  }
    return filtered.sort((a, b) => {
      const order = { echue: 0, a_echoir: 1, bientot: 1, active: 2 };
      return (order[a.statut] || 2) - (order[b.statut] || 2) || 
             new Date(a.date_echeance) - new Date(b.date_echeance);
    });
  }, [echeances, filter, dateFilterEnabled, startDate, endDate]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatDateShort = (date) => {
  if (!date) return 'Date';
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  };

  const StatutBadge = ({ statut }) => {
    const config = {
      echue: { label: 'Échue', color: '#e63946', bg: '#ffe5e5', icon: 'close-circle' },
      bientot: { label: 'Bientôt', color: '#f4a261', bg: '#fff3e0', icon: 'time' },
      active: { label: 'Active', color: '#2a9d8f', bg: '#e0f2f1', icon: 'checkmark-circle' },
      a_echoir: { label: 'Bientôt', color: '#f4a261', bg: '#fff3e0', icon: 'time' },
    };
    const { label, color, bg, icon } = config[statut] || config.active;
    
    return (
      <View style={[styles.badge, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={12} color={color} />
        <Text style={[styles.badgeText, { color }]}>{label}</Text>
      </View>
    );
  };

  const renderEcheance = ({ item }) => {
    const isExpired = item.statut === 'echue' || item.statut_echeance === 'echue';
    const isSoon = item.statut === 'bientot' || item.statut_echeance === 'a_echoir';
    
    return (
      <TouchableOpacity 
        style={[styles.card, isExpired && styles.cardExpired]}
        onPress={() => router.push({ pathname: '/historique', params: { id: item.id, nom: item.nom } })}
        activeOpacity={0.7}
      >
        <View style={[styles.cardIcon, { backgroundColor: item.color || '#6c757d' }]}>
          <Ionicons name={item.icon || 'document'} size={22} color="#fff" />
        </View>
        
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.nom}</Text>
            <StatutBadge statut={item.statut || item.statut_echeance} />
          </View>
          
          <View style={styles.datesRow}>
            <View style={styles.dateItem}>
              <Ionicons name="calendar-outline" size={12} color="#999" />
              <Text style={styles.dateLabel}>Effet: {formatDate(item.date_effet)}</Text>
            </View>
            
            <View style={[styles.dateItem, styles.echeanceItem]}>
              <Ionicons name="time-outline" size={12} color="#999" />
              <Text style={[styles.dateLabel, styles.dateValue,
                isExpired && styles.dateExpired,
                isSoon && styles.dateSoon,
              ]}>
                {formatDate(item.date_echeance)}
              </Text>
            </View>
          </View>
          
          {isSoon && item.jours_restants > 0 && (
            <View style={[styles.alertBox, styles.alertSoon]}>
              <Ionicons name="information-circle" size={14} color="#f4a261" />
              <Text style={[styles.alertText, { color: '#f4a261' }]}>
                {item.jours_restants} jour{item.jours_restants > 1 ? 's' : ''} restant{item.jours_restants > 1 ? 's' : ''}
              </Text>
            </View>
          )}
          
          {isExpired && (
            <View style={[styles.alertBox, styles.alertExpired]}>
              <Ionicons name="alert-circle" size={14} color="#e63946" />
              <Text style={[styles.alertText, styles.alertTextExpired]}>
                À renouveler d'urgence
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.cardAction}>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing) {
    return (
      <Layout title="Ny Havana">
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#2a9d8f" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </Layout>
    );
  }

  if (error && echeances.length === 0) {
    return (
      <Layout title="Ny Havana">
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={56} color="#e63946" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchEcheances} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      </Layout>
    );
  }

  return (
    <Layout title="Ny Havana">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Échéances</Text>
          <Text style={styles.subtitle}>Suivez vos contrats en cours</Text>
        </View>

        <View style={styles.dateFilterContainer}>
          <TouchableOpacity 
            style={[styles.dateFilterButton, !dateFilterEnabled && styles.dateFilterButtonInactive]}
            onPress={() => setShowStartPicker(true)}
          >
            <Ionicons name="calendar-outline" size={16} color={dateFilterEnabled ? '#2a9d8f' : '#999'} />
            <Text style={[styles.dateFilterText, !dateFilterEnabled && { color: '#999' }]}>
              {startDate ? formatDateShort(startDate) : 'Du'}
            </Text>
          </TouchableOpacity>
                    
          <TouchableOpacity 
            style={[styles.dateFilterButton, !dateFilterEnabled && styles.dateFilterButtonInactive]}
            onPress={() => setShowEndPicker(true)}
          >
            <Ionicons name="calendar-outline" size={16} color={dateFilterEnabled ? '#2a9d8f' : '#999'} />
            <Text style={[styles.dateFilterText, !dateFilterEnabled && { color: '#999' }]}>
              {endDate ? formatDateShort(endDate) : 'Au'}
            </Text>
          </TouchableOpacity>
          
          {(startDate || endDate) && (
            <TouchableOpacity onPress={clearDateFilters} style={styles.dateFilterClear}>
              <Ionicons name="close-circle" size={18} color="#e63946" />
            </TouchableOpacity>
          )}
        </View>

        {showStartPicker && (
          <DateTimePicker
            value={startDate || new Date()}
            mode="date"
            display="display" //ou spinner
            onChange={(event, date) => onDateChange(event, date, 'start')}
            maximumDate={endDate || undefined}
          />
        )}
        {showEndPicker && (
          <DateTimePicker
            value={endDate || new Date()}
            mode="date"
            display="display" //ou spinner
            onChange={(event, date) => onDateChange(event, date, 'end')}
            minimumDate={startDate || undefined}
          />
        )}

        <View 
          style={styles.filtersScroll}
        >
          <TouchableOpacity
            style={[styles.filterChip, filter === 'toutes' && styles.filterChipActive]}
            onPress={() => setFilter('toutes')}
          >
            <Text style={ filter === 'toutes' && { color: '#2a9d8f', fontWeight: '200' }}>
              Toutes
            </Text>
          </TouchableOpacity>
                    
          <TouchableOpacity
            style={[styles.filterChip, filter === 'echue' && { ...styles.filterChipActive, borderColor: '#e63946' }]}
            onPress={() => setFilter('echue')}
          >
            <Text style={ filter === 'echue' && { color: '#e63946', fontWeight: '200' }}>
              Échues
            </Text>
          </TouchableOpacity>
         
          <TouchableOpacity
            style={[styles.filterChip, filter === 'bientot' && { ...styles.filterChipActive, borderColor: '#f4a261' }]}
            onPress={() => setFilter('bientot')}
          >
            <Text style={ filter === 'bientot' && { color: '#f4a261', fontWeight: '200' }}>
              Bientôt
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.filterChip, filter === 'active' && { ...styles.filterChipActive, borderColor: '#2a9d8f' }]}
            onPress={() => setFilter('active')}
          >
            <Text style={ filter === 'active' && { color: '#2a9d8f', fontWeight: '200' }}>
              Actives
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.summaryContainer}>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#e63946' }]}>{summary.echues || 0}</Text>
            <Text style={styles.statLabel}>Échues</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#f4a261' }]}>{summary.a_echoir || 0}</Text>
            <Text style={styles.statLabel}>Bientôt</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#2a9d8f' }]}>{summary.actives || 0}</Text>
            <Text style={styles.statLabel}>Actives</Text>
          </View>
        </View>

        <FlatList
          data={filteredData}
          renderItem={renderEcheance}
          keyExtractor={(item) => String(item.id || item.numero_police)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2a9d8f']}
              tintColor="#2a9d8f"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={56} color="#ddd" />
              <Text style={styles.emptyText}>Aucune échéance</Text>
              <Text style={styles.emptySubtext}>
                {filter !== 'toutes' ? 'Aucune échéance ne correspond à ce filtre' : 'Vous n\'avez aucune échéance'}
              </Text>
              <Text style={styles.emptySubtext}>
                {filter !== 'toutes' || dateFilterEnabled 
                  ? 'Aucune échéance ne correspond aux filtres' 
                  : 'Vous n\'avez aucune échéance'}
              </Text>
            </View>
          }
        />
      </View>
    </Layout>
  );
}

