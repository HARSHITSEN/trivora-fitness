import { useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/core/theme';

import { nearestIndex, niceDomain } from './scale';

export type LinePoint = { label: string; value: number };

export type LineChartProps = {
  data: LinePoint[];
  /** Formats values for ticks, the latest-value label and the tooltip. */
  format: (n: number) => string;
  height?: number;
  /** Screen-reader summary of what the chart shows. */
  accessibilityLabel: string;
};

const AXIS_W = 40;
const PAD_TOP = 28;
const PAD_BOTTOM = 24;

/**
 * Single-series line chart: 2px line, 8px markers, recessive grid, the latest
 * value labelled directly. Touch and drag (or hover on web) to inspect a point.
 */
export function LineChart({ data, format, height = 200, accessibilityLabel }: LineChartProps) {
  const { colors, spacing, radii } = useTheme();
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const { min, max, ticks } = niceDomain(data.map((d) => d.value));
  const plotW = Math.max(0, width - AXIS_W - spacing.xs);
  const plotH = height - PAD_TOP - PAD_BOTTOM;
  const x = (i: number) => AXIS_W + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  const y = (v: number) => PAD_TOP + (1 - (v - min) / (max - min)) * plotH;
  const xs = data.map((_, i) => x(i));
  const path = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  const last = data.length - 1;
  const shown = active ?? last;

  const pick = (locationX: number) => setActive(nearestIndex(xs, locationX));

  return (
    <View
      onLayout={onLayout}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={{ height }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(e) => pick(e.nativeEvent.locationX)}
      onResponderMove={(e) => pick(e.nativeEvent.locationX)}
      onResponderRelease={() => setActive(null)}
      onResponderTerminate={() => setActive(null)}
      // Web: hover to inspect.
      {...({ onMouseMove: (e: { nativeEvent: { offsetX: number } }) => pick(e.nativeEvent.offsetX), onMouseLeave: () => setActive(null) } as object)}>
      {width > 0 && data.length > 0 ? (
        <>
          <Svg width={width} height={height} pointerEvents="none">
            {ticks.map((t) => (
              <Line key={t} x1={AXIS_W} x2={width} y1={y(t)} y2={y(t)} stroke={colors.border} strokeWidth={1} />
            ))}
            {active !== null ? <Line x1={x(active)} x2={x(active)} y1={PAD_TOP - 8} y2={PAD_TOP + plotH} stroke={colors.borderStrong} strokeWidth={1} /> : null}
            <Path d={path} stroke={colors.textAccent} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            {data.map((d, i) => (
              <Circle
                key={`${d.label}-${i}`}
                cx={x(i)}
                cy={y(d.value)}
                r={i === shown ? 5.5 : 4}
                fill={i === shown ? colors.textAccent : colors.card}
                stroke={i === shown ? colors.card : colors.textAccent}
                strokeWidth={2}
              />
            ))}
          </Svg>
          {ticks.map((t) => (
            <Text key={t} variant="caption" tone="muted" style={{ position: 'absolute', left: 0, width: AXIS_W - spacing.xs, top: y(t) - 9, fontSize: 11, textAlign: 'right' }}>
              {format(t)}
            </Text>
          ))}
          <Text variant="caption" tone="muted" style={{ position: 'absolute', left: AXIS_W, bottom: 0, fontSize: 11 }}>
            {data[0].label}
          </Text>
          {last > 0 ? (
            <Text variant="caption" tone="muted" style={{ position: 'absolute', right: 0, bottom: 0, fontSize: 11 }}>
              {data[last].label}
            </Text>
          ) : null}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: Math.min(Math.max(AXIS_W, x(shown) - 60), width - 120),
              width: 120,
              alignItems: 'center',
            }}>
            <View style={{ paddingHorizontal: spacing.xs, paddingVertical: 2, borderRadius: radii.xs, backgroundColor: active !== null ? colors.elevated : 'transparent' }}>
              <Text variant="caption" style={{ fontSize: 12 }} numberOfLines={1}>
                {format(data[shown].value)}
                {active !== null ? <Text variant="caption" tone="muted" style={{ fontSize: 12 }}>{` · ${data[shown].label}`}</Text> : null}
              </Text>
            </View>
          </View>
        </>
      ) : null}
    </View>
  );
}
