import NetInfo from "@react-native-community/netinfo";

/**
 * Langganan status jaringan (SDD §5 services/network → pemicu sync). Wrapper tipis
 * agar lapisan fitur tak bergantung langsung ke NetInfo. `isInternetReachable`
 * bernilai null saat belum diketahui → dianggap online agar tak false-offline.
 */
export function subscribeNetwork(onChange: (online: boolean) => void): () => void {
  return NetInfo.addEventListener((s) =>
    onChange(s.isConnected === true && s.isInternetReachable !== false),
  );
}
