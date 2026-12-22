const N = "techron_nuclear:", C = "techron_chemistry:", K = "techron_culinary:", S = "techron_celestial:", W = "techron_seasons:", T = "techron_nations:", F = "techron_frontier:";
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
  ["Industry", "industry", [
    ["Make steel", "An ore crusher gets two dusts out of one raw ore. An arc furnace turns 2 iron and 2 coal into steel. Two steel make a plate, and nearly every machine from here on starts with a frame of them.", of(N, "ore_crusher arc_furnace steel_ingot steel_plate machine_frame"), "heavy_industry"],
    ["Burn something", "The combustion generator eats any furnace fuel. A bio press turns crops and leaves into pellets.", of(N, "combustion_generator bio_press bio_pellet wind_turbine battery_bank"), "burning_things"],
    ["Hunt for rare earths", "The magnetic separator finds a pinch in slag and sifted ore. Clay sometimes holds lithium. You need them for magnets and servos.", of(N, "magnetic_separator rare_earth_dust lithium_salt magnet servo"), "magnets"],
    ["Press a diamond", "192 coal in four steps. You'll need a lot of these.", of(N, "diamond_press carbon_lump compressed_carbon carbon_chunk synthetic_diamond"), "under_pressure"],
    ["Grow silicon", "Raw silicon, one perfect crystal, four wafers, then dope them. Boards are made of wafers.", of(N, "crystal_grower silicon_boule wafer_saw silicon_wafer doped_wafer circuit_board advanced_circuit"), "circuits"],
    ["Catch the sun", "The first panel gives 2 J/t. Every better one is built out of four of the last, so a Dyson panel has 256 of the first inside.", of(N, "solar_panel mono_solar_panel concentrator_panel space_grade_panel dyson_panel"), "first_light"],
    ["Let machines do the chores", "Grow crops, breed animals, collect experience, break and place blocks.", of(N, "crop_accelerator auto_breeder xp_collector item_magnet block_breaker block_placer"), "helping_hands"],
    ["Build an android", "Put it down, right-click it and write it a program out of words. It runs on a dock or on coal.", of(N, "miner_android_1 farmer_android_1 woodcutter_android_1 fisher_android_1 guard_android_1 android_dock"), "androids"],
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
    ["Build a satellite bus", "Foil, gyroscopes, a star tracker, a flight computer and an ion thruster. You need alloys, advanced circuits and a power crystal before you can start.", of(S, "thermal_foil gyroscope star_tracker flight_computer ion_thruster satellite_bus payload_fairing"), null],
    ["Get the pad ready", "Place a Rocket Pad in the Overworld with open sky above it. Right-click it with a Rocket Stage, then with 12 Rocket Fuel. Every launch uses both up.", of(S, "rocket_pad rocket_stage rocket_fuel"), null],
    ["Send up a satellite", "Right-click the loaded pad with the satellite, then right-click it with an empty hand. It counts down from 5 and goes. Sneak + right-click unloads the pad instead. A satellite stays up for 60 days, and you can have as many as you like.", of(S, "survey_satellite weather_satellite solar_satellite relay_satellite interceptor_satellite"), null],
    ["Use what's up there", "Survey: scan for ore from the Orrery's orbit page. Weather: a forecast on the Orrery. Solar: place a Beam Receiver under open sky for 160 FE a tick. Relay: lets drones reach far worlds. Interceptor: stops one missile aimed within 200 blocks of your dishes.", of(S, "orrery receiver dish"), null],
    ["Drive on another world", "Load the pad with the drone instead of a satellite. Right-click the Orrery (within 40 blocks), open Worlds and press Send. When it lands, take the camera, drive to a find, press Space to drill, then send it home. The capsule comes down near your pad. You need a relay satellite for the asteroids, Europa and Titan.", of(S, "drone orrery relay_satellite moon_dust helium_3"), null],
    ["Drink from a star", "The star siphon draws plasma into empty cells. The Sun works by day, the rest at night.", of(S, "star_siphon empty_cell neutron_fleck"), null],
  ]],
  ["The last page", "end", [
    ["Quantum circuits", "16 boards, 32 doped wafers and 768 coal in each one.", of(N, "quantum_circuit carbonado flow_battery"), "quantum"],
    ["Everything the sun has", "A Dyson panel makes 800 J/t and works at night. The superconductor ring holds 160 MJ.", of(N, "dyson_panel superconductor_ring miner_android_3"), "everything_the_sun_has"],
    ["Warheads", "One core takes 4 high-assay uranium, 4 plutonium and a high voltage unit. This is meant to be very expensive.", of(N, "warhead_core arming_key firefly little_sun"), "warheads"],
    ["Missiles", "Place a Launch Pad under open sky. Right-click it with a Rocket Booster, then with a bomb. Right-click with an empty hand, type the target, and launch with an Arming Key on you. Range is 30,000 blocks, and everyone near the target hears sirens 15 seconds before.", of(N, "launch_pad rocket_booster arming_key"), "missiles"],
    ["Arm one by hand", "Place a bomb, right-click it, set the timer and press Arm. Or switch it to remote and fire it with a Detonator. Breaking a bomb makes it safe.", of(N, "little_sun detonator arming_key"), "warheads"],
    ["Morningstar", "Eight cores, helium-3 from the moon and a nether star.", of(N, "morningstar"), "fusion_stage"],
  ]],
];
export const SIDE = [
  ["Big machines", N + "machine_casing", [
    ["Place the machine first", "25 machines are built out of parts, up to 3 blocks each way. A new one stands small and does nothing until it's complete. Ones from an older world keep working as they are.", of(N, "arc_furnace geo_miner diamond_press gas_centrifuge")],
    ["Follow the ghost", "It shows where every part goes. Click the machine and the next part goes in, straight from your inventory. The one that pulses is next.", of(N, "machine_casing viewport_casing coil_casing vent_casing drive_casing")],
    ["Connect it anywhere", "Pipes, cargo and cables can join at any part. Break a part and the rest are loose blocks again.", of(N, "cable cargo_tube copper_pipe")],
    ["Watch it work", "A stat screen draws a graph of anything a machine can tell you. Sneak and right-click a machine to hang it there, or right-click a machine first and put the screen up to 48 blocks away. Right-click the screen for the next stat.", of(N, "stat_screen")],
  ]],
  ["Cooking", K + "cooking_pot", [
    ["Cut", "Put a cutting board on a counter, drop food on it and swipe the knife along the marks.", of(K, "cutting_board kitchen_knife whetstone")],
    ["Cook", "Light a brick hearth, set a pot on it, fill it with water and stir. White steam is cooking, gold is ready, grey is burning.", of(K, "brick_hearth cooking_pot beef_stew")],
    ["Grow", "16 crops, each with its own seasons. Seeds come from grass or a seed packet.", of(K, "seed_packet tomato rice garlic")],
    ["Earn stars", "Finished dishes get 1 to 3 stars from your cuts, heat, timing and plating. More stars, better buffs.", of(K, "cookbook white_plate")],
    ["Open a restaurant", "Set dishes and prices on a menu board. Guests take free chairs at tables within 16 blocks.", of(K, "menu_board table chair order_bell till")],
  ]],
  ["The big kitchen", K + "robot_chef_1", [
    ["Mill, press, boil", "Machines that work by themselves. Feed them with hoppers, pipes or cargo and hang them on your power line.", of(K, "stainless_sheet grain_mill oil_press evaporator freeze_dryer")],
    ["Wait for it", "The crock, the cellar and the smokehouse need no power, only time. Vintage cheese takes 16 cheeses and over half an hour.", of(K, "fermenting_crock aging_cellar smokehouse soy_sauce vintage_cheese truffle")],
    ["Hire a robot chef", "Put one finished dish in its sample slot. Mk1 cooks from ready ingredients. Mk3 starts from raw food and gets 3 stars every time.", of(K, "robot_chef_1 robot_chef_2 robot_chef_3")],
    ["Distil the five tastes", "The flavour extractor turns stacks of food into one essence each. All five make a flavour core.", of(K, "flavour_extractor sweet_essence sour_essence salty_essence bitter_essence umami_essence flavour_core")],
    ["Cook something grand", "Strength II or Resistance II for up to 20 minutes, and longer with more stars.", of(K, "truffle_pasta saffron_risotto glazed_ham five_taste_ramen golden_banquet")],
  ]],
  ["Your nation", T + "nation_table", [
    ["Found it", "Right-click a nation table. It costs $250 from your wallet, and you choose the name, government, colour and flag.", of(T, "nation_table")],
    ["Build an army", "Military points come from platoon ground (25), soldiers (15), every satellite in orbit (150), every nuke (400) and each new kind of other weapon (10). A nuke counts while a citizen carries it, or it stands on your land or a launch pad, not while it's in a chest. /nation military shows the breakdown.", of(N, "little_sun launch_pad").concat(of(S, "survey_satellite"), of(W, "weather_satellite")), null],
    ["Claim land", "Each claim banner takes one chunk, from $500 out of the treasury. Every chunk costs more than the last.", of(T, "claim_banner map_table")],
    ["Make it yours", "Paint a flag, hang banners and print posters.", of(T, "flag_pole land_wall_banner land_poster land_nation_sign")],
    ["Stay in touch", "The field radio talks to your nation only. The pocket scanner shows your land and nearby mobs.", of(T, "land_field_radio land_pocket_scanner")],
  ]],
  ["The mines", F + "mithril_drill_226", [
    ["Find a mine", "There are three, far below ordinary land: the Mithril Mines, the Crystal Hollows and the Glacite Tunnels. A mine compass gives the distance and the coordinates of the nearest. Look for a wooden hut and follow its shaft down. There's water at the bottom.", of(F, "mine_compass")],
    ["Mine your first veins", "A vein needs enough Breaking Power, and Mining Speed decides how long it takes. It grows back after a while. Mithril comes first, then titanium, gemstones and the glacite tunnels.", of(F, "promising_pickaxe mithril_vein titanium_vein ruby_vein glacite_vein")],
    ["Know your stats", "Mining Fortune of 100 doubles what you get. Pristine is the chance for a rough gem to come out flawed. Press J to see all of your numbers.", []],
    ["Use the forge", "It works in real time, even while you're away. It presses gems, refines metal and builds every drill.", of(F, "forge refined_mithril fuel_canister drill_motor mithril_drill_226")],
    ["Drill", "Drills run on fuel. Click a barrel of oil, biofuel or volta onto one, and an engine, a tank and a module to make it better. The gauntlet needs no fuel and doubles a quarter of your gems.", of(F, "oil_barrel biofuel volta mithril_engine mithril_tank goblin_omelette gemstone_gauntlet sovereign_drill")],
    ["Fill the slots", "Click gems onto gear with free slots. 80 of one quality make one of the next.", of(F, "rough_ruby flawed_ruby fine_ruby flawless_ruby perfect_ruby")],
    ["Open chests", "They turn up while you mine and stand around in the caves. They hold gems, powder and parts you can't find anywhere else.", of(F, "treasure_chest sovereign_fragment nimbus_pickaxe corleone")],
  ]],
  ["Miner's Glory", F + "bejeweled_handle", [
    ["Earn it", "Mine veins and finish commissions. You always have a few of those at once, on the last tab of the J screen.", []],
    ["Spend it", "Every level gives tokens. A token opens a perk, and powder raises it: mithril, gemstone or glacite, depending on the row.", []],
    ["Pick an ability", "Right-click a perk with a pink frame to choose it, then right-click with a pickaxe or drill in your hand.", []],
  ]],
  ["Farming for fortune", F + "wheat_hoe_1", [
    ["Farming Fortune", "100 of it doubles your harvest. It shows on your HUD while you hold a hoe, and you can put it anywhere in the HUD editor (M).", of(F, "rookie_hoe allgrain_hoe grand_allgrain_hoe")],
    ["Get the right hoe", "Every crop has its own in three tiers. It counts what you harvest and keeps getting better.", of(F, "wheat_hoe_1 wheat_hoe_2 wheat_hoe_3 melon_dicer_1 cactus_knife_1")],
    ["Win contests", "Every hour there is a 20 minute harvest contest for one crop. Tickets and medals buy hoes and armor at the farmers' market.", of(F, "farmers_market harvest_ticket bronze_medal silver_medal gold_medal")],
    ["Let it replant", "Replenish is an enchantment for hoes and axes. It takes one seed out of the harvest and plants the crop again.", []],
    ["Dress for the field", "From the farmhand set to the ferment set, each with a full set bonus.", of(F, "farmhand_helmet melon_helmet croplet_helmet squash_helmet ferment_helmet")],
  ]],
  ["Fighting", F + "feral_fang", [
    ["Health and Defense", "Ten hearts are 100 Health, and gear can add more. 100 Defense halves the damage you take, 300 quarters it. A piece of armor's points count ten times as Defense.", of(F, "bastion_chestplate sorrow_chestplate")],
    ["Ferocity", "100 Ferocity means every hit lands twice, 200 three times. 50 means every second one does.", of(F, "fang_dagger sunder_axe feral_fang feral_chestplate")],
    ["What lives down there", "Goblins and golden goblins, treasure hoarders, automatons, thysts, sludges, yogs, stone worms, glacite walkers and their bowmen. Each one drops something you need.", of(F, "goblin_egg precursor_part volta sludge_juice magma_core worm_membrane glacite_jewel")],
  ]],
  ["Minions", F + "diamond_minion", [
    ["Place one", "It works while you're away, and even with the world closed. 36 kinds, 11 tiers. The rare ones are slow: a diamond takes 2 hours.", of(F, "cobblestone_minion iron_minion wheat_minion diamond_minion")],
    ["Hurry it up", "Give it fuel in its own screen, and raise its tier with what it makes.", ["minecraft:coal"].concat(of(F, "oil_barrel volta magma_core"))],
    ["Get more room", "You start with 5. Every 8 levels of farming, mining and combat together make room for one more.", []],
  ]],
  ["Seasons", W + "barometer", [
    ["Four seasons, 7 days each", "That's the default. A server can change it. /season shows today.", of(W, "barometer")],
    ["Plant at the right time", "Out of season crops creep along at 20 %, and in winter they stop. Under glass they grow all year.", []],
    ["Dress for it", "Above 36 °C in the open you get hungry. Below -8 °C you freeze, unless you wear leather or stand by a fire.", of(W, "field_thermometer")],
    ["See it coming", "A barometer shows the next two days. Launch a weather satellite and you see a week.", of(W, "weather_panel weather_satellite")],
  ]],
  ["Bottling the year", W + "season_still", [
    ["Catch essences", "A season still fills a glass bottle every two minutes. Each season has its own essence, and so do storms, snow, sun and fog.", of(W, "season_still spring_dew summer_ember autumn_amber winter_rime storm_charge")],
    ["Press crystals", "Sixteen essences make one crystal. You need all four seasons, so start in spring.", of(W, "essence_condenser spring_crystal summer_crystal autumn_crystal winter_crystal")],
    ["Farm all year", "Sprinklers speed crops up. Grow lamps and climate controllers let them ignore the season.", of(W, "sprinkler_1 sprinkler_2 sprinkler_3 grow_lamp climate_controller_1")],
    ["Dress for anything", "A thermal suit keeps out heat and cold. The four seasons suit also gives you a boost that changes with the year.", of(W, "thermal_fabric thermal_chestplate four_seasons_chestplate harvest_scythe season_scythe")],
    ["Change the sky", "The weather machine takes an essence and 1,000,000 FE. The season engine takes a crystal and 20,000,000 FE. A server can switch both off.", of(W, "weather_core weather_machine heart_of_the_year season_engine")],
  ]],
];
export const KEYS = [
  ["/wiki", "Opens this wiki"], ["/wiki gold pan", "Opens it on a search"], ["C", "Zoom. Hold it and scroll to go further"], ["Z", "Peek at the whole chat"], ["O", "Client settings"], ["F10", "Streamer mode"],
  ["Shift on an item", "How to use it, step by step"], ["Right shift", "HUD settings"], ["M", "HUD editor"], ["Right ctrl", "Custom UI on or off"], ["H", "Top right stats on or off"], ["N", "Your nation"], ["J", "Stats, Miner's Glory and commissions"], ["/season", "Today's season"],
];
