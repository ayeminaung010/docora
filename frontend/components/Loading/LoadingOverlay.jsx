import { ActivityIndicator, Text, View } from "react-native";
import { colors } from "../../constant/theme";

const LoadingOverlay = ({ message, progress }) => (
  <View className="absolute inset-0 bg-background/80 rounded-[20px] items-center justify-center">
    <View className="bg-card rounded-[16px] border border-rule px-4 py-3.5 flex-row items-center gap-3">
      <ActivityIndicator size="small" color={colors.primary} />
      <View>
        <Text className="text-[15px] font-semibold text-ink">{message}</Text>
        {progress > 0 && (
          <View className="mt-2 flex-row items-center gap-2">
            <View className="w-32 h-1.5 bg-rule/70 rounded-full overflow-hidden">
              <View className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
            </View>
            <Text className="text-xs text-muted tabular-nums">{progress}%</Text>
          </View>
        )}
      </View>
    </View>
  </View>
);

export default LoadingOverlay;
