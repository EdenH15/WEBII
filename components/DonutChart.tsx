import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

export type DonutChartItem = {
  label: string;
  count: number;
  color: string;
};

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

function donutSlicePath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startAngle: number,
  endAngle: number,
) {
  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p3 = polarToCartesian(cx, cy, rInner, endAngle);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);

  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArcFlag} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 ${largeArcFlag} 0 ${p4.x} ${p4.y}`,
    "Z",
  ].join(" ");
}

export default function DonutChart({
  data,
  size = 140,
  outerRadius = 60,
  innerRadius = 32,
  showTotal = true,
  strokeWidth = 2,
}: {
  data: DonutChartItem[];
  size?: number;
  outerRadius?: number;
  innerRadius?: number;
  showTotal?: boolean;
  strokeWidth?: number;
}) {
  const total = data.reduce((sum, item) => sum + (Number(item.count) || 0), 0);

  if (total === 0) {
    return <Text style={styles.noDataText}>No data to display</Text>;
  }

  const cx = size / 2;
  const cy = size / 2;

  // מתחילים מלמעלה (-90°)
  let angle = -Math.PI / 2;

  return (
    <View style={styles.container}>
      <View style={[styles.wrap, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          {data.map((item, idx) => {
            const count = Number(item.count) || 0;
            if (count <= 0) return null;

            const sliceAngle = (count / total) * (Math.PI * 2);
            const start = angle;
            const end = angle + sliceAngle;
            angle = end;

            const d = donutSlicePath(
              cx,
              cy,
              outerRadius,
              innerRadius,
              start,
              end,
            );

            return (
              <Path
                key={idx}
                d={d}
                fill={item.color}
                stroke="white"
                strokeWidth={strokeWidth}
              />
            );
          })}

          {/* חור פנימי */}
          <Circle cx={cx} cy={cy} r={innerRadius} fill="white" />
        </Svg>

        {showTotal && (
          <View pointerEvents="none" style={styles.centerText}>
            <Text style={styles.totalText}>{total}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  wrap: { justifyContent: "center", alignItems: "center" },
  centerText: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },
  totalText: { fontWeight: "900", fontSize: 18, color: "#333" },
  noDataText: { textAlign: "center", color: "#999", marginVertical: 10 },
});
