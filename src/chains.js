// what to go for next. each line is a list of item names, weakest first. the numbers shown come from the items' own lore.
const N = "techron_nuclear:", C = "techron_chemistry:", K = "techron_culinary:", S = "techron_celestial:", W = "techron_seasons:";
const of = (p, s) => s.split(" ").map(x => p + x);
export const CHAINS = [
  ["Power", [
    ["Turning a shaft", "Speed for machines, strength for more of them. Several sources on one shaft add up.", of(N, "hand_crank water_wheel stirling_engine large_water_wheel")],
    ["Making electricity", "A motor turned backwards works too, but a dynamo wastes less. The turbine needs a reactor.", of(N, "motor dynamo steam_turbine")],
    ["Moving electricity", "One line carries 60 A. A transformer gets far more power through the same cable.", of(N, "cable glass_cable transformer")],
  ]],
  ["Fluids", [
    ["Holding fluid", "", of(N, "tank column_tank poly_tank pressure_vessel")],
    ["Pipes", "Copper is fine for water. Acid eats it, so switch before you pump any.", of(N, "copper_pipe glass_pipe lead_pipe")],
  ]],
  ["Nuclear", [
    ["Uranium", "Every step goes through one more machine.", of(N, "uranic_grit yellowcake uranium_hexafluoride enriched_uranium high_assay_uranium")],
    ["Fuel rods", "Thorium is gentle and lasts longest. High-assay runs hottest.", of(N, "leu_fuel_rod thorium_fuel_rod mox_fuel_rod haleu_fuel_rod")],
    ["Bombs", "The Big Bell can't be made in survival.", of(N, "firefly quiet_rain little_sun morningstar big_bell")],
    ["Element sizes", "The compressor turns 9 of one into 1 of the next, and back.", of(N, "pebble bunch pack brick crate")],
  ]],
  ["The lab", [
    ["Microscopes", "", of(C, "light_microscope electron_microscope")],
    ["Beakers", "", of(C, "beaker_50ml beaker_100ml beaker_250ml beaker_600ml")],
    ["Flasks", "", of(C, "conical_flask_100ml conical_flask_250ml conical_flask_500ml")],
    ["Measuring cylinders", "The smaller the cylinder, the finer you can read it.", of(C, "graduated_cylinder_5ml graduated_cylinder_10ml graduated_cylinder_25ml graduated_cylinder_50ml graduated_cylinder_100ml")],
    ["Grenades", "", of(C, "concussion_grenade smoke_grenade frost_grenade flash_grenade incendiary_grenade gravity_grenade")],
  ]],
  ["The kitchen", [
    ["Pots", "", of(K, "saucepan cooking_pot cauldron_pot")],
    ["Heat", "", of(K, "brick_hearth iron_stove electric_stove")],
  ]],
  ["Sky", [
    ["Forecasts", "The satellite makes every forecast reach a week ahead.", of(W, "barometer weather_panel weather_satellite")],
    ["Plasma", "Which one you get depends on the star you point the siphon at.", of(S, "hydrogen_cell helium_cell heavy_cell neutron_fleck")],
  ]],
];
