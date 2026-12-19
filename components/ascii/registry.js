// components/ascii/registry.js
// Every living painting in the gallery: the scene, its "source", and its placard.
// Scene objects are created once here so their identity is stable across renders.
import { ragScene } from './scenes'
import { forestScene } from './paint/forest'
import { marineScene } from './paint/marine'
import { seaScene } from './paint/sea'
import { masterpieceScene, portraitScene } from './paint/masterpiece'
import { FOREST_CODE, RAG_CODE } from './code'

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
  rag: {
    scene: ragScene,
    code: RAG_CODE,
    title: 'Retrieval',
    medium: 'Vectors on black, 2026',
    about: 'A question drifts through embedding space; the six nearest chunks light up with their similarity scores.',
  },
  portrait: {
    scene: portraitScene('/paintings/ascii-portrait.jpg'),
    title: 'The Engineer',
    medium: 'Text and light, 2026',
    about: 'A self-portrait in characters. Hover to scramble it.',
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
  lilies: masterpieceScene('/paintings/water-lilies.webp', { name: 'lilies.py', box: [0.1, 0.1, 0.9, 0.9], filter: 'contrast(2.1) brightness(0.95) saturate(1.5)' }),
  starry: masterpieceScene('/paintings/starry-night.webp', { name: 'starry_night.py' }),
  cafe: masterpieceScene('/paintings/night-cafe.webp', { name: 'night_cafe.py' }),
}
