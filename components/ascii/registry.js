// components/ascii/registry.js
// Every living painting in the gallery: the scene, its "source", and its placard.
// Scene objects are created once here so their identity is stable across renders.
import { forestScene } from './paint/forest'
import { marineScene } from './paint/marine'
import { seaScene } from './paint/sea'
import { masterpieceScene, lilyGlyph, underdrawingGlyph, underdrawingPost } from './paint/masterpiece'
import { FOREST_CODE } from './code'

export const ARTWORKS = {
  marine: {
    scene: marineScene,
    title: 'Monsoon, Marine Drive',
    medium: 'Text and light, 2026',
    about: 'Home, at night, in the rain. The Queen’s Necklace, the city behind it and its reflection in the sea are drawn every frame from plain characters.',
  },
  lofoten: {
    scene: forestScene,
    code: FOREST_CODE,
    title: 'Blue Hour, Lofoten',
    medium: 'Code in gouache, 2026',
    about: 'A traveller walks through a winter dusk, cigarette in hand, the smoke climbing in one long thread. Move your cursor over the canvas and you become the wind: the smoke and snow bend around you.',
  },
  sea: {
    scene: seaScene,
    title: 'The Shore',
    medium: 'Moonlight and a slow tide',
    about: 'The tide comes in as you breathe in and draws back as you breathe out.',
  },
}

/** The old masters, re-drawn live in characters. Hover holds a lantern up to them. */
export const MASTERPIECES = {
  // per-painting levels: each one has a different tonal range to stretch into the glyph ramp
  geographer: masterpieceScene('/paintings/geographer.webp', { name: 'geographer.py', box: [0.05, 0, 0.95, 1], filter: 'brightness(1.45) contrast(1.2) saturate(1.1)' }),
  lilies: masterpieceScene('/paintings/water-lilies.webp', {
    name: 'lilies.py', box: [0, 0.05, 1, 0.95], filter: 'contrast(1.35) brightness(1.15) saturate(1.7)',
    // the colour carries this one: more underlay, glyphs chosen by hue (lilyGlyph)
    knobs: { underlay: 0.5, edges: 0, blackPoint: 0.08, whitePoint: 0.85, shimmer: 0.3 }, glyph: lilyGlyph,
  }),
  // Room II: the underdrawing beneath the photograph, warm monochrome like an infrared study
  self: masterpieceScene('/portrait/ketan.webp', {
    name: 'self_portrait.py', filter: 'grayscale(1) sepia(0.55) contrast(1.25) brightness(1.2)',
    // line work: graphite where the subject is dark, the wall left as blank paper
    knobs: { underlay: 0.06, bloom: 0.3, edges: 0.3, gamma: 1 }, glyph: underdrawingGlyph, post: underdrawingPost,
  }),
  starry: masterpieceScene('/paintings/starry-night.webp', { name: 'starry_night.py', filter: 'brightness(1.3) contrast(1.15) saturate(1.3)' }),
}
