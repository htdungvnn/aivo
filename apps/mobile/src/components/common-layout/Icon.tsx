import { Svg, Path } from "react-native-svg";

import { iconPath, type IconName } from "./icons";

export function Icon({
  name,
  size = 20,
  color = "#e2bfb0",
  filled = false,
}: {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? color : "none"}
    >
      <Path d={iconPath(name)} fill={color} />
    </Svg>
  );
}
