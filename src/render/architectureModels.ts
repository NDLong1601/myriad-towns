import { Box3, type BufferGeometry } from 'three';
import type { BuildingDef } from '@/sim/catalog';
import { civic } from './architecture/civic';
import { coastDiorama } from './architecture/coastDiorama';
import { housing } from './architecture/housing';
import { housingLife } from './architecture/housingLife';
import { landmarks } from './architecture/landmarks';
import { Lot, type Recipe } from './architecture/lot';
import { farmDiorama } from './architecture/farmDiorama';
import { livestockDiorama } from './architecture/livestockDiorama';
import { civicNatureDiorama } from './architecture/civicNatureDiorama';
import { forestryTransitDiorama } from './architecture/forestryTransitDiorama';
import { industryDiorama } from './architecture/industryDiorama';
import { lightIndustryDiorama } from './architecture/lightIndustryDiorama';
import { miningDiorama } from './architecture/miningDiorama';
import { orchardDiorama } from './architecture/orchardDiorama';
import { sawKilnDiorama } from './architecture/sawKilnDiorama';
import { millBakeryDiorama } from './architecture/millBakeryDiorama';
import { civicTownDiorama } from './architecture/civicTownDiorama';
import { waterDiorama } from './architecture/waterDiorama';
import { civicDiorama } from './architecture/civicDiorama';
import { infraDiorama } from './architecture/infraDiorama';
import { natureDiorama } from './architecture/natureDiorama';
import { siteDetails } from './architecture/siteDetails';
import { theatreTiers } from './architecture/theatreTiers';
import { transport } from './architecture/transport';
import { weather } from './architecture/weathering';
import { workplaces } from './architecture/workplaces';

/** Civic dioramas drawn at a fixed tile scale (TILE units a tile), so bigger lots hold more. */
const TILE = 0.77;
const tiledGroups = [waterDiorama, civicDiorama, infraDiorama, natureDiorama];
const tiled = new Set(tiledGroups.flatMap((group) => Object.keys(group)));
/** Large civic lots drawn a little bigger than tile scale so their buildings fill the lot. */
const tiledZoom = new Map<string, number>([
  ['public_library', 2],
  ['grand_library', 2],
  ['royal_archive', 2],
  ['research_campus', 2.2],
  ['community_classroom', 1.6],
  ['craft_studio', 1.6],
  ['waterside_retreat', 1.8],
  ['botanical_park', 2.4],
]);

const models = new Map<string, Recipe>(
  [
    housing,
    civic,
    workplaces,
    transport,
    theatreTiers,
    farmDiorama,
    orchardDiorama,
    livestockDiorama,
    coastDiorama,
    miningDiorama,
    industryDiorama,
    forestryTransitDiorama,
    civicNatureDiorama,
    lightIndustryDiorama,
    sawKilnDiorama,
    millBakeryDiorama,
    civicTownDiorama,
    ...tiledGroups,
  ].flatMap((group) => Object.entries(group)),
);
/** Buildings that get baked contact shadows and tone variation. */
const weathered = new Set([
  ...Object.keys(theatreTiers),
  ...Object.keys(farmDiorama),
  ...Object.keys(orchardDiorama),
  ...Object.keys(livestockDiorama),
  ...Object.keys(coastDiorama),
  ...Object.keys(miningDiorama),
  ...Object.keys(industryDiorama),
  ...Object.keys(forestryTransitDiorama),
  ...Object.keys(civicNatureDiorama),
  ...Object.keys(lightIndustryDiorama),
  ...Object.keys(sawKilnDiorama),
  ...Object.keys(millBakeryDiorama),
  ...Object.keys(civicTownDiorama),
  ...tiled,
]);
/** Diorama-style recipes draw their own grounds, so the generic extras are skipped. */
const dioramas = new Set([
  ...Object.keys(farmDiorama),
  ...Object.keys(orchardDiorama),
  ...Object.keys(livestockDiorama),
  ...Object.keys(coastDiorama),
  ...Object.keys(miningDiorama),
  ...Object.keys(industryDiorama),
  ...Object.keys(forestryTransitDiorama),
  ...Object.keys(civicNatureDiorama),
  ...Object.keys(lightIndustryDiorama),
  ...Object.keys(sawKilnDiorama),
  ...Object.keys(millBakeryDiorama),
  ...Object.keys(civicTownDiorama),
  ...tiled,
]);
/**
 * Dioramas drawn in a smaller frame and scaled up to fill a larger footprint: the recipe sees a
 * lot of 2 / zoom units, so its fractional layout and world-unit props keep their proportions
 * while the finished model grows by `zoom`.
 */
const zoomed = new Map<string, number>([
  ...Object.keys(miningDiorama).map((id): [string, number] => [id, 1.5]),
  // Heavy industry should stand taller and bulkier than the houses around it.
  ...Object.keys(industryDiorama).map((id): [string, number] => [id, 2.6]),
  // Forestry, masonry, rail, air and harbour dioramas are drawn at 1x1 scale on lots twice as wide.
  ...Object.keys(forestryTransitDiorama).map((id): [string, number] => [id, 2]),
  // Schools, gardens, cabins and markets share the same x2 scale.
  ...Object.keys(civicNatureDiorama).map((id): [string, number] => [id, 2]),
  // Light industry chains: 2x2 lots drawn at x2.6 like the heavy industry.
  ...Object.keys(lightIndustryDiorama).map((id): [string, number] => [id, 2.6]),
  ...Object.keys(sawKilnDiorama).map((id): [string, number] => [id, 2.4]),
  ...Object.keys(millBakeryDiorama).map((id): [string, number] => [id, 2.0]),
  ...Object.keys(civicTownDiorama).map((id): [string, number] => [id, 2.0]),
]);
const LIFE_SCALE = 1;
const southRows = new Set(['artisan_row_south', 'terrace_residence_south']);
const box = new Box3();
const part = new Box3();

/**
 * Pulls a scaled-up model back inside its lot: props drawn near the edge in world units can poke
 * past it once zoomed. Squeezes x and z by one factor (round towers stay round) and shifts the
 * model so it sits within 0..w and 0..d; heights are untouched.
 */
function fitToLot(parts: BufferGeometry[], from: number, w: number, d: number): void {
  box.makeEmpty();
  for (let i = from; i < parts.length; i++) {
    const g = parts[i]!;
    g.computeBoundingBox();
    box.union(part.copy(g.boundingBox!));
  }
  if (box.isEmpty()) return;
  const eps = 0.0005;
  if (box.min.x >= 0 && box.min.z >= 0 && box.max.x <= w && box.max.z <= d) return;
  const s = Math.min(
    1,
    (w - eps * 2) / (box.max.x - box.min.x),
    (d - eps * 2) / (box.max.z - box.min.z),
  );
  const shift = (lo: number, hi: number, size: number): number => {
    const c = (lo + hi) / 2;
    const half = ((hi - lo) * s) / 2;
    return Math.max(eps - (c - half), 0) - Math.max(c + half - (size - eps), 0) + c;
  };
  const cx = (box.min.x + box.max.x) / 2;
  const cz = (box.min.z + box.max.z) / 2;
  const tx = shift(box.min.x, box.max.x, w);
  const tz = shift(box.min.z, box.max.z, d);
  for (let i = from; i < parts.length; i++) {
    const g = parts[i]!;
    g.translate(-cx, 0, -cz);
    g.scale(s, 1, s);
    g.translate(tx, 0, tz);
  }
}

export function architectureModel(def: BuildingDef, parts: BufferGeometry[], variant = 0): boolean {
  const recipe = models.get(def.id);
  if (!recipe) return false;
  const zoom = tiled.has(def.id)
    ? (tiledZoom.get(def.id) ?? 1 / TILE)
    : def.footprint.w >= 2
      ? (zoomed.get(def.id) ?? 1)
      : 1;
  const frame =
    zoom === 1
      ? def
      : { ...def, footprint: { w: def.footprint.w / zoom, d: def.footprint.d / zoom } };
  const lot = new Lot(parts, frame, southRows.has(def.id));
  if (def.crop) lot.stage = variant || 4;
  const from = parts.length;
  recipe(lot);
  if (zoom !== 1) {
    for (let i = from; i < parts.length; i++) parts[i]!.scale(zoom, zoom, zoom);
    fitToLot(parts, from, def.footprint.w, def.footprint.d);
  }
  if (weathered.has(def.id)) weather(parts, from, def.id);
  if (!dioramas.has(def.id)) {
    landmarks[def.id]?.(lot);
    siteDetails[def.id]?.(lot);
    if (def.category === 'housing') {
      // Life props at their natural size (kept as a knob in case they need to read larger).
      const s = LIFE_SCALE;
      const lifeFrame = { ...def, footprint: { w: def.footprint.w / s, d: def.footprint.d / s } };
      const first = parts.length;
      housingLife(new Lot(parts, lifeFrame, southRows.has(def.id)), def);
      for (let i = first; i < parts.length; i++) parts[i]!.scale(s, s, s);
    }
  }
  return true;
}
