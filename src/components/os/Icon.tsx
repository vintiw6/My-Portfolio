import React from "react";

// 16x16 pixel icons. Each character is one pixel; see PALETTE. "." is transparent.
// Short grids are centred vertically.
const PALETTE: Record<string, string> = {
  k: "#1b1838", w: "#ffffff", s: "#c8cbe0", d: "#8f93b5",
  v: "#5546c8", y: "#ffd15c", o: "#f09a3e", r: "#e8505b",
  p: "#ff9ecb", m: "#7fe3c8", g: "#3aa76d", b: "#4a8df0",
  c: "#a5d8ff", n: "#8a5a3c", t: "#f2c9a0",
};

const GRIDS = {
  logo: `
.......kk.......
.......kk.......
......kyyk......
......kyyk......
.....kyyyyk.....
....kyyyyyyk....
..kkyyywwyyykk..
kkyyyywwwwyyyykk
kkyyyywwwwyyyykk
..kkyyywwyyykk..
....kooyyook....
.....kooook.....
......kook......
......kook......
.......kk.......
.......kk.......`,
  folder: `
.kkkkkk.........
kyyyyyyk........
kyyyyyyykkkkkkk.
kyyyyyyyyyyyyyyk
kwwwwwwwwwwwwwwk
kyyyyyyyyyyyyyyk
kyyyyyyyyyyyyyyk
kyyyyyyyyyyyyyyk
kyyyyyyyyyyyyyyk
kyyyyyyyyyyyyyyk
kooooooooooooook
.kkkkkkkkkkkkkk.`,
  about: `
.....kkkkkk.....
....knnnnnnk....
...knnnnnnnnk...
...knttttttnk...
...kttkttkttk...
...kttttttttk...
....kttkkttk....
.....kttttk.....
...kkkkttkkkk...
..kvvvkttkvvvk..
.kvvvvvkkvvvvvk.
.kvvvvvvvvvvvvk.
.kvvvvvvvvvvvvk.
.kkkkkkkkkkkkkk.`,
  skills: `
....k.k..k.k....
....k.k..k.k....
..kkkkkkkkkkkk..
..kggggggggggk..
kkkgkkkkkkkkgkkk
..kgkmmmmmmkgk..
kkkgkmwwmmmkgkkk
..kgkmwmmmmkgk..
..kgkmmmmmmkgk..
kkkgkmmmmmmkgkkk
..kgkmmmmmmkgk..
kkkgkkkkkkkkgkkk
..kggggggggggk..
..kkkkkkkkkkkk..
....k.k..k.k....
....k.k..k.k....`,
  experience: `
.....kkkkkk.....
....kk....kk....
.kkkkkkkkkkkkkk.
knnnnnnnnnnnnnnk
knnnnnnnnnnnnnnk
knnnnnnnnnnnnnnk
kkkkkkkyykkkkkkk
knnnnnkyyknnnnnk
knnnnnnkknnnnnnk
knnnnnnnnnnnnnnk
knnnnnnnnnnnnnnk
.kkkkkkkkkkkkkk.`,
  mail: `
kkkkkkkkkkkkkkkk
kwkwwwwwwwwwwkwk
kwwkwwwwwwwwkwwk
kwwwkwwwwwwkwwwk
kwwwwkwwwwkwwwwk
kwwwwwkrrkwwwwwk
kwwwwkwkkwkwwwwk
kwwwkwwwwwwkwwwk
kwwkwwwwwwwwkwwk
kkkkkkkkkkkkkkkk`,
  resume: `
..kkkkkkkkk.....
..kwwwwwwwkk....
..kwwwwwwwksk...
..kwvvvvwwkkkk..
..kwwwwwwwwwwk..
..kwddddddddwk..
..kwwwwwwwwwwk..
..kwddddddwwwk..
..kwwwwwwwwwwk..
..kwddddddddwk..
..kwwwwwwwwwwk..
..krrrrrrrrrrk..
..krwwrwwrwwrk..
..krrrrrrrrrrk..
..kkkkkkkkkkkk..`,
  snake: `
..kkkkkk........
.kggggggk.......
.kgwkggggk......
.kgggggggk......
rkkkkkgggk......
.kkkkkkgggk.....
kgggggggggk.....
kggmmggggk......
kgggkkkkk.......
kgggk.....kkk...
.kgggkkkkkgggk..
.kggmmggmmggk...
..kkkkkkkkkk....`,
  terminal: `
kkkkkkkkkkkkkkkk
kvvvvvvvvvvvvvvk
kvwvwvvvvvvvvvvk
kkkkkkkkkkkkkkkk
kkkkkkkkkkkkkkkk
kkmkkkkkkkkkkkkk
kkkmkkkkkkkkkkkk
kkkkmkkkkkkkkkkk
kkkmkkkkkkkkkkkk
kkmkkkmmmmkkkkkk
kkkkkkkkkkkkkkkk
kkkkkkkkkkkkkkkk`,
  welcome: `
..kkkkkkkkkkkk..
..kyyyyyyyyyyk..
..kyyyyyyyyyyk..
..kkkkkkkkkkkk..
..kwwwwwwwwwwk..
..kwddddddwwwk..
..kwwwwwwwwwwk..
..kwddddddddwk..
..kwwwwwwwwwwk..
..kwddddddddwk..
..kwwwwwwwwwwk..
..kwddddwwwwwk..
..kwwwwwwwwwwk..
..kkkkkkkkkkkk..`,
  news: `
.kkkkkkkkkkkkk..
.kwwwwwwwwwwwk..
.kwkkkkkkkkkwkkk
.kwkkkkkkkkkwksk
.kwwwwwwwwwwwksk
.krrrrrwddddwksk
.krrrrrwwwwwwksk
.krrrrrwddddwksk
.kbbbbbwwwwwwksk
.kbbbbbwddddwksk
.kbbbbbwwwwwwksk
.kwwwwwwwwwwwksk
.kwddddddddddksk
.kwwwwwwwwwwwkk.
..kkkkkkkkkkkk..`,
  ball: `
.....kkkkkk.....
...kkwwkkwwkk...
..kwwwkkkkwwwk..
.kwwwwkkkkwwwwk.
.kwwwwwkkwwwwwk.
kwwwwwkwwkwwwwwk
kkkwwkwwwwkwwkkk
kkkkkwwwwwwkkkkk
kkkkkwwwwwwkkkkk
kkkwwkwwwwkwwkkk
kwwwwwkwwkwwwwwk
.kwwwwkkkkwwwwk.
.kwwwkkkkkkwwwk.
..kwwwkkkkwwwk..
...kkwwwwwwkk...
.....kkkkkk.....`,
  brain: `
....kkk..kkk....
..kkpppkkpppkk..
.kpppppkkpppppk.
.kprrppkkpprrpk.
kpppprpkkprppppk
kppppppkkppppppk
kprrpppkkppprrpk
kppprppkkpprpppk
kpppprpkkprppppk
kprrpppkkppprrpk
.kpprppkkpprppk.
.kpppppkkpppppk.
..kkpppkkpppkk..
....kkk..kkk....`,
  cake: `
.......rr.......
......rrrr......
.......rr.......
.....kkkkkk.....
....kppppppk....
...kppwpppppk...
..kpppppppwppk..
..kkppppppppkk..
.kpppwppppppppk.
.kppppppppwpppk.
.kkkkkkkkkkkkkk.
..ktnttnnttntk..
..ktnttnnttntk..
...ktnttttntk...
...ktnttttntk...
...kkkkkkkkkk...`,
  weather: `
.....k....k.....
..k...kkkk..k...
...k.kyyyyk.....
....kyyyyyyk.kk.
.kk.kyyyyyyk....
....kyykkkkk....
....kykwwwwwk...
..k..kwwwwwwwk..
...kkkwwwwwwwkk.
..kwwwwwwwwwwwwk
.kwwwwwwwwwwwwwk
.kwwwwwwwwwwwwwk
.kssssssssssssk.
..kkkkkkkkkkkk..
...b...b...b....
..b...b...b.....`,
  card: `
.kkkkkkkkkkkkkk.
kbbbbbbbbbbbbbbk
kbbbbbbbbbbbccbk
kkkkkkkkkkkkkkkk
kkkkkkkkkkkkkkkk
kbbbbbbbbbbbbbbk
kbyyybbbbbbbbbbk
kbyyybbbbbbrrobk
kbbbbbbbbbrrrook
kbwwbwwbwbbrrobk
.kkkkkkkkkkkkkk.`,
  slots: `
..kkkkkkkkkkkk..
.krrrrrrrrrrrrk.
.krywyryyrywyrk.
.kkkkkkkkkkkkkkr
.kwwwkwwwwkwwwkr
.krrrkwrrwkrrrkk
.kwwrkwwrwkwwrkk
.kwrwkwrwwkwrwk.
.kwrwkwrwwkwrwk.
.kwwwkwwwwkwwwk.
.kkkkkkkkkkkkkk.
.krrrrrrrrrrrrk.
.krrrkyyyykrrrk.
.krrrrkkkkrrrrk.
.kkkkkkkkkkkkkk.`,
  chart: `
............kkk.
............kok.
............kok.
........kkk.kok.
........kyk.kok.
........kyk.kok.
....kkk.kyk.kok.
....kmk.kyk.kok.
....kmk.kyk.kok.
kkk.kmk.kyk.kok.
kbk.kmk.kyk.kok.
kbk.kmk.kyk.kok.
kkkkkkkkkkkkkkkk
kkkkkkkkkkkkkkkk`,
  pitch: `
kkkkkkkkkkkkkkkk
kggggggwwggggggk
kwwwgggwwgggwwwk
kggwgggwwgggwggk
kggwggwwwwggwggk
kggwgwgwwgwgwggk
kggwgwgwwgwgwggk
kggwggwwwwggwggk
kggwgggwwgggwggk
kwwwgggwwgggwwwk
kggggggwwggggggk
kkkkkkkkkkkkkkkk`,
};

export type IconName = keyof typeof GRIDS;

type Run = { x: number; y: number; w: number; c: string };

// Merge neighbouring pixels of one colour, so an icon is a few dozen rects.
function toRuns(grid: string): Run[] {
  const rows = grid.trim().split("\n");
  const top = Math.floor((16 - rows.length) / 2);
  return rows.flatMap((row, y) =>
    [...row.matchAll(/([^.])\1*/g)].map((m) => ({ x: m.index, y: y + top, w: m[0].length, c: PALETTE[m[1]] }))
  );
}

const RUNS = Object.fromEntries(Object.entries(GRIDS).map(([k, g]) => [k, toRuns(g)])) as Record<IconName, Run[]>;

/** `size` is in design pixels (multiples of 16); it scales with the display in whole pixel steps. */
export function Icon({ name, size = 32, className }: { name: IconName; size?: number; className?: string }) {
  const side = `round(nearest, ${size / 16}rem, 16px)`;
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      style={{ width: side, height: side, flex: "none" }}
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {RUNS[name].map((r) => (
        <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} fill={r.c} />
      ))}
    </svg>
  );
}
