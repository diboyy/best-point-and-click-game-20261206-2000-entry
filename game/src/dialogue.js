// Every line anyone speaks in The Lantern Keeper's Last Night. Maren remembers what Wren
// has done: her line is chosen from how far the lighting is along, so it changes after
// each completed step. Wrong uses never strand the player; they answer back in character.
export function marenLine(flags) {
  if (flags.lanternLit) return 'The lantern\u2019s lit \u2014 you did it, Wren. The ships will see us tonight.';
  if (flags.wickTrimmed) return 'Wick\u2019s trimmed straight. Now a spark \u2014 the flint by the rocks, and dry tinder, or the spark will die in the damp.';
  if (flags.oilPoured) return 'Oil in. Good. Now the wick \u2014 trim it straight with your knife, or it will smoke and gutter all night.';
  if (flags.canFilled) return 'You found the oil? Good. Pour it into the lamp\u2019s belly, then mind the wick.';
  if (flags.canTaken) return 'The can is empty, child. Fill it at the drum by the door \u2014 mind your cuffs, it stains.';
  if (flags.logbookGiven) return 'My logbook! You remembered where I left it. The lamp needs oil and a spark, Wren \u2014 and a wick trimmed straight.';
  if (flags.talked) return 'The lamp needs oil and a spark, Wren. The can is on the bench, empty as my patience.';
  return 'Wren. The lamp must burn before dawn, or the ships will find the rocks. Oil, a trimmed wick, and a spark \u2014 that is all, and it is everything.';
}

export function lookText(id, flags) {
  if (id === 'maren') return 'Maren, keeper of this light for forty winters. Her coat is grey as the sea at dusk.';
  if (id === 'oilcan') return 'The oil can, dented and empty. It smells faintly of lamp oil and old rain.';
  if (id === 'mechanism') {
    if (flags.lanternLit) return 'The great lantern burns steady, its beam sweeping the black water.';
    if (flags.wickTrimmed) return 'The wick is trimmed and the belly is full of oil. It only wants a spark.';
    if (flags.oilPoured) return 'Oil glints in the lamp\u2019s belly. The wick is ragged as a crow\u2019s nest.';
    return 'The lantern mechanism: a brass belly for oil, a wick, and a striker plate. Dark and cold.';
  }
  if (id === 'drawer') return flags.drawerOpen ? 'The drawer stands open. Inside: a bundle of dry tinder, wrapped in oilcloth.' : 'A drawer in the workbench, shut fast with a little brass lock.';
  if (id === 'window') return 'Through the dusty glass: Maren\u2019s logbook, left on the ledge where she always leaves it.';
  if (id === 'logbook') return 'The keeper\u2019s logbook. Forty winters of storms, wrecks, and lamps lit in time.';
  if (id === 'flint') return 'A flint stone, grey and sharp, washed up among the rocks.';
  if (id === 'drum') return 'The oil drum, full to the brim. The lamp drinks a canful a night.';
  return 'Nothing more to see here.';
}

export function wrongUseText(itemId, hotspotId) {
  if (itemId === 'brasskey' && hotspotId === 'mechanism') return 'The mechanism takes oil, not keys. Wren pockets the key again.';
  if (itemId === 'knife' && hotspotId === 'maren') return 'Maren eyes the knife. \u201cTrim the wick, child \u2014 not your keeper.\u201d';
  if (itemId === 'oilcan' && hotspotId === 'maren') return 'Maren sniffs the can. \u201cPour it in the lamp, not on me.\u201d';
  if (itemId === 'flint' && hotspotId === 'maren') return 'Maren shakes her head. \u201cStrike it at the lamp, not at an old woman.\u201d';
  if (itemId === 'logbook' && hotspotId === 'mechanism') return 'The lamp cannot read, and Maren would want her logbook back.';
  if (itemId === 'tinder' && hotspotId === 'maren') return 'Maren pats the tinder. \u201cDry as my wit. Keep it for the lamp.\u201d';
  if (itemId === 'tinder' && hotspotId === 'drum') return 'Oil and tinder are a bad marriage. Wren thinks better of it.';
  if (itemId === 'flint' && hotspotId === 'drum') return 'A spark near the oil drum would light more than the lamp. Wren steps back.';
  if (itemId === 'brasskey' && hotspotId === 'drum') return 'The drum has no lock. It has oil, and that is enough.';
  return 'That doesn\u2019t fit here. Wren thinks better of it.';
}

export function useLine(itemId, hotspotId, flags) {
  if (hotspotId === 'drum' && itemId === 'oilcan' && !flags.canFilled) return 'You fill the can to the brim. The oil is thick and gold as honey.';
  if (hotspotId === 'mechanism' && itemId === 'oilcan' && flags.canFilled && !flags.oilPoured) return 'You pour the oil into the lamp\u2019s belly. It drinks without a sound.';
  if (hotspotId === 'mechanism' && itemId === 'knife' && flags.oilPoured && !flags.wickTrimmed) return 'You trim the wick straight and true. It stands like a candle in church.';
  if (hotspotId === 'mechanism' && itemId === 'tinder' && flags.wickTrimmed && !flags.tinderPlaced) return 'You tuck the dry tinder beneath the wick, where the spark can find it.';
  if (hotspotId === 'mechanism' && itemId === 'flint' && flags.wickTrimmed && flags.tinderPlaced) return 'The flint strikes \u2014 and the great lantern catches, and the night turns to gold.';
  if (hotspotId === 'drawer' && itemId === 'brasskey' && !flags.drawerOpen) return 'The brass key turns. The drawer sighs open on dry tinder, wrapped in oilcloth.';
  if (hotspotId === 'maren' && itemId === 'logbook') return 'Maren takes the logbook like a lost child. \u201cYou remembered. The flint is by the rocks, Wren \u2014 go on.\u201d';
  return wrongUseText(itemId, hotspotId);
}
