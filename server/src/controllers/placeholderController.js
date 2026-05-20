export function placeholder(listKey, defaultValue = []) {
  return (_req, res) => res.json({ [listKey]: defaultValue, message: "Not yet migrated. Placeholder response from Express/Mongo server." });
}

export function passthrough(value) {
  return (_req, res) => res.json(value);
}
