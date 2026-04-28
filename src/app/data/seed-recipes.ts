import type { Recipe } from '../models/recipe.model';

export const SEED_KAJJAYYA_ID = 'seed-kajjayya-001';
export const SEED_MASALA_PUR_ID = 'seed-masala-puri-001';

/** Paths under `public/` — works with GitHub Pages base href when resolved via Location */
export function buildSeedRecipes(): Recipe[] {
  const now = new Date().toISOString();
  return [
    {
      id: SEED_KAJJAYYA_ID,
      title: 'Kajjayya',
      recipeKind: 'Sweet',
      tags: ['Sweet', 'Traditional', 'Fried'],
      ingredients: [
        '2 cups rice',
        '1.75 cups of jaggery',
        '2 tablespoons roasted sesame seeds / yellu',
        '1 tablespoon roasted poppy seeds / gasgase',
        '0.5 cup of dry coconut',
        '5 cardamom (powdered)',
        '0.75 cup of water',
        'Oil for deep frying',
      ],
      steps: [
        'Pre-prep: Wash the rice and soak in water for 3 days. (Change the water every day.)',
        'On the day of the recipe, drain the rice and spread on a dry cloth to dry for 30 minutes. The rice should stay a little moist — not fully dry.',
        'Powder the rice to a chiroti rava consistency — not too coarse, not too fine. Keep covered with a moist cloth; the rice must stay moist at all times.',
        'Paaka: Add jaggery and water to a pot on medium–high heat. Bring to a boil and let it bubble.',
        'Test paaka: place a few drops in water on a plate. If it flows when tilted, cook more. If it almost solidifies and does not flow, it is ready. Work quickly from here.',
        'Lower heat to medium; add sesame, poppy, dry coconut, and cardamom. Mix well.',
        'Add rice powder slowly while stirring continuously to avoid lumps. After all is added, cook on medium for about 5 minutes. Paaka should be soft yet firm.',
        'Frying: Cool paaka 20–30 minutes until cool enough to handle. Keep oil on medium–high. Shape a lemon-sized portion, flatten, and deep-fry one at a time.',
        'When a kajjaya starts to float, you may add the next; flip to brown. When tan-brown, remove and press lightly to drain extra oil. Fry remaining one by one.',
      ],
      updatedAt: now,
      imageAsset: 'recipes/kajjayya.png',
      imageUrl: null,
      cookTimeMinutes: 120,
      servings: "~35 pieces",
      category: 'Dessert',
      reviewCount: 0,
      rating: 4.8,
      tips:
        'Getting the paaka right is the most important thing. Have everything ready — once the jaggery is at the right stage you must work fast, or the paaka can turn too hard.',
    },
    {
      id: SEED_MASALA_PUR_ID,
      title: 'Masala Puri',
      recipeKind: 'Savory / Snacks',
      tags: ['Savory', 'Snacks', 'Chaat'],
      ingredients: [
        '1 cup dried peas, soaked overnight',
        '2 medium potatoes, cubed (for pressure cooking with peas)',
        '½ tsp turmeric powder (for pressure cooking)',
        '1 cup water (or as needed for grind — see method)',
        '1 teaspoon fennel (sompu)',
        '½ teaspoon coriander seeds',
        '¼ to ½ teaspoon chilli powder',
        '¾ teaspoon jeera (cumin seeds)',
        '1 teaspoon black salt / rock salt',
        '1½ teaspoon salt',
        '1 inch ginger',
        '8–10 garlic cloves, peeled',
        '2–3 cloves (lavanga)',
        '8–10 green chillies (adjust to taste)',
        '1 medium onion, chopped (for masala paste)',
        'Handful of coriander leaves',
        'Handful of mint leaves',
        'Puris for serving; sweet chutney and sev for topping',
      ],
      steps: [
        'To grind: grind the spices and aromatics (fennel through mint) with a little water to a fine paste.',
        'Pressure-cook soaked peas with cubed potatoes, turmeric, 1 tsp salt, and 2–2½ cups water (medium–high) for 3–4 whistles until peas are very soft.',
        'Add the ground paste to the cooked peas and potatoes; mash slightly. Add water to get a pourable yet thick consistency.',
        'Simmer on medium heat 20–25 minutes, stirring occasionally.',
        'To serve: crush puris on a plate, ladle the hot masala, add sweet chutney to taste, chopped onion and coriander, and a generous sev topping.',
      ],
      updatedAt: now,
      imageAsset: 'recipes/masala_puri.png',
      imageUrl: null,
      cookTimeMinutes: 50,
      servings: '4',
      category: 'Snacks',
      reviewCount: 0,
      rating: 4.7,
      tips:
        'Set aside the finished masala for 4 to 5 hours for deeper flavour before serving, if you can.',
    },
  ];
}
