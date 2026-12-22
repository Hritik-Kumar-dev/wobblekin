/** Every type has its own soft ground, on the home page and in the library. */
const HUES: Record<string, number> = {
  'Hero scenes': 230, 'Section scenes': 85, 'Footer scenes': 200, People: 80, Animals: 55, Birds: 235, Bugs: 115, 'Sea life': 210, Plants: 150, Food: 40, Characters: 255, Monsters: 310, Faces: 95,
  Hands: 20, Places: 350, Vehicles: 195, 'Weather and sky': 245, Objects: 30, Scenes: 170, Marks: 105,
};
export const tint = (type: string) => `oklch(95.2% 0.036 ${HUES[type]})`;
