import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Priority, TriageReason } from '../core/types';
import { useT } from '../i18n';
import { priorityColors, useTheme } from '../theme';
import { useConnection } from './useConnection';

export function Screen({
  title,
  children,
  scroll = true,
  showBack = true,
  right,
  bg,
}: {
  title?: string;
  children: ReactNode;
  scroll?: boolean;
  showBack?: boolean;
  right?: ReactNode;
  bg?: string;
}) {
  const { c, fs } = useTheme();
  const { t } = useT();
  const body = scroll ? (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.scroll, { flex: 1 }]}>{children}</View>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg ?? c.bg }} edges={['top', 'bottom']}>
      {(title || showBack || right) && (
        <View style={[styles.header, { borderBottomColor: c.line }]}>
          {showBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('back')}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              style={styles.backBtn}
              hitSlop={12}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: fs(22), color: c.brand, fontWeight: '700', marginTop: -2 }}>‹</Text>
                </View>
              </View>
            </Pressable>
          ) : (
            <View style={styles.backBtn} />
          )}
          <Text style={{ flex: 1, textAlign: 'center', fontSize: fs(17), fontWeight: '800', color: c.ink }} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
          <View style={[styles.backBtn, { alignItems: 'flex-end' }]}>{right}</View>
        </View>
      )}
      <ConnectionStrip />
      {body}
    </SafeAreaView>
  );
}

/** Says something only when it matters: offline, (re)connecting, or running the on-phone simulation. */
function ConnectionStrip() {
  const { t } = useT();
  const { c, fs } = useTheme();
  const { offline, status } = useConnection();
  if (offline) {
    return (
      <View accessibilityRole="alert" style={{ backgroundColor: c.warnSoft, paddingVertical: 8, paddingHorizontal: 16 }}>
        <Text style={{ color: c.warn, fontSize: fs(13), fontWeight: '700', textAlign: 'center' }}>📵 {t('offlineBanner')}</Text>
      </View>
    );
  }
  if (status === 'connected') return null;
  const label = status === 'local' ? t('connLocal') : t('connConnecting');
  return (
    <View style={{ alignItems: 'center', paddingTop: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.card, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: c.line }}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: status === 'local' ? c.muted : c.warn }} />
        <Text style={{ color: c.muted, fontSize: fs(12), fontWeight: '600' }}>{label}</Text>
      </View>
    </View>
  );
}

/** Step progress for short flows (triage). */
export function Progress({ step, total, label }: { step: number; total: number; label?: string }) {
  const { c, fs } = useTheme();
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: step }} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < step ? c.brand : c.line }} />
        ))}
      </View>
      {label ? <Text style={{ fontSize: fs(12), color: c.muted, fontWeight: '600' }}>{label}</Text> : null}
    </View>
  );
}

type BtnVariant = 'primary' | 'danger' | 'outline' | 'ghost' | 'success';

export function Btn({
  label,
  onPress,
  variant = 'primary',
  disabled,
  big,
  style,
  sub,
  accessibilityLabel,
  color,
}: {
  label: string;
  color?: string; // text colour override, e.g. white on a coloured background
  onPress: () => void;
  variant?: BtnVariant;
  disabled?: boolean;
  big?: boolean;
  style?: ViewStyle;
  sub?: string;
  accessibilityLabel?: string;
}) {
  const { c, fs, borderWidth } = useTheme();
  const bg =
    variant === 'primary' ? c.brand : variant === 'danger' ? c.danger : variant === 'success' ? c.ok : 'transparent';
  const fg = color ?? (variant === 'outline' || variant === 'ghost' ? c.brand : '#FFFFFF');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: variant === 'outline' ? c.card : bg,
          minHeight: big ? 72 : 56,
          borderWidth: variant === 'outline' ? Math.max(borderWidth, 1.5) : 0,
          borderColor: c.brand,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Text style={{ color: fg, fontSize: fs(big ? 20 : 17), fontWeight: '700', textAlign: 'center' }}>{label}</Text>
      {sub ? <Text style={{ color: fg, fontSize: fs(13), opacity: 0.9, textAlign: 'center', marginTop: 2 }}>{sub}</Text> : null}
    </Pressable>
  );
}

export function Card({ children, style, tone }: { children: ReactNode; style?: ViewStyle; tone?: 'danger' | 'warn' | 'ok' | 'brand' }) {
  const { c, hc } = useTheme();
  const bg = tone === 'danger' ? c.dangerSoft : tone === 'warn' ? c.warnSoft : tone === 'ok' ? c.okSoft : tone === 'brand' ? c.brandSoft : c.card;
  return (
    <View style={[styles.card, { backgroundColor: bg }, hc ? { borderColor: c.line, borderWidth: 2 } : tone ? null : styles.shadow, style]}>
      {children}
    </View>
  );
}

export function H({ children, size = 20 }: { children: ReactNode; size?: number }) {
  const { c, fs } = useTheme();
  return <Text style={{ fontSize: fs(size), fontWeight: '800', color: c.ink, marginBottom: 8 }}>{children}</Text>;
}

export function P({ children, muted, size = 15, center }: { children: ReactNode; muted?: boolean; size?: number; center?: boolean }) {
  const { c, fs } = useTheme();
  return (
    <Text style={{ fontSize: fs(size), color: muted ? c.muted : c.ink, lineHeight: fs(size) * 1.4, textAlign: center ? 'center' : 'left' }}>
      {children}
    </Text>
  );
}

export function ToggleRow({ label, sub, value, onChange }: { label: string; sub?: string; value: boolean; onChange: (v: boolean) => void }) {
  const { c, fs } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, minHeight: 56, gap: 12 }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: fs(16), color: c.ink, fontWeight: '600' }}>{label}</Text>
        {sub ? <Text style={{ fontSize: fs(13), color: c.muted }}>{sub}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: c.brand, false: c.line }} />
    </Pressable>
  );
}

export function PriorityBadge({ priority, reasons }: { priority: Priority; reasons?: TriageReason[] }) {
  const { c, fs } = useTheme();
  const { t } = useT();
  const pc = priorityColors(c, priority);
  const icon = priority === 'P1' ? '▲' : priority === 'P2' ? '●' : '■';
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: pc.bg, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}>
      <Text style={{ color: pc.fg, fontWeight: '700', fontSize: fs(14) }}>
        {icon} {t(priority)}
        {reasons && reasons.length ? ` · ${reasons.map((r) => t(`reason_${r}`)).join(', ')}` : ''}
      </Text>
    </View>
  );
}

export function Choice({ label, icon, onPress, selected, tone }: { label: string; icon?: string; onPress: () => void; selected?: boolean; tone?: 'danger' }) {
  const { c, fs, borderWidth } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        {
          backgroundColor: selected ? c.brandSoft : tone === 'danger' ? c.dangerSoft : c.card,
          borderColor: selected ? c.brand : c.line,
          borderWidth: selected ? 2 : borderWidth,
          ...(selected ? {} : styles.shadowSoft),
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon ? <Text style={{ fontSize: fs(34) }}>{icon}</Text> : null}
      <Text style={{ fontSize: fs(16), fontWeight: '700', color: c.ink, textAlign: 'center', marginTop: icon ? 6 : 0 }}>{label}</Text>
    </Pressable>
  );
}

export function Grid({ children }: { children: ReactNode }) {
  return <View style={styles.grid}>{children}</View>;
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  backBtn: { width: 90, minHeight: 36, justifyContent: 'center' },
  btn: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 16, padding: 16, gap: 8 },
  choice: { width: '47%', flexGrow: 1, minHeight: 120, borderRadius: 16, padding: 12, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  shadow: { shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  shadowSoft: { shadowColor: '#0F172A', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
});
