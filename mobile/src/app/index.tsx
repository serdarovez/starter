import { Redirect, router } from 'expo-router';
import { Image, Linking, Pressable, Text, View } from 'react-native';
import { Card, P, Screen } from '../components/ui';
import { EMERGENCY_PHONE } from '../core/sms';
import { useT } from '../i18n';
import { useApp, useHydrated } from '../store/app';
import { useTheme } from '../theme';
import { Icon, type IconName } from '../components/Icon';

export default function Home() {
  const { t } = useT();
  const { c, fs } = useTheme();
  const lang = useApp((s) => s.settings.lang);
  const devTools = useApp((s) => s.settings.devTools);
  const setSettings = useApp((s) => s.setSettings);
  const activeCall = useApp((s) => s.activeCall);
  const mission = useApp((s) => s.mission);
  const onboarded = useApp((s) => s.settings.onboarded);
  const hydrated = useHydrated();

  if (!hydrated) return null;
  if (!onboarded) return <Redirect href="/welcome" />;

  return (
    <Screen showBack={false}>
      {/* top bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Image source={require('../../assets/splash-icon.png')} style={{ width: 40, height: 40 }} accessibilityIgnoresInvertColors />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fs(22), fontWeight: '900', color: c.ink }} accessibilityRole="header">
            {t('appName')}
          </Text>
          <Text style={{ fontSize: fs(12), color: c.muted }} numberOfLines={2}>
            {t('slogan')}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', backgroundColor: c.card, borderRadius: 999, borderWidth: 1, borderColor: c.line, padding: 3 }}>
          {(['tk', 'ru'] as const).map((l) => (
            <Pressable
              key={l}
              accessibilityRole="button"
              accessibilityLabel={l === 'tk' ? 'Türkmen' : 'Русский'}
              accessibilityState={{ selected: lang === l }}
              onPress={() => setSettings({ lang: l })}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: lang === l ? c.brand : 'transparent' }}
            >
              <Text style={{ color: lang === l ? '#fff' : c.muted, fontWeight: '800', fontSize: fs(12) }}>{l.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('settings')}
          onPress={() => router.push('/settings')}
          hitSlop={10}
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="settings" size={20} color={c.ink} />
        </Pressable>
      </View>

      {activeCall ? (
        <Banner icon="ambulance" text={t('activeCall')} action={t('openTracking')} tone={c.danger} onPress={() => router.push('/patient/tracking')} />
      ) : null}
      {mission ? <Banner icon="heart" text={t('vActiveMission')} action={t('openTracking')} tone={c.brand} onPress={() => router.push('/volunteer/mission')} /> : null}

      {/* emergency */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('roleNeedHelp')}. ${t('roleNeedHelpSub')}`}
        onPress={() => router.push(activeCall ? '/patient/tracking' : '/patient')}
        style={({ pressed }) => ({
          backgroundColor: c.danger,
          borderRadius: 24,
          padding: 20,
          minHeight: 150,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 18,
          opacity: pressed ? 0.88 : 1,
          shadowColor: c.danger,
          shadowOpacity: 0.35,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 6,
          marginTop: 4,
        })}
      >
        <View style={{ width: 86, height: 86, borderRadius: 43, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: c.danger, fontSize: fs(22), fontWeight: '900' }}>SOS</Text>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#fff', fontSize: fs(24), fontWeight: '900' }}>{t('roleNeedHelp')}</Text>
          <Text style={{ color: '#fff', fontSize: fs(15), opacity: 0.95, marginTop: 4 }}>{t('roleNeedHelpSub')}</Text>
        </View>
      </Pressable>

      {/* volunteer */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('roleVolunteer')}. ${t('roleVolunteerSub')}`}
        onPress={() => router.push(mission ? '/volunteer/mission' : '/volunteer')}
        style={({ pressed }) => ({
          backgroundColor: c.brand,
          borderRadius: 24,
          padding: 20,
          minHeight: 96,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 16,
          opacity: pressed ? 0.88 : 1,
        })}
      >
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="heart" size={26} color="#fff" fill="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#fff', fontSize: fs(19), fontWeight: '800' }}>{t('roleVolunteer')}</Text>
          <Text style={{ color: '#fff', fontSize: fs(14), opacity: 0.92, marginTop: 2 }}>{t('roleVolunteerSub')}</Text>
        </View>
        <Icon name="chevronRight" size={24} color="rgba(255,255,255,0.85)" />
      </Pressable>

      {/* direct phone call — always available, also without internet */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('call03', { n: EMERGENCY_PHONE })}
        onPress={() => void Linking.openURL(`tel:${EMERGENCY_PHONE}`)}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          minHeight: 56,
          borderRadius: 16,
          borderWidth: 1.5,
          borderColor: c.danger,
          backgroundColor: c.card,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Icon name="phone" size={20} color={c.danger} />
        <Text style={{ color: c.danger, fontSize: fs(17), fontWeight: '800' }}>{t('call03', { n: EMERGENCY_PHONE })}</Text>
      </Pressable>

      <Text style={{ fontSize: fs(13), fontWeight: '700', color: c.muted, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 8, marginLeft: 4 }}>
        {t('homeTools')}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Tile icon="book" title={t('tileGuide')} sub={t('tileGuideSub')} onPress={() => router.push('/guide')} />
        <Tile icon="aed" title={t('tileAed')} sub={t('tileAedSub')} onPress={() => router.push('/aed')} />
        <Tile icon="brain" title={t('tileStroke')} sub={t('tileStrokeSub')} onPress={() => router.push('/guide/fast')} />
        <Tile icon="idCard" title={t('tileMedId')} sub={t('tileMedIdSub')} onPress={() => router.push('/patient/medical-id')} />
      </View>

      {devTools ? (
        <Card style={{ marginTop: 8 }}>
          <P muted size={12} icon="wrench">
            {t('sAbout')}
          </P>
        </Card>
      ) : null}
    </Screen>
  );
}

function Banner({ icon, text, action, tone, onPress }: { icon: IconName; text: string; action: string; tone: string; onPress: () => void }) {
  const { c, fs } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        padding: 14,
        borderRadius: 16,
        backgroundColor: c.card,
        borderLeftWidth: 5,
        borderLeftColor: tone,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Icon name={icon} size={22} color={tone} />
      <Text style={{ flex: 1, fontSize: fs(15), fontWeight: '700', color: c.ink }}>{text}</Text>
      <Text style={{ fontSize: fs(14), fontWeight: '800', color: tone }}>{action}</Text>
      <Icon name="chevronRight" size={16} color={tone} />
    </Pressable>
  );
}

function Tile({ icon, title, sub, onPress }: { icon: IconName; title: string; sub: string; onPress: () => void }) {
  const { c, fs, hc } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub}`}
      onPress={onPress}
      style={({ pressed }) => ({
        width: '47%',
        flexGrow: 1,
        minHeight: 112,
        borderRadius: 18,
        padding: 14,
        gap: 6,
        backgroundColor: c.card,
        borderWidth: hc ? 2 : 0,
        borderColor: c.line,
        shadowColor: '#0F172A',
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={21} color={c.brand} />
      </View>
      <Text style={{ fontSize: fs(15), fontWeight: '800', color: c.ink }}>{title}</Text>
      <Text style={{ fontSize: fs(12), color: c.muted }} numberOfLines={2}>
        {sub}
      </Text>
    </Pressable>
  );
}
