import type { articles } from "../schema";

const cover = (name: string, alt: string) => ({ src: `/images/${name}.webp`, alt });
const on = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d, 9));

export const seedArticles: (typeof articles.$inferInsert)[] = [
  {
    slug: "what-honey-colour-tells-you",
    title: "What the colour of honey tells you, and what it doesn't",
    excerpt:
      "Honey is graded by colour with a glass wedge and a ruler. It's a surprisingly good guide to flavour and no guide at all to quality.",
    category: "Tasting",
    featured: true,
    publishedAt: on(2026, 12, 8),
    cover: cover("dastranj/lineup", "Five jars of honey ordered from pale straw to near black"),
    body: `Put five honeys on a windowsill and you get something close to a paint chart. At one end is acacia, so pale you can read a newspaper through it. At the other is forest honey, which looks black until the sun gets behind it and turns it red.

The trade has a ruler for this. It's called the Pfund scale, and it measures colour in millimetres. A sample of honey is compared with a long wedge of amber glass that is thin at one end and thick at the other, and the grader slides it along until the two match. The distance is the number. Water white honey sits below 8 mm. Dark amber starts above 114.

## Where the colour comes from

Mostly from the plant. Nectar carries small amounts of pigment and minerals, and they vary a lot between species. Black locust gives almost none. Chestnut, buckwheat and heather give plenty. Honeydew honey, which begins as tree sap rather than nectar, is darker again.

Two other things move the needle. Honey darkens with age, slowly in a cool cupboard and quickly in a hot one. It also darkens when it's heated. So a jar that is darker than you remember may be old or cooked rather than special.

## What you can guess from it

Colour is a decent guide to strength. Pale honeys tend to be mild and floral. Dark honeys tend to be malty, woody or bitter, with less obvious sweetness. If you know you like black coffee and rye bread, start at the dark end.

> Start pale and work towards dark. Going the other way, the pale honeys taste of nothing but sugar.

## What you can't

You can't see quality. A pale honey isn't purer, and a dark one isn't more natural. You can't tell where it's from, whether it was heated, or whether it was mixed with something else. In some countries pale honey costs more, in others dark does, and that's fashion.

That's why every honey on our shelves shows its number on the scale. It won't tell you whether a honey is good. It will tell you roughly what you're about to taste, which is more than most labels manage.`,
  },
  {
    slug: "why-honey-sets",
    title: "Why honey sets, and how to loosen it",
    excerpt: "Crystals aren't a fault. They're sugar behaving normally, and a bowl of warm water undoes them.",
    category: "Keeping",
    publishedAt: on(2026, 11, 24),
    cover: cover("jar-glow", "Backlit jar of honey with a dipper dripping into it"),
    body: `Sooner or later most jars turn cloudy, then grainy, then solid. It worries people, and it shouldn't. Honey that sets hasn't gone off. It has done what sugar does.

Honey is mostly two sugars, fructose and glucose, dissolved in very little water. There's more sugar in there than the water can really hold. Glucose is the first to give up. It drops out as crystals, the crystals give other crystals something to grow on, and the jar sets from the bottom up.

## Why some jars set in weeks and others never

It comes down to the balance between the two sugars, and that depends on the flower. Rapeseed and dandelion honeys carry a lot of glucose and can set within weeks. Acacia is heavy with fructose and may stay liquid for years.

Temperature matters as well. Honey sets fastest at around 14°C (57°F), which is the temperature of a pantry in autumn. Keeping it in the fridge doesn't help: it makes the honey too stiff to pour.

Unfiltered honey sets sooner than filtered honey, because specks of pollen and wax give the crystals a place to begin. In that sense a set jar can be a good sign.

## How to loosen it

1. Take the lid off and stand the jar in a pan of warm water. Aim for no more than 40°C (104°F), which is about as hot as a bath.
2. Leave it for half an hour, stir, and change the water when it cools.
3. Stop when it pours. A few remaining crystals will seed the next round, so go a little further if you want it to stay runny.

Skip the microwave. It heats in patches, and the parts that boil lose the flavours you paid for.

## Or leave it alone

Set honey is easier to put on toast. It doesn't run off the edge, it melts slowly, and it tastes a little less sweet. If the crystals are coarse, beat the jar with a wooden spoon for a few minutes and it will turn pale and smooth.`,
  },
  {
    slug: "what-bees-do-in-winter",
    title: "What bees do in winter",
    excerpt: "They don't hibernate. They hold a ball the size of a melon, shiver, and eat their way through the summer.",
    category: "Beekeeping",
    publishedAt: on(2026, 12, 18),
    cover: cover("snow-path", "Snow lying along an avenue of bare trees"),
    body: `Walk past a hive in January and it looks abandoned. Put your ear against the wood and you'll hear a low hum, like a fridge in another room.

Honey bees don't hibernate, and they don't leave. When the temperature drops towards 14°C (57°F) they gather into a tight ball around the queen, called a cluster, and stay there until spring.

## A living radiator

Bees make heat the way we do, by shivering. They can uncouple their wings from their flight muscles and run the muscles without going anywhere. The ones in the middle of the ball do most of the work, and the ones on the outside pack together with their heads facing in, like a coat. They trade places as they get cold.

At the centre it's around 20 to 25°C (68 to 77°F) for most of the winter. Once the queen starts laying again, usually after the solstice, they push it up to about 35°C (95°F).

## Where the honey goes

This is what the honey is for. A colony can get through 15 to 30 kilos between autumn and spring, depending on how cold it gets and how long it lasts. The cluster creeps slowly upwards through the frames, eating as it goes.

It's also why a careful beekeeper leaves a good share behind in August. Take too much and the colony has to be fed sugar syrup, or it starves in March with flowers only a couple of weeks away.

## What the beekeeper does

Very little. Opening a hive in the cold lets out heat that took the bees days to make. So winter is for looking from the outside: checking that the entrance is clear of snow and dead bees, that the roof is still on, and that the hive feels heavy when you lift one side an inch.

> The hardest skill in winter beekeeping is leaving them alone.

On the first mild day, often in February, they all come out at once for a short flight. If you've hung out white washing nearby, you'll find out why.`,
  },
  {
    slug: "how-to-taste-honey",
    title: "How to taste honey properly in ten minutes",
    excerpt: "Three to five jars, a glass of water and some plain bread. Here's the order and what to look for.",
    category: "Tasting",
    publishedAt: on(2026, 10, 27),
    cover: cover("comb-dipper", "A wooden dipper resting on a piece of yellow honeycomb"),
    body: `Most of us have only ever tasted honey on something. Tasted on its own, side by side with others, it turns out to be as varied as olive oil or coffee.

You need three to five honeys, a small spoon for each, a glass of room-temperature water, and plain bread or a sliced apple to clear your mouth.

## Set it up

Line the jars up from light to dark. Colour tracks strength closely enough that this order works almost every time. Let them come to room temperature, because cold honey keeps its smell to itself.

## Go through them one at a time

1. **Look.** Hold the jar to the window. Is it clear, cloudy or set? All three are fine.
2. **Smell.** Stir it first. Stirring releases the aroma, and most of what you call taste is smell.
3. **Taste.** Take half a teaspoon and let it melt on your tongue. Don't chew or swallow straight away.
4. **Wait.** Count to ten after you swallow. Some honeys vanish. Others, chestnut in particular, only get going at that point.

## Find words for it

It helps to pick a family first and get specific afterwards. Is it floral, fruity, warm, woody or fresh? If it's warm, is it caramel or toast? If it's fruity, is it lemon or prune? Nobody's marking you, and there's no right answer, but writing down one word per jar makes the differences much easier to notice.

Sweetness isn't worth writing down. They're all sweet. What separates them is everything else: bitterness, acidity, how long the flavour lasts, and whether you want another spoonful.

## Then put it on something

Go back to your favourite with a piece of cheese. Pale honey suits young, milky cheeses. Dark honey stands up to blue and aged ones. If a honey seemed too bitter by itself, this is where it usually makes sense.`,
  },
  {
    slug: "raw-strained-filtered",
    title: "Raw, strained, filtered: what the words on a jar mean",
    excerpt: "Some of these words have a legal meaning, some have a customary one, and one means very little.",
    category: "Keeping",
    publishedAt: on(2026, 10, 6),
    cover: cover("honey-pour", "A thin thread of honey falling from a dipper against black"),
    body: `Honey labels lean on a small set of words. Here's what each one tells you.

## Raw

In most places "raw" has no strict legal definition. In practice it means the honey wasn't heated beyond the temperature of a hive, which is about 35°C (95°F), and wasn't finely filtered. It should still contain pollen, and it will usually set sooner or later.

If a label says raw and nothing more, it's reasonable to ask the seller how warm the honey got and how it was strained.

## Strained

Strained honey has been passed through a mesh that catches wax, wood splinters and the occasional leg. Pollen is far smaller than the holes and goes straight through. Nearly all raw honey is strained. Nobody wants the leg.

## Filtered

Filtered honey has been warmed until it's thin and pushed through something much finer. That takes out pollen and tiny air bubbles, and the result is very clear and stays liquid longer on a shelf. It also loses some aroma. Without pollen, it's also much harder to check where the honey came from.

## Pasteurised

This honey has been heated to around 63°C (145°F) or higher to kill yeast and melt crystals. It isn't done for safety in the way that milk is, because honey is too dry and too acidic for most bacteria to grow in. It's done to keep it runny.

## Pure

"Pure" is the one that tells you least. Honey is by definition only honey, with nothing added, so the word shouldn't be needed.

## One thing that's never on the front

Honey isn't suitable for babies under twelve months, raw or not. It can carry spores that an infant's gut can't deal with yet. After the first birthday it's fine.`,
  },
  {
    slug: "swap-sugar-for-honey",
    title: "How to swap sugar for honey when you bake",
    excerpt: "Use less, drop the oven, and take out some of the liquid. Three adjustments and nearly any recipe works.",
    category: "Cooking",
    publishedAt: on(2026, 9, 15),
    cover: cover("bread", "Dark, seeded loaves on a floured board"),
    body: `Honey isn't a straight stand-in for sugar. It's sweeter, it's wetter and it browns faster. Once you allow for those three things, it's easy to work with.

## Use less

Honey tastes sweeter than white sugar, because so much of it is fructose. Start with about three quarters of the weight: 75 g of honey for every 100 g of sugar.

## Take out some liquid

Honey is roughly 17 to 18 percent water. For every 100 g you add, leave out about 20 ml of milk, water or juice. In a cookie recipe with no liquid to remove, add a tablespoon of flour instead.

## Turn the oven down

The sugars in honey brown at a lower temperature. Drop the oven by about 15°C (25°F), and check early. If the top is ready before the middle, lay foil over it.

## Add a pinch of baking soda

Honey is acidic, and a cake that's too acidic won't rise well. A quarter of a teaspoon of baking soda for every 150 g of honey balances it. If your recipe already has buttermilk and soda in it, leave it as it is.

## What you get for the trouble

Cakes made with honey stay moist for days, because honey holds on to water. They're often better on the second day than the first. Cookies come out softer and chewier. If you want something crisp, stick with sugar for at least half.

## Which jar to use

Don't bake with your most delicate one. The subtle flavours leave with the steam. A sturdy wildflower or a dark chestnut keeps its character in the oven. Save the acacia for drizzling afterwards.`,
  },
  {
    slug: "plant-for-bees",
    title: "A small patch for bees: what to plant, and when",
    excerpt: "A window box is enough to help. The trick is having something open in the months when nothing else is.",
    category: "Beekeeping",
    publishedAt: on(2026, 9, 1),
    cover: cover("bee-flower", "A bumblebee dusted with pollen on a yellow flower"),
    body: `There's plenty for bees to eat in June. The hard months are at either end: early spring, when they're hungry after winter, and late summer, when the meadows have been cut.

So the most useful thing you can plant isn't the prettiest. It's whatever fills a gap.

## Early spring

Crocus, hellebore and willow are among the first real meals of the year. If you've only got room for bulbs in a pot, make them crocuses and don't be too quick to tidy the leaves.

## Late spring

Fruit trees do a lot here, and a single apple or cherry carries thousands of flowers. In a small space, try chives or rosemary and let them bloom instead of picking them hard.

## Summer

Lavender, thyme, borage and oregano will be busy from morning to evening. Clover in the lawn is excellent, so mow a little less often and leave it.

## Autumn

This is the gap people forget. Sedum, single-flowered asters and ivy all open late. An old, flowering ivy on a wall is worth more to bees than a whole bed of something showy.

## A few simple rules

- Choose single flowers over doubles. In a double flower the petals have replaced the parts that make nectar and pollen.
- Plant in clumps. A patch a metre across is easier to find than ten scattered plants.
- Leave out a shallow dish of water with stones in it, so they have somewhere to land.
- Don't spray anything in bloom. If you have to spray at all, do it in the evening when they've gone home.

Most of the bees you'll see won't be honey bees. There are around 20,000 species in the world, and many of them live alone in a hole in the ground. They all want the same thing: something in flower, most of the year.`,
  },
];
