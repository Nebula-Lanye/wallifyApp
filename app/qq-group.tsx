import * as Clipboard from "expo-clipboard";
import { Stack, router } from "expo-router";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";

const QQ_GROUP = "788434142";

export default function QQGroupScreen() {
  const copyGroup = async () => {
    await Clipboard.setStringAsync(QQ_GROUP);
    Alert.alert("已复制", `QQ群号 ${QQ_GROUP} 已复制到剪贴板。`);
  };
  return <ScreenContainer edges={["top", "bottom", "left", "right"]}><Stack.Screen options={{ headerShown: false }} /><View style={styles.content}><View style={styles.nav}><Pressable onPress={() => router.back()} style={({ pressed }) => [styles.back, pressed && styles.pressed]} accessibilityLabel="返回"><IconSymbol name="chevron.left" size={23} color="#FFFFFF" /></Pressable><Text style={styles.navTitle}>官方 QQ 群</Text><View style={styles.navSpacer} /></View><View style={styles.card}><View style={styles.icon}><IconSymbol name="person.crop.circle.fill" size={34} color="#7D9EFF" /></View><Text style={styles.title}>加入 Wallify 官方交流群</Text><Text style={styles.description}>和其他用户交流壁纸、分享投稿，也可以接收活动通知。</Text><Text style={styles.label}>QQ群号</Text><Text selectable style={styles.number}>{QQ_GROUP}</Text><Pressable onPress={() => void copyGroup()} style={({ pressed }) => [styles.button, pressed && styles.pressed]}><IconSymbol name="doc.text" size={18} color="#FFFFFF" /><Text style={styles.buttonText}>复制群号</Text></Pressable></View></View></ScreenContainer>;
}

const styles = StyleSheet.create({ content: { flex: 1, padding: 16 }, nav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, back: { alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: 22, backgroundColor: "#171722" }, navTitle: { color: "#F6F6FB", fontSize: 17, fontWeight: "800" }, navSpacer: { width: 44 }, card: { alignItems: "center", marginTop: 32, borderRadius: 22, backgroundColor: "#171722", padding: 24 }, icon: { alignItems: "center", justifyContent: "center", width: 72, height: 72, borderRadius: 36, backgroundColor: "#7D9EFF1F" }, title: { marginTop: 18, color: "#F6F6FB", fontSize: 20, fontWeight: "800", textAlign: "center" }, description: { marginTop: 9, color: "#A6A5B5", fontSize: 13, lineHeight: 20, textAlign: "center" }, label: { marginTop: 28, color: "#A6A5B5", fontSize: 12 }, number: { marginTop: 7, color: "#F6F6FB", fontSize: 30, fontWeight: "800", letterSpacing: 2 }, button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", minHeight: 48, marginTop: 25, borderRadius: 14, backgroundColor: "#4C83FF" }, buttonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" }, pressed: { opacity: 0.74, transform: [{ scale: 0.98 }] } });
