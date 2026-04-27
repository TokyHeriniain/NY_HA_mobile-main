import { useRouter } from 'expo-router';  
import { View, StyleSheet, TouchableOpacity, Image, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Layout({ title, children, hideTabs = false }) { 
  const router = useRouter();
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ny Havana</Text>

        <View style={styles.headerRight}>
          <TouchableOpacity 
            onPress={() => router.push('/accueil')}
            style={styles.iconButton}
          >
            <Ionicons name="search" size={22} color="#333" />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => router.push('/profil')} 
            style={styles.avatar}
          >
            <Image 
              source={require('../../assets/images/profile-template-1.jpg')} 
              style={styles.avatarImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingTop: 30, 
    height: 80,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  
  headerTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#de3535',
    textAlign: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    padding: 5,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#f0f0f0',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
  },
});