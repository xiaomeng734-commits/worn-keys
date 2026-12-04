// The island's word lists: every category a telegram can ask for, each a plain list of the
// words the mainland operator will accept. Written for Worn Keys; plurals are accepted by
// isInCategory (validate.js), so each list holds the singular form only.

const RAW = {
  FRUIT: `apple apricot avocado banana berry blackberry blueberry cherry citron coconut cranberry
    currant date damson durian elderberry fig gooseberry grape grapefruit guava kiwi kumquat lemon
    lime lychee mango melon mulberry nectarine olive orange papaya passionfruit peach pear persimmon
    pineapple plantain plum pomegranate quince raisin raspberry rhubarb satsuma sloe strawberry
    tangerine tomato watermelon yuzu clementine loquat medlar jackfruit starfruit prune sultana
    cantaloupe honeydew boysenberry lingonberry huckleberry pawpaw mandarin pomelo bilberry`,
  VEGETABLE: `artichoke asparagus bean beet beetroot broccoli cabbage carrot cauliflower celery chard
    chickpea chive corn courgette cress cucumber eggplant aubergine endive fennel garlic gourd kale
    leek lentil lettuce marrow mushroom okra onion parsnip pea pepper potato pumpkin radish rocket
    shallot spinach sprout squash swede turnip yam zucchini kohlrabi watercress scallion celeriac
    taro cassava ginger horseradish rutabaga bok choy sorrel samphire salsify chili chilli`,
  ANIMAL: `ant antelope ape badger bat bear beaver bee beetle bison boar buffalo bull camel cat cattle
    cheetah chicken chimp cow coyote crab crane crow deer dog donkey dove duck eagle eel elephant elk
    emu falcon ferret finch fish flea fly fox frog gecko giraffe gnu goat goose gorilla gull hare hawk
    hedgehog hen heron hippo horse hound hyena ibis jackal jaguar kangaroo kitten koala lamb lark
    lemur leopard lion lizard llama lobster lynx magpie mink mole monkey moose moth mouse mule newt
    otter owl ox panda panther parrot peacock pelican penguin pig pigeon pony possum puffin puma
    puppy quail rabbit ram rat raven rhino robin seal shark sheep shrew skunk sloth slug snail snake
    sparrow spider squid squirrel stag stoat stork swan tapir tiger toad tortoise trout turkey turtle
    viper vole vulture walrus wasp weasel whale wolf wombat worm wren yak zebra calf foal kid cub
    owlet piglet duckling bunny sardine salmon cod herring tuna orca dolphin octopus starling
    swallow pheasant ostrich flamingo hamster gerbil mammoth bison moose porcupine raccoon iguana
    alligator crocodile cobra python chameleon hornet ladybird ladybug cricket grasshopper locust`,
  TOOL: `anvil awl axe chisel clamp crowbar drill file hacksaw hammer hatchet hoe jack knife ladder
    level lever mallet nail pick pickaxe pincer plane pliers pulley rake rasp rope ruler sander saw
    scissors screw screwdriver shears shovel sickle sledgehammer spade spanner tape trowel vice
    wrench winch wedge bolt nut chain hook bucket broom brush crate barrow wheelbarrow scythe drill
    grinder solder torch lantern tongs funnel needle thread pin staple stapler glue oilcan crank
    pump hose wire cable plier mattock adze gimlet bradawl`,
  CLOTHING: `apron belt beret blazer blouse boot bonnet bow bra cap cape cardigan cloak coat collar
    corset cravat dress dungarees gown glove hat helmet hood jacket jeans jersey jumper kilt
    knickers leggings mitten muffler overalls pajamas pyjamas parka poncho robe sandal sari scarf
    shawl shirt shoe shorts skirt slipper smock sock stocking suit sweater tie tights toga trousers
    tunic tuxedo uniform veil vest waistcoat wellies welly sneaker trainer clog loafer brogue
    oilskin sou'wester beanie bandana balaclava raincoat anorak cagoule hoodie tshirt sash cuff
    pants bloomers petticoat kimono turban fez stetson bowler tabard jumpsuit`,
  COLOR: `amber aqua azure beige black blue bronze brown buff burgundy cerise charcoal cherry
    chestnut coral cream crimson cyan ebony emerald fawn fuchsia gold green grey gray hazel indigo
    ivory jade khaki lavender lemon lilac lime magenta maroon mauve mint navy ochre olive orange
    peach pearl pink plum purple red rose ruby rust saffron salmon sapphire scarlet sepia silver
    tan taupe teal turquoise umber vermilion violet white wine yellow cobalt copper cyan denim
    sand slate smoke snow sky blush honey mustard ginger sage moss forest midnight`,
  BODY: `ankle arm armpit back belly brain brow calf cheek chest chin collarbone ear elbow eye
    eyebrow eyelash eyelid face finger fist foot forehead gum hair hand head heart heel hip jaw
    kidney knee knuckle leg lip liver lung mouth muscle nail navel neck nose palm pupil rib scalp
    shin shoulder skin skull spine stomach temple thigh throat thumb toe tongue tooth teeth waist
    wrist bone blood vein nostril lobe earlobe cornea iris retina bladder bowel tendon cartilage
    sole instep torso hamstring bicep tricep pelvis hipbone kneecap jawbone backbone`,
  WEATHER: `blizzard breeze chill cloud cyclone damp dew drizzle drought dust flood fog frost gale
    gust hail haze heat heatwave humid hurricane ice lightning mist monsoon rain rainbow shower
    sleet slush smog snow snowfall squall storm sun sunshine sunny thaw thunder tornado tempest
    typhoon wind windy cloudy foggy rainy snowy stormy icy misty frosty hot cold warm cool dry wet
    downpour cloudburst whirlwind twister overcast front pressure forecast puddle icicle snowflake
    hailstone thunderstorm sunbeam fair calm muggy balmy bright grey`,
  KITCHEN: `apron bowl bread kettle cup dish fork funnel grater grill jar jug kettle knife ladle lid
    mixer mug oven pan pitcher plate pot rack sieve skillet sink spatula spoon stove strainer
    teapot toaster tongs tray whisk wok blender cleaver colander cooker corkscrew crock dishcloth
    flask freezer fridge glass grinder hob larder mortar pestle napkin peeler platter rolling pin
    saucer saucepan scales shaker steamer tablespoon teaspoon tin opener timer towel trivet tumbler
    urn cauldron casserole tureen cutlery chopstick chopsticks pantry apronhook bottle cork`,
  SEA: `anchor bay beach boat buoy cable cliff coral cove crab current deck dinghy dock dolphin eel
    ferry fish fleet foam gull harbour harbor hull island jetty kelp keel lighthouse lobster mast
    net oar ocean octopus oyster pier port reef rope rudder sail sailor salt sand sandbar seal
    seaweed shark shell ship shore shrimp squid starfish surf swell tide trawler wave whale wharf
    wreck yacht barnacle clam mussel cockle prawn plankton coast lagoon estuary dune spray mariner
    captain compass deckhand lifeboat lifebuoy sonar periscope submarine tanker tug tugboat
    canoe kayak raft galleon schooner stern bow cabin galley porthole hammock mermaid sponge urchin`,
  INSTRUMENT: `accordion banjo bass bassoon bell bongo bugle cello clarinet cornet cymbal drum
    dulcimer fiddle fife flute gong guitar harmonica harp harpsichord horn kazoo keyboard lute
    lyre mandolin maraca marimba oboe ocarina organ panpipe piano piccolo recorder sax saxophone
    sitar snare tabla tambourine timpani triangle trombone trumpet tuba ukulele viola violin
    whistle xylophone zither bagpipe bagpipes glockenspiel castanet castanets didgeridoo
    concertina banjolele synth synthesizer cowbell washboard`,
  JOB: `actor artist baker banker barber blacksmith builder butcher captain carpenter chef clerk
    coach cook dancer dentist diver doctor driver editor engineer farmer firefighter fisher
    fisherman florist gardener glazier guard guide judge keeper lawyer librarian lifeguard
    mason mechanic miner nurse painter pilot plumber poet porter postman potter priest printer
    ranger sailor scientist sculptor singer smith soldier surgeon tailor teacher thatcher tinker
    vet waiter weaver welder writer cobbler cooper ferryman fisherwoman harpist jeweller jeweler
    joiner locksmith miller milkman nanny optician pharmacist plasterer roofer saddler shepherd
    skipper teller trader tutor usher warden watchman engraver baker`,
  FURNITURE: `armchair bed bench bookcase bookshelf bunk cabinet chair chest cot couch cradle
    crib cupboard desk divan drawer dresser futon hammock hatstand lamp lectern locker mattress
    mirror ottoman pew rack recliner rocker settee shelf sideboard sofa stool table throne trunk
    wardrobe workbench footstool highchair loveseat bureau commode credenza dresser hutch
    sofabed nightstand vanity bedstead headboard screen easel stand cushion pillow rug carpet`,
  PLANT: `acorn ash aspen bamboo basil beech birch bluebell bracken bramble buttercup cactus
    cedar chestnut clover daffodil dahlia daisy dandelion elm fern fir foxglove gorse grass hazel
    heather holly honeysuckle iris ivy jasmine juniper larch laurel lavender lilac lily maple
    marigold mint moss nettle oak orchid palm pansy pine poppy primrose reed rose rosemary rush
    sage sedge seaweed snowdrop spruce sunflower sycamore thistle thyme tulip violet willow yew
    yarrow aloe aster begonia cypress fuchsia geranium hawthorn hyacinth lotus magnolia myrtle
    oregano parsley peony poplar redwood rowan sequoia tansy teak heath weed vine shrub sapling`,
};

/** Each category's display name, the singular word a telegram asks for. */
export const CATEGORY_LABELS = {
  FRUIT: 'FRUIT',
  VEGETABLE: 'VEGETABLES',
  ANIMAL: 'ANIMALS',
  TOOL: 'TOOLS',
  CLOTHING: 'CLOTHES',
  COLOR: 'COLOURS',
  BODY: 'BODY PARTS',
  WEATHER: 'WEATHER WORDS',
  KITCHEN: 'KITCHEN THINGS',
  SEA: 'SEA & HARBOUR WORDS',
  INSTRUMENT: 'INSTRUMENTS',
  JOB: 'JOBS',
  FURNITURE: 'FURNITURE',
  PLANT: 'PLANTS & TREES',
};

/** Turn one raw block into a Set of lower-case words (letters only; multi-word entries dropped). */
function parseWordBlock(block) {
  const words = new Set();
  for (const token of block.split(/\s+/)) {
    const word = token.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length >= 2) words.add(word);
  }
  return words;
}

/** Every category name mapped to its Set of accepted words. */
export const WORD_LISTS = Object.fromEntries(
  Object.entries(RAW).map(([name, block]) => [name, parseWordBlock(block)]),
);

/** How many words the island knows in all, for the title screen's scale line. */
export function countAllWords() {
  const all = new Set();
  for (const set of Object.values(WORD_LISTS)) for (const word of set) all.add(word);
  return all.size;
}
