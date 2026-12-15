/**
 * MentalHealthApp
 *
 * @format
 */

import React from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, DefaultTheme, NavigationContainer, createNavigationContainerRef, type Theme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import MoodTrackingScreen from './src/screens/MoodTrackingScreen';
import SelfHelpExercisesScreen from './src/screens/SelfHelpExercisesScreen';
import SelfHarmScreen from './src/screens/SelfHarmScreen';
import LonelinessScreen from './src/screens/LonelinessScreen';
import VulnerabilityScreen from './src/screens/VulnerabilityScreen';
import SubstanceAbuseScreen from './src/screens/SubstanceAbuseScreen';
import ConflictResolutionScreen from './src/screens/ConflictResolutionScreen';
import StressManagementScreen from './src/screens/StressManagementScreen';
import LeadershipStrategiesScreen from './src/screens/LeadershipStrategiesScreen';
import CrisisResourcesScreen from './src/screens/CrisisResourcesScreen';
import ChildSupportScreen from './src/screens/ChildSupportScreen';
import EmotionExercisesScreen from './src/screens/EmotionExercisesScreen';
import EducationalResourcesScreen from './src/screens/EducationalResourcesScreen';
import FirstAidScreen from './src/screens/FirstAidScreen';
import CPRScreen from './src/screens/CPRScreen';
import SeaRescueScreen from './src/screens/SeaRescueScreen';
import MountainSafetyScreen from './src/screens/MountainSafetyScreen';
import TrailMapScreen from './src/screens/TrailMapScreen';
import WalkSafeScreen from './src/screens/WalkSafeScreen';
import WinterCarScreen from './src/screens/WinterCarScreen';
import HomePreparednessScreen from './src/screens/HomePreparednessScreen';
import CrisisManagementScreen from './src/screens/CrisisManagementScreen';
import WorkSafetyScreen from './src/screens/WorkSafetyScreen';
import HelpSomeoneScreen from './src/screens/HelpSomeoneScreen';
import IceCardScreen from './src/screens/IceCardScreen';
import FamilyPlanScreen from './src/screens/FamilyPlanScreen';
import ParentSupportScreen from './src/screens/ParentSupportScreen';
import NaturalHazardsScreen from './src/screens/NaturalHazardsScreen';
import RoadSafetyScreen from './src/screens/RoadSafetyScreen';
import VolunteeringScreen from './src/screens/VolunteeringScreen';
import SituationScreen from './src/screens/SituationScreen';
import SafeMessageScreen from './src/screens/SafeMessageScreen';
import SafeCircleScreen from './src/screens/SafeCircleScreen';
import HomeFireScreen from './src/screens/HomeFireScreen';
import WarningSignalsScreen from './src/screens/WarningSignalsScreen';
import ShelterScreen from './src/screens/ShelterScreen';
import TotalDefenceScreen from './src/screens/TotalDefenceScreen';
import SourceCriticismScreen from './src/screens/SourceCriticismScreen';
import ReportDeviationScreen from './src/screens/ReportDeviationScreen';
import IceSafetyScreen from './src/screens/IceSafetyScreen';
import RightOfAccessScreen from './src/screens/RightOfAccessScreen';
import LostScreen from './src/screens/LostScreen';
import ScamsScreen from './src/screens/ScamsScreen';
import WaterCrisisScreen from './src/screens/WaterCrisisScreen';
import WaterSiteScreen from './src/screens/WaterSiteScreen';
import DomesticViolenceScreen from './src/screens/DomesticViolenceScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import MentalHealthScreen from './src/screens/MentalHealthScreen';
import WhistleblowerScreen from './src/screens/WhistleblowerScreen';
import PrivacyPolicyScreen from './src/screens/PrivacyPolicyScreen';
import UpgradeScreen from './src/screens/UpgradeScreen';
import { EntitlementProvider } from './src/access/EntitlementContext';
import { INNER_GATED, MODULE_TIER, type Route } from './src/access/tiers';
import { withTier } from './src/components/RequireTier';
import AlarmCenterScreen from './src/alarm/screens/AlarmCenterScreen';
import AlarmScreen from './src/alarm/screens/AlarmScreen';
import AlarmBuildingScreen from './src/alarm/screens/AlarmBuildingScreen';
import HiddenEntryTitle from './src/alarm/HiddenEntry';
import { DemoHeaderBadge } from './src/alarm/DemoBadge';
import { useAlarmLinking } from './src/alarm/linking';
import { useReminders } from './src/reminders/linking';
import type { RootStackParamList } from './src/navigation/types';
import { fonts, type Colors } from './src/theme';
import { toneFor } from './src/screenTone';
import { ThemeProvider, useTheme } from './src/ThemeContext';

const Stack = createStackNavigator<RootStackParamList>();

// Nivåspärr där skärmen registreras (MODULE_TIER i src/access/tiers.ts). Gratisskärmar och skärmar
// som spärras inne i skärmen (INNER_GATED) lämnas orörda. Skapas en gång, inte vid varje rendering.
function gated<P extends object>(route: Route, Screen: React.ComponentType<P>, feature?: string): React.ComponentType<P> {
  return MODULE_TIER[route] === 'free' || INNER_GATED.includes(route) ? Screen : withTier(Screen, route, feature);
}
// Premium sedan 2026-12-15 (tier-split). feature ger rubriken "Familjens krisplan ingår i Premium" osv.
const FamilyPlan = gated('Family Plan', FamilyPlanScreen, 'familjens krisplan');
const StressManagement = gated('Stress Management', StressManagementScreen, 'hantera stress');
const Volunteering = gated('Volunteering', VolunteeringScreen, 'hitta din roll');
const TotalDefence = gated('Total Defence', TotalDefenceScreen, 'totalförsvarsplikt');
const SourceCriticism = gated('Source Criticism', SourceCriticismScreen, 'källkritik');
const RightOfAccess = gated('Right Of Access', RightOfAccessScreen, 'allemansrätten');
const Scams = gated('Scams', ScamsScreen, 'råden om bedrägerier');
const MoodTracking = gated('Mood Tracking', MoodTrackingScreen);
const ConflictResolution = gated('Conflict Resolution', ConflictResolutionScreen);
const LeadershipStrategies = gated('Leadership Strategies', LeadershipStrategiesScreen);
const TrailMap = gated('Trail Map', TrailMapScreen);
const WorkSafety = gated('Work Safety', WorkSafetyScreen);
const SafeCircle = gated('Safe Circle', SafeCircleScreen);
const AlarmCenter = gated('Alarm Center', AlarmCenterScreen);
const AlarmBuilding = gated('Alarm Building', AlarmBuildingScreen);
const AlarmDemo = gated('Alarm Demo', AlarmScreen);
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

// Rubrikraden följer skärmens stil (src/screenTone.ts, REDO_TEMA.md avsnitt 5):
// skarp = Barlow Condensed med versaler, mjuk = Barlow Condensed utan versaler, neutral = systemtypsnittet.
const headerTitleStyle = (colors: Colors, route: Route) => {
  const tone = toneFor(route);
  if (tone === 'sharp') return { color: colors.text, fontFamily: fonts.heading, fontSize: 22, textTransform: 'uppercase' as const, letterSpacing: 0.5 };
  if (tone === 'soft') return { color: colors.text, fontFamily: fonts.headingSoft, fontSize: 23 };
  return { color: colors.text, fontWeight: '700' as const };
};

// Undersidor visar en lugn rubrikrad med tillbaka-knapp, i temats färger.
const subScreenOptions =
  (colors: Colors) =>
  ({ route }: { route: { name: string } }) => ({
    headerShown: true,
    headerStyle: { backgroundColor: colors.background, elevation: 0, shadowOpacity: 0 },
    headerTintColor: colors.primary,
    headerTitleStyle: headerTitleStyle(colors, route.name as Route),
    headerBackTitle: 'Tillbaka',
  });

/** React Navigations tema byggt från appens färger. */
const navigationTheme = (colors: Colors): Theme => {
  const base = colors.scheme === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.border,
      notification: colors.danger,
    },
  };
};

// Dold väg till larmmodulens demo: håll inne rubriken i Inställningar i 2 sekunder.
function SettingsTitle() {
  return <HiddenEntryTitle title="Inställningar" onOpen={() => navigationRef.navigate('Alarm Center')} />;
}

function RootNavigator() {
  const { initializing } = useAuth();
  const { colors } = useTheme();
  // Larmmodulen (DEMO): ett tryck på larmnotisen öppnar larmskärmen.
  useAlarmLinking(navigationRef, !initializing);
  useReminders(navigationRef, !initializing);

  // Vänta tills Firebase har läst in en eventuell sparad inloggning.
  if (initializing) {
    return (
      <View style={[styles.splash, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Appen är öppen för alla – inloggning behövs bara för det som sparas,
  // och öppnas då som en egen skärm (se RequireAuth).
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: false, cardStyle: { backgroundColor: colors.background } }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Group screenOptions={subScreenOptions(colors)}>
            <Stack.Screen name="Mental Health" component={MentalHealthScreen} options={{ title: 'Psykisk ohälsa' }} />
            <Stack.Screen name="Mood Tracking" component={MoodTracking} options={{ title: 'Humördagbok' }} />
            <Stack.Screen name="Self-Help Exercises" component={SelfHelpExercisesScreen} options={{ title: 'Självhjälp' }} />
            <Stack.Screen name="Self-Harm" component={SelfHarmScreen} options={{ title: 'Stöd vid självskada' }} />
            <Stack.Screen name="Loneliness" component={LonelinessScreen} options={{ title: 'Ensamhet' }} />
            <Stack.Screen name="Vulnerability" component={VulnerabilityScreen} options={{ title: 'Krisstöd' }} />
            <Stack.Screen name="Substance Abuse" component={SubstanceAbuseScreen} options={{ title: 'Alkohol & droger' }} />
            <Stack.Screen name="Conflict Resolution" component={ConflictResolution} options={{ title: 'Hantera konflikter' }} />
            <Stack.Screen name="Stress Management" component={StressManagement} options={{ title: 'Hantera stress' }} />
            <Stack.Screen name="Leadership Strategies" component={LeadershipStrategies} options={{ title: 'Hållbart ledarskap' }} />
            <Stack.Screen name="Crisis Resources" component={CrisisResourcesScreen} options={{ title: 'Akut hjälp' }} />
            <Stack.Screen name="Child Support" component={ChildSupportScreen} options={{ title: 'För barn och unga' }} />
            <Stack.Screen name="Emotion Exercises" component={EmotionExercisesScreen} options={{ title: 'Känsloövningar' }} />
            <Stack.Screen name="Educational Resources" component={EducationalResourcesScreen} options={{ title: 'Lär dig mer' }} />
            <Stack.Screen name="First Aid" component={FirstAidScreen} options={{ title: 'Första hjälpen' }} />
            <Stack.Screen name="CPR" component={CPRScreen} options={{ title: 'HLR' }} />
            <Stack.Screen name="Help Someone" component={HelpSomeoneScreen} options={{ title: 'Hjälp någon annan' }} />
            <Stack.Screen name="ICE Card" component={IceCardScreen} options={{ title: 'Nödkort' }} />
            <Stack.Screen name="Family Plan" component={FamilyPlan} options={{ title: 'Familjens krisplan' }} />
            <Stack.Screen name="Parent Support" component={ParentSupportScreen} options={{ title: 'Barn i kris – för vuxna' }} />
            <Stack.Screen name="Natural Hazards" component={NaturalHazardsScreen} options={{ title: 'Väder och natur' }} />
            <Stack.Screen name="Road Safety" component={RoadSafetyScreen} options={{ title: 'På vägen' }} />
            <Stack.Screen name="Situation" component={SituationScreen} options={{ title: 'Lägesbild' }} />
            <Stack.Screen name="Safe Message" component={SafeMessageScreen} options={{ title: 'Jag är i säkerhet' }} />
            <Stack.Screen name="Safe Circle" component={SafeCircle} options={{ title: 'Min trygga krets' }} />
            <Stack.Screen name="Home Fire" component={HomeFireScreen} options={{ title: 'Brand i hemmet' }} />
            <Stack.Screen name="Warning Signals" component={WarningSignalsScreen} options={{ title: 'VMA och Hesa Fredrik' }} />
            <Stack.Screen name="Shelter" component={ShelterScreen} options={{ title: 'Skyddsrum och stanna inne' }} />
            <Stack.Screen name="Total Defence" component={TotalDefence} options={{ title: 'Totalförsvarsplikt' }} />
            <Stack.Screen name="Source Criticism" component={SourceCriticism} options={{ title: 'Källkritik' }} />
            <Stack.Screen name="Report Deviation" component={ReportDeviationScreen} options={{ title: 'Rapportera det som avviker' }} />
            <Stack.Screen name="Ice Safety" component={IceSafetyScreen} options={{ title: 'Isvett' }} />
            <Stack.Screen name="Right Of Access" component={RightOfAccess} options={{ title: 'Allemansrätten' }} />
            <Stack.Screen name="Lost" component={LostScreen} options={{ title: 'Gå vilse' }} />
            <Stack.Screen name="Scams" component={Scams} options={{ title: 'Bedrägerier' }} />
            <Stack.Screen name="Domestic Violence" component={DomesticViolenceScreen} options={{ title: 'Våld i nära relationer' }} />
            <Stack.Screen name="Volunteering" component={Volunteering} options={{ title: 'Hitta din roll' }} />
            <Stack.Screen name="Sea Rescue" component={SeaRescueScreen} options={{ title: 'Sjöräddning' }} />
            <Stack.Screen name="Mountain Safety" component={MountainSafetyScreen} options={{ title: 'Fjällsäkerhet' }} />
            <Stack.Screen name="Trail Map" component={TrailMap} options={{ title: 'Fjällkarta' }} />
            <Stack.Screen name="Walk Safe" component={WalkSafeScreen} options={{ title: 'Håll mig i handen' }} />
            <Stack.Screen name="Winter Car" component={WinterCarScreen} options={{ title: 'Bilen på vintern' }} />
            <Stack.Screen name="Home Preparedness" component={HomePreparednessScreen} options={{ title: 'Hemberedskap' }} />
            <Stack.Screen name="Water Crisis" component={WaterCrisisScreen} options={{ title: 'Vatten i kris' }} />
            <Stack.Screen name="Water Site" component={WaterSiteScreen} options={{ title: 'Vattenplats' }} />
            <Stack.Screen name="Crisis Management" component={CrisisManagementScreen} options={{ title: 'Krishantering' }} />
            <Stack.Screen name="Work Safety" component={WorkSafety} options={{ title: 'Före och efter arbetet' }} />
            <Stack.Screen name="Whistleblower" component={WhistleblowerScreen} options={{ title: 'Visselblåsning' }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Inställningar', headerTitle: SettingsTitle }} />
            <Stack.Screen name="Alarm Center" component={AlarmCenter} options={{ title: 'Bevakningscentral', headerRight: DemoHeaderBadge }} />
            <Stack.Screen name="Alarm Building" component={AlarmBuilding} options={{ title: 'Lägesbild', headerRight: DemoHeaderBadge }} />
            <Stack.Screen name="Privacy Policy" component={PrivacyPolicyScreen} options={{ title: 'Integritetspolicy' }} />
            <Stack.Screen name="Upgrade" component={UpgradeScreen} options={{ title: 'Nivåer' }} />
      </Stack.Group>
      <Stack.Screen name="Login" component={LoginScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Alarm Demo" component={AlarmDemo} options={{ gestureEnabled: false }} />
    </Stack.Navigator>
  );
}

function ThemedApp() {
  const { colors } = useTheme();
  const navTheme = React.useMemo(() => navigationTheme(colors), [colors]);
  return (
    <>
      {/* Mörka ikoner i ljust tema, ljusa i mörkt. */}
      <StatusBar barStyle={colors.scheme === 'dark' ? 'light-content' : 'dark-content'} />
      <AuthProvider>
        <EntitlementProvider>
          <NavigationContainer ref={navigationRef} theme={navTheme}>
            <RootNavigator />
          </NavigationContainer>
        </EntitlementProvider>
      </AuthProvider>
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ThemedApp />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
