// every stat in frontier. the numbers come from Stats.java, Combat.java and Perk.java: change them here when they change there.
// [name, hidden, what it does, what else raises it]. items, sets, enchantments and reforges are added from the data.
export const STATS = [
  ["Health", false, "How much damage you can take. Everyone starts with 100, which is ten hearts, so every 5 Health is half a heart.", ["Farming and Fishing skills: +0.5 a level", "Techron Level rewards", "Bestiary: +1 for every 20 tiers", "Winter Coat perk: +2 a level"]],
  ["Health Regen", true, "How fast you heal. 100 is normal. Healing is always a share of your whole bar, so with 200 Health you heal twice as many points as with 100 and fill up in the same time. This covers natural healing from food, potions, golden apples and healing enchantments. The stat is not shown in game.", ["Rejuvenate enchantment (armor): +1 for every level on every piece, up to +20"]],
  ["Defense", false, "Cuts the damage you take. You take 100 / (100 + Defense) of a hit, so 100 Defense halves it. Every vanilla armor point is 10 Defense and every point of toughness is 5.", ["Mining skill: +1 a level", "Thick Skin perk: +1.5 a level", "Any armor you wear"]],
  ["Strength", false, "Every point is 1% more damage.", ["Foraging skill: +1 a level"]],
  ["Crit Chance", false, "The chance that a hit is a critical hit.", ["Combat skill: +0.5% a level"]],
  ["Crit Damage", false, "How much more a critical hit does. Everyone starts with 50%.", ["Combat skill: +1% a level"]],
  ["Ferocity", false, "A chance for your hit to strike again. 100 is one extra strike for sure, anything over is a chance at another, five at most.", []],
  ["Speed", false, "How fast you walk. 100 is normal, 200 is twice as fast, 400 is the most.", []],
  ["Magic Find", false, "Makes rare things (5% or less) drop more often. 100 doubles the chance.", ["Enchanting skill: +0.2 a level", "Bestiary: +1 for every 20 tiers"]],
  ["Mining Speed", false, "How fast you break veins and blocks.", ["Quick Hands perk: +12 a level", "Blur perk: +20 a level", "Heart of Glory: +25 a level", "Speed Boost ability, for 15 seconds", "Vanilla pickaxes and Efficiency"]],
  ["Mining Fortune", false, "More drops from ores and veins. 100 always doubles them, 150 doubles them with a 50% chance of a third.", ["Mining skill: +4 a level", "Heavy Pockets perk: +2.5 a level", "Bottomless Pockets perk: +3 a level", "Heart of Glory: +5 a level", "Fresh Legs perk: +100 for the first 1,000 veins a day", "Vein Frenzy ability, for 15 seconds", "Fortune on a vanilla pickaxe: +15 a level"]],
  ["Pristine", false, "Each point is a 1% chance for every rough gem you mine to come out flawed.", ["Keen Eye perk: +0.1 a level"]],
  ["Farming Fortune", false, "More crops when you harvest. 100 doubles them.", ["Farming skill: +4 a level", "Your garden adds more for each crop"]],
  ["Foraging Fortune", false, "More logs when you cut a tree. 100 doubles them.", ["Foraging skill: +4 a level"]],
  ["Fishing Speed", false, "Fish bite sooner.", []],
  ["Sea Creature Chance", false, "The chance that a catch is a sea creature.", ["Fishing skill: +0.1% a level"]],
  ["Breaking Power", true, "What your pickaxe or drill is able to break. A block that needs more than you have won't break. Only the tool in your hand counts.", []],
  ["Damage", true, "The base hit of a weapon, before Strength and crits.", []],
  ["Armor", true, "Vanilla armor points on a piece. Each one is 10 Defense.", []],
];
// healing that Health Regen makes stronger
export const HEALERS = [
  ["feral_fang", "Every ferocity strike heals you a little."],
  [null, "Life Steal (weapon enchantment): every hit heals 0.5% of your health for every level."],
  [null, "Vampirism (weapon enchantment): every kill heals 1.5% of the health you're missing for every level."],
  [null, "Eating, golden apples and potions, the same as in Minecraft."],
];
