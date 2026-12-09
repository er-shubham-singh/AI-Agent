import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { tapSelection } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export type FilterModalOption = {
  value: string;
  label: string;
};

export type FilterModalSection = {
  id: string;
  title: string;
  value: string;
  options: FilterModalOption[];
};

/**
 * Pill "Filters" button + Reset pill + circular-corner bottom-sheet Filter Modal
 * with Clear and Apply footer actions flexed between.
 */
export function FilterDrawerModal({
  sections,
  search,
  searchPlaceholder = 'Search…',
  activeCount,
  onApply,
  onReset,
}: {
  sections: FilterModalSection[];
  search: string;
  searchPlaceholder?: string;
  activeCount: number;
  onApply: (values: Record<string, string>, nextSearch: string) => void;
  onReset: () => void;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [draftSearch, setDraftSearch] = useState(search);

  useEffect(() => {
    if (!open) return;
    const init: Record<string, string> = {};
    for (const section of sections) {
      init[section.id] = section.value;
    }
    setDraftValues(init);
    setDraftSearch(search);
  }, [open, sections, search]);

  const clearDraft = () => {
    tapSelection();
    const cleared: Record<string, string> = {};
    for (const section of sections) {
      cleared[section.id] = 'all';
    }
    setDraftValues(cleared);
    setDraftSearch('');
  };

  return (
    <>
      <View style={styles.triggers}>
        {activeCount > 0 ? (
          <Pressable
            onPress={() => {
              tapSelection();
              onReset();
              setOpen(false);
            }}
            style={[
              styles.resetBtn,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Reset filters"
          >
            <RotateCcw size={13} color={colors.mutedForeground} />
            <Text style={[styles.resetText, { color: colors.mutedForeground }]}>Reset</Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => {
            tapSelection();
            setOpen(true);
          }}
          style={[
            styles.filterBtn,
            {
              backgroundColor: activeCount > 0 ? colors.brandSoft : colors.card,
              borderColor: activeCount > 0 ? `${colors.brand1}66` : colors.border,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Open filters"
        >
          <SlidersHorizontal
            size={14}
            color={activeCount > 0 ? colors.brand1 : colors.foreground}
          />
          <Text
            style={[
              styles.filterBtnText,
              { color: activeCount > 0 ? colors.brand1 : colors.foreground },
            ]}
          >
            Filters
          </Text>
          {activeCount > 0 ? (
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={styles.badgeText}>{activeCount}</Text>
            </View>
          ) : null}
          <ChevronDown
            size={13}
            color={activeCount > 0 ? colors.brand1 : colors.mutedForeground}
          />
        </Pressable>
      </View>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
        statusBarTranslucent
      >
        <View style={styles.modalWrap}>
          <Pressable
            style={styles.backdrop}
            onPress={() => setOpen(false)}
            accessibilityLabel="Close filters"
          />

          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                paddingBottom: Math.max(insets.bottom, spacing.md),
              },
            ]}
          >
            <View style={styles.handleRow}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
            </View>

            <View style={[styles.header, { borderBottomColor: colors.border }]}>
              <Text style={[styles.title, { color: colors.foreground }]}>Filters</Text>
              <Pressable
                onPress={() => setOpen(false)}
                hitSlop={10}
                style={[styles.closeBtn, { backgroundColor: colors.muted }]}
                accessibilityLabel="Close filters"
              >
                <X size={18} color={colors.foreground} />
              </Pressable>
            </View>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {sections.map((section) => {
                const selected = draftValues[section.id] ?? 'all';
                const activeOpt = section.options.find((o) => o.value === selected);
                return (
                  <View
                    key={section.id}
                    style={[styles.section, { borderBottomColor: colors.border }]}
                  >
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                        {section.title}
                      </Text>
                      <Text style={[styles.sectionValue, { color: colors.mutedForeground }]}>
                        {activeOpt?.label ?? 'All'}
                      </Text>
                    </View>
                    <View style={styles.chipGrid}>
                      {section.options.map((opt) => {
                        const active = selected === opt.value;
                        return (
                          <Pressable
                            key={opt.value}
                            onPress={() => {
                              tapSelection();
                              setDraftValues((prev) => ({ ...prev, [section.id]: opt.value }));
                            }}
                            style={[
                              styles.chip,
                              {
                                backgroundColor: active ? colors.brandSoft : colors.background,
                                borderColor: active ? colors.brand1 : colors.border,
                              },
                            ]}
                          >
                            {active ? <Check size={13} color={colors.brand1} /> : null}
                            <Text
                              style={[
                                styles.chipText,
                                { color: active ? colors.brand1 : colors.foreground },
                              ]}
                            >
                              {opt.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                );
              })}

              <View style={styles.keywordBlock}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Keyword</Text>
                <View
                  style={[
                    styles.keywordInput,
                    { backgroundColor: colors.background, borderColor: colors.input },
                  ]}
                >
                  <Search size={15} color={colors.mutedForeground} />
                  <TextInput
                    value={draftSearch}
                    onChangeText={setDraftSearch}
                    placeholder={searchPlaceholder}
                    placeholderTextColor={colors.mutedForeground}
                    autoCapitalize="none"
                    style={[styles.keywordText, { color: colors.foreground }]}
                  />
                  {draftSearch ? (
                    <Pressable onPress={() => setDraftSearch('')} hitSlop={8}>
                      <X size={14} color={colors.mutedForeground} />
                    </Pressable>
                  ) : null}
                </View>
              </View>
            </ScrollView>

            <View
              style={[
                styles.footer,
                { borderTopColor: colors.border, backgroundColor: colors.card },
              ]}
            >
              <Button
                label="Clear"
                variant="outline"
                onPress={clearDraft}
                icon={<RotateCcw size={14} color={colors.foreground} />}
                style={styles.footerBtn}
              />
              <Button
                label="Apply"
                onPress={() => {
                  onApply(draftValues, draftSearch);
                  setOpen(false);
                }}
                icon={<Check size={14} color={colors.primaryForeground} />}
                style={styles.footerBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  triggers: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  resetText: { fontSize: 12, fontWeight: '600' },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  filterBtnText: { fontSize: 12, fontWeight: '700' },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: radius.full,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#ffffff', fontSize: 10, fontWeight: '700' },
  modalWrap: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.52)' },
  sheet: {
    maxHeight: '82%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    overflow: 'hidden',
  },
  handleRow: { alignItems: 'center', paddingTop: 10, paddingBottom: 2 },
  handle: { width: 42, height: 4, borderRadius: radius.full },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { fontSize: 18, fontWeight: '700' },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flexShrink: 1 },
  scrollContent: { paddingHorizontal: spacing.lg },
  section: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 14, fontWeight: '700' },
  sectionValue: { fontSize: 11.5, fontWeight: '500', textTransform: 'capitalize' },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  chipText: { fontSize: 12.5, fontWeight: '600', textTransform: 'capitalize' },
  keywordBlock: { paddingVertical: spacing.md, gap: spacing.sm },
  keywordInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    minHeight: 42,
  },
  keywordText: { flex: 1, fontSize: 14, paddingVertical: 6 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerBtn: { minWidth: 128 },
});
