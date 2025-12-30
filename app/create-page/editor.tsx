import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { loadPage } from '../../services/pagesService';
import LandingEditor from '../editor/LandingEditor';
import SurveyEditor from '../editor/SurveyEditor';

export default function CreatePageEditorRouter() {
  const { type, templateId, pageId, preview } = useLocalSearchParams<{
    type?: string;
    templateId?: string;
    pageId?: string;
    preview?: string;
  }>();

const [page, setPage] = useState<any | null>(null);
const [loading, setLoading] = useState(false);

useEffect(() => {
  if (!pageId) return;

  setLoading(true);

  loadPage(String(pageId))
    .then((p) => setPage(p))
    .finally(() => setLoading(false));
}, [pageId]);


if (pageId) {
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Loading draft…</Text>
      </View>
    );
  }

    if (!page) {
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text>Draft not found</Text>
        </View>
      );
    }

if (page.type === 'survey') {
  return (
    <SurveyEditor
      page={page}
      templateId={String(page.templateId ?? templateId ?? '')}
    />
  );
}


if (page.type === 'landing') {
  return (
    <LandingEditor
      page={page}
      templateId={String(page.templateId ?? templateId ?? '')}
    />
  );
}

return (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
    <Text>Unknown page type</Text>
  </View>
);

}


  if (!type) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Missing page type</Text>
      </View>
    );
  }

  if (type === 'survey') {
    return <SurveyEditor templateId={String(templateId ?? '')} />;
  }

  if (type === 'landing') {
    return <LandingEditor templateId={String(templateId ?? '')} />;
  }

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Unknown page type: {type}</Text>
    </View>
  );
}