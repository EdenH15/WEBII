import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Linking,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export type LinkKind =
  | 'bit'
  | 'paybox'
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'phone'
  | 'email'
  | 'external';

export type LinkItem = {
  id: string;
  label: string;
  url: string;
  kind: LinkKind;
  primary?: boolean;

  // controls
  align?: 'left' | 'center' | 'right';      // text inside button
  buttonColor?: string;                      // button background (when primary)
  textColor?: string;                        // text/icon color (both modes)
  widthMode?: 'full' | 'auto';               // button width
  position?: 'left' | 'center' | 'right';    // button placement
};

type Props = {
  isPreview: boolean;
  links: LinkItem[];
  onChange: (links: LinkItem[]) => void;
};

/* ---------- helpers ---------- */

function detectKind(url: string): LinkKind {
  const u = url.toLowerCase();
  if (u.includes('bitpay') || u.includes('bit.ly') || u.includes('bit.com')) return 'bit';
  if (u.includes('paybox')) return 'paybox';
  if (u.includes('wa.me') || u.includes('whatsapp')) return 'whatsapp';
  if (u.includes('instagram.com')) return 'instagram';
  if (u.includes('facebook.com')) return 'facebook';
  if (u.startsWith('tel:')) return 'phone';
  if (u.startsWith('mailto:')) return 'email';
  return 'external';
}

const META: Record<LinkKind, { icon: any; color: string }> = {
  bit: { icon: 'card', color: '#1DB954' },
  paybox: { icon: 'wallet', color: '#FF5A5F' },
  whatsapp: { icon: 'logo-whatsapp', color: '#25D366' },
  instagram: { icon: 'logo-instagram', color: '#C13584' },
  facebook: { icon: 'logo-facebook', color: '#1877F2' },
  phone: { icon: 'call', color: '#4CAF50' },
  email: { icon: 'mail', color: '#607D8B' },
  external: { icon: 'link', color: '#7B2EFF' },
};

function normalizeHex(input: string) {
  const t = input.trim();
  if (t.length === 0) return '';
  if (t.startsWith('#')) return t;
  return '#' + t;
}

function isValidHexColor(value: string) {
  const v = value.trim();
  if (!v) return false;
  return /^#([0-9a-fA-F]{6})$/.test(v);
}

function TogglePill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={[styles.pill, active && styles.pillActive]}
    >
      <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function ColorRow({
  title,
  value,
  placeholder,
  onChange,
}: {
  title: string;
  value?: string;
  placeholder: string;
  onChange: (hex: string) => void;
}) {
  const normalized = value ? normalizeHex(value) : '';
  const ok = normalized ? isValidHexColor(normalized) : true; // empty allowed

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>

      <View style={styles.colorRow}>
        <View
          style={[
            styles.colorDot,
            {
              backgroundColor: normalized && isValidHexColor(normalized) ? normalized : '#FFFFFF',
              borderColor: ok ? 'rgba(0,0,0,0.08)' : '#FF5A5F',
            },
          ]}
        />

        <TextInput
          value={normalized}
          onChangeText={(t) => onChange(normalizeHex(t))}
          placeholder={placeholder}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.colorInput, !ok && styles.colorInputBad]}
        />
      </View>

      {!ok && (
        <Text style={styles.errorText}>Color must be like #RRGGBB</Text>
      )}
    </View>
  );
}

/* ---------- component ---------- */

export default function LinksBlock({ isPreview, links, onChange }: Props) {
  const addLink = () => {
    onChange([
      ...links,
      {
        id: Date.now().toString(),
        label: '',
        url: '',
        kind: 'external',
        primary: false,
        align: 'center',
        position: 'center',
        widthMode: 'full',
        buttonColor: '#7B2EFF',
        textColor: '#FFFFFF',
      },
    ]);
  };

  const updateLink = (id: string, patch: Partial<LinkItem>) => {
    onChange(links.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const togglePrimary = (id: string) => {
    onChange(
      links.map((l) =>
        l.id === id
          ? { ...l, primary: !l.primary }
          : { ...l, primary: false }
      )
    );
  };

  const removeLink = (id: string) => {
    onChange(links.filter((l) => l.id !== id));
  };

  const openLink = (url: string) => {
    if (!url) return;
    Linking.openURL(url);
  };

  return (
    <View style={{ gap: 12 }}>
      {links.map((link) => {
        const meta = META[link.kind];

        const buttonBg = link.primary
          ? (isValidHexColor(normalizeHex(link.buttonColor || ''))
              ? normalizeHex(link.buttonColor || '')
              : meta.color)
          : '#FAFAFA';

        const chosenText = isValidHexColor(normalizeHex(link.textColor || ''))
          ? normalizeHex(link.textColor || '')
          : meta.color;

        const textColor = link.primary ? chosenText : chosenText;
        const iconColor = link.primary ? chosenText : chosenText;

        const containerAlign =
          link.position === 'left'
            ? 'flex-start'
            : link.position === 'right'
            ? 'flex-end'
            : 'center';

        return (
          <View key={link.id} style={{ alignItems: containerAlign }}>
            {/* ===== PREVIEW ===== */}
            {isPreview ? (
              <TouchableOpacity
                onPress={() => openLink(link.url)}
                style={[
                  styles.button,
                  {
                    backgroundColor: buttonBg,
                    width: link.widthMode === 'full' ? '100%' : undefined,
                    alignSelf:
                      link.position === 'left'
                        ? 'flex-start'
                        : link.position === 'right'
                        ? 'flex-end'
                        : 'center',
                  },
                ]}
              >
                <Ionicons name={meta.icon} size={18} color={iconColor} />
                <Text
                  style={[
                    styles.buttonText,
                    {
                      color: textColor,
                      textAlign: link.align,
                      flex: 1,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {link.label || link.url || 'Link'}
                </Text>
              </TouchableOpacity>
            ) : (
              /* ===== EDIT ===== */
              <View style={styles.editorCard}>
                <TextInput
                  placeholder="Button label"
                  value={link.label}
                  onChangeText={(t) => updateLink(link.id, { label: t })}
                  style={styles.input}
                />

                <TextInput
                  placeholder="https://..."
                  value={link.url}
                  onChangeText={(t) =>
                    updateLink(link.id, {
                      url: t,
                      kind: detectKind(t),
                    })
                  }
                  style={styles.input}
                />

                {/* row: Primary + Delete */}
                <View style={styles.row}>
                  <TouchableOpacity
                    style={styles.smallBtn}
                    onPress={() => togglePrimary(link.id)}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.smallText}>
                      {link.primary ? 'Unset Primary' : 'Primary'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.smallBtn, styles.deleteBtn]}
                    onPress={() => removeLink(link.id)}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.smallText}>Delete</Text>
                  </TouchableOpacity>
                </View>

                {/* Align controls */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Text align (inside button)</Text>
                  <View style={styles.pillsRow}>
                    <TogglePill
                      label="Left"
                      active={link.align === 'left'}
                      onPress={() => updateLink(link.id, { align: 'left' })}
                    />
                    <TogglePill
                      label="Center"
                      active={link.align === 'center'}
                      onPress={() => updateLink(link.id, { align: 'center' })}
                    />
                    <TogglePill
                      label="Right"
                      active={link.align === 'right'}
                      onPress={() => updateLink(link.id, { align: 'right' })}
                    />
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Button placement</Text>
                  <View style={styles.pillsRow}>
                    <TogglePill
                      label="Left"
                      active={link.position === 'left'}
                      onPress={() => updateLink(link.id, { position: 'left' })}
                    />
                    <TogglePill
                      label="Center"
                      active={link.position === 'center'}
                      onPress={() => updateLink(link.id, { position: 'center' })}
                    />
                    <TogglePill
                      label="Right"
                      active={link.position === 'right'}
                      onPress={() => updateLink(link.id, { position: 'right' })}
                    />
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Width</Text>
                  <View style={styles.pillsRow}>
                    <TogglePill
                      label="Full"
                      active={link.widthMode === 'full'}
                      onPress={() => updateLink(link.id, { widthMode: 'full' })}
                    />
                    <TogglePill
                      label="Auto"
                      active={link.widthMode === 'auto'}
                      onPress={() => updateLink(link.id, { widthMode: 'auto' })}
                    />
                  </View>
                </View>

                {/* ✅ Colors (no presets) */}
                <ColorRow
                  title="Button color (Primary background)"
                  value={link.buttonColor}
                  placeholder="#7B2EFF"
                  onChange={(hex) =>
                    updateLink(link.id, { buttonColor: hex })
                  }
                />

                <ColorRow
                  title="Text color (label + icon)"
                  value={link.textColor}
                  placeholder="#FFFFFF"
                  onChange={(hex) =>
                    updateLink(link.id, { textColor: hex })
                  }
                />
              </View>
            )}
          </View>
        );
      })}

      {!isPreview && (
        <TouchableOpacity style={styles.addBtn} onPress={addLink} activeOpacity={0.9}>
          <Text style={styles.addText}>+ Add link</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

/* ---------- styles ---------- */

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
    minWidth: 140,
  },
  buttonText: {
    fontWeight: '900',
  },

  editorCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: '#eee',
    gap: 10,
    width: '100%',
  },

  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    fontWeight: '700',
  },

  row: {
    flexDirection: 'row',
    gap: 10,
  },

  smallBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  deleteBtn: {
    backgroundColor: '#FFF3F3',
    borderColor: '#ffd6d6',
  },
  smallText: {
    fontWeight: '900',
    color: '#333',
  },

  section: {
    marginTop: 2,
    gap: 8,
  },
  sectionTitle: {
    fontWeight: '900',
    color: '#333',
  },

  pillsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  pillActive: {
    borderColor: '#7B2EFF',
    backgroundColor: '#F3ECFF',
  },
  pillText: {
    fontWeight: '900',
    color: '#333',
  },
  pillTextActive: {
    color: '#7B2EFF',
  },

  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
  },
  colorInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    fontWeight: '800',
  },
  colorInputBad: {
    borderColor: '#FF5A5F',
  },
  errorText: {
    color: '#FF5A5F',
    fontWeight: '800',
    fontSize: 12,
  },

  addBtn: {
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: '#F3ECFF',
    borderWidth: 1,
    borderColor: '#7B2EFF',
  },
  addText: {
    fontWeight: '900',
    color: '#7B2EFF',
  },
});
