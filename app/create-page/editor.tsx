import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { getPageById } from '../(tabs)/data/pagesStore';
import LandingEditor from '../editor/LandingEditor';
import SurveyEditor from '../editor/SurveyEditor';

export default function CreatePageEditorRouter() {
 const { type, templateId, pageId } = useLocalSearchParams<{
  type?: string;
  templateId?: string;
  pageId?: string;
}>();

if (pageId) {
  const page = getPageById(String(pageId));

  if (!page) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Draft not found</Text>
      </View>
    );
  }

  // בשלב 1: עדיין אין שחזור תוכן, אז פשוט נשלח אותך למסך התבניות לפי סוג הדף
  // (כדי שלא תחזרי למסך בחירת סוג)
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Continue editing (step 1) ✅</Text>
      <Text>Next step will restore your last saved content.</Text>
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