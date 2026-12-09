import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronRight,
  FileSearch,
  LifeBuoy,
  LogOut,
  MessageSquare,
  Scale,
  Settings,
  X,
} from 'lucide-react-native';
import { LogoMark } from '@/components/brand/Logo';
import { UserAvatar } from '@/components/settings/UserAvatar';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { tapSelection } from '@/lib/haptics';
import { useUiStore } from '@/lib/ui-store';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

const SHEET_HIDDEN_Y = -680;

/**
 * Top-to-bottom animated More menu rendered inside the Tabs container above
 * the bottom TabBar, so users can:
 * - Drag up anywhere on the sheet or drag bar to close
 * - Tap the close button or backdrop to close
 * - Tap any bottom tab directly to switch screens immediately
 */
export function MoreDrawerOverlay() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user, signOut } = useAuth();
  const toast = useToast();

  const moreOpen = useUiStore((s) => s.moreOpen);
  const setMoreOpen = useUiStore((s) => s.setMoreOpen);
  const tabBarHeight = useUiStore((s) => s.tabBarHeight);

  const [mounted, setMounted] = useState(moreOpen);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const slideY = useSharedValue(SHEET_HIDDEN_Y);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    if (moreOpen) {
      setMounted(true);
      slideY.value = SHEET_HIDDEN_Y;
      backdropOpacity.value = 0;
      slideY.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.cubic) });
      backdropOpacity.value = withTiming(1, { duration: 220 });
    } else if (mounted) {
      backdropOpacity.value = withTiming(0, { duration: 200 });
      slideY.value = withTiming(
        SHEET_HIDDEN_Y,
        { duration: 240, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) runOnJS(setMounted)(false);
        },
      );
    }
  }, [moreOpen, mounted, slideY, backdropOpacity]);

  const panGesture = Gesture.Pan()
    .activeOffsetY([-8, 12])
    .onUpdate((e) => {
      if (e.translationY <= 0) {
        slideY.value = e.translationY;
      } else {
        // Gentle resistance if pulled slightly down past open resting spot
        slideY.value = e.translationY * 0.14;
      }
    })
    .onEnd((e) => {
      if (e.translationY < -70 || e.velocityY < -500) {
        runOnJS(setMoreOpen)(false);
      } else {
        slideY.value = withSpring(0, { damping: 20, stiffness: 280 });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: slideY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const navigateFromMore = (href: string) => {
    tapSelection();
    setMoreOpen(false);
    router.push(href as never);
  };

  return (
    <>
      {mounted ? (
        <View
          pointerEvents={moreOpen ? 'auto' : 'none'}
          style={[styles.overlay, { bottom: tabBarHeight }]}
        >
          <Animated.View style={[styles.backdrop, backdropStyle]}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setMoreOpen(false)}
              accessibilityLabel="Close menu"
            />
          </Animated.View>

          <GestureDetector gesture={panGesture}>
            <Animated.View
              style={[
                styles.topSheet,
                {
                  backgroundColor: colors.card,
                  borderBottomColor: colors.border,
                  paddingTop: insets.top + spacing.md,
                  shadowColor: colors.brand1,
                },
                sheetStyle,
              ]}
            >
              <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
                <View style={styles.sheetBrand}>
                  <LogoMark size={30} />
                  <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
                    Nexora<Text style={{ color: colors.brand1 }}>.ai</Text> Menu
                  </Text>
                </View>
                <Pressable
                  onPress={() => setMoreOpen(false)}
                  hitSlop={10}
                  style={[styles.closeBtn, { backgroundColor: colors.muted }]}
                  accessibilityLabel="Close more menu"
                >
                  <X size={18} color={colors.foreground} />
                </Pressable>
              </View>

              <ScrollView
                style={styles.sheetScroll}
                contentContainerStyle={styles.sheetList}
                showsVerticalScrollIndicator={false}
              >
                <Pressable
                  onPress={() => navigateFromMore('/profile')}
                  style={[
                    styles.profileTile,
                    { backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                >
                  <UserAvatar name={user?.name ?? 'User'} avatarUrl={user?.avatarUrl} size={44} />
                  <View style={styles.menuText}>
                    <Text style={[styles.menuLabel, { color: colors.foreground }]} numberOfLines={1}>
                      {user?.name ?? 'Your profile'}
                    </Text>
                    <Text
                      style={[styles.menuSub, { color: colors.mutedForeground }]}
                      numberOfLines={1}
                    >
                      {user?.email ?? 'Photo, contact details & bio'}
                    </Text>
                  </View>
                  <ChevronRight size={17} color={colors.mutedForeground} />
                </Pressable>

                <View
                  style={[
                    styles.menuGroup,
                    { borderColor: colors.border, backgroundColor: colors.background },
                  ]}
                >
                  <MoreMenuRow
                    icon={MessageSquare}
                    label="AI assistant"
                    description="Ask about your tickets, runs, and workflows"
                    onPress={() => navigateFromMore('/chat')}
                  />
                  <MoreMenuRow
                    icon={FileSearch}
                    label="Data extraction"
                    description="Upload documents and review extracted fields"
                    onPress={() => navigateFromMore('/extractions')}
                  />
                  <MoreMenuRow
                    icon={Settings}
                    label="Settings"
                    description="Roles, requests, and team members"
                    onPress={() => navigateFromMore('/settings')}
                  />
                  <MoreMenuRow
                    icon={LifeBuoy}
                    label="Contact support"
                    description="Send a message to the team"
                    onPress={() => navigateFromMore('/contact')}
                  />
                  <MoreMenuRow
                    icon={Scale}
                    label="Legal"
                    description="Terms of service and privacy policy"
                    onPress={() => navigateFromMore('/legal?kind=terms')}
                    isLast
                  />
                </View>

                <Pressable
                  onPress={() => {
                    tapSelection();
                    setMoreOpen(false);
                    setSignOutOpen(true);
                  }}
                  style={[
                    styles.signOutRow,
                    {
                      backgroundColor: `${colors.destructive}12`,
                      borderColor: `${colors.destructive}30`,
                    },
                  ]}
                >
                  <View style={[styles.menuIcon, { backgroundColor: `${colors.destructive}20` }]}>
                    <LogOut size={16} color={colors.destructive} />
                  </View>
                  <View style={styles.menuText}>
                    <Text style={[styles.menuLabel, { color: colors.destructive }]}>Sign out</Text>
                    <Text style={[styles.menuSub, { color: colors.mutedForeground }]}>
                      End this session on this device
                    </Text>
                  </View>
                </Pressable>
              </ScrollView>

              {/* Drag handle bar at bottom of the top sheet */}
              <View style={styles.dragFooter}>
                <View style={[styles.dragHandle, { backgroundColor: colors.border }]} />
              </View>
            </Animated.View>
          </GestureDetector>
        </View>
      ) : null}

      <ConfirmDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        title="Sign out?"
        description="You can sign back in anytime with your email or Google account."
        confirmLabel="Sign out"
        destructive
        loading={signingOut}
        onConfirm={() => {
          setSigningOut(true);
          void signOut()
            .then(() => {
              toast.info('Signed out');
              router.replace('/login');
            })
            .finally(() => setSigningOut(false));
        }}
      />
    </>
  );
}

function MoreMenuRow({
  icon: Icon,
  label,
  description,
  onPress,
  isLast = false,
}: {
  icon: typeof Settings;
  label: string;
  description: string;
  onPress: () => void;
  isLast?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuRow,
        !isLast && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
        pressed && { backgroundColor: colors.muted },
      ]}
    >
      <View style={[styles.menuIcon, { backgroundColor: colors.brandSoft }]}>
        <Icon size={16} color={colors.brand1} />
      </View>
      <View style={styles.menuText}>
        <Text style={[styles.menuLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.menuSub, { color: colors.mutedForeground }]} numberOfLines={1}>
          {description}
        </Text>
      </View>
      <ChevronRight size={16} color={colors.mutedForeground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    overflow: 'hidden',
    justifyContent: 'flex-start',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.48)',
  },
  topSheet: {
    maxHeight: '94%',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    borderBottomWidth: 1,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetBrand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sheetTitle: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScroll: { flexShrink: 1 },
  sheetList: { padding: spacing.lg, gap: spacing.md },
  profileTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    padding: spacing.md,
  },
  menuGroup: {
    borderRadius: radius['2xl'],
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md - 1,
  },
  signOutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md - 1,
  },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: { flex: 1, gap: 1 },
  menuLabel: { fontSize: 14.5, fontWeight: '600' },
  menuSub: { fontSize: 11.5 },
  dragFooter: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 10,
  },
  dragHandle: {
    width: 44,
    height: 4.5,
    borderRadius: radius.full,
  },
});
