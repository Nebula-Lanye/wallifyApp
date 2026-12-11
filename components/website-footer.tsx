import { router } from "expo-router";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { IconSymbol } from "@/components/ui/icon-symbol";

export function WebsiteFooter() {
  return (
    <View style={styles.footer}>
      <View style={styles.brandBlock}>
        <Text style={styles.brand}>Wallify壁纸站</Text>
        <Text style={styles.description}>专注于米哈游游戏壁纸分享的社区平台</Text>
      </View>
      <View style={styles.columns}>
        <View style={styles.column}>
          <Text style={styles.heading}>壁纸分类</Text>
          <Pressable onPress={() => router.push("/category/genshin" as never)}><Text style={styles.link}>原神</Text></Pressable>
          <Pressable onPress={() => router.push("/category/starrail" as never)}><Text style={styles.link}>崩坏：星穹铁道</Text></Pressable>
          <Pressable onPress={() => router.push("/category/honkai3" as never)}><Text style={styles.link}>崩坏3</Text></Pressable>
          <Pressable onPress={() => router.push("/category/zzz" as never)}><Text style={styles.link}>绝区零</Text></Pressable>
          <Pressable onPress={() => router.push("/category/endfield" as never)}><Text style={styles.link}>明日方舟：终末地</Text></Pressable>
        </View>
        <View style={styles.column}>
          <Text style={styles.heading}>帮助</Text>
          <Pressable onPress={() => router.push("/about" as never)}><Text style={styles.link}>关于我们</Text></Pressable>
          <Pressable onPress={() => router.push("/terms" as never)}><Text style={styles.link}>使用条款</Text></Pressable>
          <Pressable onPress={() => router.push("/privacy" as never)}><Text style={styles.link}>隐私政策</Text></Pressable>
          <Pressable onPress={() => void Linking.openURL("mailto:lkr2312@163.com")}><Text style={styles.link}>联系我们</Text></Pressable>
        </View>
      </View>
      <View style={styles.socialRow}>
        <Pressable onPress={() => router.push("/qq-group" as never)} style={({ pressed }) => [styles.social, pressed && styles.pressed]}><IconSymbol name="person.crop.circle.fill" size={18} color="#FDF6EC" /><Text style={styles.socialText}>QQ群</Text></Pressable>
        <Pressable onPress={() => void Linking.openURL("https://space.bilibili.com/1014853367")} style={({ pressed }) => [styles.social, pressed && styles.pressed]}><Text style={styles.socialText}>B站主页</Text></Pressable>
      </View>
      <View style={styles.bottom}><Text style={styles.copyright}>© Wallify壁纸站</Text><Text style={styles.icp}>萌ICP备20260811号</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { marginTop: 30, paddingTop: 24, paddingBottom: 18, borderTopWidth: 1, borderTopColor: "rgba(126,200,227,0.2)" },
  brandBlock: { paddingBottom: 20 },
  brand: { color: "#FDF6EC", fontSize: 17, fontWeight: "800", letterSpacing: 0.3 },
  description: { marginTop: 5, color: "#B8CAD3", fontSize: 12, lineHeight: 18 },
  columns: { flexDirection: "row", gap: 38 },
  column: { flex: 1, gap: 8 },
  heading: { marginBottom: 2, color: "#FDF6EC", fontSize: 13, fontWeight: "800" },
  link: { color: "#B8CAD3", fontSize: 12, lineHeight: 18 },
  socialRow: { flexDirection: "row", gap: 10, marginTop: 22 },
  social: { flexDirection: "row", alignItems: "center", gap: 7, minHeight: 36, borderRadius: 8, backgroundColor: "#12263A", paddingHorizontal: 12 },
  socialText: { color: "#FDF6EC", fontSize: 12, fontWeight: "700" },
  pressed: { opacity: 0.7 },
  bottom: { flexDirection: "row", justifyContent: "space-between", marginTop: 22, paddingTop: 14, borderTopWidth: 1, borderTopColor: "#1A3450" },
  copyright: { color: "#6D8795", fontSize: 11 },
  icp: { color: "#6D8795", fontSize: 11 },
});
