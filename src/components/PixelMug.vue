<template>
  <!--
    Original pixel coffee mug with star-shaped steam. Same 17x17 grid as the
    mug in HomeView.vue (Home keeps its own copy for now). Decorative.
  -->
  <svg
    :viewBox="`0 0 ${MUG[0].length} ${MUG.length}`"
    shape-rendering="crispEdges"
    aria-hidden="true"
    focusable="false"
  >
    <rect
      v-for="px in mugPixels"
      :key="px.key"
      :x="px.x"
      :y="px.y"
      width="1"
      height="1"
      :fill="px.fill"
    />
  </svg>
</template>

<script setup>
const MUG = [
  "..........s......",
  "....s....sss.....",
  "...sss....s......",
  "..sssss..........",
  "...sss...........",
  "...s.s...........",
  ".................",
  ".oooooooooooo....",
  ".occcccccccco....",
  ".owwwwwwwwwwooo..",
  ".owwwwwwwwwwo..o.",
  ".owwhhwwhhwwo..o.",
  ".owwhhhhhhwwo..o.",
  ".owwwhhhhwwwooo..",
  ".owwwwhhwwwwo....",
  "..oooooooooo.....",
  "ppppppppppppppp.."
];

const MUG_COLOURS = {
  s: "#e0569a", // star steam
  o: "#3d1838", // outline (plum ink)
  c: "#7a4330", // coffee
  w: "#ffffff", // mug
  h: "#d23a7e", // heart
  p: "#f2b3cf" // saucer
};

const mugPixels = MUG.flatMap((row, y) =>
  [...row].flatMap((ch, x) => (MUG_COLOURS[ch] ? [{ key: `${x}-${y}`, x, y, fill: MUG_COLOURS[ch] }] : []))
);
</script>
