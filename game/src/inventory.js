// The inventory strip: what Wren carries, in the order he found it. Wren starts with the
// Brass Key and the Trimming Knife; the Oil Can and the Flint join as he finds them, and
// the Logbook and the Tinder pass through on their way to Maren and the lamp.
export const ITEM_DEFS = {
  brasskey: { name: 'Brass Key', short: 'Key' },
  knife: { name: 'Trimming Knife', short: 'Knife' },
  oilcan: { name: 'Oil Can', short: 'Oil Can' },
  flint: { name: 'Flint Stone', short: 'Flint' },
  logbook: { name: 'Logbook', short: 'Logbook' },
  tinder: { name: 'Dry Tinder', short: 'Tinder' },
};

export function startingInventory() {
  return ['brasskey', 'knife'];
}

export function itemName(id) {
  return ITEM_DEFS[id] ? ITEM_DEFS[id].name : id;
}

export function hasItem(inventory, id) {
  return inventory.indexOf(id) !== -1;
}

export function addItem(inventory, id) {
  if (!hasItem(inventory, id)) inventory.push(id);
}

export function removeItem(inventory, id) {
  const at = inventory.indexOf(id);
  if (at !== -1) inventory.splice(at, 1);
}
