import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Text, View } from 'react-native';
import { useT } from '../i18n';
import { useTheme } from '../theme';
import { Btn, Card, P, ToggleRow } from './ui';

const BPM = 110;
const beepSource = require('../../assets/sounds/beep.wav');

/** CPR metronome: visual pulse + haptic + optional click, 110/min, with a compression counter. */
export function CprMetronome({ onStart, autoStart }: { onStart?: () => void; autoStart?: boolean }) {
  const { t } = useT();
  const { c, fs } = useTheme();
  const [running, setRunning] = useState(!!autoStart);
  const [sound, setSound] = useState(true);
  const [count, setCount] = useState(0);
  const pulse = useRef(new Animated.Value(1)).current;
  const player = useAudioPlayer(beepSource);
  const started = useRef(false);

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!running) return;
    if (!started.current) {
      started.current = true;
      onStart?.();
    }
    const id = setInterval(() => {
      setCount((n) => n + 1);
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.18, duration: 90, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(pulse, { toValue: 1, duration: 220, useNativeDriver: Platform.OS !== 'web' }),
      ]).start();
      if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      if (sound) {
        try {
          void player.seekTo(0);
          player.play();
        } catch {
          // audio unavailable — visual + haptic still work
        }
      }
    }, 60_000 / BPM);
    return () => clearInterval(id);
  }, [running, sound, player, pulse, onStart]);

  return (
    <Card>
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <Animated.View
          accessibilityLabel={t('cprRate')}
          style={{
            width: 170,
            height: 170,
            borderRadius: 85,
            backgroundColor: running ? c.danger : c.dangerSoft,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale: pulse }],
          }}
        >
          <Text style={{ color: running ? '#FFFFFF' : c.danger, fontSize: fs(40), fontWeight: '900' }}>{count % 30 || (count ? 30 : 0)}</Text>
          <Text style={{ color: running ? '#FFFFFF' : c.danger, fontSize: fs(13), fontWeight: '600' }}>{t('cprRate')}</Text>
        </Animated.View>
        <Text style={{ marginTop: 10, color: c.muted, fontSize: fs(14) }}>{t('cprCount', { n: count })}</Text>
      </View>
      <Btn label={running ? t('cprStop') : t('cprStart')} variant={running ? 'outline' : 'danger'} big onPress={() => setRunning((r) => !r)} />
      <ToggleRow label={t('cprSound')} value={sound} onChange={setSound} />
    </Card>
  );
}

export function CprSteps() {
  const { t } = useT();
  return (
    <Card>
      <P>1. {t('cprStep1')}</P>
      <P>2. {t('cprStep2')}</P>
      <P>3. {t('cprStep3')}</P>
      <P>4. {t('cprStep4')}</P>
      <P muted size={13}>
        {t('cprDisclaimer')}
      </P>
    </Card>
  );
}
