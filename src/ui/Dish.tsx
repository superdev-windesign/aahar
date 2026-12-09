import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';
import { Skeleton } from './kit';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { photoOf } from '../data/photos';
import type { Recipe } from '../data/recipes';

const BITS: [number, number][] = [[34, 38], [52, 30], [66, 42], [44, 48], [60, 56], [30, 56], [46, 66], [66, 68], [54, 76]];

/**
 * A dish picture: the real photo where we have one, round like a plate.
 * A pulsing grey circle shows while the photo loads; the drawn plate shows offline or if it fails.
 */
export function Dish({ recipe, size }: { recipe?: Recipe; size: number }) {
  const photo = photoOf(recipe?.id);
  const [state, setState] = useLoad(photo?.uri);
  if (!photo || state === 'fail') return <Plate recipe={recipe} size={size} />;
  return (
    <View style={{ width: size, height: size }}>
      {state === 'wait' && <Skeleton w={size} h={size} radius={size / 2} style={{ position: 'absolute' }} />}
      <Image source={{ uri: photo.uri }} cachePolicy="disk" transition={200} contentFit="cover" accessibilityIgnoresInvertColors
        onLoad={() => setState('ok')} onError={() => setState('fail')}
        style={{ position: 'absolute', inset: 0, width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(2, size / 40), borderColor: '#FFFFFF' }} />
    </View>
  );
}

/** Load state of one photo; starts again when the photo changes. */
function useLoad(uri?: string): ['wait' | 'ok' | 'fail', (s: 'ok' | 'fail') => void] {
  const [got, setGot] = useState<{ uri?: string; s: 'ok' | 'fail' }>({ s: 'ok' });
  return [got.uri === uri ? got.s : 'wait', (s) => setGot({ uri, s })];
}

/** Drawn plate standing in for a photo. */
function Plate({ recipe, size }: { recipe?: Recipe; size: number }) {
  const base = recipe?.base ?? '#E2E7DA';
  const kind = recipe?.kind;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={49} fill="#C9D1CE" />
      <Circle cx={50} cy={50} r={45} fill="#F1F3F1" />
      {kind === 'curry' && (
        <>
          <Circle cx={50} cy={50} r={38} fill={base} />
          <Path d="M24 54 C 30 34, 54 26, 70 36" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={5} strokeLinecap="round" fill="none" />
          <Rect x={36} y={44} width={13} height={13} rx={3} fill="#00000030" />
          <Rect x={55} y={51} width={12} height={12} rx={3} fill="#FFFFFF55" />
          <Circle cx={62} cy={40} r={3} fill="#3E8E41" />
          <Circle cx={32} cy={62} r={2.5} fill="#3E8E41" />
        </>
      )}
      {kind === 'grain' && (
        <>
          <Circle cx={50} cy={50} r={37} fill={base} />
          {BITS.map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={4.5} ry={1.8} fill="#00000033" transform={`rotate(${i * 37} ${x} ${y})`} />)}
          <Circle cx={56} cy={42} r={3} fill="#3E8E41" />
          <Circle cx={38} cy={60} r={3} fill="#3E8E41" />
        </>
      )}
      {kind === 'flat' && (
        <>
          <Circle cx={52} cy={48} r={38} fill={base} />
          {BITS.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3 + (i % 3)} fill="#8A5A1E" fillOpacity={0.35} />)}
        </>
      )}
      {kind === 'dry' && BITS.map(([x, y], i) => (
        <Rect key={i} x={x - 10} y={y - 5} width={20} height={11} rx={5} fill={base} fillOpacity={i % 2 ? 0.75 : 1} transform={`rotate(${i * 41} ${x} ${y})`} />
      ))}
      {kind === 'pieces' && ([[35, 38], [64, 36], [44, 66]] as const).map(([x, y]) => (
        <Circle key={x} cx={x} cy={y} r={15} fill={base} stroke="#00000030" strokeWidth={2.5} />
      ))}
    </Svg>
  );
}

/** A full-width dish photo (cover). Without a photo, the drawn plate sits centred on a soft tint. */
export function DishPhoto({ recipe, height, radius = 0 }: { recipe?: Recipe; height: number; radius?: number }) {
  const photo = photoOf(recipe?.id);
  const [state, setState] = useLoad(photo?.uri);
  const live = !!photo && state !== 'fail';
  return (
    <View style={{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: '#E3F0E6', alignItems: 'center', justifyContent: 'center' }}>
      {!live && <Plate recipe={recipe} size={Math.min(height * 0.8, 160)} />}
      {live && state === 'wait' && <Skeleton h={height} radius={0} style={{ position: 'absolute', top: 0, left: 0 }} />}
      {live && (
        <Image source={{ uri: photo.uri }} cachePolicy="disk" transition={200} contentFit="cover" accessibilityIgnoresInvertColors
          onLoad={() => setState('ok')} onError={() => setState('fail')}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      )}
    </View>
  );
}
