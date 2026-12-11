import { Image } from "expo-image";
import { router } from "expo-router";
import * as Application from "expo-application";
import Constants from "expo-constants";
import { useState, type ComponentProps } from "react";
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { wallifyImageUrl } from "@/data/wallify-image";
import { useWallifyProfile, type LinkedWallifyProfile } from "@/hooks/use-wallify-profile";
import { useWallifySession } from "@/hooks/use-wallify-session";
import { trpc } from "@/lib/trpc";
import { getWallifyServiceIssue } from "@/lib/wallify-service-error";
import { WebsiteFooter } from "@/components/website-footer";

function extractProfileId(value: string) {
  const normalized = value.trim();
  const profileUrlMatch = normalized.match(/[?&]id=(\d+)/i);
  const directIdMatch = normalized.match(/^\d+$/);
  return Number(profileUrlMatch?.[1] ?? directIdMatch?.[0] ?? 0);
}

function avatarProxy(url: string, revision?: number) {
  try {
    return `${wallifyImageUrl(new URL(url).pathname)}&v=${revision ?? 0}`;
  } catch {
    return url;
  }
}

export default function SettingsScreen() {
  const [isLinkSheetVisible, setIsLinkSheetVisible] = useState(false);
  const [profileIdInput, setProfileIdInput] = useState("");
  const { profile, isLoading, saveProfile, clearProfile } = useWallifyProfile();
  const { session, isLoading: isSessionLoading, saveSession, clearSession } = useWallifySession();
  const resolveProfile = trpc.wallifyProfile.resolve.useMutation();
  const refreshSessionProfile = trpc.wallify.sessionProfile.useQuery({ sessionId: session?.sessionId ?? "00000000-0000-0000-0000-000000000000" }, { enabled: false });
  const logout = trpc.wallify.logout.useMutation();

  const handleLinkProfile = async () => {
    const profileId = extractProfileId(profileIdInput);
    if (!Number.isSafeInteger(profileId) || profileId <= 0) {
      Alert.alert("请输入有效的用户 ID", "公开资料关联只需要用户 ID，不需要密码。");
      return;
    }
    try {
      const resolved = await resolveProfile.mutateAsync({ profileId });
      await saveProfile(resolved as LinkedWallifyProfile);
      setIsLinkSheetVisible(false);
      setProfileIdInput("");
    } catch (error) {
      const issue = getWallifyServiceIssue(error);
      Alert.alert(issue?.title ?? "关联失败", issue?.description ?? (error instanceof Error ? error.message : "暂时无法读取该公开资料，请稍后再试。"));
    }
  };

  const handleRefresh = async () => {
    try {
      if (session) {
        const refreshed = await refreshSessionProfile.refetch();
        if (refreshed.data) {
          const nextProfile = refreshed.data as LinkedWallifyProfile;
          await saveSession({ sessionId: session.sessionId, profile: nextProfile });
          await saveProfile(nextProfile);
          return;
        }
      }
      if (profile) {
        const resolved = await resolveProfile.mutateAsync({ profileId: profile.profileId });
        await saveProfile(resolved as LinkedWallifyProfile);
      }
    } catch (error) {
      const issue = getWallifyServiceIssue(error);
      Alert.alert(issue?.title ?? "刷新失败", issue?.description ?? (error instanceof Error ? error.message : "请稍后再试。"));
    }
  };

  const handleSignOut = () => {
    Alert.alert("退出登录", "这只会清除本应用内的 Wallify 会话；公开资料关联会保留。", [
      { text: "取消", style: "cancel" },
      { text: "退出", style: "destructive", onPress: () => { if (session) void logout.mutateAsync({ sessionId: session.sessionId }).catch(() => undefined); void clearSession(); } },
    ]);
  };

  const handleUnlink = () => Alert.alert("解除公开资料", "这会移除当前设备显示的头像与昵称，不影响 Wallify 网站账户。", [
    { text: "取消", style: "cancel" },
    { text: "解除关联", style: "destructive", onPress: () => void clearProfile() },
  ]);

  const displayedProfile = session?.profile ?? profile;
  const loading = isLoading || isSessionLoading;
  const installedVersion = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? "1.0.0";
  const installedBuild = Application.nativeBuildVersion;
  const checkForUpdates = () => Alert.alert("检查更新", `当前安装包版本为 v${installedVersion}${installedBuild ? `（构建 ${installedBuild}）` : ""}。如有新版安装包，可下载安装后完成更新。`);

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}><Text style={styles.title}>设置</Text><Text style={styles.subtitle}>账户、资料和壁纸管理均在应用内完成。</Text></View>
        <Text style={styles.groupLabel}>账户</Text>
        {loading ? <View style={styles.loading}><ActivityIndicator color="#7EC8E3" /></View> : displayedProfile ? (
          <ProfileCard profile={displayedProfile} isNativeSignedIn={Boolean(session)} isRefreshing={resolveProfile.isPending || refreshSessionProfile.isFetching} onRefresh={() => void handleRefresh()} onEdit={() => router.push("/profile-edit" as never)} onUpload={() => session ? router.push("/upload-wallpaper" as never) : router.push("/login" as never)} onSignOut={handleSignOut} onUnlink={handleUnlink} />
        ) : <GuestCard onLogin={() => router.push("/login" as never)} onLink={() => setIsLinkSheetVisible(true)} />}
        {!displayedProfile ? null : <View style={styles.note}><IconSymbol name="lock.fill" size={16} color="#F86820" /><Text style={styles.noteText}>公开资料关联只读取用户 ID 对应的公开信息，不需要填写密码。登录仅用于上传和账户权限操作。</Text></View>}
        <Text style={styles.groupLabel}>帮助与协议</Text>
        <InfoEntry icon="doc.text" title="用户协议" description="查看 Wallify 官网当前使用条款" onPress={() => router.push("/terms" as never)} />
        <InfoEntry icon="info.circle.fill" title="关于 Wallify" description="了解社区使命、内容来源和联系方式" onPress={() => router.push("/about" as never)} />
        <InfoEntry icon="lock.fill" title="隐私政策" description="查看账号、设备和使用数据的处理说明" onPress={() => router.push("/privacy" as never)} />
        <InfoEntry icon="person.crop.circle.fill" title="官方 QQ 群" description="QQ群 788434142 · 点击进入复制群号" onPress={() => router.push("/qq-group" as never)} />
        <Text style={styles.groupLabel}>版本与更新</Text>
        <Pressable onPress={checkForUpdates} style={({ pressed }) => [styles.agreementEntry, pressed && styles.pressed]}><View style={styles.infoIcon}><IconSymbol name="arrow.clockwise" size={19} color="#F86820" /></View><View style={styles.infoCopy}><Text style={styles.infoTitle}>检查更新</Text><Text style={styles.infoText}>当前版本 v{installedVersion}{installedBuild ? ` · 构建 ${installedBuild}` : ""}</Text></View><IconSymbol name="chevron.right" size={18} color="#777686" /></Pressable>
      <WebsiteFooter /></ScrollView>
      <Modal animationType="slide" transparent visible={isLinkSheetVisible} onRequestClose={() => setIsLinkSheetVisible(false)}><View style={styles.sheetBackdrop}><View style={styles.sheet}><View style={styles.sheetHandle} /><Text style={styles.sheetTitle}>关联公开资料</Text><Text style={styles.sheetDescription}>填写 Wallify 用户 ID 即可显示公开头像、昵称、签名和统计信息，无需密码。</Text><TextInput value={profileIdInput} onChangeText={setProfileIdInput} keyboardType="number-pad" placeholder="Wallify 用户 ID" placeholderTextColor="#6D8795" style={styles.input} returnKeyType="done" onSubmitEditing={() => void handleLinkProfile()} /><Pressable onPress={() => void handleLinkProfile()} disabled={resolveProfile.isPending} style={({ pressed }) => [styles.primaryButton, (pressed || resolveProfile.isPending) && styles.pressed]}>{resolveProfile.isPending ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryText}>查询并关联</Text>}</Pressable><Pressable onPress={() => setIsLinkSheetVisible(false)} style={styles.cancelButton}><Text style={styles.cancelText}>暂不关联</Text></Pressable></View></View></Modal>
    </ScreenContainer>
  );
}

function GuestCard({ onLogin, onLink }: { onLogin: () => void; onLink: () => void }) { return <View style={styles.accountCard}><View style={styles.accountIcon}><IconSymbol name="person.crop.circle.fill" size={34} color="#F86820" /></View><Text style={styles.accountTitle}>登录或关联你的资料</Text><Text style={styles.accountDescription}>登录后可上传壁纸；只想展示公开资料时，填写用户 ID 即可。</Text><Pressable onPress={onLogin} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}><Text style={styles.primaryText}>登录</Text></Pressable><Pressable onPress={onLink} style={styles.secondaryButton}><Text style={styles.secondaryText}>仅关联公开资料</Text></Pressable></View>; }
function ProfileCard({ profile, isNativeSignedIn, isRefreshing, onRefresh, onEdit, onUpload, onSignOut, onUnlink }: { profile: LinkedWallifyProfile; isNativeSignedIn: boolean; isRefreshing: boolean; onRefresh: () => void; onEdit: () => void; onUpload: () => void; onSignOut: () => void; onUnlink: () => void }) { return <View style={styles.accountCard}><View style={styles.profileTop}><Image source={{ uri: avatarProxy(profile.avatarUrl, profile.avatarRevision) }} style={styles.avatar} contentFit="cover" /><View style={styles.profileCopy}><View style={styles.statusLine}><View style={[styles.statusDot, !isNativeSignedIn && styles.publicDot]} /><Text style={styles.statusText}>{isNativeSignedIn ? "已登录" : "已关联公开资料"}</Text></View><Text style={styles.nickname}>{profile.nickname}</Text><Text style={styles.profileMeta}>Wallify 用户 ID · {profile.profileId}</Text></View></View><View style={styles.profileStats}><Stat value={profile.uploadCount} label="公开上传" /><Stat value={profile.followingCount} label="关注" /><Stat value={profile.followerCount} label="粉丝" /><Stat value={profile.likeCount} label="获赞" /></View>{profile.level !== null || profile.experience !== null ? <View style={styles.levelLine}><Text style={styles.levelText}>{profile.level !== null ? `Lv.${profile.level} ${profile.levelTitle ?? ""}` : "等级资料"}</Text><Text style={styles.levelText}>{profile.experience !== null ? `${profile.experience}${profile.experienceToNext !== null ? ` / ${profile.experienceToNext}` : ""} 经验` : "经验未公开"}</Text></View> : null}<View style={styles.extraMeta}>{profile.gender ? <Text style={styles.extraText}>性别：{profile.gender}</Text> : null}{profile.joinedAt ? <Text style={styles.extraText}>加入时间：{profile.joinedAt}</Text> : null}</View><View style={styles.signature}><IconSymbol name="quote.opening" size={15} color="#F86820" /><Text style={styles.signatureText}>{profile.signature ?? "暂未填写公开个人签名"}</Text></View>{isNativeSignedIn ? <Pressable onPress={onEdit} style={({ pressed }) => [styles.editCardButton, pressed && styles.pressed]}><Text style={styles.editCardButtonText}>编辑个人资料</Text><IconSymbol name="chevron.right" size={18} color="#7EC8E3" /></Pressable> : null}<Pressable onPress={onUpload} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}><IconSymbol name="square.and.arrow.up" size={18} color="#FFFFFF" /><Text style={styles.primaryText}>{isNativeSignedIn ? "上传壁纸" : "登录后上传壁纸"}</Text></Pressable><View style={styles.actions}><Pressable onPress={onRefresh} disabled={isRefreshing} style={styles.secondaryButton}>{isRefreshing ? <ActivityIndicator color="#CCEEF8" /> : <Text style={styles.secondaryText}>刷新资料</Text>}</Pressable><Pressable onPress={isNativeSignedIn ? onSignOut : onUnlink} style={styles.textButton}><Text style={styles.textButtonLabel}>{isNativeSignedIn ? "退出登录" : "解除关联"}</Text></Pressable></View></View>; }
function InfoEntry({ icon, title, description, onPress }: { icon: ComponentProps<typeof IconSymbol>["name"]; title: string; description: string; onPress: () => void }) { return <Pressable onPress={onPress} style={({ pressed }) => [styles.agreementEntry, pressed && styles.pressed]}><View style={styles.infoIcon}><IconSymbol name={icon} size={19} color="#F86820" /></View><View style={styles.infoCopy}><Text style={styles.infoTitle}>{title}</Text><Text style={styles.infoText}>{description}</Text></View><IconSymbol name="chevron.right" size={18} color="#777686" /></Pressable>; }
function Stat({ value, label }: { value: number | null; label: string }) { return <View style={styles.stat}><Text style={styles.statValue}>{value ?? "—"}</Text><Text style={styles.statLabel}>{label}</Text></View>; }
const styles = StyleSheet.create({ content: { paddingBottom: 34 }, header: { paddingHorizontal: 16, paddingTop: 13, paddingBottom: 22 }, title: { color: "#FDF6EC", fontSize: 29, lineHeight: 37, fontWeight: "800" }, subtitle: { marginTop: 6, color: "#B8CAD3", fontSize: 13, lineHeight: 19 }, groupLabel: { marginLeft: 16, marginTop: 4, marginBottom: 8, color: "#B8CAD3", fontSize: 12, fontWeight: "800" }, loading: { height: 160, alignItems: "center", justifyContent: "center", marginHorizontal: 16, borderRadius: 8, backgroundColor: "#12263A" }, accountCard: { marginHorizontal: 16, marginBottom: 18, borderRadius: 8, backgroundColor: "#12263A", padding: 16 }, accountIcon: { alignItems: "center", justifyContent: "center", width: 62, height: 62, marginBottom: 14, borderRadius: 31, backgroundColor: "#F868201F" }, accountTitle: { color: "#FDF6EC", fontSize: 17, fontWeight: "800" }, accountDescription: { marginTop: 5, color: "#B8CAD3", fontSize: 12, lineHeight: 18 }, primaryButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 47, marginTop: 16, borderRadius: 8, backgroundColor: "#3E9BBF", paddingHorizontal: 16 }, primaryText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" }, secondaryButton: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 42, marginTop: 10, borderRadius: 8, backgroundColor: "#1A3450", paddingHorizontal: 12 }, secondaryText: { color: "#CCEEF8", fontSize: 13, fontWeight: "800" }, pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] }, profileTop: { flexDirection: "row", alignItems: "center" }, avatar: { width: 62, height: 62, borderRadius: 31, backgroundColor: "#1A3450" }, profileCopy: { flex: 1, marginLeft: 13 }, statusLine: { flexDirection: "row", alignItems: "center", gap: 5 }, statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#3FB27F" }, publicDot: { backgroundColor: "#F86820" }, statusText: { color: "#B8CAD3", fontSize: 11, fontWeight: "800" }, nickname: { marginTop: 4, color: "#FDF6EC", fontSize: 18, fontWeight: "800" }, profileMeta: { marginTop: 2, color: "#B8CAD3", fontSize: 12 }, profileStats: { flexDirection: "row", marginTop: 17, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#1A3450" }, stat: { flex: 1, alignItems: "center" }, statValue: { color: "#FDF6EC", fontSize: 17, fontWeight: "800" }, statLabel: { marginTop: 3, color: "#B8CAD3", fontSize: 11 }, levelLine: { flexDirection: "row", justifyContent: "space-between", marginTop: 11 }, levelText: { color: "#7EC8E3", fontSize: 12, fontWeight: "800" }, extraMeta: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 8 }, extraText: { color: "#B8CAD3", fontSize: 11 }, signature: { flexDirection: "row", gap: 7, marginTop: 13 }, signatureText: { flex: 1, color: "#B8CAD3", fontSize: 12, lineHeight: 18 }, editCardButton: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 44, marginTop: 14, paddingHorizontal: 13, borderRadius: 8, backgroundColor: "#0F2031" }, editCardButtonText: { color: "#D6E1FF", fontSize: 13, fontWeight: "800" }, actions: { flexDirection: "row", alignItems: "center", gap: 9, marginTop: 10 }, textButton: { alignItems: "center", justifyContent: "center", minHeight: 42, paddingHorizontal: 10 }, textButtonLabel: { color: "#7EC8E3", fontSize: 13, fontWeight: "800" }, note: { flexDirection: "row", gap: 9, marginHorizontal: 16, marginBottom: 14, borderRadius: 8, backgroundColor: "#12263A", padding: 14 }, noteText: { flex: 1, color: "#B8CAD3", fontSize: 12, lineHeight: 18 }, agreementEntry: { flexDirection: "row", alignItems: "center", minHeight: 82, marginHorizontal: 16, marginBottom: 20, borderRadius: 8, backgroundColor: "#12263A", padding: 14 }, infoIcon: { alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 8, backgroundColor: "#F868201F" }, infoCopy: { flex: 1, marginLeft: 12 }, infoTitle: { color: "#FDF6EC", fontSize: 14, fontWeight: "800" }, infoText: { marginTop: 4, color: "#B8CAD3", fontSize: 12, lineHeight: 17 }, sheetBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.56)" }, sheet: { borderTopLeftRadius: 27, borderTopRightRadius: 27, backgroundColor: "#12263A", paddingHorizontal: 20, paddingTop: 11, paddingBottom: 30 }, sheetHandle: { alignSelf: "center", width: 38, height: 4, marginBottom: 20, borderRadius: 2, backgroundColor: "#4A4959" }, sheetTitle: { color: "#FDF6EC", fontSize: 21, fontWeight: "800" }, sheetDescription: { marginTop: 7, color: "#B8CAD3", fontSize: 13, lineHeight: 19 }, input: { minHeight: 52, marginTop: 12, borderRadius: 8, backgroundColor: "#1A3450", color: "#FDF6EC", paddingHorizontal: 14, fontSize: 15 }, cancelButton: { alignItems: "center", justifyContent: "center", minHeight: 42, marginTop: 6 }, cancelText: { color: "#B8CAD3", fontSize: 14, fontWeight: "700" } });
