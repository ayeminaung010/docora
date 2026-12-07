import { Image } from "react-native";

// Sized through style, not className: on web an Image's source dimensions override a size class.
export default function Avatar({ source, size = 48, radius = 14, className = "bg-primary-wash", ...props }) {
  return <Image source={source} style={{ width: size, height: size, borderRadius: radius }} className={className} {...props} />;
}
