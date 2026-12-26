"""tooltips that live in java instead of a lang file (nations and seasons). keep these the same as Lore.of(...) and appendHoverText."""
N = 'techron_nations:'
S = 'techron_seasons:'
H = 'techron_shopkeepers:'
# item: rarity, type, stats, text, abilities (name, click, text), notes
LORE = {
    H + 'techron_light': ('common', 'Block', [], 'A panel that shines blue by itself. The edges of the Hotbox tower are made of it.', [], []),
    H + 'white_techron_light': ('common', 'Block', [], 'A panel that shines white by itself.', [], []),
    N + 'government_wand': ('legendary', 'Admin Tool', [], 'Marks out the building of the central government.', [('Mark', 'Right Click', 'Click one corner of the building, then the opposite one. Then pick who runs it and what it decides.'), ('Whole Height', 'Sneak + Right Click', 'The same, but from bedrock to the sky. For a whole town.')], ['Only for server admins. /nations central setup gives you one.']),
    H + 'hologram_projector': ('legendary', 'Admin Block', [], 'Projects a hologram above itself.', [('Next Picture', 'Sneak + Right Click', 'Goes through the logo, a globe, live market prices, the map of nations and more.')], ['Only for server admins.']),
    H + 'showpipe_feeder': ('legendary', 'Admin Block', [], "Sends items through the Glass Cargo Tubes next to it, over and over. They're only pictures, so it never runs out and nobody can take them.", [], ['Only for server admins.']),
    H + 'lift_pad': ('legendary', 'Admin Block', [], 'Stand on it and a lift takes you up. Stand at the top and it takes you back.', [('Set the Height', 'Command', '/lift <blocks> while looking at it.')], ['Only for server admins.']),
    N + 'flag_pole': ('rare', 'Block', [('Height', '3 blocks'), ('Wind', 'Gusts, stronger in rain')], "A polished steel pole with a gold finial. It flies your nation's flag and changes the moment the flag does.",
                      [('Flag Studio', 'Right Click', 'Open the flag studio and paint a new flag for your whole nation.')], ['Needs the Edit Flag rank power to change the flag.']),
    N + 'claim_banner': ('epic', 'Block', [('Claims', '1 chunk'), ('Cost', 'From $500, paid by the treasury')], 'Plant it and the land is yours. Capital land grows from your capital, army land goes anywhere. Every chunk costs more than the last.',
                         [('Plant the Flag', 'Place', 'Claim this chunk as Capital land.'), ('Hold the Line', 'Sneak + Place', 'Claim this chunk as Platoon Ground for your army, anywhere you stand.')], ['Needs the Claim Land rank power.']),
    N + 'map_table': ('legendary', 'Block', [('Range', 'Your whole region'), ('Views', "Bird's Eye · Satellite · Hologram · Orbit")], 'A glass table that projects the land around you. Nations glow in their colours, borders light up where land changes hands.',
                      [('Command the Land', 'Right Click', 'Claim, release, change land types and hand out plots.'), ('Town Planner', 'Shift + Drag', 'Paint the shape of your towns over your Living Space.')], ['Live imagery needs a survey satellite in orbit.']),
    N + 'land_wall_banner': ('uncommon', 'Decoration', [('Size', '1 x 2 blocks')], 'A long cloth banner for halls and gates: your whole flag stretched down to a swallowtail end.', [], ['Hangs on walls.']),
    N + 'land_nation_sign': ('rare', 'Decoration', [('Glow', 'Always lit')], 'A hologram sign with your flag and name. Put it on a wall or stand it on its own post.',
                             [('Write', 'Right Click', "Change its three lines. {nation} becomes your nation's name.")], []),
    N + 'land_poster': ('uncommon', 'Decoration', [('Styles', '7')], 'Recruitment, Work, Glory, Wanted, Election, Warning and Festival. Your flag printed in the middle.',
                        [('Print', 'Right Click', 'Pick a style and write the headline and slogan.')], ['Needs the Propaganda rank power.']),
    N + 'land_pocket_scanner': ('epic', 'Gadget', [('Range', '3 chunks around you'), ('Shows', 'Your land · Mobs')], "A palm-sized radar built from electron optics. Slot it in and a small map of your nation's land and every nearby mob sits in the corner of your eye.",
                                [('Install', 'Right Click', 'Put it in your scanner slot. Or click the slot beside your inventory.')], ['Built with techron chemistry electronics when that mod is installed.']),
    N + 'land_field_radio': ('uncommon', 'Gadget', [('Channel', 'Your nation only')], "A rugged olive radio. While it's on, everything you say goes to your nation and nobody else.",
                             [('On Air', 'Right Click', 'Switch your nation channel on or off.')], ['Keep it in your inventory to stay on air.']),
    N + 'nation_table': ('legendary', 'Block', [('Menus', 'Overview · Citizens · Ranks'), ('Ranks', 'Up to 12')], 'The heart of a nation. A glass console that shows your people, your ranks and how close you are to the next tier.',
                         [('Found a Nation', 'Right Click', 'With no nation, walk through founding: name, government, colour and flag.'), ('Run Your Nation', 'Right Click', 'Promote citizens, paint rank badges and set what each rank can do.')], ['Founding costs $250 from your wallet.']),
    S + 'barometer': ('common', '', [], 'A brass dial that reads the air pressure. Falling pressure means rain is coming.', [('Read the Sky', 'Right Click', "Today's weather and the next two days.")], []),
    S + 'field_thermometer': ('common', '', [], 'Shows the temperature where you stand while you hold it. Biomes, height, rain and the time of day all count.', [('Take a Reading', 'Right Click', 'Show the temperature right here.')], []),
    S + 'weather_satellite': ('epic', '', [], 'A small weather satellite on a booster. Once in orbit it watches the clouds for you, a whole week ahead.', [('Launch', 'Right Click', 'Send it up from under the open sky.')],
                              ["With Techron: Nations it joins your nation's satellites and military."]),
}
CODE = {'common': 'f', 'uncommon': 'a', 'rare': '9', 'epic': '5', 'legendary': '6', 'mythic': 'd'}


def text(i):
    r, kind, stats, body, abil, notes = LORE[i]
    nat = i.startswith(N)
    out = ['§8Techron Nations'] if nat else []
    if stats:
        out += [''] + [f'§7{a}: §b{b}' for a, b in stats]
    out += ([''] if out else []) + ['§7' + body]
    for a, c, t in abil:
        out += ['', f'§6Ability: {a} §e§l{c.upper()}', '§7' + t]
    if notes:
        out += [''] + ['§8' + n for n in notes]
    if nat:
        out += ['', f'§{CODE[r]}§l✦ {r.upper()} {kind.upper()}']
    return r, kind, out
