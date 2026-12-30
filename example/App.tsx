/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import Ping, { type TrafficStats } from 'react-native-ping';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent isDarkMode={isDarkMode} />
    </SafeAreaProvider>
  );
}

function AppContent({ isDarkMode }: { isDarkMode: boolean }) {
  const safeAreaInsets = useSafeAreaInsets();
  const [host, setHost] = useState('1.1.1.1');
  const [isPinging, setIsPinging] = useState(false);
  const [latency, setLatency] = useState<number | null>(null);
  const [pingError, setPingError] = useState<string | null>(null);
  const [trafficStats, setTrafficStats] = useState<TrafficStats | null>(null);
  const [isLoadingTraffic, setIsLoadingTraffic] = useState(false);

  const colors = isDarkMode ? darkColors : lightColors;

  async function handlePing() {
    const target = host.trim();
    if (!target) {
      setPingError('Enter an IP address or host name.');
      setLatency(null);
      return;
    }

    setIsPinging(true);
    setLatency(null);
    setPingError(null);

    try {
      const result = await Ping.start(target, { timeout: 3000 });
      setLatency(result);
    } catch (error: unknown) {
      const message =
        typeof error === 'object' && error !== null && 'message' in error
          ? String(error.message)
          : String(error);
      setPingError(message);
    } finally {
      setIsPinging(false);
    }
  }

  async function handleGetTrafficStats() {
    setIsLoadingTraffic(true);
    try {
      const stats = await Ping.getTrafficStats();
      setTrafficStats(stats);
    } catch (error: unknown) {
      const message =
        typeof error === 'object' && error !== null && 'message' in error
          ? String(error.message)
          : String(error);
      setPingError(message);
    } finally {
      setIsLoadingTraffic(false);
    }
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: safeAreaInsets.top + 28, paddingBottom: safeAreaInsets.bottom + 28 },
      ]}
      keyboardShouldPersistTaps="handled">
      <Text style={[styles.eyebrow, { color: colors.accent }]}>NATIVE MODULE DEMO</Text>
      <Text style={[styles.title, { color: colors.text }]}>Network Ping</Text>
      <Text style={[styles.subtitle, { color: colors.muted }]}>Check round-trip time and network traffic.</Text>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>Host or IP address</Text>
        <TextInput
          accessibilityLabel="Host or IP address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isPinging}
          onChangeText={setHost}
          onSubmitEditing={handlePing}
          returnKeyType="go"
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          value={host}
        />

        <Pressable
          accessibilityRole="button"
          disabled={isPinging}
          onPress={handlePing}
          style={({ pressed }) => [
            styles.primaryButton,
            { backgroundColor: colors.accent, opacity: isPinging ? 0.7 : pressed ? 0.85 : 1 },
          ]}>
          {isPinging ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>Ping host</Text>
          )}
        </Pressable>

        {latency !== null && (
          <View style={[styles.result, { backgroundColor: colors.resultBackground }]}>
            <Text style={[styles.resultLabel, { color: colors.muted }]}>Round-trip time</Text>
            <Text style={[styles.resultValue, { color: colors.text }]}>{latency} ms</Text>
          </View>
        )}
        {pingError !== null && <Text style={styles.error}>{pingError}</Text>}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Traffic stats</Text>
        <Text style={[styles.description, { color: colors.muted }]}>
          Read the device network totals and the speed measured over one second.
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={isLoadingTraffic}
          onPress={handleGetTrafficStats}
          style={({ pressed }) => [
            styles.secondaryButton,
            { borderColor: colors.accent, opacity: isLoadingTraffic ? 0.7 : pressed ? 0.7 : 1 },
          ]}>
          {isLoadingTraffic ? (
            <ActivityIndicator color={colors.accent} />
          ) : (
            <Text style={[styles.secondaryButtonText, { color: colors.accent }]}>Get traffic stats</Text>
          )}
        </Pressable>
        {trafficStats && (
          <View style={styles.stats}>
            <Stat label="Received speed" value={trafficStats.receivedNetworkSpeed} colors={colors} />
            <Stat label="Sent speed" value={trafficStats.sendNetworkSpeed} colors={colors} />
            <Stat label="Received total" value={trafficStats.receivedNetworkTotal} colors={colors} />
            <Stat label="Sent total" value={trafficStats.sendNetworkTotal} colors={colors} />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function Stat({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: typeof lightColors;
}) {
  return (
    <View style={styles.statRow}>
      <Text style={[styles.statLabel, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const lightColors = {
  background: '#F4F6FA',
  card: '#FFFFFF',
  text: '#172033',
  muted: '#687386',
  border: '#E0E5EE',
  accent: '#315CE8',
  resultBackground: '#EEF3FF',
};

const darkColors = {
  background: '#101522',
  card: '#1A2232',
  text: '#F4F6FB',
  muted: '#A2AEC2',
  border: '#303B50',
  accent: '#7D9BFF',
  resultBackground: '#222E49',
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 22,
    gap: 16,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: -8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: -10,
    marginBottom: 4,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 11,
    fontSize: 16,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  primaryButton: {
    alignItems: 'center',
    borderRadius: 11,
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 2,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  result: {
    borderRadius: 12,
    marginTop: 4,
    padding: 14,
  },
  resultLabel: {
    fontSize: 13,
  },
  resultValue: {
    fontSize: 25,
    fontWeight: '700',
    marginTop: 3,
  },
  error: {
    color: '#D84040',
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  secondaryButton: {
    alignItems: 'center',
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 46,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  stats: {
    gap: 10,
    marginTop: 4,
  },
  statRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statLabel: {
    fontSize: 13,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default App;
