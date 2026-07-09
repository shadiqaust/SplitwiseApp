import { Feather } from "@expo/vector-icons";
import { Animated, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useRef, useState } from "react";

import { useIsOnline } from "@/lib/network";

const RECONNECTED_VISIBLE_MS = 2500;
const BANNER_HEIGHT = 80;

export function OfflineBanner() {
  const online = useIsOnline();
  const insets = useSafeAreaInsets();

  // Track whether we were offline so we know when a transition back online happens
  const wasOfflineRef = useRef(!online);
  const [showReconnected, setShowReconnected] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!online) {
      // Going offline: cancel any "back online" timer and mark we were offline
      wasOfflineRef.current = true;
      setShowReconnected(false);
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    } else if (wasOfflineRef.current) {
      // Coming back online after being offline: show the green banner briefly
      wasOfflineRef.current = false;
      setShowReconnected(true);
      hideTimerRef.current = setTimeout(() => {
        setShowReconnected(false);
        hideTimerRef.current = null;
      }, RECONNECTED_VISIBLE_MS);
    }
    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, [online]);

  const shouldShow = !online || showReconnected;
  const translateY = useRef(
    new Animated.Value(shouldShow ? 0 : -BANNER_HEIGHT)
  ).current;

  useEffect(() => {
    Animated.spring(translateY, {
      toValue: shouldShow ? 0 : -BANNER_HEIGHT,
      useNativeDriver: true,
      tension: 120,
      friction: 10,
    }).start();
  }, [shouldShow, translateY]);

  const backgroundColor = showReconnected ? "#22c55e" : "#ef4444";
  const iconName = showReconnected ? "wifi" : "wifi-off";
  const message = showReconnected ? "Back online" : "No internet connection";

  return (
    <Animated.View
      style={[
        styles.banner,
        {
          paddingTop: insets.top + 8,
          backgroundColor,
          transform: [{ translateY }],
        },
      ]}
      pointerEvents="none"
    >
      <Feather name={iconName} size={16} color="#fff" />
      <Text style={styles.text}>{message}</Text>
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
