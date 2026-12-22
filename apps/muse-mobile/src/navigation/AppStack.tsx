import { WorkCirclesScreen, WorkCircleScreen } from "../screens/WorkCirclesScreen";
import { WeddingNodsScreen, WeddingScreen } from "../screens/WeddingNodsScreen";
import { useWebLinks } from "../hooks/useWebLinks";
import { DiwaliPromo } from "../components/DiwaliPromo";
import { NotificationPrompt } from "../components/NotificationPrompt";
import { Platform } from "react-native";
import { AdminPremiumScreen } from "../screens/AdminPremiumScreen";
import { AdminNotificationsScreen } from "../screens/AdminNotificationsScreen";
import { RecentPremiumBuyersScreen } from "../screens/RecentPremiumBuyersScreen";
import { SignupFunnelScreen } from "../screens/SignupFunnelScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { features } from "../config/features";
import { useMatchAlerts, useMatchesSubscription, usePushRegistration } from "../hooks/useAppServices";
import { useLastActive } from "../hooks/useLastActive";
import { useLocationHeartbeat } from "../hooks/useLocationHeartbeat";
import { usePresenceSession } from "../hooks/usePresence";
import { usePaymentNotice } from "../hooks/usePaymentNotice";
import { useCcavenueReturn } from "../hooks/useCcavenueReturn";
import { useGiftReturn } from "../hooks/useGiftReturn";
import { useKraftaiReturn } from "../hooks/useKraftaiReturn";
import { CallScreen } from "../screens/CallScreen";
import { ChatMembersScreen } from "../screens/ChatMembersScreen";
import { ChatScreen } from "../screens/ChatScreen";
import { DuoScreen } from "../screens/DuoScreen";
import { EditPhotosScreen } from "../screens/EditPhotosScreen";
import { EditProfileScreen } from "../screens/EditProfileScreen";
import { LikesGalleryScreen } from "../screens/LikesGalleryScreen";
import { ProfileViewScreen } from "../screens/ProfileViewScreen";
import { ReportScreen } from "../screens/ReportScreen";
import { MyReportsScreen } from "../screens/MyReportsScreen";
import { AppearanceScreen } from "../screens/AppearanceScreen";
import { SafetyCenterScreen } from "../screens/SafetyCenterScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { PremiumScreen } from "../screens/PremiumScreen";
import { UpiReviewScreen } from "../screens/UpiReviewScreen";
import { MemberAdminScreen } from "../screens/MemberAdminScreen";
import { MemberAdminDetailScreen } from "../screens/MemberAdminDetailScreen";
import { VerificationScreen } from "../screens/VerificationScreen";
import { VibeGuideScreen } from "../screens/VibeGuideScreen";
import { MainTabs } from "./MainTabs";
import type { AppStackParamList } from "./types";

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  // Background work for a signed-in, onboarded member.
  useWebLinks();
  useMatchesSubscription();
  usePushRegistration();
  useMatchAlerts();
  useLastActive();
  usePresenceSession();
  usePaymentNotice();
  useCcavenueReturn();
  useGiftReturn();
  useKraftaiReturn();
  useLocationHeartbeat();

  return (
    <>
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={MainTabs} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen
        name="ProfileView"
        component={ProfileViewScreen}
        options={{ presentation: "modal", animation: "slide_from_bottom" }}
      />
      {Platform.OS === "web" ? <Stack.Screen name="WorkCircles" component={WorkCirclesScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="WorkCircle" component={WorkCircleScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="ExploreDiscovery" getComponent={() => require("../screens/ExploreDiscoveryScreen").ExploreDiscoveryScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="StrangerMeet" getComponent={() => require("../screens/StrangerMeetScreen").StrangerMeetScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="EventAdmin" getComponent={() => require("../screens/EventAdminScreen").EventAdminScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="EventRoom" getComponent={() => require("../screens/EventRoomScreen").EventRoomScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="WeddingNods" component={WeddingNodsScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="Wedding" component={WeddingScreen} /> : null}
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="EditPhotos" component={EditPhotosScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="SafetyCenter" component={SafetyCenterScreen} />
      <Stack.Screen name="MyReports" component={MyReportsScreen} />
      <Stack.Screen name="Verification" component={VerificationScreen} />
      <Stack.Screen name="Premium" component={PremiumScreen} />
      <Stack.Screen name="UpiReview" component={UpiReviewScreen} />
      <Stack.Screen name="MemberAdmin" component={MemberAdminScreen} />
      {Platform.OS === "web" ? <Stack.Screen name="AdminPremium" component={AdminPremiumScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="AdminNotifications" component={AdminNotificationsScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="RecentPremiumBuyers" component={RecentPremiumBuyersScreen} /> : null}
      {Platform.OS === "web" ? <Stack.Screen name="SignupFunnel" component={SignupFunnelScreen} /> : null}
      <Stack.Screen name="MemberAdminDetail" component={MemberAdminDetailScreen} />
      <Stack.Screen name="VibeGuide" component={VibeGuideScreen} />
      <Stack.Screen name="Appearance" component={AppearanceScreen} />
      <Stack.Screen name="ChatMembers" component={ChatMembersScreen} />
      <Stack.Screen name="Duo" component={DuoScreen} />
      <Stack.Screen name="LikesGallery" component={LikesGalleryScreen} options={{ animation: "fade_from_bottom" }} />
      <Stack.Screen
        name="Report"
        component={ReportScreen}
        options={{ presentation: "modal", animation: "slide_from_bottom" }}
      />
      {features.calls ? <Stack.Screen name="Call" component={CallScreen} /> : null}
    </Stack.Navigator>
    <NotificationPrompt />
    <DiwaliPromo />
    </>
  );
}
