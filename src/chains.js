// what to go for next. each line is a list of item names, weakest first. the numbers shown come from the items' own lore.
const N = "techron_nuclear:", C = "techron_chemistry:", K = "techron_culinary:", S = "techron_celestial:", W = "techron_seasons:", F = "techron_frontier:";
const of = (p, s) => s.split(" ").map(x => p + x);
export const CHAINS = [
  ["Power", [
    ["Turning a shaft", "Speed for machines, strength for more of them. Several sources on one shaft add up.", of(N, "hand_crank water_wheel stirling_engine large_water_wheel")],
    ["Making electricity", "A motor turned backwards works too, but a dynamo wastes less. The turbine needs a reactor.", of(N, "motor dynamo steam_turbine")],
    ["Solar panels", "Each one is made out of four of the one before.", of(N, "solar_panel mono_solar_panel concentrator_panel space_grade_panel dyson_panel")],
    ["Generators", "Every one has a converter inside, so they can share a line.", of(N, "combustion_generator wind_turbine geothermal_generator rtg bio_reactor lightning_tower")],
    ["Batteries", "", of(N, "battery battery_bank lithium_battery flow_battery superconductor_ring")],
    ["Moving electricity", "A line trips at the limit of its thinnest cable. A transformer gets far more power through the same one.", of(N, "cable glass_cable heavy_cable superconducting_cable transformer")],
  ]],
  ["Industry", [
    ["Metal", "", of(N, "steel_ingot damascus_steel hardened_alloy reinforced_alloy")],
    ["Carbon", "192 coal for one diamond.", of(N, "carbon_lump compressed_carbon carbon_chunk synthetic_diamond carbonado")],
    ["Silicon", "", of(N, "raw_silicon silicon_boule silicon_wafer doped_wafer solar_cell multi_junction_cell")],
    ["Machine parts", "Each one starts with a machine casing. The guide shows how to use them.", of(N, "machine_casing viewport_casing coil_casing vent_casing drive_casing")],
    ["Circuits", "", of(N, "circuit_board advanced_circuit quantum_circuit")],
    ...["miner", "farmer", "woodcutter", "fisher", "guard"].map(k => [k[0].toUpperCase() + k.slice(1) + " androids", "", of(N, [1, 2, 3].map(t => `${k}_android_${t}`).join(" "))]),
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
    ["Knives", "Each one makes the cutting marks wider.", of(K, "kitchen_knife steel_knife damascus_knife carbonado_knife")],
    ["Cheese", "Four of one make one of the next.", of(K, "cheese aged_cheese vintage_cheese")],
    ["Robot chefs", "Mk3 is built out of two Mk2.", of(K, "robot_chef_1 robot_chef_2 robot_chef_3")],
  ]],
  ["The mines", [
    ["Pickaxes", "", of(F, "rookie_pickaxe promising_pickaxe mithril_pickaxe refined_mithril_pickaxe titanium_pickaxe refined_titanium_pickaxe alloy_pickaxe")],
    ["Chisels", "For the glacite tunnels.", of(F, "glacite_chisel reinforced_chisel glacite_plated_chisel perfect_chisel")],
    ["Mithril drills", "The forge turns the first into the second and keeps its gems and parts.", of(F, "mithril_drill_226 mithril_drill_326")],
    ["Titanium drills", "Starts over from a drill motor, then the forge turns each one into the next and keeps its gems and parts.", of(F, "titanium_drill_355 titanium_drill_455 titanium_drill_555 titanium_drill_655 sovereign_drill")],
    ["Gemstone drills", "", of(F, "ruby_drill gemstone_drill topaz_drill jasper_drill")],
    ["Drill engines", "", of(F, "mithril_engine titanium_engine ruby_engine sapphire_engine amber_engine")],
    ["Fuel tanks", "", of(F, "mithril_tank titanium_tank gemstone_tank sovereign_tank")],
    ["Gem quality", "40 of one make one of the next, and 4 flawless ones a perfect one.", of(F, "rough_ruby flawed_ruby fine_ruby flawless_ruby perfect_ruby")],
    ["Mining armor", "", of(F, "prospector_chestplate goblin_chestplate glacite_chestplate sovereign_chestplate sorrow_chestplate")],
  ]],
  ["Farming and fighting", [
    ["Hoes for everything", "", of(F, "rookie_hoe allgrain_hoe grand_allgrain_hoe")],
    ["A hoe for one crop", "Ten crops have their own.", of(F, "wheat_hoe_1 wheat_hoe_2 wheat_hoe_3")],
    ["Axes", "They take more of the tree at once.", of(F, "rookie_axe jungle_axe treecapitator heartwood_axe")],
    ["Foraging armor", "", of(F, "timber_chestplate evergreen_chestplate")],
    ["Fishing rods", "", of(F, "rookie_rod prism_rod tide_rod storm_rod leviathan_rod")],
    ["Fishing armor", "", of(F, "angler_chestplate tidal_chestplate")],
    ["Farming armor", "", of(F, "farmhand_chestplate melon_chestplate croplet_chestplate squash_chestplate ferment_chestplate")],
    ["Weapons with ferocity", "", of(F, "fang_dagger goblin_cleaver sunder_axe feral_fang wraithscythe")],
    ["Weapons for crits and range", "", of(F, "walker_blade tidepiercer stormbow")],
  ]],
  ["Carrying more", [
    ["Sacks", "One line for each: mining, gems, farming, foraging and fishing.", of(F, "small_mining_sack medium_mining_sack large_mining_sack")],
    ["Personal compactors", "Presses 1, then 3, 7 and 12 kinds of item for you.", of(F, "personal_compactor_4000 personal_compactor_5000 personal_compactor_6000 personal_compactor_7000")],
    ["Storage units", "One item each, from 8,192 to 67 million of it.", of(F, "wooden_unit copper_unit iron_unit gold_unit diamond_unit")],
  ]],
  ["Sky", [
    ["Forecasts", "The satellite makes every forecast reach a week ahead.", of(W, "barometer weather_panel weather_satellite")],
    ["Sprinklers", "Each one takes four of the one before.", of(W, "sprinkler_1 sprinkler_2 sprinkler_3")],
    ["Climate", "The lamp is for crops. The controllers look after people too.", of(W, "grow_lamp climate_controller_1 climate_controller_2 climate_controller_3")],
    ["Turning the year", "From one bottle of dew to a new season.", of(W, "spring_dew spring_crystal heart_of_the_year season_engine")],
    ["Plasma", "Which one you get depends on the star you point the siphon at.", of(S, "hydrogen_cell helium_cell heavy_cell neutron_fleck")],
  ]],
];
