import { Feather } from "@expo/vector-icons";
import { Animated, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useRef } from "react";

import { useIsOnline } from "@/lib/network";

export function OfflineBanner() {
  const online = useIsOnline();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(online ? -80 : 0)).current;

  useEffect(() => {
    Animated.spring(translateY, {
      toValue: online ? -80 : 0,
      useNativeDriver: true,
      tension: 120,
      friction: 10,
    }).start();
  }, [online, translateY]);

  return (
    <Animated.View
      style={[
        styles.banner,
        { paddingTop: insets.top + 8, transform: [{ translateY }] },
      ]}
      pointerEvents="none"
    >
      <Feather name="wifi-off" size={16} color="#fff" />
      <Text style={styles.text}>No internet connection</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    backgroundColor: "#ef4444",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  text: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
});
