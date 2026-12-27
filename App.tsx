import { useMemo, useState } from 'react';
import {
  FlatList,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import citiesData from './src/data/cities.json';

type Contact = { label: string; value: string; address: string };
type City = {
  id: string;
  name: string;
  state: string;
  group: string;
  label: string;
  scope: string;
  note: string;
  status: string;
  lookupUrl: string | null;
  agencyUrl: string | null;
  contacts: Contact[];
  inputs: string;
  provider: string;
  alias: string;
};

const CITIES = citiesData as City[];
const WEBSITE_URL =
  'https://muse.ai/s/towed-car-finder-xry78mnxqxgxjxun/YQPPLIT5qExg0bIiu1p3QRwn3545RgLlW93Ixa3r7ow';
const BLUE = '#1663c7';
const DARK = '#0d2c52';

type Tab = 'search' | 'live' | 'about';

function isPhone(value: string) {
  return /^[+()\-.\s\d]{7,}$/.test(value) && /\d{3}/.test(value);
}

function openUrl(url: string | null) {
  if (url) Linking.openURL(url).catch(() => {});
}

function CityRow({ city, onPress }: { city: City; onPress: () => void }) {
  const hasLookup = city.status === 'Public lookup' && !!city.lookupUrl;
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>
          {city.name}, {city.state}
        </Text>
        <Text style={styles.rowSub} numberOfLines={1}>
          {city.label || city.group}
        </Text>
      </View>
      <Text style={[styles.badge, hasLookup ? styles.badgeLive : styles.badgePhone]}>
        {hasLookup ? 'Online lookup' : 'Phone route'}
      </Text>
    </Pressable>
  );
}

function CityDetail({ city, onBack }: { city: City; onBack: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.detailWrap}>
      <Pressable onPress={onBack} hitSlop={12}>
        <Text style={styles.back}>‹ All cities</Text>
      </Pressable>
      <Text style={styles.detailTitle}>
        {city.name}, {city.state}
      </Text>
      {!!city.label && <Text style={styles.detailLabel}>{city.label}</Text>}
      {!!city.scope && <Text style={styles.body}>{city.scope}</Text>}

      {!!city.lookupUrl && (
        <Pressable style={styles.primaryBtn} onPress={() => openUrl(city.lookupUrl)}>
          <Text style={styles.primaryBtnText}>Check live tow status online</Text>
          {!!city.inputs && <Text style={styles.primaryBtnSub}>You will need: {city.inputs}</Text>}
        </Pressable>
      )}

      <Text style={styles.sectionHead}>Who to call</Text>
      {city.contacts.length === 0 && (
        <Text style={styles.body}>No phone number published — use the official agency page below.</Text>
      )}
      {city.contacts.map((c, i) => (
        <View key={i} style={styles.contactCard}>
          <Text style={styles.contactLabel}>{c.label}</Text>
          {!!c.value &&
            (isPhone(c.value) ? (
              <Pressable onPress={() => Linking.openURL(`tel:${c.value.replace(/[^\d+]/g, '')}`)}>
                <Text style={styles.phone}>📞 {c.value}</Text>
              </Pressable>
            ) : (
              <Text style={styles.body}>{c.value}</Text>
            ))}
          {!!c.address && <Text style={styles.muted}>{c.address}</Text>}
        </View>
      ))}

      {!!city.note && (
        <>
          <Text style={styles.sectionHead}>Good to know</Text>
          <Text style={styles.body}>{city.note}</Text>
        </>
      )}

      {!!city.agencyUrl && (
        <Pressable style={styles.secondaryBtn} onPress={() => openUrl(city.agencyUrl)}>
          <Text style={styles.secondaryBtnText}>Official agency page</Text>
        </Pressable>
      )}
      {!!city.provider && <Text style={styles.muted}>Lookup provider / agency: {city.provider}</Text>}
      <Text style={styles.muted}>
        Always confirm fees, ID, and release requirements with the agency or lot before you travel.
      </Text>
    </ScrollView>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('search');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<City | null>(null);

  const lookupCities = useMemo(
    () => CITIES.filter((c) => c.status === 'Public lookup' && c.lookupUrl),
    []
  );
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES;
    return CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.state.toLowerCase() === q ||
        c.alias.toLowerCase().includes(q)
    );
  }, [query]);

  if (selected) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <CityDetail city={selected} onBack={() => setSelected(null)} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.headerPin}>📍</Text>
        <View>
          <Text style={styles.headerTitle}>Towed Car Finder</Text>
          <Text style={styles.headerSub}>
            {CITIES.length} listings · {lookupCities.length} online lookups · Find yours.
          </Text>
        </View>
      </View>

      {tab === 'search' && (
        <View style={{ flex: 1 }}>
          <TextInput
            style={styles.search}
            placeholder="Search your city or state (e.g. Philadelphia, TX)"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
          <FlatList
            data={results}
            keyExtractor={(c) => c.id}
            renderItem={({ item }) => <CityRow city={item} onPress={() => setSelected(item)} />}
            ListEmptyComponent={
              <Text style={styles.empty}>
                No match yet. Try the nearest big city, or open the full website in the About tab.
              </Text>
            }
          />
        </View>
      )}

      {tab === 'live' && (
        <View style={{ flex: 1 }}>
          <Text style={styles.liveHead}>Check live tow status</Text>
          <Text style={styles.liveSub}>
            These cities publish an official online lookup. Tap a city, then open its lookup — you
            will usually need your license plate or VIN.
          </Text>
          <FlatList
            data={lookupCities}
            keyExtractor={(c) => c.id}
            renderItem={({ item }) => <CityRow city={item} onPress={() => setSelected(item)} />}
          />
        </View>
      )}

      {tab === 'about' && (
        <ScrollView contentContainerStyle={styles.detailWrap}>
          <Text style={styles.detailTitle}>Car gone? Start here.</Text>
          <Text style={styles.body}>
            Empty curb, no car — Towed Car Finder points you to your city’s official tow lookup or
            the right phone number to call, so you don’t guess which lot has your car.
          </Text>
          <Text style={styles.sectionHead}>Before you go to the lot</Text>
          <Text style={styles.body}>
            • Confirm the lot actually has your vehicle{'\n'}• Bring photo ID and proof of
            ownership/registration{'\n'}• Ask about tow, storage, and after-hours fees{'\n'}• Ask
            what payment methods they accept
          </Text>
          <Pressable style={styles.primaryBtn} onPress={() => openUrl(WEBSITE_URL)}>
            <Text style={styles.primaryBtnText}>Open the full website</Text>
            <Text style={styles.primaryBtnSub}>Same directory, on the web</Text>
          </Pressable>
          <Text style={styles.muted}>
            Directory data is bundled in the app and works offline; online lookups open the city’s
            official page. No account, no sign-in, no tracking.
          </Text>
        </ScrollView>
      )}

      <View style={styles.tabBar}>
        {(
          [
            ['search', '🔎 Search'],
            ['live', '🟢 Live status'],
            ['about', 'ℹ️ About'],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <Pressable key={key} style={styles.tabBtn} onPress={() => setTab(key)}>
            <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f4f8fd' },
  header: {
    backgroundColor: BLUE,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerPin: { fontSize: 34 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  headerSub: { color: '#cfe4fb', fontSize: 13, marginTop: 2 },
  search: {
    margin: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d4e3f5',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 14,
    marginBottom: 8,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e1ecf9',
  },
  rowTitle: { fontSize: 16, fontWeight: '700', color: DARK },
  rowSub: { fontSize: 13, color: '#5a718c', marginTop: 2 },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  badgeLive: { backgroundColor: '#dcf5e3', color: '#157347' },
  badgePhone: { backgroundColor: '#e8f0fb', color: BLUE },
  empty: { margin: 20, color: '#5a718c', fontSize: 15, lineHeight: 21 },
  liveHead: { fontSize: 20, fontWeight: '800', color: DARK, marginHorizontal: 16, marginTop: 16 },
  liveSub: { color: '#5a718c', marginHorizontal: 16, marginTop: 6, marginBottom: 12, lineHeight: 19 },
  detailWrap: { padding: 18, gap: 12, paddingBottom: 40 },
  back: { color: BLUE, fontSize: 16, fontWeight: '700' },
  detailTitle: { fontSize: 28, fontWeight: '800', color: DARK },
  detailLabel: { fontSize: 15, fontWeight: '600', color: BLUE },
  body: { fontSize: 15, lineHeight: 22, color: '#24384f' },
  muted: { fontSize: 13, lineHeight: 18, color: '#71869c' },
  sectionHead: { fontSize: 17, fontWeight: '800', color: DARK, marginTop: 8 },
  primaryBtn: { backgroundColor: BLUE, borderRadius: 14, padding: 16, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  primaryBtnSub: { color: '#cfe4fb', fontSize: 13, marginTop: 4 },
  secondaryBtn: {
    borderColor: BLUE,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  secondaryBtnText: { color: BLUE, fontSize: 15, fontWeight: '700' },
  contactCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1ecf9',
    padding: 14,
    gap: 4,
  },
  contactLabel: { fontSize: 14, fontWeight: '700', color: DARK },
  phone: { fontSize: 17, fontWeight: '700', color: BLUE },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#dbe7f5',
    paddingVertical: 10,
  },
  tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  tabText: { fontSize: 14, fontWeight: '600', color: '#71869c' },
  tabTextActive: { color: BLUE, fontWeight: '800' },
});
