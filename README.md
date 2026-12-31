# techron wiki

a page for everything in the techron mods: items, mobs, pets, perks, stats, research, places, commands and so on. words that are a thing in the game link to their page.

**https://devkamii.github.io/techron-wiki/**

by kami.

## after you change a mod

```
python tools/build_data.py     # reads the mod jars, writes src/data and src/art (needs pillow and numpy)
python tools/build_data.py --words   # the same, but keeps the last pictures. use it when only texts or numbers changed
npm install                    # first time only
npm run build                  # writes the site to docs/
```

then run `publish.bat`. github pages serves the `docs` folder.

`build_data.py` looks for the newest jars in `../techron client/launcher/pack`, so run the client's `build.ps1` first.

| where | what |
|---|---|
| `tools/build_data.py` | items, lore, recipes, research and reactions, straight from the jars |
| `tools/build_pages.py` | the pages that aren't items: mobs, pets, perks, enchantments, planets... numbers come from the jars and the mods' java. also the history of every item, from git |
| `tools/topics.py` | the words on those pages, and the ones about stats, skills, places, people, systems and commands. **change these by hand** when a mod changes |
| `src/pages.js` | puts all pages together and finds the words to link. words that link too often go in `STOP` |
| `src/wiki.jsx` | how a page looks: contents, info box, tables, history, navigation |
| `tools/render.py` | draws the item pictures from the mods' own models |
| `tools/vanilla.py` | small hand made pictures for vanilla ingredients |
| `tools/code_lore.py` | tooltips of nations and seasons, which live in java. **change these by hand** when the mod changes |
| `tools/by_hand.json` | how to get things that have no recipe |
| `src/guides.js` | the starter guides: first hour, electricity, cooking, chemistry and so on |
| `src/guide.js` | every other guide, the groups on the guides page, and the key list |
| `src/paths.js` | how to get really good at one thing |
| `src/power.js` | how much power everything needs, makes and stores. **change these by hand** when a mod changes |
| `src/origins.js` | every origin, with its numbers. **change these by hand** too. `faces.png` is copied from the origins mod |
| `tools/check_guides.mjs` | checks that every item, research, guide, page and link exists. run it before you build |
| `src/chains.js` | the upgrade paths |

the address is also in the client mod (`TechronClient.WIKI`), techron core (`WikiScreen.URL`) and the launcher (`wikiURL` in main.go).

<!-- techron-links -->
## techron

[wiki](https://devkamii.github.io/techron-wiki/) · [design notes](https://github.com/devkamii/techron-design)

| repo | what |
|---|---|
| [techron-nuclear](https://github.com/devkamii/techron-nuclear) | science and machines |
| [techron-chemistry](https://github.com/devkamii/techron-chemistry) | hands-on chemistry |
| [techron-culinary](https://github.com/devkamii/techron-culinary) | cooking and furniture |
| [techron-core](https://github.com/devkamii/techron-core) | hud |
| [techron-nations](https://github.com/devkamii/techron-nations) | nations and economy |
| [techron-seasons](https://github.com/devkamii/techron-seasons) | seasons and weather |
| [techron-celestial](https://github.com/devkamii/techron-celestial) | space |
| [techron-frontier](https://github.com/devkamii/techron-frontier) | mines, drills, farming gear and minions |
| [techron-voice](https://github.com/devkamii/techron-voice) | proximity voice chat and radios |
| [techron-backpacks](https://github.com/devkamii/techron-backpacks) | backpacks with upgrades |
| [techron-graves](https://github.com/devkamii/techron-graves) | graves that keep your things |
| [techron-shopkeepers](https://github.com/devkamii/techron-shopkeepers) | shopkeepers with prices that move |
| [techron-press](https://github.com/devkamii/techron-press) | a daily newspaper, mail and signed contracts |
| [techron-phone](https://github.com/devkamii/techron-phone) | a phone: messages, calls, chess on a real board, games and apps |
| [techron-registry](https://github.com/devkamii/techron-registry) | government papers: ids with a photo, permits, clerks and a court for broken contracts |
| [techron-botany](https://github.com/devkamii/techron-botany) | glass domes with their own climate, vanilla and frostbloom |
| [techron-client](https://github.com/devkamii/techron-client) | the client and launcher |
