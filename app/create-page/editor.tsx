import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';

import LandingEditor from '../editor/LandingEditor';
import SurveyEditor from '../editor/SurveyEditor';

export default function CreatePageEditorRouter() {
  const { type, templateId } = useLocalSearchParams<{
    type?: string;
    templateId?: string;
  }>();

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
