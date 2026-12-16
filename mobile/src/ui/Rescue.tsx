import { Component, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { noteError } from "../platform/diary";
import { COLORS } from "./theme";
import { Button, T } from "./ui";

/** 某個畫面出錯時，讓孩子按一下就能回到遊戲，不會整個 App 關掉或變成空白 */
export class Rescue extends Component<{ onBack(): void; children: ReactNode }, { broken: boolean }> {
  override state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  override componentDidCatch(error: unknown) {
    noteError(error);
  }

  override render() {
    if (!this.state.broken) return this.props.children;
    return (
      <View style={styles.page}>
        <T heading center size={1.4}>
          咦？剛剛跌了一跤
        </T>
        <T center>星星和進度都還在，按一下就能繼續玩。</T>
        <Button
          kind="primary"
          size={1.4}
          onPress={() => {
            this.props.onBack();
            this.setState({ broken: false });
          }}
        >
          繼續玩
        </Button>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: "center", gap: 16, padding: 28, backgroundColor: COLORS.night },
});
