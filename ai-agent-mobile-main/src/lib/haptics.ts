import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

/** Light tactile tap for tabs, chips, and list rows. Safe on web/simulators. */
export function tapSelection() {
  if (Platform.OS === 'web') return;
  void Haptics.selectionAsync().catch(() => undefined);
}

/** Crisp tactile impact for primary buttons and actions. */
export function tapImpact(style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) {
  if (Platform.OS === 'web') return;
  void Haptics.impactAsync(style).catch(() => undefined);
}
