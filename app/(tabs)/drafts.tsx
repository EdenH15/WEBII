import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { addPage, getPages, type PageItem } from './data/pagesStore';

export default function DraftsScreen() {
  const router = useRouter();

  const [pages, setPages] = useState<PageItem[]>(getPages());
  const drafts = useMemo(() => pages.filter((p) => p.status === 'draft'), [pages]);

  const goBackToDashboard = () => router.replace('/dashboard');

  const addDummyDraft = () => {
    addPage({ title: 'New Draft Page', type: 'landing', status: 'draft' });
    setPages(getPages());
  };

  const renderItem = ({ item }: { item: PageItem }) => (
    <TouchableOpacity activeOpacity={0.9} style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.type.toUpperCase()}</Text>
        </View>
      </View>

      <Text style={styles.cardSub}>Last edited: {item.updatedAt}</Text>

      <View style={styles.cardFooter}>
        <Text style={styles.statusPill}>DRAFT</Text>
        <Text style={styles.actionHint}>Tap to edit</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={goBackToDashboard} activeOpacity={0.85}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <View style={styles.titleBar}>
        <Text style={styles.titleBarText}>Drafts</Text>
      </View>

      {drafts.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>No drafts yet</Text>
          <Text style={styles.emptyText}>Start by creating your first landing page or survey.</Text>

          <TouchableOpacity style={styles.primaryButton} onPress={addDummyDraft} activeOpacity={0.9}>
            <Text style={styles.primaryButtonText}>+ Add demo draft</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={drafts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFFF',
    paddingTop: 52,
  },

  backButton: {
    position: 'absolute',
    top: 52,
    left: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.25)',
    zIndex: 10,
  },
  backText: {
    color: '#4B1DB3',
    fontWeight: '800',
    fontSize: 14,
  },

  logoText: {
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 14,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
    marginTop: 8,
  },
  web: { color: '#FFD84D' },
  ii: { color: '#7B2EFF' },

  titleBar: {
    width: '100%',
    backgroundColor: '#7B2EFF',
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  titleBarText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  emptyWrap: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: '#444',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
    marginBottom: 14,
  },

  primaryButton: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#9B6BFF',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontSize: 15, fontWeight: '900' },

  card: {
    marginHorizontal: 24,
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.18)',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', flex: 1 },
  cardSub: { marginTop: 8, color: '#555' },

  badge: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(123,46,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.18)',
  },
  badgeText: { color: '#4B1DB3', fontWeight: '900', fontSize: 12 },

  cardFooter: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  statusPill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,216,77,0.35)',
    color: '#6A4E00',
    fontWeight: '900',
    fontSize: 12,
  },
  actionHint: { color: '#666', fontWeight: '700' },
});