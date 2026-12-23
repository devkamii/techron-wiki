// how to run a reactor. the same steps as the guide on the reactor's own screen (ReactorGuide.java), with the why.
const of = s => s.split(" ").map(x => "techron_nuclear:" + x);
export const RUN = [
  ["Start it", "start", "Do this every time, also after a shutdown.", [
    ["Load the fuel", "Click a fuel column with a rod, or shift-click rods from your inventory. Fill at least half the columns. Take spent rods out first.", of("leu_fuel_rod hazmat_chestplate")],
    ["Fill it with water", "Put a water source against a water port, or pump it in. Wait until the water bar is at least half full.", of("water_port pump")],
    ["Check auto scram", "It should say on. It drops the control rods for you at 1,600 °C. If the reactor was scrammed, press Reset.", []],
    ["Raise the rods slowly", "Scroll up on the lever and watch Settles At. Stop between 500 and 1,100 °C. In the site planner's reactor that's about 30 % in with fresh fuel. Never pull them all the way out.", of("control_rod")],
    ["Wait", "It takes a minute or two to warm up. Don't pull the rods further because nothing seems to happen.", []],
  ]],
  ["Keep it running", "run", "Look at these now and then, and before you walk away.", [
    ["Core under 1,200 °C", "Settles At shows where the heat will end up. If it says more than 1,200, push the rods in.", []],
    ["Water over 30 %", "If the bar keeps falling, it boils faster than it fills. Add more water or push the rods in a bit.", of("water_port pump cooling_tower")],
    ["Steam under 90 %", "If the bar is full, steam blows off and its water is lost. Add turbine stages or push the rods in a bit.", of("steam_turbine turbine_stage")],
    ["Rods still good", "A low-enriched rod lasts about 2 hours at full power. As the fuel wears out it gets cooler, so raise the rods a little to keep the power up.", of("spent_fuel_rod")],
  ]],
  ["Shut it down", "stop", "The fuel stays hot after it's off. Most meltdowns start here.", [
    ["Rods all the way in", "Push the lever down, or press SCRAM in a hurry.", []],
    ["Keep the water coming", "Used fuel still makes up to 6.5 % of its heat. Leave the water on until the core is under 150 °C.", []],
    ["Swap the spent rods", "You can only do it under 5 % power. Wear all four hazmat pieces. Then put the old rods in a reprocessor.", of("hazmat_helmet hazmat_chestplate hazmat_leggings hazmat_boots reprocessor waste_cask")],
  ]],
];
export const FIX = [
  ["The siren goes off", "The core is over 1,200 °C. Press SCRAM and keep the water on."],
  ["It says MELTING", "The core is over 2,800 °C and you have about 15 seconds. SCRAM, get water in, and run if it doesn't drop."],
  ["It scrammed by itself", "It got over 1,600 °C, or redstone reached the controller. Find out why, press Reset, then start again with the rods deeper."],
  ["It won't start again", "Xenon builds up after a shutdown and eats neutrons. Wait for it to drop, or raise the rods a little and be ready to push them back in when it burns off."],
  ["It says not finished", "The core map says which block is wrong and where."],
];
