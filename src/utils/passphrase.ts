// Memorable, browser-safe passphrase generator for the customer set-password
// screen. Picks three distinct, easy-to-type lowercase words plus a two-digit
// number using cryptographically secure randomness with rejection sampling so
// selection has no modulo bias.

const WORDS = [
  "acorn", "amber", "anchor", "apple", "apron", "aspen", "autumn",
  "badge", "baker", "bamboo", "banjo", "barley", "basket", "beacon",
  "berry", "birch", "blanket", "bloom", "bonnet", "bramble", "branch",
  "breeze", "bridge", "bright", "brook", "brush", "bubble", "bucket",
  "butter", "button", "cabin", "cactus", "candle", "canopy", "canyon",
  "caramel", "carpet", "carrot", "castle", "cedar", "celery", "cherry",
  "chime", "cinder", "citrus", "clever", "cloud", "clover", "cobble",
  "cocoa", "collar", "comet", "compass", "copper", "coral", "cottage",
  "cotton", "cradle", "crayon", "creek", "cricket", "crimson", "crisp",
  "daisy", "dapple", "dawn", "desert", "dimple", "donut", "doodle",
  "drizzle", "drum", "dune", "ember", "emerald", "fable", "falcon",
  "feather", "fennel", "fern", "fiddle", "field", "fig", "finch",
  "flannel", "flicker", "flower", "flute", "forest", "fossil", "foxglove",
  "frost", "garden", "garnet", "gazelle", "gentle", "ginger", "glacier",
  "glade", "glider", "globe", "gondola", "granite", "grape", "gravel",
  "groove", "grove", "harbour", "harvest", "hazel", "heather", "hedge",
  "helmet", "heron", "hickory", "hilltop", "hollow", "honey", "hopper",
  "horizon", "indigo", "island", "ivory", "jacket", "jasper", "jigsaw",
  "juniper", "kettle", "kestrel", "kite", "kitten", "ladder", "lagoon",
  "lantern", "larch", "lark", "laurel", "lavender", "leaf", "lemon",
  "lichen", "lilac", "linden", "linen", "lizard", "locket", "lodge",
  "lotus", "lumber", "magnet", "magpie", "mallow", "mango", "maple",
  "marble", "marsh", "meadow", "melon", "mitten", "monkey", "morning",
  "moss", "muffin", "mulberry", "mussel", "nectar", "needle", "nettle",
  "nibble", "nickel", "noodle", "nutmeg", "oatmeal", "olive", "onion",
  "opal", "orange", "orchard", "orchid", "oriole", "otter", "owl",
  "paddle", "palace", "pansy", "pantry", "parcel", "parish", "parsley",
  "pastel", "patch", "path", "peach", "pebble", "pelican", "pencil",
  "pepper", "perch", "petal", "picnic", "pigeon", "pillow", "pine",
  "pippin", "planet", "plum", "pocket", "poplar", "poppy", "porch",
  "portico", "possum", "potter", "prairie", "prism", "pudding", "puffin",
  "pumpkin", "puzzle", "quail", "quartz", "quilt", "quiver", "rabbit",
  "radish", "raft", "rain", "raisin", "rattle", "raven", "reed",
  "ribbon", "ridge", "ripple", "river", "robin", "rocket", "rowan",
  "rubber", "rudder", "russet", "rustic", "saffron", "sailor", "salmon",
  "sandal", "satchel", "scarf", "scone", "scoop", "seal", "season",
  "seed", "sesame", "shadow", "shell", "shingle", "shrub", "silver",
  "sketch", "slate", "sledge", "slipper", "snow", "socket", "sorrel",
  "spark", "sparrow", "spice", "spider", "spindle", "spruce", "squash",
  "stable", "starling", "steeple", "stone", "stream", "stripe", "sugar",
  "summer", "summit", "sunbeam", "sunset", "swallow", "swift", "sycamore",
  "tablet", "tangle", "tartan", "tassel", "teacup", "teal", "terrace",
  "thimble", "thistle", "thrush", "thyme", "ticket", "timber", "tinsel",
  "toffee", "topaz", "trail", "trinket", "trowel", "tulip", "tumble",
  "tunnel", "turtle", "twig", "valley", "velvet", "veranda", "violet",
  "waffle", "wagon", "walnut", "wattle", "weaver", "willow", "window",
  "winter", "wombat", "wood", "wren", "yarrow", "yellow", "zephyr",
] as const;

function randomIndex(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let value: number;
  do {
    globalThis.crypto.getRandomValues(buf);
    value = buf[0]!;
  } while (value >= limit);
  return value % max;
}

/**
 * Generates a memorable passphrase of three distinct lowercase words and a
 * two-digit number joined by hyphens (e.g. "clover-harbour-velvet-47").
 */
export function generatePassphrase(): string {
  const chosen: string[] = [];
  while (chosen.length < 3) {
    const word = WORDS[randomIndex(WORDS.length)]!;
    if (!chosen.includes(word)) {
      chosen.push(word);
    }
  }
  const suffix = 10 + randomIndex(90);
  return `${chosen.join("-")}-${suffix}`;
}
