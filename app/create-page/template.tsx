import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getTemplatesByType, PageType, TemplateItem } from '../data/templates';

// ✅ Preview “מצויר” (כמו Canva) – בלי תמונות
function TemplatePreview({ variant }: { variant: TemplateItem['previewVariant'] }) {
  if (variant === 'survey_basic') {
    return (
      <View style={styles.previewBox}>
        <View style={styles.previewTitle} />
        <View style={styles.previewLine} />
        <View style={[styles.previewLine, { width: '70%' }]} />
        <View style={{ height: 10 }} />
        <View style={styles.previewQuestion} />
        <View style={styles.previewOption} />
        <View style={[styles.previewOption, { width: '60%' }]} />
        <View style={{ height: 8 }} />
        <View style={styles.previewQuestion} />
        <View style={styles.previewShortInput} />
      </View>
    );
  }

  if (variant === 'survey_media') {
    return (
      <View style={styles.previewBox}>
        <View style={styles.previewImage} />
        <View style={{ height: 10 }} />
        <View style={styles.previewTitle} />
        <View style={[styles.previewLine, { width: '80%' }]} />
        <View style={{ height: 10 }} />
        <View style={styles.previewLinksRow}>
          <View style={styles.previewChip} />
          <View style={styles.previewChip} />
          <View style={styles.previewChip} />
        </View>
        <View style={{ height: 10 }} />
        <View style={styles.previewQuestion} />
        <View style={styles.previewOption} />
        <View style={styles.previewOption} />
      </View>
    );
  }

  if (variant === 'landing_classic') {
    return (
      <View style={styles.previewBox}>
        <View style={styles.previewHero} />
        <View style={{ height: 10 }} />
        <View style={styles.previewTitle} />
        <View style={styles.previewLine} />
        <View style={[styles.previewLine, { width: '75%' }]} />
        <View style={{ height: 10 }} />
        <View style={styles.previewButton} />
      </View>
    );
  }

  // landing_gallery
  return (
    <View style={styles.previewBox}>
      <View style={styles.previewTitle} />
      <View style={[styles.previewLine, { width: '85%' }]} />
      <View style={{ height: 10 }} />
      <View style={styles.previewGrid}>
        <View style={styles.previewThumb} />
        <View style={styles.previewThumb} />
        <View style={styles.previewThumb} />
        <View style={styles.previewThumb} />
      </View>
      <View style={{ height: 10 }} />
      <View style={styles.previewLinksRow}>
        <View style={[styles.previewChip, { width: 26 }]} />
        <View style={[styles.previewChip, { width: 26 }]} />
      </View>
    </View>
  );
}

export default function ChooseTemplateScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type?: string }>();

  const pageType: PageType = type === 'landing' ? 'landing' : 'survey';
  const templates = useMemo(() => getTemplatesByType(pageType), [pageType]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const canConfirm = selectedId !== null;

  const title = pageType === 'survey' ? 'Choose a Survey Template' : 'Choose a Landing Page Template';

  const confirm = () => {
    if (!selectedId) return;
    router.push({
      pathname: '/create-page/editor',
      params: { type: pageType, templateId: selectedId },
    });
  };

  const renderItem = ({ item }: { item: TemplateItem }) => {
    const active = item.id === selectedId;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setSelectedId(item.id)}
        style={[styles.tile, active && styles.tileActive]}
      >
        <TemplatePreview variant={item.previewVariant} />

        <View style={{ marginTop: 10 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.tileTitle} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={[styles.radioOuter, active && styles.radioOuterActive]}>
              {active && <View style={styles.radioInner} />}
            </View>
          </View>

          <Text style={styles.tileDesc} numberOfLines={2}>
            {item.description}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>Pick one to continue</Text>

      <FlatList
        data={templates}
        keyExtractor={(x) => x.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 16, gap: 12 }}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={[styles.primaryButton, !canConfirm && styles.buttonDisabled]}
        onPress={confirm}
        activeOpacity={0.9}
        disabled={!canConfirm}
      >
        <Text style={styles.primaryButtonText}>Confirm</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} activeOpacity={0.9}>
        <Text style={styles.linkCenter}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFEFFF', padding: 24, paddingTop: 48 },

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

  title: { fontSize: 20, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: 6 },

  // Grid tile
  tile: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.18)',
    padding: 12,
  },
  tileActive: {
    borderColor: 'rgba(123,46,255,0.65)',
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  tileTitle: { fontSize: 14, fontWeight: '900', flex: 1 },
  tileDesc: { marginTop: 4, color: '#555', fontSize: 12, lineHeight: 16 },

  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },

  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'rgba(123,46,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: { borderColor: '#7B2EFF' },
  radioInner: { width: 8, height: 8, borderRadius: 999, backgroundColor: '#7B2EFF' },

  primaryButton: {
    backgroundColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 6,
  },
  buttonDisabled: { opacity: 0.45 },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  linkCenter: { marginTop: 8, color: '#7B2EFF', fontSize: 13, textAlign: 'center', fontWeight: '700' },

  // Preview styles (mini “mock”)
  previewBox: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 10,
    height: 140,
  },
  previewTitle: { height: 10, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.10)', width: '65%' },
  previewLine: { height: 8, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.07)', width: '90%', marginTop: 6 },
  previewQuestion: { height: 9, borderRadius: 8, backgroundColor: 'rgba(123,46,255,0.20)', width: '55%' },
  previewOption: { height: 8, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.07)', width: '80%', marginTop: 6 },
  previewShortInput: { height: 10, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.10)', marginTop: 8 },

  previewImage: { height: 34, borderRadius: 10, backgroundColor: 'rgba(255,216,77,0.35)' },
  previewLinksRow: { flexDirection: 'row', gap: 6 },
  previewChip: { height: 10, width: 18, borderRadius: 999, backgroundColor: 'rgba(123,46,255,0.20)' },

  previewHero: { height: 46, borderRadius: 12, backgroundColor: 'rgba(123,46,255,0.18)' },
  previewButton: { height: 14, borderRadius: 999, backgroundColor: 'rgba(123,46,255,0.35)', width: '55%' },

  previewGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  previewThumb: { width: 40, height: 22, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.08)' },
});
