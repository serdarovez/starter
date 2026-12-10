import { Text, View } from 'react-native';
import { AccountForm } from '../components/AccountForm';
import { Btn, Card, H, P, Screen } from '../components/ui';
import { DEFAULT_PATIENT_ID, effectiveServerUrl } from '../config';
import { serviceMode } from '../services';
import { useT } from '../i18n';
import { useApp } from '../store/app';
import { useTheme } from '../theme';

/** Accounts on this device: the caller account and, for volunteers, their verified volunteer account. */
export default function AccountScreen() {
  const { t } = useT();
  const { c, fs } = useTheme();
  const settings = useApp((s) => s.settings);
  const setSettings = useApp((s) => s.setSettings);
  const set = useApp((s) => s.set);
  const online = serviceMode(effectiveServerUrl(settings)) === 'api';

  const signedIn = (label: string, id: string, onSignOut: () => void) => (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.okSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: c.ok, fontSize: fs(18), fontWeight: '800' }}>✓</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fs(13), color: c.muted }}>{label}</Text>
          <Text style={{ fontSize: fs(17), color: c.ink, fontWeight: '700' }}>{id}</Text>
        </View>
      </View>
      <Btn label={t('accSignOut')} variant="outline" onPress={onSignOut} />
    </View>
  );

  return (
    <Screen title={t('account')}>
      {!online ? (
        <Card tone="warn">
          <P>{t('accNeedsServer')}</P>
        </Card>
      ) : null}

      <Card>
        <H size={17}>📞 {t('accCaller')}</H>
        <P muted size={13}>
          {t('accCallerHint')}
        </P>
        {settings.patientActor
          ? signedIn(t('accSignedInAs'), settings.patientActor, () => setSettings({ patientActor: '', patientPin: '' }))
          : (
            <>
              <P size={13}>{t('accCallerDefault', { id: DEFAULT_PATIENT_ID })}</P>
              <AccountForm role="patient" />
            </>
          )}
      </Card>

      <Card>
        <H size={17}>♥ {t('accVolunteer')}</H>
        <P muted size={13}>
          {t('accVolunteerHint')}
        </P>
        {settings.volunteerActor
          ? signedIn(t('accSignedInAs'), settings.volunteerActor, () => {
              setSettings({ volunteerActor: '', volunteerPin: '' });
              set({ available: false, alert: undefined });
            })
          : <AccountForm role="volunteer" />}
      </Card>
    </Screen>
  );
}
