// how to max out a field: what to get first, what the good players do, and the small tricks.
// goals: [title, text, items, research to unlock], weakest or earliest first.
// metas and tricks: [title, text] only.
const N = "techron_nuclear:", C = "techron_chemistry:", S = "techron_celestial:", W = "techron_seasons:", T = "techron_nations:", F = "techron_frontier:";
const of = (p, s) => s.split(" ").map(x => p + x);
// research totals include every node it needs first, read off the tree
export const PATHS = [
  {
    title: "Mining", id: "mining", lead: "From a rookie pickaxe to a sovereign drill. Get them in this order and you never waste a gem.",
    goals: [
      ["Rookie to promising", "Your first pickaxe, then the promising one. Enough to break a mithril vein.", of(F, "rookie_pickaxe promising_pickaxe"), null],
      ["Mithril Mines", "Find the mine with a mine compass and follow the shaft down. Mithril comes first, then titanium, gemstones and the glacite tunnels.", of(F, "mine_compass mithril_pickaxe"), null],
      ["Refine the pickaxe", "Refined mithril, then titanium. Each one is made in the forge.", of(F, "refined_mithril_pickaxe titanium_pickaxe refined_titanium_pickaxe"), null],
      ["First drill", "The forge builds mithril drill M-226, then M-326. The second keeps the gems and parts of the first.", of(F, "drill_motor mithril_drill_226 mithril_drill_326"), null],
      ["Engine and tank", "The mithril-plated engine and the mithril-infused tank. Each one has a better version: titanium, ruby, sapphire and amber engines; titanium, gemstone and sovereign tanks.", of(F, "mithril_engine mithril_tank titanium_engine titanium_tank"), null],
      ["Titanium drills", "DT-355 up to DT-655. The forge turns each one into the next and keeps its gems and parts.", of(F, "titanium_drill_355 titanium_drill_455 titanium_drill_555 titanium_drill_655"), null],
      ["Sovereign drill", "The top drill. It takes the amber engine and the perfectly-cut tank.", of(F, "sovereign_drill amber_engine sovereign_tank"), null],
      ["Gems to perfect", "40 of one quality make one of the next, and 4 flawless ones make a perfect one. Start with the gemstone gauntlet so the drill doubles a quarter of them.", of(F, "rough_ruby flawed_ruby fine_ruby flawless_ruby perfect_ruby gemstone_gauntlet"), null],
      ["Carry it all", "A large mining sack, then a personal compactor. It presses what you gather while you work.", of(F, "large_mining_sack personal_compactor_7000"), null],
    ],
    metas: [
      ["Keep the drill running", "Fill its barrel with oil, biofuel or volta. The engine makes the drill better and the tank holds the fuel, so those are the first upgrades after the drill itself."],
      ["Spend Miner's Glory on the rows you use", "Every level gives tokens. Each row takes its own powder: mithril, gemstone or glacite. Pick the rows for the vein you mine most."],
      ["Commissions pay for the next drill", "You always have a few running, on the last tab of the J screen. Finish them while you mine."],
      ["Fortune is the number to chase", "100 Mining Fortune doubles what you get. Press J to see your numbers, and gear for fortune before anything else."],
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
      ["Fortune first", "Harvest fortune decides what every other hoe is worth, so push it to 100 before you buy the next hoe tier."],
      ["Enter every contest you can", "Medals decide the rank. The top 60 % get bronze, 30 % silver, 10 % gold, 5 % platinum and 2 % diamond."],
      ["Put minions on the crops that sell", "Minions never fill up and work offline. Put them on the crops you use most."],
      ["Seasons matter", "Sprinklers speed crops up. Grow lamps and climate controllers let them ignore winter, so plant on the same schedule all year."],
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
      ["Ferocity weapons", "Fang dagger, goblin cleaver, sunder axe, then the feral fang. Every hit lands twice at 100 Ferocity.", of(F, "fang_dagger goblin_cleaver sunder_axe feral_fang"), null],
      ["Drops from the mines", "Goblins, automatons, yogs, sludges and glacite walkers each drop something you need. Fill the Bestiary to get the Techron points.", of(F, "goblin_egg precursor_part sludge_juice magma_core glacite_jewel"), null],
      ["Guard android Mk1", "A guard you can program and leave at a dock. It needs the androids tree: 474 RP with everything it needs first.", of(N, "guard_android_1 android_dock android_chassis"), "androids"],
      ["Guard android Mk2", "Mk2 needs androids and lithium. 649 RP in total.", of(N, "guard_android_2"), "androids_2"],
      ["Guard android Mk3", "The top guard. It needs quantum circuits too. 1,231 RP in total.", of(N, "guard_android_3"), "androids_3"],
      ["Warheads", "Reactors and reprocessing come first. One core takes 4 high-assay uranium, 4 plutonium and a high voltage unit.", of(N, "warhead_core arming_key detonator"), "warheads"],
      ["Missiles", "A launch pad under open sky, a rocket booster and a bomb. Range is 30,000 blocks.", of(N, "launch_pad rocket_booster"), "missiles"],
      ["Air defence", "The interceptor satellite stops one missile aimed within 200 blocks of your dishes. Do the space path first to get one up.", of(S, "interceptor_satellite orrery dish"), null],
      ["Hold the land", "Claim banners and nation signs mark your land. The nation table runs your nation.", of(T, "claim_banner land_nation_sign nation_table"), null],
    ],
    metas: [
      ["Defense before weapons", "Armor keeps you alive while the damage tiers come in. Start with the bastion and feral chestplates."],
      ["Androids are the army that stays home", "Guards work off a dock or coal, so they hold a place while you're away. Mk3 is the big one."],
      ["Missiles need an answer", "An interceptor satellite can stop a missile, but only if it's within 200 blocks of your dishes. Build one before you rely on missiles."],
      ["Research costs go up fast", "Missiles need quantum and warheads: 1,046 RP with everything it needs. Warheads alone are 509."],
    ],
    tricks: [
      ["Program the androids in words", "Click a word to add it, scroll to change the count, drag to move it. There are ready-made programs too."],
      ["Fire a missile", "Place the launch pad under open sky, right-click it with the booster, then with the bomb. Type the target with an empty hand, and launch with an arming key on you."],
      ["Arm a bomb by hand or remote", "Set the timer and press Arm, or switch it to remote and fire it with a detonator. Breaking a bomb makes it safe."],
      ["Get home fast", "/home takes you to your nation's capital. Stand still for 3 seconds."],
    ],
  },
  {
    title: "Research", id: "research", lead: "Research points are the one thing that unlocks everything. Pick by what each node costs with everything it needs first, not by its own price.",
    goals: [
      ["Free nodes", "Gold pan, hand crank, drafting bench and notepad are all 0 RP. Take them first.", of(N, "gold_pan hand_crank drafting_bench"), null],
      ["The cheap metal and power", "Ore sifter, washer, compressor, smelter, cargo and bronze together come to 60 RP. Then the power branch: shafts, electricity, batteries, motors and fluids.", of(N, "ore_sifter ore_washer compressor smelter"), null],
      ["Heavy industry", "25 RP. It needs electric motor, compressor, smelter and power outlets, so the power branch comes first. Closure 132 RP.", of(N, "arc_furnace steel_ingot ore_crusher"), "heavy_industry"],
      ["Circuits and solar", "Circuits 267 RP with everything it needs. First light, the solar panels, is 307.", of(N, "circuit_board advanced_circuit solar_panel"), "circuits"],
      ["Lithium and androids", "Androids is 474 RP with everything it needs. Lithium is 454.", of(N, "miner_android_1 lithium_battery"), "androids"],
      ["Reactors", "Reactors 359 RP with everything. Reprocessing is 389, and steam turbines 384.", of(N, "reactor_casing control_rod steam_turbine"), "reactors"],
      ["Warheads and missiles", "Warheads 509 RP, missiles 1,046 RP with quantum.", of(N, "warhead_core launch_pad"), "warheads"],
      ["The end", "Quantum is 751 RP. Everything the sun has is 1,626 RP with everything it needs. The whole tree is 2,834 RP.", of(N, "dyson_panel superconductor_ring"), "everything_the_sun_has"],
    ],
    metas: [
      ["Read the closure, not the node", "A node's price is only its own. Its closure is everything it needs first. Closures overlap, so one node's prerequisites often cover another's."],
      ["Power before industry", "Most of the industry branch needs power parts. Do the power branch first and the industry nodes cost less time to reach."],
      ["Nuclear unlocks the late game", "Reactors, reprocessing, warheads and missiles all sit on one branch. Plan it as one trip."],
      ["Points come from play", "Research points come from your xp and from milestones. Spend them as the milestones come in."],
    ],
    tricks: [
      ["Check what a node needs", "Open a node on the research page. Every prerequisite shows, so you see the full cost before you spend anything."],
      ["Use the drafting bench", "Almost every item from the tree is made on it. Unlock the bench early, it's free."],
      ["Keep the journal close", "The Scientist's Journal holds your research. Spend points there when you hit a milestone."],
    ],
  },
  {
    title: "Power", id: "power", lead: "Turn a shaft, make electricity, then move it far. Almost every machine in the mods runs off this.",
    goals: [
      ["Shafts and cogs", "A shaft gives machines speed and a cog moves it on. Sifters, washers and compressors run straight off one.", of(N, "shaft small_cog large_cog gearbox"), "mechanical_power"],
      ["Water wheels", "Free power. Stack several on one shaft and they add up.", of(N, "water_wheel large_water_wheel"), "water_wheel"],
      ["Stirling engine", "Burns anything a furnace does.", of(N, "stirling_engine"), "stirling_engine"],
      ["Dynamo", "Gear a dynamo up to 128 rpm for the full 14 V. Machines stop under 11 V.", of(N, "dynamo cable multimeter"), "electricity"],
      ["Batteries", "Six lead-acid cells make a battery. It fills when there's spare power.", of(N, "lead_acid_cell battery battery_bank"), "batteries"],
      ["Transformers", "A line trips at the limit of its thinnest cable. A transformer gets far more power through the same one.", of(N, "transformer heavy_cable"), "transformers"],
      ["Bigger generators", "Combustion, wind and geothermal. Each one has a converter inside, so they can share a line.", of(N, "combustion_generator wind_turbine geothermal_generator"), "wind"],
      ["Reactor power", "The steam turbine needs a reactor. The rest of the power tree is built on what this makes.", of(N, "steam_turbine"), "steam_power"],
    ],
    metas: [
      ["Shafts before wires", "Shafts run machines with no wires at all. Put shafts on the machines you use most."],
      ["Keep lines thin and short", "Cable limits are set by the thinnest piece. Use a transformer to get the most through one line."],
      ["Batteries keep the spare", "A battery fills when there's power to spare, so none of it is wasted. Build them before the generators run short."],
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
];
