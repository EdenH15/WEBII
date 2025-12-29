import { useRouter } from 'expo-router';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth } from '../services/firebase';
import { loadPagesForUser } from '../services/pagesService';


export default function DashboardScreen() {
const router = useRouter();
const [pages, setPages] = React.useState<any[]>([]);
const [loading, setLoading] = React.useState(true);

React.useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (user) => {

    console.log('AUTH user uid =', user?.uid ?? 'NONE');

    setLoading(true);
    if (!user) {
      setPages([]);
      setLoading(false);
      return;
    }

    try {
      const userPages = await loadPagesForUser(user.uid);
      
      console.log('Loaded pages count =', userPages.length);
      console.log('Loaded pages userIds =', userPages.map(p => p.userId));

      setPages(userPages);
    } catch (e) {
      setPages([]);
    } finally {
      setLoading(false);
    }
  });

  return () => unsubscribe();
}, []);


const drafts = useMemo(
  () => pages.filter((p) => p.status === 'draft'),
  [pages]
);

const published = useMemo(
  () => pages.filter((p) => p.status === 'published'),
  [pages]
);


  const goCreateNew = () => {
    router.push('/create-page/type');
  };

  const goDrafts = () => {
    router.push('/drafts');
  };

  const goPublished = () => {
    router.push('/published');
  };

return (
  <View style={styles.container}>

   <TouchableOpacity
  onPress={async () => {
    try {
      await signOut(auth);
    } finally {
      router.replace('/');
    }
  }}
  activeOpacity={0.8}
  style={styles.logoutBtn}
>
  <Text style={styles.logoutText}>Logout</Text>
</TouchableOpacity>


    <Text style={styles.logoText}>
      <Text style={styles.web}>WEB</Text>
      <Text style={styles.ii}>II</Text>
    </Text>

    <Text style={styles.title}>Your Dashboard</Text>
    <Text style={styles.subtitle}>All your pages in one place</Text>

    <TouchableOpacity style={styles.primaryButton} onPress={goCreateNew} activeOpacity={0.9}>
      <Text style={styles.primaryButtonText}>+ Create new page</Text>
    </TouchableOpacity>

    <View style={{ marginTop: 16, gap: 12 }}>
      <TouchableOpacity style={styles.folderCard} onPress={goDrafts} activeOpacity={0.9}>
        <View style={styles.rowBetween}>
          <Text style={styles.folderTitle}>Drafts</Text>
          <Text style={styles.folderCount}>{drafts.length}</Text>
        </View>
        <Text style={styles.folderSub}>Your unfinished pages</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.folderCard} onPress={goPublished} activeOpacity={0.9}>
        <View style={styles.rowBetween}>
          <Text style={styles.folderTitle}>Published</Text>
          <Text style={styles.folderCount}>{published.length}</Text>
        </View>
        <Text style={styles.folderSub}>Pages that are live</Text>
      </TouchableOpacity>
    </View>
  </View>
);

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFFF',
    padding: 24,
    paddingTop: 48,
  },
  logoText: {
    fontSize: 38,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
  },
  web: { color: '#FFD84D' },
  ii: { color: '#7B2EFF' },

  title: { fontSize: 22, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: 16 },

  primaryButton: {
    backgroundColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  folderCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.18)',
  },
  folderTitle: { fontSize: 18, fontWeight: '800' },
  folderSub: { marginTop: 6, color: '#555' },
  folderCount: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(123,46,255,0.15)',
    fontWeight: '800',
    color: '#4B1DB3',
  },

  emptyHintBox: {
    marginTop: 18,
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
  emptyText: { color: '#444' },

    logoutBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.25)',
  },
  logoutText: {
    color: '#7B2EFF',
    fontWeight: '800',
    fontSize: 13,
  },
});
