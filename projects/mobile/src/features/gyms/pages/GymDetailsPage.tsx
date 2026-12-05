import { DataStatus } from '@/components/DataStatus';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Header, Screen } from '@/components/prototype-ui';
import { brand } from '@/constants/brand';
import { useApiData } from '@/data/api-data-context';


export default function GymDetailsPage({ id }: { id?: string }) {
    const { catalog: { gyms }, favoriteGymIds, toggleFavorite } = useApiData();
    const gym = gyms.find(item => item.id === id);
    const [tab, setTab] = useState('About');
    if (!gym) {
        return <Screen><Header title="Gym details" onBack={() => router.back()} /><DataStatus /><Text>Gym unavailable.</Text></Screen>;
    }
    const isFavorite = favoriteGymIds.includes(gym.id);
    const backToMap = () => router.replace('/member/discover');
    return <Screen><Header title="Gym details" onBack={() => router.back()} right={<Pressable accessibilityRole="button" onPress={backToMap}><Text style={styles.mapLink}>Map</Text></Pressable>} /><View style={styles.photo}><Text style={{ fontSize: 72 }}>🏋️</Text><Text style={styles.photoLabel}>Gym photo preview</Text></View>
        <View style={styles.titleRow}><Text style={styles.title}>{gym.name}</Text><Pressable accessibilityRole="button" accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'} onPress={() => { void toggleFavorite(gym.id).catch(e => Alert.alert('Unable to update favorite', e.message)); }} style={styles.favorite}><Text style={[styles.favoriteIcon, isFavorite && styles.favoriteSelected]}>{isFavorite ? '♥' : '♡'}</Text></Pressable></View><Text style={styles.meta}>{gym.type} · {gym.area}</Text><Text style={styles.rating}>★ {gym.rating} <Text style={styles.reviews}>({gym.reviews} reviews)</Text></Text>
        <View style={styles.costCard}><View><Text style={styles.costLabel}>Listing preview</Text><Text style={styles.costHint}>Prices and credit costs are not configured</Text></View><Text style={styles.costValue}>—</Text></View>
        <View style={styles.tabs}>{['About', 'Classes', 'Schedule'].map(x => <Pressable onPress={() => setTab(x)} key={x} style={[styles.tab, tab === x && styles.tabSelected]}><Text style={[styles.tabText, tab === x && { color: brand.teal }]}>{x}</Text></Pressable>)}</View>
        <Text style={styles.sectionTitle}>{tab === 'About' ? 'About this studio' : tab}</Text><Text style={styles.description}>{tab === 'About' ? gym.description : `${tab} information will appear here. Not available yet.`}</Text><Text style={styles.location}>⌖   {gym.area}  ›</Text><View style={{ paddingTop: 12, paddingBottom: 8, gap: 10 }}><Button title="Back to map" secondary onPress={backToMap} /><Button title="Browse classes" onPress={() => Alert.alert('Coming soon', 'Schedules are not connected yet.')} /></View>
    </Screen>;
}
const styles = StyleSheet.create({ mapLink: { color: brand.teal, fontSize: 13, fontWeight: '800' }, photo: { height: 220, borderRadius: 22, backgroundColor: '#DCD7E9', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }, photoLabel: { color: '#615A70', fontSize: 12, marginTop: 10 }, titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, title: { flex: 1, color: brand.ink, fontSize: 25, fontWeight: '800' }, favorite: { width: 42, height: 42, borderRadius: 21, backgroundColor: brand.tealPale, alignItems: 'center', justifyContent: 'center' }, favoriteIcon: { color: brand.teal, fontSize: 24 }, favoriteSelected: { color: '#D44968' }, meta: { color: brand.muted, marginTop: 4 }, rating: { color: '#E8A000', fontWeight: '800', marginTop: 8 }, reviews: { color: brand.muted, fontWeight: '500' }, costCard: { borderWidth: 1, borderColor: '#CBE6E3', borderRadius: 17, backgroundColor: '#F1FAF9', padding: 16, marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }, costLabel: { color: brand.ink, fontSize: 14, fontWeight: '800' }, costHint: { color: brand.muted, fontSize: 11, marginTop: 4 }, costValue: { color: brand.teal, fontSize: 15, fontWeight: '800' }, amenities: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 20 }, amenity: { width: '23%', borderRadius: 14, backgroundColor: '#F0F8F7', paddingVertical: 12, alignItems: 'center', gap: 6 }, amenityIcon: { color: brand.teal, fontSize: 20 }, amenityName: { color: brand.ink, fontSize: 11 }, tabs: { height: 44, flexDirection: 'row', borderBottomWidth: 1, borderColor: brand.line, marginBottom: 14 }, tab: { flex: 1, alignItems: 'center', justifyContent: 'center' }, tabSelected: { borderBottomWidth: 2, borderColor: brand.teal }, tabText: { color: brand.ink, fontSize: 13, fontWeight: '600' }, sectionTitle: { color: brand.ink, fontSize: 15, fontWeight: '800', marginBottom: 6 }, description: { color: brand.ink, lineHeight: 22, fontSize: 14, minHeight: 65 }, location: { borderTopWidth: 1, borderColor: brand.line, paddingVertical: 18, marginTop: 12, color: brand.ink, fontWeight: '600' } });
