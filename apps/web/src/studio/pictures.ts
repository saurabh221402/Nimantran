import type { Scene } from '@nimantran/card-schema';
import { isPainted } from '@nimantran/card-schema';
import { thumb } from '../card/flat-art';
import { art } from '../lib/dom';

export const scenePicture = (scene: Scene): string =>
  isPainted(scene) ? `<img alt="" src="${art(scene, 'thumb')}">` : thumb(scene);
