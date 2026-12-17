import { useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/core/theme';

export type Bar = { key: string; label: string; value: number; a11yLabel: string };

export type BarChartProps = {
  data: Bar[];
  height?: number;
  /** Index of the bar to label by default (usually the latest). */
  highlightIndex?: number;
  accessibilityLabel: string;
};

const PAD_TOP = 22;
const PAD_BOTTOM = 22;

/** Rounded-top bar path anchored to the baseline (4px data-end radius). */
function barPath(x: number, w: number, top: number, base: number) {
  const r = Math.min(4, w / 2, base - top);
  if (base - top <= 0) return '';
  return `M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + w - r} Q${x + w},${top} ${x + w},${top + r} V${base} Z`;
}

/** Single-series column chart for small counts. Tap a bar to see its value. */
export function BarChart({ data, height = 140, highlightIndex, accessibilityLabel }: BarChartProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const maxV = Math.max(1, ...data.map((d) => d.value));
  const plotH = height - PAD_TOP - PAD_BOTTOM;
  const slot = data.length ? width / data.length : 0;
  const barW = Math.min(28, slot * 0.56);
  const base = PAD_TOP + plotH;
  const shown = active ?? highlightIndex ?? null;

  return (
    <View onLayout={onLayout} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel} style={{ height }}>
      {width > 0 ? (
        <>
          <Svg width={width} height={height} pointerEvents="none">
            <Line x1={0} x2={width} y1={base} y2={base} stroke={colors.border} strokeWidth={1} />
            {data.map((d, i) => {
              const x = i * slot + (slot - barW) / 2;
              const top = base - (d.value / maxV) * plotH;
              return <Path key={d.key} d={barPath(x, barW, top, base)} fill={colors.textAccent} opacity={shown === null || shown === i ? 1 : 0.55} />;
            })}
          </Svg>
          {data.map((d, i) => (
            <View
              key={d.key}
              accessible
              accessibilityRole="button"
              accessibilityLabel={d.a11yLabel}
              onTouchStart={() => setActive(i)}
              onTouchEnd={() => setActive(null)}
              {...({ onMouseEnter: () => setActive(i), onMouseLeave: () => setActive(null) } as object)}
              style={{ position: 'absolute', left: i * slot, width: slot, top: 0, bottom: 0, alignItems: 'center' }}>
              {shown === i ? (
                <Text variant="caption" style={{ position: 'absolute', top: Math.max(0, base - (d.value / maxV) * plotH - 20), fontSize: 12 }}>
                  {d.value}
                </Text>
              ) : null}
              <Text variant="caption" tone="muted" style={{ position: 'absolute', bottom: 0, fontSize: 11 }} numberOfLines={1}>
                {d.label}
              </Text>
            </View>
          ))}
        </>
      ) : null}
    </View>
  );
}
