import { useCallback, useState, type ReactNode } from "react";
import {
  Modal,
  Pressable,
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Fraksi tinggi layar untuk snap: [collapsed, expanded]. */
  snapPoints?: [number, number];
  /** Header tetap (judul, dll) — ikut area drag. */
  header?: ReactNode;
  /** Footer tetap di bawah (tombol aksi) — TIDAK ikut scroll. */
  footer?: ReactNode;
  /** Lapisan full-screen di ATAS sheet (dialog konfirmasi) — center menutupi sheet. */
  overlay?: ReactNode;
  /** Konten body yang bisa di-scroll saat sheet diperluas. */
  children: ReactNode;
}

/**
 * Bottom-sheet draggable ala Dana: tarik dari MANA SAJA (header/body) untuk
 * memperbesar/mengecil/menutup. Body bisa di-scroll saat sheet penuh; gesture
 * sheet & scroll dikoordinasikan (drag-turun saat scroll di paling atas → mengecil).
 * RN Modal + RNGH + reanimated (tanpa @gorhom/bottom-sheet — lihat memory).
 */
export function AppBottomSheet({
  visible,
  onClose,
  snapPoints = [0.5, 0.95],
  header,
  footer,
  overlay,
  children,
}: Props) {
  const { height: screenH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const collapsed = Math.round(screenH * snapPoints[0]);
  const expanded = Math.round(screenH * snapPoints[1]);

  const sheetH = useSharedValue(collapsed);
  const startH = useSharedValue(collapsed);
  const scrollOffset = useSharedValue(0);
  // Native gesture untuk ScrollView body → dikoordinasikan simultan dengan pan sheet.
  const nativeScroll = Gesture.Native();
  // Scroll body hanya aktif saat sheet penuh; selain itu seluruh drag mengatur tinggi sheet.
  const [scrollOn, setScrollOn] = useState(false);

  const reset = useCallback(() => {
    sheetH.value = collapsed;
    scrollOffset.value = 0;
    setScrollOn(false);
  }, [sheetH, scrollOffset, collapsed]);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollOffset.value = e.contentOffset.y;
  });

  const pan = Gesture.Pan()
    .activeOffsetY([-8, 8])
    .onBegin(() => {
      startH.value = sheetH.value;
    })
    .onUpdate((e) => {
      // Saat belum penuh → drag atur tinggi. Saat penuh → hanya mengecil bila scroll di paling atas & tarik turun.
      const canResize = sheetH.value < expanded || (scrollOffset.value <= 0 && e.translationY > 0);
      if (canResize) {
        sheetH.value = Math.min(expanded, Math.max(120, startH.value - e.translationY));
      }
    })
    .onEnd(() => {
      if (sheetH.value < collapsed * 0.6) {
        runOnJS(onClose)();
        return;
      }
      const mid = (collapsed + expanded) / 2;
      const target = sheetH.value >= mid ? expanded : collapsed;
      sheetH.value = withTiming(target, { duration: 180 });
      runOnJS(setScrollOn)(target === expanded);
    })
    .simultaneousWithExternalGesture(nativeScroll);

  const sheetStyle = useAnimatedStyle(() => ({ height: sheetH.value }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onShow={reset}
      onRequestClose={onClose}
    >
      {/* GestureHandlerRootView WAJIB di dalam Modal: di Android konten Modal dirender di window
          native terpisah, di luar GestureHandlerRootView root, sehingga RNGH tak menerima sentuhan. */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1, paddingLeft: insets.left, paddingRight: insets.right }}
          className="justify-end"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable style={StyleSheet.absoluteFill} className="bg-black/50" onPress={onClose} />
          <GestureDetector gesture={pan}>
            <Animated.View style={sheetStyle} className="overflow-hidden rounded-t-[24px] bg-white">
              <View className="items-center pb-1 pt-2.5">
                <View className="h-1 w-10 rounded bg-border" />
              </View>
              {header}
              <GestureDetector gesture={nativeScroll}>
                <Animated.ScrollView
                  onScroll={onScroll}
                  scrollEventThrottle={16}
                  scrollEnabled={scrollOn}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  style={{ flex: 1 }}
                  contentContainerStyle={{ flexGrow: 1 }}
                >
                  {children}
                </Animated.ScrollView>
              </GestureDetector>
              {footer}
            </Animated.View>
          </GestureDetector>
          {overlay}
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}
