// how to max out a field: what to get first, what the good players do, and the small tricks.
// goals: [title, text, items, research to unlock], weakest or earliest first.
// metas are "good to know", tricks are small tips: [title, text] only.
const N = "techron_nuclear:", C = "techron_chemistry:", K = "techron_culinary:", S = "techron_celestial:", W = "techron_seasons:", T = "techron_nations:", F = "techron_frontier:";
const of = (p, s) => s.split(" ").map(x => p + x);
// research totals include every node it needs first, read off the tree
export const PATHS = [
  {
    title: "Mining", id: "mining", lead: "From a rookie pickaxe to a sovereign drill. Get them in this order and you never waste a gem.",
    goals: [
      ["Rookie to promising", "Start with the rookie pickaxe: 2 cobblestone, an iron and 2 sticks. Then get the promising one, which can break your first mithril.", of(F, "rookie_pickaxe promising_pickaxe"), null],
      ["Mithril Mines", "Find the mine with a mine compass and follow the shaft down. Mithril comes first, then titanium, gemstones and the glacite tunnels.", of(F, "mine_compass mithril_pickaxe"), null],
      ["Refine the pickaxe", "Refined mithril, then titanium. Each one is made in the forge.", of(F, "refined_mithril_pickaxe titanium_pickaxe refined_titanium_pickaxe"), null],
      ["First drill", "The forge builds mithril drill M-226, then M-326. When you upgrade, the new drill keeps the gems and parts of the old one.", of(F, "drill_motor mithril_drill_226 mithril_drill_326"), null],
      ["Engine and tank", "An engine makes the drill faster, a tank lets it hold more fuel. Start with the mithril ones. After that come titanium, ruby, sapphire and amber engines, and titanium, gemstone and sovereign tanks.", of(F, "mithril_engine mithril_tank titanium_engine titanium_tank"), null],
      ["Titanium drills", "DT-355 up to DT-655. The forge turns each one into the next and keeps its gems and parts.", of(F, "titanium_drill_355 titanium_drill_455 titanium_drill_555 titanium_drill_655"), null],
      ["Sovereign drill", "The top drill. It takes the amber engine and the perfectly-cut tank.", of(F, "sovereign_drill amber_engine sovereign_tank"), null],
      ["Gems to perfect", "40 of one quality make one of the next, and 4 flawless ones make a perfect one. Start with the gemstone gauntlet so the drill doubles a quarter of them.", of(F, "rough_ruby flawed_ruby fine_ruby flawless_ruby perfect_ruby gemstone_gauntlet"), null],
      ["Carry it all", "A large mining sack, then a personal compactor. It presses what you gather while you work.", of(F, "large_mining_sack personal_compactor_7000"), null],
    ],
    metas: [
      ["Keep the drill running", "An empty drill is useless. Always carry a barrel of oil, biofuel or volta. Right after the drill itself, get an engine and a tank."],
      ["Spend Miner's Glory on the rows you use", "Every level gives tokens. Each row takes its own powder: mithril, gemstone or glacite. Pick the rows for the vein you mine most."],
      ["Commissions pay for the next drill", "You always have a few running, on the last tab of the J screen. Finish them while you mine."],
      ["Fortune is the number to chase", "100 Mining Fortune doubles everything you mine. Press J to see yours. When you choose between two things, take the one with more Fortune."],
    ],
    tricks: [
      ["Upgrade, don't restart", "The forge keeps gems and parts when it upgrades a drill. Keep the old drill until the new one is built."],
      ["Cut gems in order", "Keep rough gems apart from flawed, fine and flawless ones, so you always know how many make the next quality."],
      ["Open treasure chests", "They're in the caves and hold gems, powder and parts you can't find anywhere else. Look for them while you mine."],
      ["Let minions dig", "A mining minion works while you're away and never fills up. The rare ones are slow, so set them and come back later."],
    ],
  },
  {
    title: "Farming", id: "farming", lead: "Harvest the most, the cheapest. Farming Fortune first, then the hoes, then the minions that work when you're not there.",
    goals: [
      ["Rookie hoe", "The first hoe. Harvests what you break.", of(F, "rookie_hoe"), null],
      ["Allgrain hoes", "The allgrain hoe, then the grand allgrain hoe. One hoe for every crop.", of(F, "allgrain_hoe grand_allgrain_hoe"), null],
      ["One crop at a time", "Every crop has its own hoe in three tiers. Wheat, carrot, potato, beetroot, cane and wart are the first ones to grow. Each tier counts what you harvest and keeps getting better.", of(F, "wheat_hoe_1 wheat_hoe_2 wheat_hoe_3 carrot_hoe_1 potato_hoe_1 cane_hoe_1 wart_hoe_1"), null],
      ["Farming armor", "The farmhand set first, then melon, croplet, squash and ferment. Each one has a full set bonus.", of(F, "farmhand_helmet farmhand_chestplate melon_helmet croplet_helmet squash_helmet ferment_helmet"), null],
      ["Farming Fortune to 100", "100 of it doubles your harvest. It shows on the HUD while you hold a hoe.", of(F, "rookie_hoe allgrain_hoe"), null],
      ["Contests", "Every hour there's a 20 minute harvest contest. It needs 5 players online, Farming 10 and 100 harvested. Medals and tickets buy hoes and armor at the farmers' market.", of(F, "farmers_market harvest_ticket bronze_medal silver_medal gold_medal"), null],
      ["Crop minions", "Wheat, carrot, potato, pumpkin, melon, cactus, sugar cane, nether wart, mushroom and cocoa. They farm while you're away.", of(F, "wheat_minion carrot_minion potato_minion pumpkin_minion melon_minion cactus_minion sugar_cane_minion nether_wart_minion"), null],
      ["Year-round crops", "Out of season crops grow at 20 % and stop in winter. A grow lamp or a climate controller lets them ignore the season.", of(W, "grow_lamp climate_controller_1 sprinkler_1"), null],
    ],
    metas: [
      ["Fortune first", "Farming Fortune counts for every crop and every hoe. Get to 100 before you buy a better hoe."],
      ["Enter every contest you can", "You don't have to be first. Even the better 60 % get a bronze medal, and medals buy the good hoes."],
      ["Put minions on the crops that sell", "Minions never fill up and work offline. Put them on the crops you use most."],
      ["Seasons matter", "In the wrong season crops grow at a fifth of their speed. Put glass over the field and you never have to think about it."],
    ],
    tricks: [
      ["Let the hoe replant", "Replenish is an enchantment for hoes and axes. It takes one seed out of the harvest and plants the crop again."],
      ["Walk with K", "Press K with a hoe in hand to start the farming macro. It keeps walking, breaks what it passes and turns at the end of the row. /farmspeed sets how fast."],
      ["Start a garden", "/garden turns the chunk you stand in into a farm plot. Milestones and visitors who want crops raise your garden level, which gives more plots and better growth."],
      ["Empty minions with /trust", "Only you can empty a minion, and the people you /trust. Take 1, 64 or everything."],
    ],
  },
  {
    title: "Military", id: "military", lead: "Stay alive, hit hard, then hold land. Defense and ferocity first, then guard androids and the nuclear answer.",
    goals: [
      ["Defense", "100 Defense halves the damage you take, 300 quarters it. A piece of armor's points count ten times as Defense.", of(F, "bastion_chestplate feral_chestplate"), null],
      ["Ferocity weapons", "Fang dagger, goblin cleaver, sunder axe, the feral fang, then the wraithscythe. Every hit lands twice at 100 Ferocity.", of(F, "fang_dagger goblin_cleaver sunder_axe feral_fang wraithscythe"), null],
      ["Drops from the mines", "Goblins, automatons, yogs, sludges and glacite walkers each drop something you need. Fill the Bestiary to get the Techron points.", of(F, "goblin_egg precursor_part sludge_juice magma_core glacite_jewel"), null],
      ["Guard android Mk1", "A robot that guards a place while you're away. All the research up to it costs 474 RP.", of(N, "guard_android_1 android_dock android_chassis"), "androids"],
      ["Guard android Mk2", "Twice as fast, and it goes home by itself to charge. 649 RP for everything up to it.", of(N, "guard_android_2"), "androids_2"],
      ["Guard android Mk3", "The best guard, four times as fast as the first. 1,231 RP for everything up to it.", of(N, "guard_android_3"), "androids_3"],
      ["Warheads", "You need a running reactor and a reprocessor first. One core takes 4 high-assay uranium, 4 plutonium and a high voltage unit.", of(N, "warhead_core arming_key detonator"), "warheads"],
      ["Missiles", "A launch pad under open sky, a rocket booster and a bomb. Range is 30,000 blocks.", of(N, "launch_pad rocket_booster"), "missiles"],
      ["Air defence", "The interceptor satellite stops one missile aimed within 200 blocks of your dishes. Do the space path first to get one up.", of(S, "interceptor_satellite orrery dish"), null],
      ["Hold the land", "Claim banners and nation signs mark your land. The nation table runs your nation.", of(T, "claim_banner land_nation_sign nation_table"), null],
    ],
    metas: [
      ["Defense before weapons", "Armor keeps you alive while the damage tiers come in. Start with the bastion and feral chestplates."],
      ["Androids are the army that stays home", "Guards work off a dock or coal, so they hold a place while you're away. Mk3 is the big one."],
      ["Missiles need an answer", "An interceptor satellite can stop a missile, but only if it's within 200 blocks of your dishes. Build one before you rely on missiles."],
      ["Research costs go up fast", "Everything up to warheads is 509 RP. Everything up to missiles is 1,046."],
    ],
    tricks: [
      ["Program the androids in words", "Click a word to add it, scroll to change the count, drag to move it. There are ready-made programs too."],
      ["Fire a missile", "Place the launch pad under open sky, right-click it with the booster, then with the bomb. Type the target with an empty hand, and launch with an arming key on you. In a nation of two or more, a second member with a key has to launch too, within 30 seconds."],
      ["Arm a bomb by hand or remote", "Set the timer and press Arm, or switch it to remote and fire it with a detonator. Breaking a bomb makes it safe."],
      ["Get home fast", "/sethome makes a home where you stand, /home takes you back. Stand still for 3 seconds."],
    ],
  },
  {
    title: "Research", id: "research", lead: "Research points are the one thing that unlocks everything. Here's what everything really costs.",
    goals: [
      ["The free ones", "Gold pan, hand crank, drafting table and notepad are all 0 RP. Take them first.", of(N, "gold_pan hand_crank drafting_bench"), null],
      ["The cheap metal and power", "Ore sifter, washer, compressor, smelter, cargo and bronze cost 60 RP together. After that go for shafts, the Stirling Engine and electricity, 40 more.", of(N, "ore_sifter ore_washer compressor smelter"), null],
      ["Heavy industry", "Steel. The box itself is 25 RP, with everything before it 132. It needs the electric motor, the compressor, the smelter and power outlets.", of(N, "arc_furnace steel_ingot ore_crusher"), "heavy_industry"],
      ["Circuits and solar", "Circuits are 267 RP with everything before them, solar panels 307.", of(N, "circuit_board advanced_circuit solar_panel"), "circuits"],
      ["Lithium and androids", "Androids are 474 RP with everything before them, lithium 454.", of(N, "miner_android_1 lithium_battery"), "androids"],
      ["Reactors", "A reactor is 359 RP with everything before it, the steam turbine 384, the reprocessor 389.", of(N, "reactor_casing control_rod steam_turbine"), "reactors"],
      ["Warheads and missiles", "Warheads are 509 RP with everything before them, missiles 1,046.", of(N, "warhead_core launch_pad"), "warheads"],
      ["The end", "Quantum is 751 RP with everything before it. Everything the sun has is 1,626. All of the tree together is 2,834.", of(N, "dyson_panel superconductor_ring"), "everything_the_sun_has"],
    ],
    metas: [
      ["Look at the whole price", "A box shows only its own price. You also pay for every box before it. The numbers above count all of that. A lot of it is shared, so the second thing you want is cheaper than it looks."],
      ["Power before industry", "Most of the industry boxes want something from the power part first. Do power, and industry gets quick."],
      ["Nuclear unlocks the late game", "Reactors, reprocessing, warheads and missiles are all in one line. Do them one after the other."],
      ["Points come from play", "Do new things and you get points. Take items apart in the lab for 1 RP each. The guide Research points, fast has the whole list."],
    ],
    tricks: [
      ["Look before you pay", "Click a box on the Research page here. It shows everything it needs first."],
      ["Learn your blueprints", "Almost every item from the tree needs one. Draw it once, sneak and right-click with it, and you know it for good."],
      ["Keep the journal close", "The Scientist's Journal holds your research. Spend points there when you hit a milestone."],
    ],
  },
  {
    title: "Power", id: "power", lead: "Turn a shaft, make electricity, then move it far. Almost every machine in the mods runs off this.",
    goals: [
      ["Shafts and cogs", "A shaft turns, and machines on it work without any wire. A sifter, a washer and a compressor can sit right on one.", of(N, "shaft small_cog large_cog gearbox"), "mechanical_power"],
      ["Water wheels", "Free power for ever, but small: about 2 J/t from a small wheel and 7 from a large one, through a dynamo. Put several on one shaft and they add up.", of(N, "water_wheel large_water_wheel"), "water_wheel"],
      ["Stirling engine", "6 J/t from anything a furnace burns. The best first source: put a cable on it and you're done.", of(N, "stirling_engine"), "stirling_engine"],
      ["Dynamo", "Turns a spinning shaft into power. It wants 128 rpm for the full 14 V. Too slow and it gives under 11 V, and then machines stop.", of(N, "dynamo cable multimeter"), "electricity"],
      ["Batteries", "Six lead-acid cells make one. It holds 120,000 J. A bank holds 800,000.", of(N, "lead_acid_cell battery battery_bank"), "batteries"],
      ["Transformers", "More volts, so the same cable carries more. 2, 4 or 8 times as much.", of(N, "transformer heavy_cable"), "transformers"],
      ["Bigger generators", "Combustion 20 J/t, wind up to 36, geothermal 40. Put them all on one cable, they get along.", of(N, "combustion_generator wind_turbine geothermal_generator"), "wind"],
      ["Reactor power", "40 J/t for every turbine stage, up to 12 stages. That's 480 for one turbine.", of(N, "steam_turbine"), "steam_power"],
    ],
    metas: [
      ["Shafts before wires", "Shafts run machines with no wires at all. Put shafts on the machines you use most."],
      ["Keep lines thin and short", "The weakest cable decides what a line can carry. If it trips, use heavy cable or a transformer, or make two lines."],
      ["Batteries keep the spare", "At night, or while your machines rest, power is wasted without one. Build it before you build more generators."],
    ],
    tricks: [
      ["Gear the dynamo first", "Get it to 128 rpm before you connect machines. Under 11 V they stop."],
      ["Store the spare", "Any spare power goes to a battery. A battery bank is the bigger version."],
    ],
  },
  {
    title: "Woods and water", id: "woods", lead: "Chop, fish and dive. Better axes and rods first, then the armor that pays for the deep water.",
    goals: [
      ["Rookie axe and rod", "The first axe and fishing rod. Enough for the first logs and fish.", of(F, "rookie_axe rookie_rod"), null],
      ["Better axes", "The jungle axe, then the treecapitator. It takes more of the tree at once.", of(F, "jungle_axe treecapitator"), null],
      ["Heartwood", "One log in 500 is heartwood. The heartwood axe is what you make from it.", of(F, "heartwood_axe heartwood"), null],
      ["Better rods", "Prism, tide, storm, then the leviathan rod. Fishing Speed makes them bite sooner.", of(F, "prism_rod tide_rod storm_rod leviathan_rod"), null],
      ["Foraging armor", "The timber chestplate, then the evergreen. Full sets add up.", of(F, "timber_chestplate evergreen_chestplate"), null],
      ["Fishing armor", "The angler chestplate, then the tidal. Sea Creature Chance decides how often something fishes back.", of(F, "angler_chestplate tidal_chestplate"), null],
      ["Deep water", "Guardians need Fishing 20, the leviathan 30. The leviathan scale is the thing to aim for.", of(F, "leviathan_scale tide_pearl"), null],
    ],
    metas: [
      ["Fortune and speed", "Foraging Fortune gives more logs. Fishing Speed makes them bite sooner. Pick the axe and rod by those two."],
      ["Sea creatures are the real goal", "Sea Creature Chance decides how often something fights back. Fishing 30 is the leviathan."],
    ],
    tricks: [
      ["Chop with the bigger axe", "Better axes take more of the tree at once. The treecapitator is the one to get."],
    ],
  },
  {
    title: "Industry", id: "industry", lead: "Steel, circuits, silicon and solar. Each step is built from the one before, so go in this order.",
    goals: [
      ["Steel", "Ore crusher first, then the arc furnace: 40 J/t for 12 seconds an ingot. Two ingots make a plate, and a machine frame is 12 ingots in all.", of(N, "ore_crusher arc_furnace steel_ingot steel_plate machine_frame"), "heavy_industry"],
      ["Coal to diamonds", "192 coal for one diamond. The press needs 128 J/t. Get it early, you'll need many.", of(N, "diamond_press carbon_lump compressed_carbon carbon_chunk synthetic_diamond"), "under_pressure"],
      ["Silicon", "Raw silicon, one crystal, four wafers, then the oven, then boards. Needs up to 80 J/t.", of(N, "crystal_grower silicon_boule wafer_saw silicon_wafer doped_wafer circuit_board advanced_circuit"), "circuits"],
      ["Solar", "The first panel gives 2 J/t. Each better one is built out of four of the last, so a Dyson panel has 256 of the first inside.", of(N, "solar_panel mono_solar_panel concentrator_panel space_grade_panel dyson_panel"), "first_light"],
      ["Helping machines", "Crop accelerators, auto breeders, an XP collector, an item magnet and block breaker and placer.", of(N, "crop_accelerator auto_breeder xp_collector item_magnet block_breaker block_placer"), "helping_hands"],
      ["Androids", "Miner, farmer, woodcutter, fisher and guard, in three versions each. They run on a dock or on coal.", of(N, "android_dock miner_android_1 farmer_android_1 guard_android_1"), "androids"],
      ["Quantum", "Quantum circuits take 16 boards, 32 doped wafers and 768 coal each.", of(N, "quantum_circuit carbonado flow_battery"), "quantum"],
      ["Everything the sun has", "A Dyson panel makes 800 J/t and works at night. The superconductor ring holds 160 MJ.", of(N, "dyson_panel superconductor_ring miner_android_3"), "everything_the_sun_has"],
    ],
    metas: [
      ["Build the chain, not the parts", "Four solar panels make the next one, and every android needs the one before. So make a chest full of the middle parts first."],
      ["Power before the big machines", "Most of the industry branch needs power parts, so do the power path first."],
      ["Machines run the chores", "Crop accelerators, breeders and the XP collector work while you do something else. Get them before the big farms."],
    ],
    tricks: [
      ["Use the parts you make", "Plate and frame come out of the same steel line. Keep spares of both."],
      ["Feed machines from cargo", "Hoppers, pipes or cargo tubes move items without you carrying them."],
    ],
  },
  {
    title: "The lab", id: "lab", lead: "Reactions, glass, grenades and the microscope that shows what anything is made of.",
    goals: [
      ["Mixing mat and beaker", "A mixing mat and a 100 ml beaker, a balance and a burner. The recipe book has every reaction from the start.", of(C, "mixing_mat beaker_100ml balance bunsen_burner recipe_book"), null],
      ["Flasks", "250 ml and 500 ml flasks for bigger mixes.", of(C, "conical_flask_250ml conical_flask_500ml"), null],
      ["Measuring cylinders", "The smaller the cylinder, the finer you can read it. 5 ml to 100 ml.", of(C, "graduated_cylinder_5ml graduated_cylinder_10ml graduated_cylinder_25ml graduated_cylinder_50ml graduated_cylinder_100ml"), null],
      ["Microscopes", "The light microscope first. The electron microscope shows what any item is made of, and needs a high voltage unit.", of(C, "light_microscope electron_microscope high_voltage_unit"), null],
      ["Grenades", "Concussion, smoke, frost, flash, incendiary and gravity, each from a reaction.", of(C, "concussion_grenade smoke_grenade frost_grenade flash_grenade incendiary_grenade gravity_grenade"), null],
    ],
    metas: [
      ["The book does the first 300", "The recipe book leads you through 300 experiments. Do them in order and the reagents come to you."],
      ["High voltage opens the late lab", "The electron microscope and reactors both need a high voltage unit. It takes a dynamo and lead-acid cells, so get electricity first."],
    ],
    tricks: [
      ["Read the smaller cylinder", "A small cylinder reads finer. Measure your mix in the smallest one that fits."],
      ["Make the hand warmers", "They're one of the first useful things a mixture turns into."],
    ],
  },
  {
    title: "Kitchen", id: "kitchen", lead: "Pots, heat, knives and cheese, then a robot chef and a restaurant that makes stars.",
    goals: [
      ["Pots and heat", "A saucepan first, then a cooking pot. Cook on a brick hearth, then an iron stove, then an electric one.", of(K, "saucepan cooking_pot brick_hearth iron_stove electric_stove"), null],
      ["Knives", "Kitchen knife, steel, damascus, then carbonado. Each one makes the cutting marks wider.", of(K, "kitchen_knife steel_knife damascus_knife carbonado_knife"), null],
      ["Cheese", "Four of one make one of the next: cheese, aged, then vintage. Vintage takes 16 cheeses and over half an hour.", of(K, "cheese aged_cheese vintage_cheese"), null],
      ["Robot chefs", "Mk1 needs everything cut. Mk2 is built out of two of them. Mk3 starts from raw food and always gets 3 stars.", of(K, "robot_chef_1 robot_chef_2 robot_chef_3"), null],
      ["Flavour core", "The flavour extractor makes one essence each for sweet, sour, salty, bitter and umami. All five make a flavour core.", of(K, "flavour_extractor flavour_core"), null],
      ["Restaurant", "Set dishes and prices on a menu board. Guests take the free chairs at tables within 16 blocks.", of(K, "menu_board table chair order_bell till"), null],
    ],
    metas: [
      ["Stars are the money", "Finished dishes get 1 to 3 stars from your cuts, heat, timing and plating. More stars, better buffs and better prices."],
      ["Robots first, then the restaurant", "A robot chef makes the food, so the restaurant can run while you do something else."],
    ],
    tricks: [
      ["Read the pot's colour", "White steam is cooking, gold is ready, grey is burning."],
      ["Let the crock and cellar work", "They need no power, only time. Start them early."],
    ],
  },
  {
    title: "Nations", id: "nations", lead: "Found a nation, claim land, build an army, then hold a seat in the world government.",
    goals: [
      ["Found it", "Get an ID and a founding permit from the registrar, then right-click a nation table. $250 from your wallet.", of(T, "nation_table"), null],
      ["Claim land", "Each claim banner takes one chunk, from $500 out of the treasury. Every chunk costs more than the last.", of(T, "claim_banner map_table"), null],
      ["Make it yours", "Paint a flag, hang banners and print posters.", of(T, "flag_pole land_wall_banner land_poster land_nation_sign"), null],
      ["Stay in touch", "The field radio talks to your nation only. The pocket scanner shows your land and nearby mobs.", of(T, "land_field_radio land_pocket_scanner"), null],
      ["Build an army", "Military points: platoon ground 25, soldiers 15, every satellite in orbit 150, every nuke 400, and each new kind of other weapon 10. /nation military shows the breakdown.", of(N, "little_sun launch_pad"), null],
      ["The world government", "Optional, for operators. Mark two corners of a building with the government wand. Seats can propose news, a world tax and grants.", of(T, "government_wand"), null],
    ],
    metas: [
      ["Satellites count for the most", "Each one in orbit is 150 military points, the second biggest source after a nuke. The space path pays off here too."],
      ["A nuke counts while it's carried", "It counts while a citizen carries it, or it stands on your land or a launch pad. Not while it's in a chest."],
    ],
    tricks: [
      ["Check the breakdown", "/nation military shows where your points come from, so you know what to add next."],
      ["Use /home", "/home takes you to your main home."],
    ],
  },
  {
    title: "Seasons", id: "seasons", lead: "Read the sky, dress for it, bottle the year and farm all year round.",
    goals: [
      ["See it coming", "A barometer shows the next two days. Launch a weather satellite and you see a week.", of(W, "barometer weather_panel weather_satellite"), null],
      ["Dress for it", "Above 36 °C you get hungry in the open. Below -8 °C you freeze, unless you wear any armor or stand by a fire.", of(W, "field_thermometer thermal_chestplate"), null],
      ["Catch essences", "A season still fills a glass bottle every two minutes. Each season has its own essence, and so do storms, snow, sun and fog.", of(W, "season_still spring_dew summer_ember autumn_amber winter_rime storm_charge"), null],
      ["Press crystals", "Sixteen essences make one crystal. You need all four seasons, so start in spring.", of(W, "essence_condenser spring_crystal summer_crystal autumn_crystal winter_crystal"), null],
      ["Farm all year", "Sprinklers speed crops up. Grow lamps and climate controllers let them ignore the season.", of(W, "sprinkler_1 sprinkler_2 sprinkler_3 grow_lamp climate_controller_1"), null],
      ["Change the sky", "The weather machine takes an essence and 1,000,000 J, the season engine a crystal and 20,000,000 J.", of(W, "weather_core weather_machine heart_of_the_year season_engine"), null],
    ],
    metas: [
      ["Crystals need all four seasons", "16 essences make one crystal, and you want one of every season. Fill a chest with essences while the season lasts."],
      ["Out of season crops slow down", "They grow at 20 % and stop in winter. Under glass they grow all year."],
    ],
    tricks: [
      ["Harvest with the right scythe", "The harvest scythe, then the scythe of the four seasons."],
      ["Keep a fire by you", "Standing by one stops the cold, even without armor."],
    ],
  },
  {
    title: "Space", id: "space", lead: "Look up, launch satellites, then send a drone to other worlds.",
    goals: [
      ["Look up", "Drag the night sky with a telescope and hold a faint star until it's sharp. The first one to find a star may name it.", of(S, "telescope"), null],
      ["Satellite bus", "The body of every satellite. It needs foil, gyroscopes, a star tracker, a flight computer and an ion thruster. Get alloys, advanced circuits and a power crystal first.", of(S, "thermal_foil gyroscope star_tracker flight_computer ion_thruster satellite_bus payload_fairing"), null],
      ["The pad", "Place a Rocket Pad in the Overworld with open sky above it. Right-click it with a Rocket Stage, then with 12 Rocket Fuel.", of(S, "rocket_pad rocket_stage rocket_fuel"), null],
      ["Satellites", "Right-click the Orrery within 40 blocks of a pad, open Satellites and press Load. Up to 6 go on one rocket. A satellite stays up for 60 days.", of(S, "survey_satellite weather_satellite solar_satellite relay_satellite interceptor_satellite"), null],
      ["Drone to other worlds", "Load the pad with the drone and press Send in Worlds. You need a relay satellite for the asteroids, Europa and Titan.", of(S, "drone orrery relay_satellite moon_dust helium_3"), null],
      ["Star siphon", "Fills empty cells with plasma, for 20 to 200 J/t. The Sun by day, other stars at night.", of(S, "star_siphon empty_cell neutron_fleck"), null],
      ["Space telescope", "A satellite bus with a telescope, solar wings, foil and a gyroscope. Works by day and in the rain. Take 13 photos, each further away than the last.", of(S, "space_telescope"), null],
    ],
    metas: [
      ["Relay before far worlds", "The asteroids, Europa and Titan all need a relay satellite."],
      ["Interceptors stop missiles", "One stops a missile aimed within 200 blocks of your dishes."],
    ],
    tricks: [
      ["Load by hand or from the Orrery", "Right-click the pad with everything, then with an empty hand. Sneak and right-click to unload."],
      ["Scan from orbit", "The survey satellite shows ore on the Orrery's orbit page."],
    ],
  },
  {
    title: "Minions", id: "minions", lead: "Minions work while you're away, even with the world closed. Place the right ones, fuel them, and make room for more.",
    goals: [
      ["Place your first", "Cobblestone, iron or wheat. Cobblestone is just 8 cobblestone and a wooden pickaxe.", of(F, "cobblestone_minion iron_minion wheat_minion"), null],
      ["Make the ground right", "A minion needs its own 5 by 5 floor of the right block, or it gets sad and stops.", of(F, "cobblestone_minion"), null],
      ["Fuel it", "Give it coal in its own screen. Oil barrels, volta and magma cores work too, and raise its tier with what it makes.", ["minecraft:coal"].concat(of(F, "oil_barrel volta magma_core")), null],
      ["Get more room", "You start with 5. Every different minion you make counts, and so does every tier. 5 give the first new slot, 15 the second.", [], null],
      ["Rare minions", "The rare ones are slow. A diamond minion takes 2 hours for one item, so set it and come back.", of(F, "diamond_minion emerald_minion ruby_minion glacite_minion titanium_minion"), null],
      ["Empty it", "It never fills up. Take 1, 64 or everything. Only you can, and the people you /trust.", [], null],
    ],
    metas: [
      ["Pick by what you need", "Crop minions for farming, mining minions for ore, and the rare ones for gems and glacite."],
      ["Keep the floor right", "A wrong floor stops the minion. Check the 5 by 5 floor before you walk away."],
      ["Room is the limit", "Slots come from making different minions, not from levels. Cheap ones count as much as dear ones, so make one of every kind first. /minions sells up to 6 more."],
    ],
    tricks: [
      ["Fuel before you leave", "Fuel makes a minion faster, so give it some before you log off."],
      ["Trust a friend", "/trust lets someone empty your minions for you, and /trust nation everybody in your nation."],
    ],
  },
  {
    title: "Combat", id: "combat", lead: "Stay standing in the mines and the glacite tunnels, hit harder, and fill the Bestiary on the way.",
    goals: [
      ["Armor for Defense", "100 Defense halves the damage you take, 300 quarters it. A piece of armor's points count ten times as Defense.", of(F, "bastion_chestplate feral_chestplate"), null],
      ["Ferocity", "100 Ferocity means every hit lands twice, 200 three times. 50 means every second one does. Start with the fang dagger.", of(F, "fang_dagger sunder_axe feral_fang walker_blade tidepiercer stormbow"), null],
      ["What lives down there", "Goblins and golden goblins, treasure hoarders, automatons, thysts, sludges, yogs, stone worms, glacite walkers and their bowmen. Each drops something you need.", of(F, "goblin_egg precursor_part sludge_juice magma_core worm_membrane glacite_jewel"), null],
      ["Fill the Bestiary", "/bestiary lists every mob and what it drops. Each has 12 tiers. Every tier is a Techron point, every 5 are +1 Health and every 20 +1 Magic Find.", [], null],
      ["Magic Find", "It raises every odd in the mod a little. It never makes a rare thing common.", of(F, "fine_citrine"), null],
      ["Sorrow set", "Ghosts drift through the glacite tunnels, and about one in 800 leaves sorrow behind. The whole set gives 100 Magic Find, and needs something from every mine, field, wood, sea and the wither.", of(F, "sorrow sorrow_helmet sorrow_chestplate sorrow_leggings sorrow_boots"), null],
      ["Enchant the last level", "The rarest enchantments need an arcane tome for their last level. Use the enchanting table and the auto enchanter.", of(F, "arcane_tome"), null],
    ],
    metas: [
      ["Defense keeps the run going", "Health and Defense first, then ferocity. The ten hearts on your screen show how much of all of it is left."],
      ["Bestiary pays for itself", "Every tier is a Techron point, and the milestones add Health and Magic Find. Kill what you meet, even when you aren't after it."],
      ["Magic Find rewards patience", "It only makes rare drops more likely, so it helps most after the basic gear is done."],
    ],
    tricks: [
      ["Check the Bestiary", "/bestiary shows what each mob drops, so you know what to hunt."],
      ["Use the wardrobe", "/wardrobe swaps whole armor sets, so you can switch between mining and fighting gear."],
      ["Go home to heal", "/home takes you to your main home, and food heals a share of your Health."],
    ],
  },
  {
    title: "Metal", id: "metal", lead: "From a sifted pile of ore to your first alloy. Every metal goes through the same line.",
    goals: [
      ["Sift", "The ore sifter shakes sifted ore into grit, one kind for each metal.", of(N, "ore_sifter ferrous_grit cuprous_grit stannic_grit"), "ore_sifter"],
      ["Wash", "The ore washer turns grit into real elements you can weigh. It needs water.", of(N, "ore_washer pebble"), "ore_washer"],
      ["Press", "The compressor turns 9 of a size into the next size up, and back.", of(N, "compressor bunch pack"), "compressor"],
      ["Smelt", "Cast metal into ingots, or mix two into an alloy. Iron needs the bellows, so put a crank on the smelter.", of(N, "smelter"), "smelter"],
      ["Bronze", "8 copper and 1 tin make 9 bronze. The smelter only takes what it needs.", of(N, "bronze_ingot"), "bronze"],
      ["Cargo", "Cargo tubes and nodes move items from one machine to the next.", of(N, "cargo_tube cargo_input_node cargo_output_node"), "cargo"],
      ["Cargo manager", "Join it to the tubes and it lists every node, so you can change any filter from one place. Another node clicked onto one gives it a second and a third page.", of(N, "cargo_manager"), "cargo"],
    ],
    metas: [
      ["One line, many chests", "Give an item in a cargo filter its own channel with the mouse wheel. Then one tube sorts everything."],
      ["Press your stock", "Nine of one size make one of the next, so keep the small pieces pressed to save room."],
    ],
    tricks: [
      ["Work the mass out first", "Write the recipe in the notepad before you cast bronze, so the mix is right the first time."],
    ],
  },
  {
    title: "Nuclear", id: "nuclear", lead: "Get protected, make fuel, build the reactor, then turn steam into power, reuse what's left and end with fusion.",
    goals: [
      ["Get protected first", "A geiger counter clicks when it's bad. Each piece of the hazmat suit keeps out 24 %.", of(N, "geiger_counter hazmat_helmet hazmat_chestplate hazmat_leggings hazmat_boots iodine_tablets"), "radioactivity"],
      ["Split your first atom", "The fission chamber fires one neutron at one atom. Every new pair of pieces pays 3 RP.", of(N, "fission_chamber"), "splitting_atoms"],
      ["Make fuel", "Leach tank (24 J/t), fluorinator (32), gas centrifuge (40 each) and fuel press (24). Uranic grit in, a fuel rod out. Put centrifuges in a row to make them faster.", of(N, "leach_tank fluorinator gas_centrifuge fuel_press leu_fuel_rod"), "fuel_cycle"],
      ["Build the reactor", "A closed box, 3 to 11 blocks wide inside, with fuel channels, graphite and a control rod for about every three channels. It needs water even after you switch it off.", of(N, "reactor_casing fuel_channel graphite_block control_rod reactor_controller water_port steam_port"), "reactors"],
      ["Turn steam into power", "Up to 12 turbine stages behind one generator, 40 J/t each. A cooling tower gives you the water back.", of(N, "steam_turbine turbine_stage cooling_tower"), "steam_power"],
      ["Reuse the leftovers", "The reprocessor gets plutonium out of spent rods. Seal the waste in a cask.", of(N, "reprocessor plutonium waste_cask"), "reprocessing"],
      ["Pick a kind of reactor", "One block in the wall changes it. A steam separator gives half as much power again, but the steam is radioactive. A salt exchanger with thorium gives 40 % more and can't melt.", of(N, "steam_separator salt_exchanger thorium_fuel_rod"), "boiling_water"],
      ["Breed plutonium and tritium", "Load a breeder or lithium rod for every two real fuel rods. A neutron reflector in the wall makes it four times as fast: leave the graphite out and use MOX or high-assay rods.", of(N, "neutron_reflector fertile_fuel_rod lithium_fuel_rod bred_fuel_rod tritium_cell"), "breeding"],
      ["Light a fusion ring", "2,000,000 J, a deuterium and a tritium cell to start it. Then over 3,000 J/t. Keep the field as high as the feed and it never goes out.", of(N, "fusion_core fusion_vessel fusion_magnet deuterium_cell tritium_cell"), "fusion_power"],
    ],
    metas: [
      ["Keep the water on", "The reactor needs water even after you shut it down, so the pumps are part of the reactor."],
      ["Stages add up", "Up to 12 turbine stages go behind one generator, so more stages means more power from the same steam."],
    ],
    tricks: [
      ["Stand centrifuges in a row", "They speed up together when they stand next to each other."],
      ["Lower the feed first", "If a fusion ring's stability falls, turn the feed down. It only goes out, it never blows up, but you pay the start-up again."],
      ["Seal the waste", "Spent fuel goes in a waste cask, not a chest."],
    ],
  },
  {
    title: "Fluids", id: "fluids", lead: "Pumps, pipes and tanks. Pick the pipe for what you pump, or the acid eats it.",
    goals: [
      ["Pump", "The first pump moves fluid from one place to another.", of(N, "pump"), "fluids"],
      ["Copper pipe", "Fine for water. Acid eats it, so switch before you pump any.", of(N, "copper_pipe"), "fluids"],
      ["Lead and glass pipes", "Lead for acid, glass where you want to see what's moving.", of(N, "lead_pipe glass_pipe"), "fluids"],
      ["Tanks", "A tank holds fluid for later. Column and poly tanks hold more, the pressure vessel most.", of(N, "tank column_tank poly_tank pressure_vessel"), null],
    ],
    metas: [
      ["Match the pipe to the fluid", "Acid eats copper, so use lead for it. Copper is fine for water."],
      ["Bigger tanks, fewer pumps", "A pressure vessel holds the most, so the pumps run less often."],
    ],
    tricks: [
      ["Check before you pump", "Look at what's going through a pipe before you start the pump."],
    ],
  },
  {
    title: "Carrying", id: "carrying", lead: "Sacks, compactors and storage units. Carry more and sell by yourself.",
    goals: [
      ["Small sacks", "Right-click a sack to put it away for good. What you gather goes there by itself, and /sacks gets it back.", of(F, "small_mining_sack small_gem_sack small_farming_sack small_foraging_sack small_fishing_sack"), null],
      ["Medium and large sacks", "The medium sacks, then the large ones. Each kind has its own.", of(F, "medium_mining_sack large_mining_sack large_farming_sack large_fishing_sack"), null],
      ["Compactors", "Press 160 of something into 1 and back whenever you like. 160 of those make a brick, and 160 bricks a crate.", of(F, "dense_cobblestone brick_cobblestone crate_cobblestone"), null],
      ["Personal compactor", "It compacts while you gather. Shift-click in /compactor to pick how far it goes.", of(F, "personal_compactor_4000 personal_compactor_7000"), null],
      ["Storage units", "One kind of item, a whole lot of it. Right-click puts in, a hit takes out.", of(F, "wooden_unit copper_unit iron_unit gold_unit diamond_unit"), null],
      ["Sell by yourself", "/autosell sells what you put on its list to the Admin Shop every 5 seconds, out of your sacks too.", [], null],
    ],
    metas: [
      ["Sacks before compactors", "Sacks hold what you gather, and compactors make it smaller. Get the sacks first."],
      ["Storage for the stock", "Use storage units for the things you hoard in large numbers."],
    ],
    tricks: [
      ["Use /sacks", "It gets your sacks back when you need them."],
      ["Wardrobe and vault", "/wardrobe swaps whole armor sets, and /vault is a chest you have everywhere."],
    ],
  },
  {
    title: "Techron Level", id: "level", lead: "Every skill, minion and commission adds points. Level up for the rewards.",
    goals: [
      ["Everything counts", "Skills, Collections, Miner's Glory, commissions, the garden, minions, the Bestiary, advancements, playing, fighting and travelling. 100 points are a level.", [], null],
      ["See what's next", "/level shows your progress, where the points come from and what every level pays. Every tenth pays five times as much.", [], null],
      ["Sack of sacks", "Level 3 opens it.", [], null],
      ["Wardrobe and vault", "Level 5 opens the wardrobe. Level 8 opens the portable vault.", [], null],
      ["Second job", "Level 10 gives a second job. Level 20 gives a third.", [], null],
    ],
    metas: [
      ["Level by playing", "Every part of the mod adds points, so you don't need to focus on one thing to level."],
    ],
    tricks: [
      ["Use /menu", "It opens every menu, and /stats shows your numbers."],
    ],
  },
  {
    title: "Androids", id: "androids", lead: "Program them in words, put them down, and let them work. Miner, farmer, woodcutter, fisher, guard.",
    goals: [
      ["Build a Mk1", "Put it down, right-click it and write it a program out of words. It runs on a dock or on coal.", of(N, "android_dock miner_android_1 farmer_android_1 woodcutter_android_1 fisher_android_1 guard_android_1"), "androids"],
      ["Mk2", "Twice as fast. Holds 200,000 J, goes home by itself and carries on where it was.", of(N, "miner_android_2 farmer_android_2 woodcutter_android_2 fisher_android_2 guard_android_2"), "androids_2"],
      ["Mk3", "Four times as fast as the first, and holds a million J. It needs quantum circuits.", of(N, "miner_android_3 farmer_android_3 woodcutter_android_3 fisher_android_3 guard_android_3"), "androids_3"],
    ],
    metas: [
      ["Mk3 for the big jobs", "A Mk1 is fine for a small field or a tree farm. For a whole mine you want a Mk2 or Mk3."],
    ],
    tricks: [
      ["Use the ready-made programs", "There are ready-made ones, so you can start without writing your own."],
      ["Write programs in words", "Click a word to add it, scroll to change the count, drag to move it, right-click to throw it out."],
    ],
  },
  {
    title: "Building and travel", id: "building", lead: "Hooks, staffs, launch pads and wands. Get around fast and build big.",
    goals: [
      ["Hook", "A grappling hook pulls you across gaps.", of(F, "grappling_hook"), null],
      ["Staff", "A blink staff skips 8 blocks.", of(F, "blink_staff"), null],
      ["Launch pads", "A line of launch pads makes a road.", of(F, "launch_pad"), null],
      ["Wands", "The builder's wand carries a wall on by one layer. The canal wand runs water from one end to the other. Both do 50 blocks at once, and only on land your nation has claimed.", of(F, "builders_wand water_wand"), null],
      ["Home and spawn", "/homes shows all your homes, /home takes you to your main one, /spawn to the server's spawn. Stand still for 3 seconds.", [], null],
    ],
    metas: [
      ["Claim the land first", "The wands work only on land your nation has claimed, so claim before you build."],
    ],
    tricks: [
      ["Use launch pads for roads", "A line of pads moves you faster than walking."],
    ],
  },
  {
    title: "Bestiary", id: "bestiary", lead: "Every mob you kill counts. Fill the Bestiary to get Techron points, Health and Magic Find.",
    goals: [
      ["Open it", "/bestiary lists every mob there is and what the ones down here drop.", [], null],
      ["The mines", "Goblins, golden goblins, treasure hoarders, automatons, thysts, sludges, yogs, stone worms, glacite walkers and their bowmen. Each drops something you need.", of(F, "goblin_egg precursor_part sludge_juice magma_core worm_membrane glacite_jewel"), null],
      ["The waters", "Sea walkers come first. Guardians need Fishing 20, the leviathan 30.", of(F, "leviathan_scale tide_pearl"), null],
      ["Each mob has 12 tiers", "Every tier is a Techron point. Every 5 tiers are +1 Health, and every 20 are +1 Magic Find.", [], null],
    ],
    metas: [
      ["Kill what you meet", "Every kill adds to a tier, so you fill the Bestiary as you go, without hunting for it."],
      ["Health and Magic Find come in steps", "Every 5 tiers gives 1 Health and every 20 gives 1 Magic Find, so the milestones add up."],
    ],
    tricks: [
      ["Check drops before you hunt", "/bestiary shows what each mob drops, so you only go after the ones you need."],
    ],
  },
  {
    title: "Chemistry", id: "chemistry", lead: "The recipe book, the reactions and the items they make. Start with the book and work through it in order.",
    goals: [
      ["Open the recipe book", "The book has every reaction from the start, and leads you through 300 experiments.", of(C, "recipe_book"), null],
      ["First reactions", "Start with a mixing mat, a beaker and a burner. Use a test tube and a conical flask for the first experiments.", of(C, "mixing_mat beaker_100ml bunsen_burner test_tube conical_flask_250ml reagent_jar"), null],
      ["Items from mixtures", "Some mixtures turn into items: coloured glass, dyes, hand warmers, fertiliser and grenades.", of(C, "hand_warmer npk_fertiliser concussion_grenade"), null],
      ["Find out what's stuck", "Click a machine or a glass with the lab inspector and the chat says what it's waiting for. Dirty chemicals make fewer items, and optical glass or filaments won't work with them at all.", of(C, "lab_inspector centrifuge"), null],
      ["Name the mystery sample", "Open one and you get a jar with no name. Use the flame loop, water and a pH meter, then print its name on it. The right name pays 3 RP.", of(C, "mystery_sample flame_test_loop ph_meter label_maker"), null],
      ["Fit modules", "The stirrer module makes solids react faster on a burner. The wind shield gives a burner or hot plate half as much heat again.", of(C, "stirrer_module wind_shield"), null],
      ["Look closer", "The electron microscope shows what any item is made of. It needs a high voltage unit.", of(C, "light_microscope electron_microscope high_voltage_unit"), null],
    ],
    metas: [
      ["Follow the book", "The book leads you through 300 experiments in order, so following it is the fastest path."],
      ["High voltage opens the late lab", "The electron microscope and the reactors both need a high voltage unit."],
    ],
    tricks: [
      ["Check the Chemistry page", "The Chemistry page on the wiki lists every reaction, so you can look a recipe up before you mix."],
    ],
  },
];
