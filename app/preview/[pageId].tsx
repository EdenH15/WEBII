import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { loadPage } from '../../services/pagesService';

import ContentBlock from '../editor/blocks/ContentBlock';
import LinksBlock from '../editor/blocks/LinksBlock';
import MediaBlock from '../editor/blocks/MediaBlock';
import QuestionBlock from '../editor/blocks/QuestionBlock';
import TitleBlock from '../editor/blocks/TitleBlock';

export default function PreviewPageScreen() {
  const router = useRouter();
  const { pageId } = useLocalSearchParams<{ pageId?: string }>();

  const [page, setPage] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pageId) return;

    setLoading(true);
    loadPage(String(pageId))
      .then((p) => setPage(p))
      .finally(() => setLoading(false));
  }, [pageId]);

  const title = useMemo(() => {
    if (!page?.blocks || !Array.isArray(page.blocks)) return 'Preview';

    const t = page.blocks.find((b: any) => b?.type === 'title')?.text?.trim();
    if (t) return t;

    return page?.title ?? 'Preview';
  }, [page]);

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerTitle}>Loading…</Text>
        <Text style={styles.centerSub}>Preparing preview</Text>
      </View>
    );
  }

  if (!page) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerTitle}>Page not found</Text>
        <Text style={styles.centerSub}>This page doesn’t exist or was deleted.</Text>
      </View>
    );
  }

  const blocks: any[] = Array.isArray(page.blocks) ? page.blocks : [];

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>

        <View style={{ flex: 1 }}>
          <Text style={styles.topTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.topSub}>
            {String(page.type ?? '').toUpperCase()} • PREVIEW
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {blocks.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.centerTitle}>Empty page</Text>
            <Text style={styles.centerSub}>No blocks were found for this page.</Text>
          </View>
        ) : (
          blocks.map((b: any, idx: number) => {
            const key = String(b?.id ?? idx);

            // --- TITLE ---
            if (b?.type === 'title') {
              return (
                <View key={key} style={styles.blockWrap}>
                  <TitleBlock
                    isPreview={true}
                    title={b.text ?? ''}
                    style={b.style}
                    onChangeTitle={() => {}}
                    onChangeStyle={() => {}}
                  />
                </View>
              );
            }

            // --- CONTENT ---
            if (b?.type === 'content') {
              return (
                <View key={key} style={styles.blockWrap}>
                  <ContentBlock
                    isPreview={true}
                    content={b.text ?? ''}
                    style={b.style}
                    onChangeContent={() => {}}
                    onChangeStyle={() => {}}
                  />
                </View>
              );
            }

            // --- MEDIA ---
            if (b?.type === 'media') {
              return (
                <View key={key} style={styles.blockWrap}>
                  <MediaBlock
                    isPreview={true}
                    kind={b.kind}
                    uri={b.uri ?? null}
                    width={b.width ?? 260}
                    height={b.height ?? 180}
                    shape={b.shape ?? 'rect'}
                    x={b.x ?? 0}
                    y={b.y ?? 0}
                    onChangeMedia={() => {}}
                  />
                </View>
              );
            }

            // --- LINKS ---
            if (b?.type === 'links') {
              return (
                <View key={key} style={styles.blockWrap}>
                  <LinksBlock
                    isPreview={true}
                    links={Array.isArray(b.links) ? b.links : []}
                    onChange={() => {}}
                  />
                </View>
              );
            }

            // --- QUESTION (SURVEY) ---
            if (b?.type === 'question') {
              return (
                <View key={key} style={styles.blockWrap}>
                  <QuestionBlock
                    isPreview={true}
                    kind={b.kind}
                    label={b.label ?? ''}
                    options={Array.isArray(b.options) ? b.options : []}
                    required={!!b.required}
                    style={b.style}
                    isStyleOpen={false}
                    onToggleStyle={() => {}}
                    onChangeLabel={() => {}}
                    onToggleRequired={() => {}}
                    onChangeStyle={() => {}}
                    onChangeOption={() => {}}
                    onAddOption={() => {}}
                    onRemoveOption={() => {}}
                  />
                </View>
              );
            }

            // Unknown block type - skip silently
            return null;
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFEFFF' },

  topBar: {
    paddingTop: 52,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },

  backBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.25)',
  },
  backBtnText: { color: '#4B1DB3', fontWeight: '900' },

  topTitle: { fontSize: 16, fontWeight: '900', color: '#2D1B69' },
  topSub: { marginTop: 2, fontSize: 12, fontWeight: '800', color: '#6A5AA6' },

  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 },
  blockWrap: { marginBottom: 12 },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  centerTitle: { fontSize: 18, fontWeight: '900' },
  centerSub: { marginTop: 6, color: '#444', textAlign: 'center' },
});
