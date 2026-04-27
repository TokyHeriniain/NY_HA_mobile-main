import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import styles from '../_styles/historique.style';

const historiqueData = [
  { id: '1', nom: 'Sante', sousTitre: 'sante', icon: 'heart' },
  { id: '2', nom: 'Vie', sousTitre: 'vie', icon: 'person' },
  { id: '3', nom: 'Scolaire', sousTitre: 'scolaire', icon: 'book' },
  { id: '4', nom: 'Professionnelles', sousTitre: 'profe', icon: 'briefcase' },
];

export default function Historique({ route }) {
  const [menuVisible, setMenuVisible] = useState(null);

  const assuranceId = route?.params?.id;
  const assuranceNom = route?.params?.nom || 'Historique';

  const closeMenu = () => setMenuVisible(null);

  const renderHistorique = ({ item }) => (
    <TouchableOpacity 
      style={styles.item} 
      onPress={() => closeMenu()}
      onLongPress={() => setMenuVisible(item.id)}
    >
      <View style={styles.avatar}>
        <Ionicons name={item.icon} size={20} color="#fff" />
      </View>

      <View style={styles.itemInfo}>
        <Text style={styles.itemNom}>{item.nom}</Text>
        <Text style={styles.itemSousTitre}>{item.sousTitre}</Text>
      </View>

      {menuVisible === item.id ? (
        <View style={styles.contextMenu}>
          <TouchableOpacity style={styles.menuOption}>
            <Ionicons name="trash-outline" size={18} color="#333" />
            <Text style={styles.menuText}>Supprimer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuOption}>
            <Ionicons name="create-outline" size={18} color="#333" />
            <Text style={styles.menuText}>Modifier</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity onPress={() => setMenuVisible(item.id)}>
          <Ionicons name="ellipsis-vertical" size={20} color="#333" />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        
        <Text style={styles.title}>{assuranceNom}</Text>
        {/* <View style={{ width: 24 }} />  */}
      </View>

      <View style={styles.filtersContainer}>
        <TouchableOpacity style={styles.dateFilter}>
          <Text style={styles.dateFilterText}>Date effet</Text>
          <Ionicons name="chevron-down" size={20} color="#333" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.dateFilter}>
          <Text style={styles.dateFilterText}>Date echeance</Text>
          <Ionicons name="chevron-down" size={20} color="#333" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={historiqueData}
        renderItem={renderHistorique}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.pagination}>
        <TouchableOpacity>
          <Ionicons name="chevron-back" size={20} color="#999" />
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.pageButton, styles.pageActive]}>
          <Text style={styles.pageTextActive}>1</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.pageButton}>
          <Text style={styles.pageText}>...</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.pageButton}>
          <Text style={styles.pageText}>11</Text>
        </TouchableOpacity>
        
        <TouchableOpacity>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

