import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import {
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED,
  TERMS_SECTIONS,
  TERMS_UPDATED,
  type LegalBlock,
  type LegalSection,
} from '@/lib/legal';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export default function LegalScreen() {
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  const { colors } = useTheme();

  const isPrivacy = kind === 'privacy';
  const title = isPrivacy ? 'Privacy policy' : 'Terms and conditions';
  const updated = isPrivacy ? PRIVACY_UPDATED : TERMS_UPDATED;
  const sections: LegalSection[] = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <Screen
      title={title}
      subtitle={`Last updated: ${updated}`}
      back
    >
      <Text style={[styles.intro, { color: colors.mutedForeground }]}>
        {isPrivacy
          ? 'This policy explains what the AI Agent Platform stores, why, and how long it keeps it. It is written in plain language on purpose.'
          : 'These terms cover accounts, acceptable use, AI agents and their limits, your content, liability, and how to reach us.'}
      </Text>

      <Card>
        <Text style={[styles.tocTitle, { color: colors.mutedForeground }]}>On this page</Text>
        {sections.map((section, index) => (
          <View key={section.id} style={styles.tocRow}>
            <Text style={[styles.tocIndex, { color: colors.mutedForeground }]}>{index + 1}.</Text>
            <Text style={[styles.tocText, { color: colors.foreground }]}>{section.title}</Text>
          </View>
        ))}
      </Card>

      {sections.map((section, index) => (
        <View key={section.id} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {index + 1}. {section.title}
          </Text>
          <View style={styles.blocks}>
            {section.blocks.map((block, blockIndex) => (
              <Block key={blockIndex} block={block} />
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}

function Block({ block }: { block: LegalBlock }) {
  const { colors } = useTheme();

  if (block.type === 'h3') {
    return <Text style={[styles.h3, { color: colors.foreground }]}>{block.text}</Text>;
  }

  if (block.type === 'ul' || block.type === 'ol') {
    return (
      <View style={styles.list}>
        {block.items.map((item, index) => (
          <View key={item} style={styles.listRow}>
            <Text style={[styles.bullet, { color: colors.mutedForeground }]}>
              {block.type === 'ol' ? `${index + 1}.` : '•'}
            </Text>
            <Text style={[styles.listText, { color: colors.mutedForeground }]}>{item}</Text>
          </View>
        ))}
      </View>
    );
  }

  return <Text style={[styles.paragraph, { color: colors.mutedForeground }]}>{block.text}</Text>;
}

const styles = StyleSheet.create({
  intro: { fontSize: 14, lineHeight: 21 },
  tocTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  tocRow: { flexDirection: 'row', gap: spacing.sm },
  tocIndex: { fontSize: 13, width: 20 },
  tocText: { flex: 1, fontSize: 13 },
  section: { gap: spacing.sm },
  sectionTitle: { fontSize: 18, fontWeight: '700', letterSpacing: -0.2 },
  blocks: { gap: spacing.md },
  h3: { fontSize: 15, fontWeight: '600' },
  paragraph: { fontSize: 14, lineHeight: 22 },
  list: { gap: spacing.sm },
  listRow: { flexDirection: 'row', gap: spacing.sm },
  bullet: { fontSize: 14, width: 20 },
  listText: { flex: 1, fontSize: 14, lineHeight: 21 },
});
