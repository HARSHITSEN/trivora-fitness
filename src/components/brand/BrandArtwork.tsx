import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, Rect, RadialGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/core/theme';

export type ArtworkVariant = 'signature' | 'journey' | 'track' | 'gym';

export type BrandArtworkProps = {
  variant: ArtworkVariant;
  /**
   * Licensed fitness photography. When provided it replaces the vector art and
   * gets a brand gradient scrim so headlines stay legible.
   */
  image?: ImageSource;
  style?: StyleProp<ViewStyle>;
};

function GridLines({ color }: { color: string }) {
  return (
    <G opacity={0.5}>
      {Array.from({ length: 7 }).map((_, i) => (
        <Line key={`v${i}`} x1={i * 60} y1={0} x2={i * 60} y2={400} stroke={color} strokeWidth={1} />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <Line key={`h${i}`} x1={0} y1={i * 60} x2={360} y2={i * 60} stroke={color} strokeWidth={1} />
      ))}
    </G>
  );
}

function Signature({ primary, soft, line }: Palette) {
  const r = 120;
  const c = 2 * Math.PI * r;
  return (
    <G>
      <Circle cx={250} cy={150} r={170} stroke={line} strokeWidth={1} fill="none" />
      <Circle cx={250} cy={150} r={r} stroke={soft} strokeWidth={22} fill="none" />
      <Circle
        cx={250}
        cy={150}
        r={r}
        stroke={primary}
        strokeWidth={22}
        strokeLinecap="round"
        strokeDasharray={`${c * 0.72} ${c}`}
        fill="none"
        transform="rotate(-90 250 150)"
      />
      <Circle cx={250} cy={150} r={70} stroke={line} strokeWidth={1} fill="none" />
      <Path d="M-20 360 L180 160" stroke={primary} strokeWidth={3} opacity={0.6} />
      <Path d="M-20 400 L200 180" stroke={line} strokeWidth={1} />
    </G>
  );
}

function Journey({ primary, soft, line }: Palette) {
  const pts: [number, number][] = [
    [30, 300],
    [110, 250],
    [170, 270],
    [240, 170],
    [320, 90],
  ];
  const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  return (
    <G>
      <Path d={`${d} L320 400 L30 400 Z`} fill={soft} />
      <Path d={d} stroke={primary} strokeWidth={4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 12 : 6} fill={i === pts.length - 1 ? primary : line} stroke={primary} strokeWidth={i === pts.length - 1 ? 0 : 2} />
      ))}
      <Circle cx={320} cy={90} r={28} stroke={primary} strokeWidth={1.5} fill="none" opacity={0.5} />
    </G>
  );
}

function Track({ primary, soft, line }: Palette) {
  const heights = [70, 110, 90, 150, 130, 200, 250];
  return (
    <G>
      {heights.map((h, i) => (
        <Rect key={i} x={28 + i * 46} y={330 - h} width={26} height={h} rx={6} fill={i === heights.length - 1 ? primary : i % 2 ? soft : line} />
      ))}
      <Line x1={10} y1={340} x2={350} y2={340} stroke={line} strokeWidth={1.5} />
      <Circle cx={315} cy={50} r={10} fill={primary} />
      <Path d="M41 240 L87 200 L133 215 L179 160 L225 175 L271 120 L315 50" stroke={primary} strokeWidth={2} strokeDasharray="6 8" fill="none" />
    </G>
  );
}

function Gym({ primary, soft, line }: Palette) {
  const cells = [
    [0, 0], [1, 0], [2, 0], [4, 0], [0, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [4, 2],
    [1, 3], [3, 3], [4, 3], [0, 4], [2, 4], [3, 4],
  ];
  return (
    <G>
      <Rect x={70} y={60} width={220} height={270} rx={22} fill={soft} stroke={line} strokeWidth={1.5} />
      <G transform="translate(110 100)">
        {cells.map(([x, y], i) => (
          <Rect key={i} x={x * 28} y={y * 28} width={24} height={24} rx={5} fill={i % 5 === 0 ? primary : line} />
        ))}
      </G>
      <Path d="M100 270 h60" stroke={primary} strokeWidth={6} strokeLinecap="round" />
      <Path d="M100 292 h110" stroke={line} strokeWidth={6} strokeLinecap="round" />
      {[[50, 40], [310, 40], [50, 350], [310, 350]].map(([x, y], i) => (
        <Path
          key={i}
          d={`M${x} ${y + (y < 200 ? 24 : -24)} V${y} H${x + (x < 200 ? 24 : -24)}`}
          stroke={primary}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </G>
  );
}

type Palette = { primary: string; soft: string; line: string };

const variants: Record<ArtworkVariant, (p: Palette) => React.JSX.Element> = {
  signature: Signature,
  journey: Journey,
  track: Track,
  gym: Gym,
};

/**
 * Vector brand illustrations used on the welcome and onboarding screens until
 * licensed photography is supplied via the `image` prop.
 */
export function BrandArtwork({ variant, image, style }: BrandArtworkProps) {
  const { colors } = useTheme();

  if (image) {
    return (
      <View style={[styles.fill, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        <LinearGradient colors={['transparent', colors.background]} locations={[0.35, 1]} style={StyleSheet.absoluteFill} />
      </View>
    );
  }

  const Art = variants[variant];
  return (
    <View style={[styles.fill, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 360 400" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <RadialGradient id="glow" cx="70%" cy="35%" r="60%">
            <Stop offset="0" stopColor={colors.primary} stopOpacity={0.16} />
            <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={360} height={400} fill="url(#glow)" />
        <GridLines color={colors.border} />
        <Art primary={colors.primary} soft={colors.primarySoft} line={colors.borderStrong} />
      </Svg>
      <LinearGradient colors={['transparent', colors.background]} locations={[0.6, 1]} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { overflow: 'hidden' } });
