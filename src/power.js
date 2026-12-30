// how much power everything needs, makes and stores. the numbers come from the mods' java files:
// change them here by hand when a mod changes.
const N = "techron_nuclear:", C = "techron_chemistry:", K = "techron_culinary:", S = "techron_celestial:", W = "techron_seasons:", B = "techron_botany:";
const on = (p, l) => l.map(([i, ...r]) => [p + i, ...r]);

// a techron cable gives machines from the other mods at most this much each (ElectricNetworks.MACHINE_DRAW)
export const CAP = 10;
export const capped = i => !i.startsWith(N) && !i.startsWith(B);

// [item, J/t while it works, a note]. a string instead of a number is energy for one go
export const NEEDS = [
  ["First machines", "One Stirling Engine or a few turns on a Hand Crank run these.", on(N, [
    ["ore_sifter", 3, "2 seconds a go, so 3 turns on a Hand Crank"],
    ["ore_washer", 4, "4 seconds a go, so 8 turns on a Hand Crank. Needs water too"],
    ["compressor", 5, "2 seconds a go, so 5 turns on a Hand Crank"],
    ["smelter", 1, "Only the bellows, and only for metals that need them, like iron. The heat comes from fuel"],
    ["pump", 4, "Or turn it with a shaft and it needs no power"],
    ["motor", 10, "Only while something on its shaft wants to turn"],
  ])],
  ["Steel and industry", "Here you want Combustion Generators or better.", on(N, [
    ["ore_crusher", 32, "Two dusts from one raw ore"],
    ["electric_furnace", 40, "Three times as fast as a normal furnace"],
    ["arc_furnace", 96, "That's the most it can use. Steel takes 40 J/t for 12 seconds, a steel plate 24 J/t for 5"],
    ["magnetic_separator", 32, "Looks for rare earths in slag, sifted ore and clay"],
    ["bio_press", 24, "Squeezes plants into fuel pellets"],
    ["diamond_press", 128, "Coal into diamonds"],
    ["crystal_grower", 80, "Two minutes for one crystal"],
    ["wafer_saw", 40, "Crystals into wafers, glass into lenses"],
    ["diffusion_oven", 64, "Dopes wafers"],
    ["circuit_assembler", 64, "Puts circuit boards together"],
    ["vacuum_coater", 112, "Solar cells and thin layers"],
    ["freezer", 48, "For really cold things"],
  ])],
  ["Machines that do chores", "They sip a little all the time while they have work.", on(N, [
    ["crop_accelerator", 8, "Can take in 20"],
    ["auto_breeder", 12, "Can take in 24"],
    ["xp_collector", 4, "Can take in 10"],
    ["item_magnet", 6, "Can take in 12"],
    ["block_breaker", 10, "Can take in 16"],
    ["block_placer", 8, "Can take in 12"],
    ["geo_miner", 40, "Can take in 60. It never runs out of ground"],
    ["shock_tower", 30, "Can take in 60. Zaps monsters"],
    ["auto_enchanter", "80,000 J", "For one item. It fills at up to 400 J/t, so 10 seconds at best"],
    ["auto_disenchanter", "120,000 J", "For one item. It fills at up to 400 J/t, so 15 seconds at best"],
    ["android_dock", 600, "That's the most it takes, to charge fast. It works with less, just slower"],
  ])],
  ["Reactor fuel", "Give this hall its own line.", on(N, [
    ["leach_tank", 24, "First step for uranium"],
    ["fluorinator", 32, "Second step"],
    ["gas_centrifuge", 40, "Each. Put up to 9 in a row: every one makes all of them 25 % faster"],
    ["fuel_press", 24, "Last step, makes the rods"],
    ["reprocessor", 48, "Gets plutonium out of used rods"],
  ])],
  ["Kitchen", "Plug them into a wire, an outlet or anything else that gives power. Pots, hearths, ovens and grills need no power at all.", on(K, [
    ["toaster", 20, ""], ["waffle_iron", 20, ""], ["rice_cooker", 20, ""], ["mixer", 20, ""], ["coffee_machine", 20, ""], ["blender", 20, ""], ["dishwasher", 20, ""], ["freezer", 20, ""],
    ["electric_stove", 20, "At a boil. 10 to simmer, 30 to sear"],
    ["grain_mill", 20, ""], ["oil_press", 30, ""], ["evaporator", 40, ""], ["freeze_dryer", 80, ""], ["flavour_extractor", 240, "The hungriest thing in the kitchen"],
    ["robot_chef_1", 60, ""], ["robot_chef_2", 180, ""], ["robot_chef_3", 540, ""],
  ])],
  ["Seasons", "", on(W, [
    ["season_still", 200, "One bottle every two minutes"],
    ["essence_condenser", 400, "Sixteen essences into a crystal"],
    ["sprinkler_2", 60, "The first sprinkler needs none"],
    ["sprinkler_3", 240, ""],
    ["grow_lamp", 80, ""],
    ["climate_controller_1", 200, ""], ["climate_controller_2", 800, ""], ["climate_controller_3", 3200, ""],
    ["weather_machine", "1,000,000 J", "Every time you change the weather"],
    ["season_engine", "20,000,000 J", "Every time you change the season"],
  ])],
  ["Space, lab and greenhouse", "", [
    ...on(S, [["star_siphon", 40, "For the Sun. Red dwarf 20, yellow star 40, blue giant 80, black hole 160, neutron star 200"]]),
    ...on(C, [["electron_microscope", 5, "For 10 seconds while it pumps the air out, then 2. It's the only thing in the lab that needs power"]]),
    ...on(B, [["dome_heater", 8, "The Power page on the dome's screen says how many your dome needs"]]),
  ]],
];

// [item, J/t, volts, what it runs on]
export const MAKES = on(N, [
  ["hand_crank", 0, 0, "40 J every turn. Turn it by hand, right on a machine or a battery"],
  ["stirling_engine", 6, 13.5, "Any furnace fuel. A coal lasts 80 seconds. Put the cable on any side but the flywheel's"],
  ["dynamo", 8, 14, "A turning shaft. The number is for one Large Water Wheel, a small wheel gives about 2. It wants 128 rpm"],
  ["solar_panel", 2, 14.4, "Sun and open sky. 30 % in rain, 10 % in a storm, nothing at night"],
  ["mono_solar_panel", 9, 24, "Sun and open sky"],
  ["combustion_generator", 20, 24, "Any furnace fuel. A coal lasts 80 seconds"],
  ["wind_turbine", 36, 48, "Wind. Nothing below height 58, the full 36 from about height 168. Half as much again in rain. Keep 3 blocks free in front and behind"],
  ["geothermal_generator", 40, 48, "Lava. A bucket lasts 50 seconds, so pump it"],
  ["concentrator_panel", 40, 48, "Sun and open sky"],
  ["rtg", 60, 48, "A capsule of plutonium, for 10 hours. Day, night, anywhere"],
  ["bio_reactor", 80, 48, "Bio Pellets. One lasts a minute"],
  ["space_grade_panel", 180, 120, "Sun and open sky"],
  ["lightning_tower", 400, 120, "Lightning. One bolt is 3,000,000 J and it holds four"],
  ["steam_turbine", 480, 120, "Steam from a reactor. 40 for every stage, up to 12 stages"],
  ["dyson_panel", 800, 240, "Sun, and still 35 % or more at night"],
  ["fusion_core", 3800, 2000, "Deuterium and tritium. It takes 2,000,000 J to start"],
]).concat(on(S, [["receiver", 160, 0, "A solar satellite of yours in orbit. Three quarters in rain. It feeds machines that touch its sides or bottom directly, with no wire"]]));

// [item, joules it holds, most in, most out, volts]
export const STORES = on(N, [
  ["battery", 120e3, 20, 30, 12.6], ["battery_bank", 800e3, 90, 120, 24], ["lithium_battery", 4e6, 320, 480, 48], ["flow_battery", 24e6, 900, 1200, 120], ["superconductor_ring", 160e6, 5000, 8000, 480],
]);

// [item, amps]. what a line carries is amps × volts / 20
export const WIRES = on(N, [["cable", 60], ["heavy_cable", 400], ["superconducting_cable", 10000]]);
export const VOLTS = [14, 24, 48, 120, 240];
export const carries = (amps, volts) => amps * volts / 20;

const num = n => n.toLocaleString("en-US");
const short = j => j >= 1e6 ? num(j / 1e6) + " million J" : num(j) + " J";
/** what could run it, in words. */
export function runs(jt) {
  if (jt <= 6) return "One Stirling Engine can run it.";
  if (jt <= 20) return "One Combustion Generator can run it.";
  if (jt <= 100) return `That's ${Math.ceil(jt / 20)} Combustion Generators.`;
  return `That's ${Math.ceil(jt / 80)} Bio Reactors, or ${Math.ceil(jt / 20)} Combustion Generators.`;
}
/** a machine of another mod that wants more than a cable gives it. */
export const slow = (i, jt) => capped(i) && jt > CAP;
const minutes = t => t < 90 ? t + " minutes" : Math.round(t / 60) + " hours";
/** the power box on an item's page: a few plain sentences, or nothing. */
export function powerOf(i) {
  const out = [], need = NEEDS.flatMap(g => g[2]).find(x => x[0] === i), make = MAKES.find(x => x[0] === i), store = STORES.find(x => x[0] === i), wire = WIRES.find(x => x[0] === i);
  if (need) {
    const [, jt, note] = need, once = typeof jt === "string";
    out.push(["Needs", once ? jt + " a go" : num(jt) + " J/t"]);
    if (note) out.push(note + ".");
    if (once) { if (capped(i)) out.push(`A Techron cable gives it at most ${CAP} J/t, so filling it takes about ${minutes(Math.round(parseInt(jt.replace(/,/g, "")) / CAP / 1200))}. A Beam Receiver touching it is 16 times as fast.`); }
    else {
      if (slow(i, jt)) out.push(`A Techron cable gives it at most ${CAP} J/t. ${jt > 160 ? `That runs it about ${Math.max(1, Math.round(CAP / jt * 100))} % of the time. A Beam Receiver touching it gives up to 160.` : `Once its own store is empty it works about ${Math.round(CAP / jt * 100)} % of the time. A Beam Receiver touching it runs it all the time.`}`);
      else if (i !== N + "android_dock") out.push(runs(jt));
    }
  }
  if (make) {
    const [, jt, v, note] = make;
    out.push(["Makes", jt ? `${jt === 3800 ? "about " : "up to "}${num(jt)} J/t${v ? ` at ${v} V` : ""}` : "40 J a turn"]);
    out.push("Runs on: " + note[0].toLowerCase() + note.slice(1) + ".");
  }
  if (store) { const [, j, a, b, v] = store; out.push(["Holds", short(j)]); out.push(`Fills with up to ${num(a)} J/t and gives back up to ${num(b)} J/t, at ${v} V.`); }
  if (wire) { out.push(["Carries", num(wire[1]) + " amps"]); out.push("In J/t that's " + VOLTS.map(v => `${num(carries(wire[1], v))} at ${v} V`).join(", ") + ". Draw more and the line switches off for 5 seconds."); }
  return out;
}
