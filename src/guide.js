const N = "techron_nuclear:", C = "techron_chemistry:", K = "techron_culinary:", S = "techron_celestial:", W = "techron_seasons:", T = "techron_nations:";
const of = (p, s) => s.split(" ").map(x => p + x);
// [title, text, items, research to unlock]
export const MAIN = [
  ["First day", "gravel", [
    ["Pan some gravel", "Craft a gold pan and hold right-click on gravel. It's faster in water. You're looking for sifted ore.", of(N, "gold_pan sifted_ore"), "gold_pan"],
    ["Get the journal", "The Scientist's Journal holds your research. Research points come from your xp and from milestones, and you spend them to unlock what you can build.", of(N, "journal"), null],
    ["Set up a drafting bench", "Almost everything from here on is made on it. Draw a blueprint with paper and ink, lay out the parts, weigh in any dust, then hold work to hammer it.", of(N, "drafting_bench blueprint_ink blueprint hammer file"), "drafting_bench"],
    ["Make a hand crank", "Put it on a machine and right-click. Every turn pushes 40 J in and costs a little hunger.", of(N, "hand_crank"), "hand_crank"],
  ]],
  ["Metal", "metal", [
    ["Sift", "The ore sifter shakes sifted ore into grit, one kind for each metal.", of(N, "ore_sifter ferrous_grit cuprous_grit stannic_grit"), "ore_sifter"],
    ["Wash", "The ore washer turns grit into real elements you can weigh, 85 to 95 % pure. It needs water.", of(N, "ore_washer pebble"), "ore_washer"],
    ["Press", "The compressor turns 9 of a size into the next size up, and back.", of(N, "compressor bunch pack"), "compressor"],
    ["Smelt", "Refine metal to make it purer, or cast it into ingots. Iron needs the bellows, so put a crank on the smelter.", of(N, "smelter"), "smelter"],
    ["Cast bronze", "88 % copper and 12 % tin, by mass. Work it out in the notepad first: that also counts as the milestone you need.", of(N, "bronze_ingot"), "bronze"],
    ["Let tubes do the carrying", "Cargo tubes and nodes move items from one machine to the next.", of(N, "cargo_tube cargo_input_node cargo_output_node"), "cargo"],
  ]],
  ["Power", "power", [
    ["Turn a shaft", "Sifters, washers and compressors run straight off a shaft at their back. No wires needed.", of(N, "shaft small_cog large_cog gearbox"), "mechanical_power"],
    ["Find something to turn it", "Water wheels are free. A stirling engine burns anything a furnace does.", of(N, "water_wheel stirling_engine large_water_wheel"), "water_wheel"],
    ["Make electricity", "Gear a dynamo up to 128 rpm for the full 14 V. Machines stop under 11 V.", of(N, "dynamo cable multimeter"), "electricity"],
    ["Store it", "Six lead-acid cells make a battery. It fills up when there's power to spare.", of(N, "lead_acid_cell battery"), "batteries"],
    ["Pump fluids", "Pumps, pipes and tanks. Don't put acid in copper pipes.", of(N, "pump copper_pipe tank"), "fluids"],
  ]],
  ["The lab", "lab", [
    ["Set up a bench", "Put down a mixing mat and start with a beaker, a balance and a burner. The recipe book has every reaction from the start.", of(C, "mixing_mat beaker_100ml balance bunsen_burner recipe_book"), null],
    ["Try the first experiments", "The book leads you through 300 of them. The Chemistry page here lists every reaction.", of(C, "test_tube conical_flask_250ml reagent_jar"), null],
    ["Make something useful", "Some mixtures turn into items: coloured glass, dyes, hand warmers and grenades.", of(C, "hand_warmer npk_fertiliser concussion_grenade"), null],
    ["Look closer", "The electron microscope shows what any item is made of. It needs a high voltage unit, and so do reactors later.", of(C, "light_microscope electron_microscope high_voltage_unit"), null],
  ]],
  ["Splitting atoms", "reactor", [
    ["Get protected first", "A geiger counter clicks when it's bad. Each piece of the hazmat suit keeps out 24 %.", of(N, "geiger_counter hazmat_helmet hazmat_chestplate hazmat_leggings hazmat_boots iodine_tablets"), "radioactivity"],
    ["Split your first atom", "The fission chamber fires one neutron at one atom. Every new pair of pieces pays 3 RP.", of(N, "fission_chamber"), "splitting_atoms"],
    ["Make fuel", "Uranic grit goes through four machines and comes out as a fuel rod. Stand centrifuges in a row to speed them all up.", of(N, "leach_tank fluorinator gas_centrifuge fuel_press leu_fuel_rod"), "fuel_cycle"],
    ["Build the reactor", "A closed box, 3 to 11 blocks inside. Fuel channels, graphite, and about one control rod for every three channels. Keep the water coming, even after you shut it down.", of(N, "reactor_casing fuel_channel graphite_block control_rod reactor_controller water_port steam_port"), "reactors"],
    ["Turn steam into power", "Up to 12 turbine stages behind one generator, 40 J/t each. A cooling tower gives you the water back.", of(N, "steam_turbine turbine_stage cooling_tower"), "steam_power"],
    ["Reuse the leftovers", "The reprocessor gets plutonium out of spent rods. Seal the waste in a cask.", of(N, "reprocessor plutonium waste_cask"), "reprocessing"],
  ]],
  ["Space", "space", [
    ["Look up", "Drag the night sky with a telescope and hold a faint star until it's sharp. The first one to find a star may name it.", of(S, "telescope"), null],
    ["Launch something", "The Orrery is mission control and needs a rocket pad within 40 blocks. Every launch takes one rocket stage and 4 fuel.", of(S, "orrery rocket_pad rocket_stage rocket_fuel survey_satellite"), null],
    ["Drive on another world", "Send a drone and see through its camera. You need a relay satellite for the asteroids, Europa and Titan.", of(S, "drone relay_satellite moon_dust helium_3"), null],
    ["Drink from a star", "The star siphon draws plasma into empty cells. The Sun works by day, the rest at night.", of(S, "star_siphon empty_cell neutron_fleck"), null],
  ]],
  ["The last page", "end", [
    ["Warheads", "One core takes 4 high-assay uranium, 4 plutonium and a high voltage unit. This is meant to be very expensive.", of(N, "warhead_core arming_key firefly little_sun"), "warheads"],
    ["Missiles", "Up to 30,000 blocks. Everyone near the target hears sirens 15 seconds before.", of(N, "launch_pad rocket_booster"), "missiles"],
    ["Morningstar", "Eight cores, helium-3 from the moon and a nether star.", of(N, "morningstar"), "fusion_stage"],
  ]],
];
export const SIDE = [
  ["Cooking", K + "cooking_pot", [
    ["Cut", "Put a cutting board on a counter, drop food on it and swipe the knife along the marks.", of(K, "cutting_board kitchen_knife whetstone")],
    ["Cook", "Light a brick hearth, set a pot on it, fill it with water and stir. White steam is cooking, gold is ready, grey is burning.", of(K, "brick_hearth cooking_pot beef_stew")],
    ["Grow", "16 crops, each with its own seasons. Seeds come from grass or a seed packet.", of(K, "seed_packet tomato rice garlic")],
    ["Earn stars", "Finished dishes get 1 to 3 stars from your cuts, heat, timing and plating. More stars, better buffs.", of(K, "cookbook white_plate")],
    ["Open a restaurant", "Set dishes and prices on a menu board. Guests take free chairs at tables within 16 blocks.", of(K, "menu_board table chair order_bell till")],
  ]],
  ["Your nation", T + "nation_table", [
    ["Found it", "Right-click a nation table. It costs $250 from your wallet, and you choose the name, government, colour and flag.", of(T, "nation_table")],
    ["Claim land", "Each claim banner takes one chunk, from $500 out of the treasury. Every chunk costs more than the last.", of(T, "claim_banner map_table")],
    ["Make it yours", "Paint a flag, hang banners and print posters.", of(T, "flag_pole land_wall_banner land_poster land_nation_sign")],
    ["Stay in touch", "The field radio talks to your nation only. The pocket scanner shows your land and nearby mobs.", of(T, "land_field_radio land_pocket_scanner")],
  ]],
  ["Seasons", W + "barometer", [
    ["Four seasons, 7 days each", "That's the default. A server can change it. /season shows today.", of(W, "barometer")],
    ["Plant at the right time", "Out of season crops creep along at 20 %, and in winter they stop. Under glass they grow all year.", []],
    ["Dress for it", "Above 36 °C in the open you get hungry. Below -8 °C you freeze, unless you wear leather or stand by a fire.", of(W, "field_thermometer")],
    ["See it coming", "A barometer shows the next two days. Launch a weather satellite and you see a week.", of(W, "weather_panel weather_satellite")],
  ]],
];
export const KEYS = [
  ["/wiki", "Opens this wiki"], ["/wiki gold pan", "Opens it on a search"], ["C", "Zoom. Hold it and scroll to go further"], ["Z", "Peek at the whole chat"], ["O", "Client settings"], ["F10", "Streamer mode"],
  ["Right shift", "HUD settings"], ["M", "HUD editor"], ["Right ctrl", "Custom UI on or off"], ["H", "Top right stats on or off"], ["N", "Your nation"], ["/season", "Today's season"],
];
