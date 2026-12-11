// Bilder till drönarrapporten (Rapportera det som avviker). Ritade efter SVG-filerna i
// claude-input/dronare (typer och storlek-ljus), viewBox 96 × 96, med samma koordinater.
//
// Typ och storlek: `color` ersätter currentColor. Den mörka fyllningen i originalet (#171B17) – bilens
// fönster och hjul och ringen kring frågetecknet – tar i stället kortets bakgrund från temat
// (colors.surface), så att hålen syns rätt i både ljust och mörkt tema.
// Lampor: ritas alltid på en mörk natthimmel med fasta färger (droneLight i theme.ts).
import React from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { droneLight, fonts } from '../../theme';
import { useTheme } from '../../ThemeContext';
import type { DroneLights, DroneSize, DroneType } from '../../data/droneReport';

const S = { strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };

/** En rotorarm från mitten: arm, rotorring och (valfritt) nav. */
function Rotor({ x, y, r, color, hub = true }: { x: number; y: number; r: number; color: string; hub?: boolean }) {
  return (
    <>
      <Line x1={48} y1={48} x2={x} y2={y} stroke={color} {...S} />
      <Circle cx={x} cy={y} r={r} fill="none" stroke={color} {...S} />
      {hub && <Circle cx={x} cy={y} r={2} fill={color} />}
    </>
  );
}

/** Rotorernas mittpunkter, exakt som i SVG-filerna. */
const QUAD: [number, number][] = [[69.2, 69.2], [26.8, 69.2], [26.8, 26.8], [69.2, 26.8]];
const HEXA: [number, number][] = [[48, 15], [76.6, 31.5], [76.6, 64.5], [48, 81], [19.4, 64.5], [19.4, 31.5]];
const OKTO: [number, number][] = [[48, 13], [72.7, 23.3], [83, 48], [72.7, 72.7], [48, 83], [23.3, 72.7], [13, 48], [23.3, 23.3]];

function Multi({ points, r, color }: { points: [number, number][]; r: number; color: string }) {
  return (
    <>
      {points.map(([x, y]) => (
        <Rotor key={`${x},${y}`} x={x} y={y} r={r} color={color} />
      ))}
      <Rect x={40} y={40} width={16} height={16} rx={4} fill={color} />
    </>
  );
}

// ---- Typ ---------------------------------------------------------------------------------------

function TypeShape({ type, color }: { type: DroneType; color: string }) {
  switch (type) {
    case 'quadkopter':
      return <Multi points={QUAD} r={12} color={color} />;
    case 'hexakopter':
      return <Multi points={HEXA} r={10} color={color} />;
    case 'oktokopter':
      return <Multi points={OKTO} r={8} color={color} />;
    case 'fastvinge':
      return (
        <>
          <Path d="M48 12 L48 84" stroke={color} {...S} />
          <Path d="M10 44 L48 36 L86 44 L86 50 L48 46 L10 50 Z" fill={color} />
          <Path d="M32 80 L48 76 L64 80 L64 84 L48 82 L32 84 Z" fill={color} />
          <Ellipse cx={48} cy={40} rx={5} ry={18} fill={color} />
          <Line x1={40} y1={10} x2={56} y2={10} stroke={color} {...S} />
        </>
      );
    case 'flygande-vinge':
      return <Path d="M48 16 L86 70 L64 66 L48 74 L32 66 L10 70 Z" fill={color} />;
    case 'vtol':
      return (
        <>
          <Ellipse cx={48} cy={46} rx={5} ry={28} fill={color} />
          <Path d="M8 40 L88 40 L88 47 L8 47 Z" fill={color} />
          <Path d="M34 78 L62 78 L62 83 L34 83 Z" fill={color} />
          <Line x1={26} y1={22} x2={26} y2={64} stroke={color} {...S} />
          <Line x1={70} y1={22} x2={70} y2={64} stroke={color} {...S} />
          <Circle cx={26} cy={22} r={8} fill="none" stroke={color} {...S} />
          <Circle cx={26} cy={64} r={8} fill="none" stroke={color} {...S} />
          <Circle cx={70} cy={22} r={8} fill="none" stroke={color} {...S} />
          <Circle cx={70} cy={64} r={8} fill="none" stroke={color} {...S} />
        </>
      );
    case 'helikopter':
      return (
        <>
          <Line x1={14} y1={28} x2={82} y2={28} stroke={color} {...S} />
          <Line x1={48} y1={28} x2={48} y2={38} stroke={color} {...S} />
          <Path d="M30 40 Q30 36 36 36 L56 36 Q66 36 66 48 Q66 58 56 58 L38 58 Q30 58 30 50 Z" fill={color} />
          <Path d="M64 46 L88 44" stroke={color} {...S} />
          <Line x1={88} y1={38} x2={88} y2={52} stroke={color} {...S} />
          <Line x1={34} y1={66} x2={62} y2={66} stroke={color} {...S} />
          <Line x1={40} y1={58} x2={38} y2={66} stroke={color} {...S} />
          <Line x1={54} y1={58} x2={56} y2={66} stroke={color} {...S} />
        </>
      );
    case 'ballong':
      return (
        <>
          <Ellipse cx={48} cy={34} rx={22} ry={25} fill={color} />
          <Path d="M44 59 L52 59 L50 63 L46 63 Z" fill={color} />
          <Path d="M48 63 Q44 70 48 76" fill="none" stroke={color} {...S} />
          <Rect x={42} y={76} width={12} height={9} rx={2} fill={color} />
        </>
      );
    case 'okant':
      return (
        <>
          <Circle cx={48} cy={48} r={34} fill="none" stroke={color} {...S} strokeDasharray="6 6" />
          <Path d="M38 38 Q38 26 48 26 Q58 26 58 36 Q58 44 48 48 L48 56" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
          <Circle cx={48} cy={68} r={4} fill={color} />
        </>
      );
  }
}

export function DroneTypeIcon({ type, color, size = 56 }: { type: DroneType; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" {...HIDDEN}>
      <TypeShape type={type} color={color} />
    </Svg>
  );
}

// ---- Storlek -----------------------------------------------------------------------------------

function SizeShape({ storlek, color, hole }: { storlek: DroneSize; color: string; hole: string }) {
  switch (storlek) {
    case 'smafagel':
      return (
        <G transform="translate(-36,-32) scale(1.7)">
          <Path d="M30 52 Q40 40 48 50 Q56 36 70 40 Q58 46 54 54 Q48 62 38 60 Z" fill={color} />
          <Circle cx={34} cy={52} r={5} fill={color} />
          <Path d="M28 51 L22 53 L28 55 Z" fill={color} />
        </G>
      );
    case 'mas':
      return <Path d="M8 40 Q24 30 40 44 L48 50 L56 44 Q72 30 88 40 Q72 38 60 52 L48 58 L36 52 Q24 38 8 40 Z" fill={color} />;
    case 'bil':
      return (
        <>
          <Path d="M10 60 L10 50 Q12 44 20 43 L30 42 L40 32 Q44 29 50 29 L66 29 Q72 29 76 34 L82 42 Q88 44 88 50 L88 60 Z" fill={color} />
          <Circle cx={28} cy={62} r={8} fill={hole} stroke={color} {...S} />
          <Circle cx={70} cy={62} r={8} fill={hole} stroke={color} {...S} />
          <Path d="M44 34 L50 34 L50 42 L36 42 Z M54 34 L66 34 Q69 34 71 37 L74 42 L54 42 Z" fill={hole} />
        </>
      );
    case 'okand':
      return (
        <>
          <Line x1={14} y1={48} x2={82} y2={48} stroke={color} {...S} />
          <Path d="M22 40 L14 48 L22 56 M74 40 L82 48 L74 56" fill="none" stroke={color} {...S} />
          <Circle cx={48} cy={48} r={13} fill={hole} stroke={color} {...S} />
          <SvgText x={48} y={55} textAnchor="middle" fontFamily={fonts.display} fontSize={20} fill={color}>
            ?
          </SvgText>
        </>
      );
  }
}

/**
 * Storleksbilden. Hålen (bilens fönster och hjul, ringen kring frågetecknet) får kortets bakgrund
 * från temat (colors.surface), så att de syns rätt i både ljust och mörkt tema. Ange `hole` bara om
 * ikonen ligger på en annan bakgrund än ett vanligt kort.
 */
export function DroneSizeIcon({ storlek, color, hole, size = 56 }: { storlek: DroneSize; color: string; hole?: string; size?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" {...HIDDEN}>
      <SizeShape storlek={storlek} color={color} hole={hole ?? colors.surface} />
    </Svg>
  );
}

// ---- Lampor (alltid på natthimmel) -------------------------------------------------------------------

/** Drönarramen bakom lampan, nedtonad som i SVG-filerna. */
function DimFrame() {
  const c = droneLight.frame;
  return (
    <G opacity={0.55}>
      {[[22, 22], [74, 22], [22, 74], [74, 74]].map(([x, y]) => (
        <Rotor key={`${x},${y}`} x={x} y={y} r={9} color={c} hub={false} />
      ))}
      <Rect x={41} y={41} width={14} height={14} rx={3} fill={c} />
    </G>
  );
}

/** Strålar runt en lampa: åtta korta linjer mellan radie `inner` och `outer`. */
function Rays({ cx, cy, inner, outer, color }: { cx: number; cy: number; inner: number; outer: number; color: string }) {
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        const [dx, dy] = [Math.cos(a), Math.sin(a)];
        return (
          <Line key={i} x1={cx + inner * dx} y1={cy + inner * dy} x2={cx + outer * dx} y2={cy + outer * dy} stroke={color} strokeWidth={3} strokeLinecap="round" />
        );
      })}
    </>
  );
}

function Lamp({ cx, cy, r, glow, color }: { cx: number; cy: number; r: number; glow: number; color: string }) {
  return (
    <>
      <Circle cx={cx} cy={cy} r={glow} fill={color} opacity={0.22} />
      <Circle cx={cx} cy={cy} r={r} fill={color} />
    </>
  );
}

function LightShape({ lights }: { lights: DroneLights }) {
  switch (lights) {
    case 'rott-gront':
      return (
        <>
          <Lamp cx={22} cy={22} r={9} glow={16} color={droneLight.red} />
          <Rays cx={22} cy={22} inner={19} outer={25} color={droneLight.red} />
          <Lamp cx={74} cy={22} r={9} glow={16} color={droneLight.green} />
          <Rays cx={74} cy={22} inner={19} outer={25} color={droneLight.green} />
        </>
      );
    case 'fast-vitt':
      return <Lamp cx={48} cy={48} r={11} glow={18} color={droneLight.white} />;
    case 'blinkande-vitt':
      return (
        <>
          <Lamp cx={48} cy={48} r={8} glow={15} color={droneLight.white} />
          <Rays cx={48} cy={48} inner={18} outer={24} color={droneLight.white} />
        </>
      );
    case 'inga':
      return (
        <>
          <Circle cx={48} cy={48} r={12} fill="none" stroke={droneLight.frame} {...S} />
          <Line x1={30} y1={66} x2={66} y2={30} stroke={droneLight.frame} {...S} />
        </>
      );
  }
}

export function DroneLightIcon({ lights, size = 56 }: { lights: DroneLights; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" {...HIDDEN}>
      <Rect x={0} y={0} width={96} height={96} rx={12} fill={droneLight.sky} />
      <DimFrame />
      <LightShape lights={lights} />
    </Svg>
  );
}
