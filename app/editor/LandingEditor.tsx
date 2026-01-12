import React, { useState } from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';

import { getAllowedBlocks, TemplateId } from '../data/templates';
import BaseEditor, { BlockCard, BlockShell, styles } from './BaseEditor';

import ContentBlock from './blocks/ContentBlock';
import LinksBlock, { LinkItem } from './blocks/LinksBlock';
import MediaBlock, { MediaKind, MediaShape } from './blocks/MediaBlock';
import TitleBlock from './blocks/TitleBlock';

import { makePublicPageUrl } from '@/utils/publicLinks';
import { useRouter } from 'expo-router';
import { auth } from '../../services/firebase';
import { Page, savePage } from '../../services/pagesService';
import type { BlockStyle } from './editorTypes';
import { defaultBlockStyle } from './editorTypes';


/*Types*/

export type LandingBlock =
  | { id: string; type: 'title'; text: string; style: BlockStyle }
  | { id: string; type: 'content'; text: string; style: BlockStyle }
  | {
      id: string;
      type: 'media';
      kind: MediaKind;
      uri: string | null;
      width: number;
      height: number;
      shape: MediaShape;
      x: number;
      y: number;
    }
  | {
      id: string;
      type: 'links';
      links: LinkItem[];
    };


export default function LandingEditor({
  page,
  templateId,
  startPreview = false,
  readOnly = false,
}: {
  page?: any;
  templateId: string;
  startPreview?: boolean;
  readOnly?: boolean;
}) {

  const id = String(templateId) as TemplateId;
  const allowedBlocks = getAllowedBlocks(id);
  const [stablePageId] = React.useState(
    page?.id ??
      (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2))
  );
  
  // BLOCKS
  const [blocks, setBlocks] = useState<LandingBlock[]>([]);
  const [showAddMenu, setShowAddMenu] = useState(false);

  React.useEffect(() => {
    if (page?.blocks && Array.isArray(page.blocks)) {
      setBlocks(page.blocks as LandingBlock[]);
    }
  }, [page]);


  const router = useRouter();


  /* ---------------- SAVE FINISH ---------------- */

  const onFinish = async (action: 'draft' | 'publish') => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      Alert.alert('Error', 'User not logged in');
      return;
    }

    const pageTitle =
      blocks.find((b) => b.type === 'title')?.text?.trim() ||
      'Untitled Landing';

    const url = action === "publish" ? makePublicPageUrl(stablePageId) : undefined;

    const pageToSave: Page = {
      id: stablePageId,
      userId,
      title: page?.title ?? pageTitle,
      type: 'landing',
      status: action === 'publish' ? 'published' : 'draft',
      url,
      templateId: page?.templateId ?? templateId,
      blocks,
      createdAt: page?.createdAt,
    };

    await savePage(pageToSave);
    router.replace('/dashboard');
  };


  /* ---------------- ADD BLOCKS ---------------- */

  const closeAddMenu = () => {};

  const addTitleBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'title',
        text: '',
        style: { ...defaultBlockStyle(), bold: true, fontSize: 24, align: 'center' },
      },
    ]);
    setShowAddMenu(false);
  };

  const addContentBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'content',
        text: '',
        style: { ...defaultBlockStyle(), fontSize: 16 },
      },
    ]);
    setShowAddMenu(false);

  };

  const addMediaBlock = () => {
    setBlocks(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'media',
        kind: 'image',
        uri: null,
        width: 260,
        height: 180,
        shape: 'rect',
        x: 0,
        y: 0,
      },
    ]);
    setShowAddMenu(false);

  };

  const addLinksBlock = () => {
    setBlocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'links',
        links: [],
      },
    ]);
    setShowAddMenu(false);

  };

  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };


  /* ---------------- ADD MENU UI ---------------- */

  const renderAddMenu = () => (
    <>
      {allowedBlocks.includes('title') && (
        <TouchableOpacity style={styles.modalItem} onPress={addTitleBlock}>
          <Text style={styles.modalItemText}>Title</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes('content') && (
        <TouchableOpacity style={styles.modalItem} onPress={addContentBlock}>
          <Text style={styles.modalItemText}>Content</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes('media') && (
        <TouchableOpacity style={styles.modalItem} onPress={addMediaBlock}>
          <Text style={styles.modalItemText}>Media (Image / Video)</Text>
        </TouchableOpacity>
      )}

      {allowedBlocks.includes('links') && (
        <TouchableOpacity style={styles.modalItem} onPress={addLinksBlock}>
          <Text style={styles.modalItemText}>Links</Text>
        </TouchableOpacity>
      )}
    </>
  );


  /* ---------------- RENDER ITEM ---------------- */

  const renderItem = ({
    item,
    drag,
    isActive,
    isPreview,
  }: {
    item: LandingBlock;
    drag: () => void;
    isActive: boolean;
    isPreview: boolean;
  }) => {

    // PREVIEW MODE
    if (isPreview) {
      if (item.type === 'title') {
        return (
          <TitleBlock
            isPreview
            title={item.text}
            style={item.style}
            onChangeTitle={() => {}}
            onChangeStyle={() => {}}
          />
        );
      }

      if (item.type === 'content') {
        return (
          <ContentBlock
            isPreview
            content={item.text}
            style={item.style}
            onChangeContent={() => {}}
            onChangeStyle={() => {}}
          />
        );
      }

      if (item.type === 'media') {
        return (
          <MediaBlock
            isPreview
            kind={item.kind}
            uri={item.uri}
            width={item.width}
            height={item.height}
            shape={item.shape}
            x={item.x}
            y={item.y}
            onChangeMedia={() => {}}
          />
        );
      }

      if (item.type === 'links') {
        return (
          <LinksBlock
            isPreview
            links={item.links}
            onChange={() => {}}
          />
        );
      }

      return null;
    }

    // EDIT MODE
    const dragFn = drag;

    if (item.type === 'title') {
      return (
        <BlockCard isActive={isActive}>
          <BlockShell
            isPreview={false}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
          >
            <TitleBlock
              isPreview={false}
              title={item.text}
              style={item.style}
              onChangeTitle={(text) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === 'title'
                      ? { ...b, text }
                      : b
                  )
                )
              }
              onChangeStyle={(style) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === 'title'
                      ? { ...b, style: { ...b.style, ...style } }
                      : b
                  )
                )
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    if (item.type === 'content') {
      return (
        <BlockCard isActive={isActive}>
          <BlockShell
            isPreview={false}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
          >
            <ContentBlock
              isPreview={false}
              content={item.text}
              style={item.style}
              onChangeContent={(text) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === 'content'
                      ? { ...b, text }
                      : b
                  )
                )
              }
              onChangeStyle={(style) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === 'content'
                      ? { ...b, style: { ...b.style, ...style } }
                      : b
                  )
                )
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    if (item.type === 'media') {
      return (
        <BlockCard isActive={isActive}>
          <BlockShell
            isPreview={false}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
          >
            <MediaBlock
              isPreview={false}
              kind={item.kind}
              uri={item.uri}
              width={item.width}
              height={item.height}
              shape={item.shape}
              x={item.x}
              y={item.y}
              onChangeMedia={(patch) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === 'media'
                      ? { ...b, ...patch }
                      : b
                  )
                )
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    if (item.type === 'links') {
      return (
        <BlockCard isActive={isActive}>
          <BlockShell
            isPreview={false}
            isActive={isActive}
            dragFn={dragFn}
            onDelete={() => deleteBlock(item.id)}
          >
            <LinksBlock
              isPreview={false}
              links={item.links}
              onChange={(links) =>
                setBlocks((prev) =>
                  prev.map((b) =>
                    b.id === item.id && b.type === 'links'
                      ? { ...b, links }
                      : b
                  )
                )
              }
            />
          </BlockShell>
        </BlockCard>
      );
    }

    return null;
  };


  /* ---------------- RENDER MAIN ---------------- */

  return (
    <BaseEditor<LandingBlock>
      blocks={blocks}
      setBlocks={setBlocks}
      readOnly={readOnly}
      showAddMenu={showAddMenu}
      setShowAddMenu={setShowAddMenu}
      renderItem={renderItem as any}
      renderAddMenu={renderAddMenu}
      emptyText="Start building your page"
      onFinish={onFinish}
    />
  );
}
