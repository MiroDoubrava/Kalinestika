import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import { getAnimation } from '@/animations/exercises';
import {
  DEFAULT_VIEWBOX,
  FLOOR,
  GEAR_COLORS,
  gearCenter,
  LEN,
  poseAt,
  ringCenter,
  solve,
  type Prop,
  type Skeleton,
  type Vec,
} from '@/animations/figure';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

const STROKE = 7;

function Seg({ a, b, color, width = STROKE }: { a: Vec; b: Vec; color: string; width?: number }) {
  return (
    <Line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={width} strokeLinecap="round" />
  );
}

function PropShape({ prop, color, fill, s }: { prop: Prop; color: string; fill: string; s: Skeleton }) {
  switch (prop.kind) {
    case 'ball': {
      const [cx, cy] = gearCenter(prop, s);
      return <Circle cx={cx} cy={cy} r={prop.r} fill={GEAR_COLORS[prop.tone]} />;
    }
    case 'pad': {
      const [cx, cy] = gearCenter(prop, s);
      return (
        <Rect
          x={cx - prop.w / 2}
          y={cy - prop.h / 2}
          width={prop.w}
          height={prop.h}
          rx={Math.min(prop.h / 2, 8)}
          fill={GEAR_COLORS[prop.tone]}
        />
      );
    }
    case 'ring':
      return null; // kreslí se až před tělem
    case 'bar':
      return (
        <G>
          {prop.posts && <Seg a={[prop.at[0], prop.at[1]]} b={[prop.at[0], FLOOR]} color={fill} width={4} />}
          {!prop.posts && <Seg a={[prop.at[0] - 30, prop.at[1]]} b={[prop.at[0] + 30, prop.at[1]]} color={color} width={2} />}
          <Circle cx={prop.at[0]} cy={prop.at[1]} r={4.5} fill={color} />
        </G>
      );
    case 'wall':
      return (
        <Rect
          x={prop.side === 'left' ? prop.x - 200 : prop.x}
          y={-200}
          width={200}
          height={FLOOR + 200}
          fill={fill}
        />
      );
    case 'box':
      return <Rect x={prop.x} y={prop.y} width={prop.w} height={FLOOR - prop.y} rx={3} fill={fill} />;
    case 'chair':
      return (
        <G>
          <Rect x={prop.x} y={prop.seatY} width={prop.w} height={5} rx={2} fill={color} />
          <Seg a={[prop.x + 2, prop.seatY]} b={[prop.x + 2, prop.seatY - 42]} color={color} width={4} />
          <Seg a={[prop.x + 3, prop.seatY]} b={[prop.x + 3, FLOOR]} color={color} width={3} />
          <Seg a={[prop.x + prop.w - 3, prop.seatY]} b={[prop.x + prop.w - 3, FLOOR]} color={color} width={3} />
        </G>
      );
    case 'handles':
      return (
        <G>
          <Seg a={[prop.at[0] - 12, prop.at[1]]} b={[prop.at[0] + 12, prop.at[1]]} color={color} width={4} />
          <Seg a={[prop.at[0] - 10, prop.at[1]]} b={[prop.at[0] - 14, FLOOR]} color={color} width={3} />
          <Seg a={[prop.at[0] + 10, prop.at[1]]} b={[prop.at[0] + 14, FLOOR]} color={color} width={3} />
        </G>
      );
  }
}

/** Animovaná ukázka cviku (panáček). Klepnutím se zastaví / spustí. */
export function ExerciseAnimation({ exerciseId, height = 220 }: { exerciseId: string; height?: number }) {
  const theme = useTheme();
  const anim = getAnimation(exerciseId);
  const [ms, setMs] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [focused, setFocused] = useState(true);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => reduce && setPlaying(false))
      .catch(() => {});
  }, []);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  useEffect(() => {
    if (!playing || !focused || !anim) return;
    let raf = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      if (last !== null) {
        const dt = Math.min(100, now - last);
        setMs((m) => m + dt);
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, focused, anim]);

  if (!anim) return null;

  const [vx, vy, vw, vh] = anim.viewBox ?? DEFAULT_VIEWBOX;
  const s = solve(poseAt(anim, ms));
  const body = theme.text;
  const far = theme.textSecondary;
  const propColor = theme.textSecondary;
  const propFill = theme.backgroundSelected;

  return (
    <Pressable
      onPress={() => setPlaying((p) => !p)}
      accessibilityRole="button"
      accessibilityLabel={playing ? 'Zastavit ukázku cviku' : 'Spustit ukázku cviku'}
      style={[styles.wrap, { backgroundColor: theme.backgroundElement, borderColor: theme.border, height }]}>
      <Svg width="100%" height="100%" viewBox={`${vx} ${vy} ${vw} ${vh}`} preserveAspectRatio="xMidYMid meet">
        {anim.props?.map((p, i) => <PropShape key={i} prop={p} color={propColor} fill={propFill} s={s} />)}
        {anim.floor !== false && (
          <Seg a={[vx - 50, FLOOR + STROKE / 2 + 1]} b={[vx + vw + 50, FLOOR + STROKE / 2 + 1]} color={propColor} width={2} />
        )}
        {/* vzdálenější končetiny */}
        <G opacity={0.45}>
          <Seg a={s.hip} b={s.leg2[0]} color={far} />
          <Seg a={s.leg2[0]} b={s.leg2[1]} color={far} />
          <Seg a={s.leg2[1]} b={s.foot2} color={far} width={STROKE - 1} />
          <Seg a={s.shoulder} b={s.arm2[0]} color={far} />
          <Seg a={s.arm2[0]} b={s.arm2[1]} color={far} />
        </G>
        <Seg a={s.hip} b={s.leg[0]} color={body} />
        <Seg a={s.leg[0]} b={s.leg[1]} color={body} />
        <Seg a={s.leg[1]} b={s.foot} color={body} width={STROKE - 1} />
        <Path
          d={`M ${s.hip[0]} ${s.hip[1]} Q ${s.spineCtrl[0]} ${s.spineCtrl[1]} ${s.shoulder[0]} ${s.shoulder[1]}`}
          stroke={theme.accent}
          strokeWidth={STROKE + 2}
          strokeLinecap="round"
          fill="none"
        />
        <Seg a={s.shoulder} b={s.arm[0]} color={body} />
        <Seg a={s.arm[0]} b={s.arm[1]} color={body} />
        {anim.props?.map((p, i) => {
          if (p.kind !== 'ring') return null;
          const [cx, cy] = ringCenter(s, p.r);
          return <Circle key={'ring' + i} cx={cx} cy={cy} r={p.r ?? 12} stroke={body} strokeWidth={3} fill="none" />;
        })}
        <Circle cx={s.head[0]} cy={s.head[1]} r={LEN.headR} fill={theme.accent} />
      </Svg>
      {!playing && (
        <View style={styles.paused}>
          <Ionicons name="play" size={14} color={theme.textSecondary} />
          <ThemedText type="small" themeColor="textSecondary">
            Klepni pro spuštění
          </ThemedText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    padding: 8,
  },
  paused: {
    position: 'absolute',
    right: 10,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
