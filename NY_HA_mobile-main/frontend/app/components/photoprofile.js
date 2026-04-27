import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function ProfilePhoto({ currentPhoto, onPhotoUpdate }) {
  const [showOptions, setShowOptions] = useState(false);
  const [uploading, setUploading] = useState(false);

  const takePhotoAndUpload = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission refusée', 'Vous devez autoriser l\'accès à la caméra');
        return;
      }

      setShowOptions(false);
      
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        await uploadPhoto(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Erreur caméra:', error);
      Alert.alert('Erreur', 'Impossible de prendre la photo');
    }
  };

  const pickFromGalleryAndUpload = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission refusée', 'Vous devez autoriser l\'accès à la galerie');
        return;
      }

      setShowOptions(false);
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        await uploadPhoto(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Erreur galerie:', error);
      Alert.alert('Erreur', 'Impossible de choisir une image');
    }
  };

  const uploadPhoto = async (uri) => {
    setUploading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onPhotoUpdate(uri);
      Alert.alert('Succès', 'Photo de profil mise à jour');
      
    } catch (error) {
      console.error('Erreur upload:', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour la photo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <TouchableOpacity 
        style={styles.editButton}
        onPress={() => setShowOptions(true)}
      >
        <Ionicons name="camera" size={16} color="#fff" />
      </TouchableOpacity>

      <Modal
        visible={showOptions}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowOptions(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Changer la photo de profil</Text>
            
            <TouchableOpacity 
              style={styles.optionButton}
              onPress={takePhotoAndUpload}
            >
              <Ionicons name="camera" size={24} color="#e63946" />
              <Text style={styles.optionText}>Prendre une photo</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.optionButton}
              onPress={pickFromGalleryAndUpload}
            >
              <Ionicons name="images" size={24} color="#e63946" />
              <Text style={styles.optionText}>Choisir depuis la galerie</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.optionButton, styles.cancelButton]}
              onPress={() => setShowOptions(false)}
            >
              <Text style={styles.cancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {uploading && (
        <View style={styles.uploadOverlay}>
          <ActivityIndicator size="large" color="#e63946" />
          <Text style={styles.uploadText}>Mise à jour en cours...</Text>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  editButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#e63946',
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    zIndex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 30,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionText: {
    fontSize: 16,
    marginLeft: 15,
    color: '#333',
  },
  cancelButton: {
    justifyContent: 'center',
    marginTop: 10,
    borderBottomWidth: 0,
  },
  cancelText: {
    fontSize: 16,
    color: '#e63946',
    textAlign: 'center',
    fontWeight: '500',
  },
  uploadOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  uploadText: {
    marginTop: 10,
    color: '#fff',
    fontSize: 14,
  },
});