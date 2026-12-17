<template>
  <section class="door-page" :class="{ 'is-still': still }">
    <h1 class="sr-only">Magic Door</h1>
    <div
      ref="posterRef"
      class="poster"
      @pointerdown="track"
      @pointermove="track"
      @pointerleave="clearPointer"
      @pointercancel="clearPointer"
      @pointerup="endTouch"
    >
      <svg class="sheet" viewBox="0 0 1190 1600" aria-hidden="true">
        <defs>
          <clipPath id="md-floor">
            <rect x="0" :y="FLOOR_TOP" :width="DW" :height="FLOOR_BOT - FLOOR_TOP" />
          </clipPath>
          <clipPath id="md-frame">
            <rect x="0" y="0" width="1190" height="1600" />
          </clipPath>
          <clipPath id="md-plate">
            <rect :x="PLATE.x" :y="PLATE.y" :width="PLATE.w" :height="PLATE.h" :rx="PLATE.rx" />
          </clipPath>
          <clipPath id="md-arch">
            <path :d="archFill" />
          </clipPath>
          <clipPath id="md-door-l">
            <path :d="doorInner.l" />
          </clipPath>
          <clipPath id="md-door-r">
            <path :d="doorInner.r" />
          </clipPath>
          <clipPath id="md-ribbon-crossing">
            <rect x="0" y="0" width="1190" height="550" />
          </clipPath>
          <mask id="md-ribbon-behind-arch" maskUnits="userSpaceOnUse" x="0" y="0" width="1190" height="1600">
            <rect width="1190" height="1600" fill="white" />
            <path :d="archOccluder" fill="black" clip-path="url(#md-ribbon-crossing)" />
          </mask>
          <mask id="md-bolt-jambs" maskUnits="userSpaceOnUse" x="0" y="0" width="1190" height="1600">
            <rect width="1190" height="1600" fill="white" />
            <rect
              v-for="x in inwardJambs" :key="x" :x="x" :y="DOOR.top + DOOR.half"
              :width="DOOR.stroke" :height="DOOR.bot - DOOR.top - DOOR.half" fill="black"
            />
          </mask>
          <mask id="md-blink-l" maskUnits="userSpaceOnUse">
            <rect width="1190" height="1600" fill="black" />
            <ellipse class="blink blink-l" :cx="EYE.l.x" :cy="EYE.y" rx="72" ry="48" fill="white" />
          </mask>
          <mask id="md-blink-r" maskUnits="userSpaceOnUse">
            <rect width="1190" height="1600" fill="black" />
            <ellipse class="blink blink-r" :cx="EYE.r.x" :cy="EYE.y" rx="72" ry="48" fill="white" />
          </mask>
          <filter id="md-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.55" />
            </feComponentTransfer>
          </filter>
        </defs>

        <rect width="1190" height="1600" :fill="C.paper" />

        <g fill="none" stroke="#5d5a42" stroke-width="1.4" stroke-linecap="round">
          <path d="M 707 0 C 732 6 702 21 716 39 L 739 64 M 733 0 Q 744 10 755 18 Q 771 12 754 0" />
          <path d="M 903 0 Q 895 28 885 64 M 969 0 Q 920 38 926 64" />
          <path d="M 0 458 Q 39 479 57 513 M 1132 450 Q 1164 507 1190 532 M 1152 279 Q 1165 257 1172 313 T 1190 383" />
        </g>

        <g clip-path="url(#md-frame)">
          <rect :x="PLATE.x" :y="PLATE.y" :width="PLATE.w" :height="PLATE.h" :rx="PLATE.rx" :fill="C.olive" />

          <g clip-path="url(#md-plate)">
            <path v-for="(ray, i) in rays" :key="`ray-${i}`" :d="ray.d" :fill="ray.fill" />
            <path :d="rayDividers" fill="none" :stroke="C.line" stroke-width="1.5" />
            <path :d="ribbonBacking" :fill="C.red" />
            <path :d="ribbonBacking" transform="translate(1190) scale(-1 1)" :fill="C.red" />
          </g>
          <rect
            :x="PLATE.x" :y="PLATE.y" :width="PLATE.w" :height="PLATE.h" :rx="PLATE.rx"
            fill="none" :stroke="C.ink" stroke-width="1.5"
          />
          <path v-for="(d, i) in topBolts" :key="`top-bolt-${i}`" :d="d" :fill="C.red" :stroke="C.line" stroke-width="1.6" />
          <circle cx="0" cy="622" r="41" :fill="C.red" />
          <circle cx="1190" cy="622" r="41" :fill="C.red" />

          <path :d="archFill" :fill="C.olive" />
        </g>
      </svg>

      <div ref="sketchHost" class="sketch" aria-hidden="true"></div>

      <svg class="sheet front" viewBox="0 0 1190 1600" aria-hidden="true">
        <g clip-path="url(#md-arch)">
          <path v-for="(mark, i) in archStars" :key="`as-${i}`" :d="mark.d" :fill="mark.fill" />
        </g>

        <path :d="archStroke" fill="none" :stroke="C.line" :stroke-width="ARCH.stroke + 3" />
        <path :d="archStroke" fill="none" :stroke="C.yellow" :stroke-width="ARCH.stroke" stroke-linecap="butt" />

        <g clip-path="url(#md-frame)">
          <g stroke="#25473a" stroke-width="1.6" stroke-linejoin="round">
            <path :d="roundedPath(handL)" :fill="C.hand" />
            <path :d="roundedPath(handR)" :fill="C.hand" />
            <path :d="cyanRibbon" fill-rule="evenodd" :fill="C.cyan" />
            <path :d="cyanRibbon" transform="translate(1190) scale(-1 1)" fill-rule="evenodd" :fill="C.cyan" />
            <g mask="url(#md-ribbon-behind-arch)" :fill="C.green">
              <path :d="greenRibbon" />
              <path :d="greenRibbon" transform="translate(1190) scale(-1 1)" />
            </g>
          </g>

          <circle v-for="(bead, i) in beads" :key="`bead-${i}`" :cx="bead.x" :cy="bead.y" :r="bead.r" :fill="C.yellow" :stroke="C.line" stroke-width="1.55" />

          <g v-for="mirror in [false, true]" :key="`fan-${mirror}`" :transform="mirror ? 'translate(1190) scale(-1 1)' : undefined">
            <g class="wheel">
              <path v-for="(cell, i) in fanCells" :key="i" :d="cell.d" :fill="cell.fill" />
              <path :d="fanDividers" fill="none" :stroke="C.line" stroke-width="1.35" />
            </g>
            <path :d="fanRim" :stroke="C.yellow" fill="none" :stroke-width="fanRimWidth" />
            <path :d="fanOuterEdge" fill="none" :stroke="C.ink" stroke-width="1.5" />
            <path :d="fanInnerEdge" fill="none" :stroke="C.ink" stroke-width="1.35" />
          </g>

          <path :d="center.pink" :fill="C.pink" />
          <path :d="center.pinkEdges" fill="none" :stroke="C.line" stroke-width="1.4" />
          <path :d="`${center.redTop} V 1380 H 388 Z`" :fill="C.red" />
          <path :d="center.redTop" fill="none" :stroke="C.line" stroke-width="1.4" />
          <path :d="center.yellow" :fill="C.yellow" />
          <path :d="center.seams" fill="none" :stroke="C.line" stroke-width="1.4" />

          <path :d="doorOuter.l" :fill="C.yellow" />
          <path :d="doorOuter.r" :fill="C.yellow" />
          <path :d="doorInner.l" :fill="C.olive" />
          <path :d="doorInner.r" :fill="C.olive" />
          <g clip-path="url(#md-door-l)">
            <path v-for="(hill, i) in doorHills.l" :key="`hill-l-${i}`" :d="hill.d" :fill="hill.fill" />
            <path v-for="(star, i) in doorStars.l" :key="`sl-${i}`" :d="star" fill="#f4f1ea" />
          </g>
          <g clip-path="url(#md-door-r)">
            <path v-for="(hill, i) in doorHills.r" :key="`hill-r-${i}`" :d="hill.d" :fill="hill.fill" />
            <path v-for="(star, i) in doorStars.r" :key="`sr-${i}`" :d="star" fill="#f4f1ea" />
          </g>
          <path :d="doorFrameEdges" fill="none" :stroke="C.ink" stroke-width="1.5" />

          <path v-for="x in [EYE.l.x, EYE.r.x]" :key="x" :d="`M ${x - 15} 1250 H ${x + 15} L ${x} 1294 Z`" :fill="C.olive" />
          <g mask="url(#md-bolt-jambs)" :fill="C.red" :stroke="C.line" stroke-width="1.6">
            <path v-for="(d, i) in lowerBolts" :key="i" :d="d" />
          </g>

          <g>
            <circle :cx="EYE.l.x" :cy="EYE.y" :r="EYE.radius" :fill="C.olive" :stroke="C.yellow" :stroke-width="EYE.rim" />
            <g mask="url(#md-blink-l)">
              <path :d="eyeWhite(EYE.l.x, EYE.y)" fill="#f7f4ef" />
              <g ref="gazeL">
                <path :d="pupil(EYE.l.x, EYE.y)" :fill="C.olive" />
                <path :d="star4(EYE.l.x, EYE.y, 8, 2)" fill="#f7f4ef" />
              </g>
            </g>
            <circle :cx="EYE.r.x" :cy="EYE.y" :r="EYE.radius" :fill="C.olive" :stroke="C.yellow" :stroke-width="EYE.rim" />
            <g mask="url(#md-blink-r)">
              <path :d="eyeWhite(EYE.r.x, EYE.y)" fill="#f7f4ef" />
              <g ref="gazeR">
                <path :d="pupil(EYE.r.x, EYE.y)" :fill="C.olive" />
                <path :d="star4(EYE.r.x, EYE.y, 8, 2)" fill="#f7f4ef" />
              </g>
            </g>
            <g v-for="x in [EYE.l.x, EYE.r.x]" :key="x" fill="none" :stroke="C.ink" stroke-width="1.4">
              <circle :cx="x" :cy="EYE.y" :r="EYE.radius + EYE.rim / 2" />
              <circle :cx="x" :cy="EYE.y" :r="EYE.radius - EYE.rim / 2" />
            </g>
          </g>

          <circle :cx="SUN.cx" :cy="SUN.cy" :r="SUN.r" :fill="C.cyan" :stroke="C.line" stroke-width="1.55" />

          <g clip-path="url(#md-floor)">
            <g ref="floor">
              <path v-for="(cell, i) in floorCells" :key="i" :d="cell.d" :fill="cell.fill" />
              <path :d="floorDividers" fill="none" stroke="#163e43" stroke-width="1.2" vector-effect="non-scaling-stroke" />
            </g>
          </g>
          <path class="spin center-spin" :d="urchin(595, 1387, 43, 18)" :fill="C.ink" />
          <circle cx="118" cy="1472" r="42" :fill="C.red" />
          <circle cx="1072" cy="1472" r="42" :fill="C.red" />

          <path class="spin" :d="urchin(220, 184, 43, 18)" :fill="C.ink" />
          <path class="spin reverse" :d="urchin(970, 184, 43, 18)" :fill="C.ink" />
          <path v-for="(mark, i) in sparkles" :key="`sp-${i}`" :d="mark.d" :fill="mark.fill" />
        </g>

        <g>
          <circle
            v-for="(dot, i) in splatters"
            :key="`dot-${i}`"
            :cx="dot.x"
            :cy="dot.y"
            :r="dot.r"
            :fill="dot.fill"
            :opacity="dot.o"
          />
        </g>
        <rect width="1190" height="1600" filter="url(#md-grain)" class="grain" />
      </svg>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import type p5 from "p5";

const DW = 1190;
const DH = 1600;

const C = {
  paper: "#f4f4f2",
  yellow: "#ffb900",
  pink: "#ff91a1",
  red: "#ff3a2c",
  cyan: "#00c4cd",
  hand: "#00beca",
  green: "#00ac74",
  blue: "#0072a4",
  olive: "#303004",
  ink: "#16180a",
  line: "#51411d",
  floorA: "#00bdcb",
  floorB: "#0076a6",
};

const PLATE = { x: 58, y: 64, w: 1074, h: 1480, rx: 61 };
const ARCH = { cx: 595, cy: 593, rIn: 432, rOut: 458, stroke: 26, bot: 1400 };
const EYE = { l: { x: 278 }, r: { x: 912 }, y: 1185, radius: 70, rim: 15 };
const SUN = { cx: 594, cy: 1228, r: 100 };
const DOOR = { l: 277, r: 913, half: 133, top: 908, bot: 1380, stroke: 16 };

const posterRef = ref<HTMLElement | null>(null);
const sketchHost = ref<HTMLDivElement | null>(null);
const still = ref(false);

let p5Instance: p5 | null = null;
let resizeObserver: ResizeObserver | null = null;
let resizeFrame = 0;

useHead({ title: "Magic Door" });

const fmt = (n: number) => n.toFixed(1);

type Pt = [number, number];

// Round sampled corners without moving the traced silhouette far from its anchors.
const roundedPath = (pts: Pt[], rounding = 0.28) => {
  const before = (a: Pt, b: Pt) => `${fmt(a[0] * (1 - rounding) + b[0] * rounding)} ${fmt(a[1] * (1 - rounding) + b[1] * rounding)}`;
  const parts = pts.map((point, i) => {
    const prev = pts[(i + pts.length - 1) % pts.length];
    const next = pts[(i + 1) % pts.length];
    return `${i === 0 ? "M" : "L"} ${before(point, prev)} Q ${point[0]} ${point[1]} ${before(point, next)}`;
  });
  return `${parts.join(" ")} Z`;
};

const poly = (pts: Pt[]) => `M ${pts.map((p) => `${p[0]} ${p[1]}`).join(" L ")} Z`;

const riverOuter: Pt[] = [[652,145],[646,166],[636,190],[616,206],[594,210],[542,204],[524,210],[500,230],[482,264],[456,370],[440,394],[418,406],[384,408],[366,400],[356,388],[352,358],[358,336],[374,320],[408,302],[420,280],[430,228],[428,175],[392,186],[392,252],[382,272],[368,284],[338,286],[314,272],[308,274],[290,292],[312,336],[308,362],[284,404],[244,444],[212,488],[192,534],[188,574],[194,598],[242,640],[262,674],[268,726],[260,754],[272,754],[288,764],[310,798],[310,828],[294,854],[294,874],[280,902],[304,904],[332,874],[348,834],[350,796],[344,770],[330,746],[288,718],[272,700],[268,692],[272,660],[296,644],[340,628],[400,626],[416,632],[432,648],[440,686],[400,784],[382,846],[382,900],[392,936],[404,960],[434,996],[458,1010],[482,1016],[500,1016],[532,1006],[602,944],[630,946],[640,966],[638,980],[628,994],[594,1014],[584,1038],[588,1090],[586,1148],[607,1170],[628,1164],[628,1090],[626,1040],[634,1026],[676,994],[680,966],[666,934],[648,918],[616,906],[594,890],[574,870],[536,814],[532,804],[534,778],[586,700],[596,668],[596,642],[588,614],[574,594],[558,578],[552,584],[548,572],[508,556],[496,542],[494,526],[514,490],[540,472],[590,468],[620,476],[656,478],[680,466],[708,430],[738,422],[750,428],[762,442],[774,474],[772,498],[764,512],[740,524],[670,524],[658,528],[636,542],[618,568],[616,598],[622,610],[686,656],[696,672],[698,698],[684,720],[630,734],[608,752],[598,776],[596,810],[602,832],[624,860],[682,890],[726,930],[740,968],[730,1024],[730,1056],[742,1078],[763,1102],[763,1140],[789,1151],[795,1121],[778,1094],[776,1056],[768,1046],[768,1020],[784,914],[796,886],[788,854],[796,834],[804,828],[786,786],[786,760],[802,746],[846,750],[864,744],[876,732],[888,702],[882,668],[868,650],[838,630],[832,608],[858,576],[888,556],[902,552],[922,556],[934,574],[926,650],[928,684],[936,660],[958,632],[966,560],[958,536],[946,522],[928,512],[908,510],[886,514],[848,532],[818,558],[804,578],[796,600],[796,628],[814,654],[848,674],[852,702],[840,712],[794,712],[776,718],[748,746],[740,778],[746,802],[768,842],[768,862],[760,872],[722,876],[644,828],[634,812],[638,776],[656,760],[684,754],[702,744],[720,724],[730,696],[728,668],[714,640],[658,592],[662,564],[670,556],[686,552],[744,552],[776,542],[798,520],[830,506],[848,480],[856,458],[846,448],[838,426],[810,432],[786,416],[768,396],[742,384],[724,382],[708,388],[690,400],[666,430],[642,442],[614,442],[592,432],[578,410],[580,390],[592,374],[626,364],[650,350],[670,326],[674,280],[662,238],[676,194],[710,190],[726,200],[736,226],[738,282],[744,308],[766,338],[788,350],[824,354],[836,350],[836,342],[844,346],[858,326],[864,282],[870,272],[885,239],[864,221],[844,246],[832,268],[832,296],[826,312],[820,318],[804,318],[788,304],[772,274],[770,226],[758,196],[708,178],[698,145]];
const riverHoles: Pt[][] = [
[[638,324],[626,336],[576,340],[550,356],[540,376],[540,404],[532,430],[484,472],[462,510],[460,540],[468,566],[488,586],[530,606],[546,624],[554,648],[548,690],[506,748],[492,778],[496,814],[524,856],[544,904],[546,942],[540,956],[524,970],[510,976],[486,976],[460,964],[446,950],[430,922],[422,882],[430,824],[444,792],[470,754],[484,712],[486,666],[476,638],[442,602],[404,586],[376,586],[298,608],[262,606],[248,594],[232,592],[212,578],[200,548],[202,534],[220,504],[236,496],[260,494],[280,454],[300,438],[342,432],[362,440],[406,444],[442,434],[466,418],[500,372],[526,274],[532,260],[544,250],[584,250],[628,264],[644,290],[644,316]],
];

const handL: Pt[] = [[159,264],[147,275],[129,315],[118,329],[107,337],[88,345],[85,344],[85,340],[92,308],[92,290],[89,279],[86,276],[79,277],[71,322],[60,341],[50,351],[37,386],[29,393],[0,402],[0,464],[47,442],[75,426],[100,398],[122,381],[173,358],[170,356],[151,357],[151,354],[188,331],[189,328],[179,327],[162,334],[159,332],[170,319],[182,312],[193,309],[194,304],[182,303],[175,305],[167,308],[155,318],[149,321],[146,320],[155,285],[165,267],[165,264]];
const handR: Pt[] = [[1025,264],[1025,270],[1030,275],[1038,294],[1044,317],[1043,321],[1036,319],[1013,304],[997,303],[995,306],[997,309],[1017,317],[1030,331],[1030,334],[1028,334],[1013,328],[1001,327],[1006,334],[1014,337],[1039,355],[1038,357],[1021,356],[1017,358],[1074,385],[1095,404],[1099,404],[1099,408],[1104,415],[1122,431],[1136,438],[1141,434],[1145,434],[1143,442],[1177,459],[1190,463],[1190,402],[1163,394],[1152,385],[1143,357],[1127,337],[1119,322],[1115,309],[1111,278],[1109,276],[1103,277],[1098,289],[1098,310],[1104,336],[1104,344],[1102,345],[1084,338],[1068,325],[1061,316],[1043,275],[1032,265]];
const ribbonBacking = "M 58 590 C 88 597 147 615 168 656 L 174 932 H 58 Z";
const cyanRibbon = "M -30 708 C 24 682 78 645 117 639 C 159 632 182 644 203 677 C 220 704 225 730 222 752 C 224 763 236 775 250 784 C 293 811 306 857 279 906 L 239 946 C 256 889 225 834 196 824 C 148 808 102 814 65 800 C 24 794 -12 778 -30 766 Z M 63 743 C 57 755 83 766 123 766 L 190 770 C 184 750 193 723 179 704 C 155 685 132 695 110 712 C 90 724 72 734 63 743 Z";
const greenRibbon = "M 226 379 C 165 411 97 439 57 476 C 25 507 29 573 63 611 C 91 642 125 662 166 686 C 190 701 218 716 220 746 C 224 791 194 856 169 924 C 207 892 233 829 255 775 C 286 699 257 652 210 614 C 176 587 129 563 132 531 C 132 511 143 497 160 483 C 174 449 205 433 226 403 Z";

const topBolts = [
  "M -12 48 L 126 203 L 77 230 L 254 382 L 229 397 L -12 229 L 28 202 L -12 174 Z",
  "M 1202 48 L 1061 203 L 1110 230 L 936 382 L 961 397 L 1202 229 L 1162 202 L 1202 174 Z",
];
const lowerBolts = [
  "M -12 984 L 188 1061 L 34 1148 L 279 1237 L 220 1276 L 405 1335 L 405 1348 L 118 1303 L 198 1244 L -12 1190 L -12 1102 L 118 1055 L -12 1011 Z",
  "M 1202 984 L 1002 1061 L 1156 1148 L 911 1237 L 970 1276 L 785 1335 L 785 1348 L 1072 1303 L 992 1244 L 1202 1190 L 1202 1102 L 1072 1055 L 1202 1011 Z",
];

const doorPath = (cx: number, top: number, bot: number, half: number) => {
  const spring = top + half;
  return `M ${fmt(cx - half)} ${fmt(bot)} L ${fmt(cx - half)} ${fmt(spring)} A ${fmt(half)} ${fmt(half)} 0 0 1 ${fmt(cx + half)} ${fmt(spring)} L ${fmt(cx + half)} ${fmt(bot)}`;
};

const archDoor = (r: number, bot: number, close: boolean) => {
  const left = ARCH.cx - r;
  const right = ARCH.cx + r;
  const d = `M ${fmt(left)} ${fmt(bot)} L ${fmt(left)} ${fmt(ARCH.cy)} A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(right)} ${fmt(ARCH.cy)} L ${fmt(right)} ${fmt(bot)}`;
  return close ? `${d} Z` : d;
};
const archFill = archDoor(ARCH.rIn + 2, ARCH.bot, true);
const archOccluder = archDoor(ARCH.rOut + 1, ARCH.cy, true);
// The outer fans cover the ends of the main frame. Stop inside those fans.
const archStroke = archDoor((ARCH.rIn + ARCH.rOut) / 2, 1015, false);

const doorOuter = {
  l: doorPath(DOOR.l, DOOR.top, DOOR.bot, DOOR.half),
  r: doorPath(DOOR.r, DOOR.top, DOOR.bot, DOOR.half),
};
const doorInner = {
  l: doorPath(DOOR.l, DOOR.top + DOOR.stroke, DOOR.bot, DOOR.half - DOOR.stroke),
  r: doorPath(DOOR.r, DOOR.top + DOOR.stroke, DOOR.bot, DOOR.half - DOOR.stroke),
};
const doorFrameEdges = [
  ...Object.values(doorOuter),
  ...Object.values(doorInner),
].join(" ");
const inwardJambs = [DOOR.l + DOOR.half - DOOR.stroke, DOOR.r - DOOR.half];

const star4 = (cx: number, cy: number, r: number, inner: number) => {
  const arm = r * 0.82;
  return `M ${cx} ${cy - r} C ${cx + inner} ${cy - r}, ${cx} ${cy - inner}, ${cx + arm} ${cy}
    C ${cx} ${cy + inner}, ${cx + inner} ${cy + r}, ${cx} ${cy + r}
    C ${cx - inner} ${cy + r}, ${cx} ${cy + inner}, ${cx - arm} ${cy}
    C ${cx} ${cy - inner}, ${cx - inner} ${cy - r}, ${cx} ${cy - r} Z`;
};

const urchin = (cx: number, cy: number, r: number, n: number) => {
  const point = (angle: number, scale: number) =>
    `${fmt(cx + Math.cos(angle) * r * scale)} ${fmt(cy + Math.sin(angle) * r * scale)}`;
  const step = (Math.PI * 2) / n;
  let d = `M ${point(-Math.PI / 2, 0.51)}`;
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI / 2 + i * step;
    d += ` C ${point(a - step * 0.28, 0.72)}, ${point(a, 1)}, ${point(a + step * 0.52, 1)}`;
    d += ` Q ${point(a + step * 0.35, 0.8)}, ${point(a + step, 0.51)}`;
  }
  return `${d}Z`;
};

const eyeWhite = (cx: number, cy: number) => {
  const tip = EYE.radius - EYE.rim / 2 - 0.9;
  return `M ${cx - tip} ${cy} C ${cx - 41} ${cy - 44}, ${cx + 41} ${cy - 44}, ${cx + tip} ${cy} C ${cx + 41} ${cy + 44}, ${cx - 41} ${cy + 44}, ${cx - tip} ${cy} Z`;
};

const pupil = (cx: number, cy: number) =>
  `M ${cx - 40} ${cy} a 40 43 0 1 0 80 0 a 40 43 0 1 0 -80 0 Z`;

const rayEdges = [57, 188, 370, 515, 676, 821, 1001, 1133].map((x, i) => ({
  x,
  bottom: i === 0 || i === 7 ? x : x + (595 - x) * 0.77,
}));
const rays = rayEdges.slice(0, -1).map((left, i) => {
  const right = rayEdges[i + 1];
  return {
    fill: i % 2 === 0 ? C.yellow : C.pink,
    d: poly([[left.x, 63], [right.x, 63], [right.bottom, 840], [left.bottom, 840]]),
  };
});
const rayDividers = rayEdges.slice(1, -1).map(({ x, bottom }) => `M ${x} 63 L ${bottom} 840`).join(" ");

const beads = [
  { x: 142, y: 670, r: 59 },
  { x: 1048, y: 670, r: 59 },
];

const fanCenter = { x: -26, y: 1117 };
const fanStart = -1.59;
const fanEnd = 1.59;
const fanRadii = [0, 67, 127, 184, 239, 291];
const fanPoint = (radius: number, angle: number, ripple: number): Pt => {
  const a = angle + Math.sin(radius / 25 + angle * 4) * ripple;
  return [fanCenter.x + Math.cos(a) * radius, fanCenter.y + Math.sin(a) * radius];
};
const fanRimWidth = 22;
const fanRimArc = (radius: number) =>
  `M ${fanPoint(radius, fanStart, 0).join(" ")} A ${radius} ${radius} 0 1 1 ${fanPoint(radius, fanEnd, 0).join(" ")}`;
const fanRim = fanRimArc(291);
const fanOuterEdge = fanRimArc(291 + fanRimWidth / 2);
const fanInnerEdge = fanRimArc(291 - fanRimWidth / 2);
const fanSectors = 26;
const fanAngle = (i: number) => ((i / fanSectors) * 2 - 0.5) * Math.PI;
const ripple = (radius: number) => 0.045 * Math.sin((radius * Math.PI) / 291);
const sampleEdge = (from: number, to: number, sample: (t: number) => Pt) =>
  Array.from({ length: 7 }, (_, i) => sample(from + ((to - from) * i) / 6));
const fanArc = (radius: number, from: number, to: number) => sampleEdge(from, to, (a) => fanPoint(radius, a, ripple(radius)));
const fanSpoke = (angle: number, from: number, to: number) => sampleEdge(from, to, (r) => fanPoint(r, angle, ripple(r)));
const linePath = (points: Pt[]) => `M ${points.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(" L ")}`;
const fanDividers = [
  ...fanRadii.slice(1, -1).map((radius) =>
    linePath(Array.from({ length: fanSectors }, (_, i) => fanArc(radius, fanAngle(i), fanAngle(i + 1))).flat()),
  ),
  ...Array.from({ length: fanSectors }, (_, i) =>
    linePath(fanRadii.slice(0, -1).flatMap((radius, j) => fanSpoke(fanAngle(i + 1), radius, fanRadii[j + 1]))),
  ),
].join(" ");
const fanCells = (() => {
  const rowColors = [
    [C.cyan, C.green, C.cyan],
    [C.cyan, C.pink, C.green],
    [C.cyan, C.pink, C.cyan],
    [C.green, C.pink],
    [C.green, C.pink],
  ];
  const cells: { d: string; fill: string }[] = [];
  for (let sector = 0; sector < fanSectors; sector++) {
    const a = fanAngle(sector);
    const b = fanAngle(sector + 1);
    for (let row = 0; row < fanRadii.length - 1; row++) {
      const low = fanRadii[row];
      const high = fanRadii[row + 1];
      const points = [...fanArc(high, a, b), ...fanSpoke(b, high, low), ...fanArc(low, b, a), ...fanSpoke(a, low, high)];
      const colors = rowColors[row];
      cells.push({ d: `${linePath(points)} Z`, fill: colors[(sector + row) % colors.length] });
    }
  }
  return cells;
})();

const center = {
  pink: "M 399 1170 C 445 1119 512 1090 594 1092 C 676 1092 745 1119 791 1170 C 770 1201 752 1247 736 1252 H 454 C 438 1247 420 1201 399 1170 Z",
  pinkEdges: "M 791 1170 C 770 1201 752 1247 736 1252 M 454 1252 C 438 1247 420 1201 399 1170",
  redTop: "M 388 1251 C 416 1257 447 1257 474 1248 H 721 C 746 1257 774 1257 802 1251",
  yellow: "M 491 1380 C 474 1327 451 1274 452 1239 C 476 1224 480 1192 481 1159 C 479 1133 487 1116 501 1107 L 550 1152 H 638 L 686 1107 C 704 1118 711 1137 709 1161 C 708 1198 717 1228 740 1248 C 728 1286 714 1329 699 1380 Z",
  seams: "M 491 1380 C 474 1327 451 1274 452 1239 C 476 1224 480 1192 481 1159 C 479 1133 487 1116 501 1107 L 550 1152 M 638 1152 L 686 1107 C 704 1118 711 1137 709 1161 C 708 1198 717 1228 740 1248 C 728 1286 714 1329 699 1380",
};

const doorBand = (cx: number, direction: number) => {
  const x0 = cx - 130 * direction;
  const x1 = cx + 130 * direction;
  return [
    { fill: C.green, d: `M ${x0} 1144 C ${cx - 40 * direction} 1096, ${cx + 40 * direction} 1104, ${x1} 1160 V 1390 H ${x0} Z` },
    { fill: C.blue, d: `M ${x0} 1332 C ${cx - 35 * direction} 1298, ${cx + 56 * direction} 1256, ${x1} 1250 V 1390 H ${x0} Z` },
  ];
};
const doorHills = { l: doorBand(DOOR.l, 1), r: doorBand(DOOR.r, -1) };

const doorStars = {
  l: [star4(278, 1011, 39, 12), star4(242, 1062, 23, 7), star4(316, 1062, 23, 7)],
  r: [star4(912, 1011, 39, 12), star4(876, 1062, 23, 7), star4(948, 1062, 23, 7)],
};

const archStars = [
  { d: star4(470, 248, 9, 2.2), fill: "#f4f1ea" },
  { d: star4(730, 236, 8, 2), fill: "#f4f1ea" },
  { d: star4(540, 340, 6, 1.6), fill: "#ffd0da" },
  { d: star4(820, 520, 7, 1.8), fill: "#f4f1ea" },
  { d: star4(360, 620, 5, 1.4), fill: "#ffd0da" },
];

const sparkles = [
  { d: star4(360, 150, 10, 2.2), fill: C.ink },
  { d: star4(820, 146, 9, 2), fill: C.ink },
  { d: star4(300, 178, 6, 1.5), fill: "#f4f1ea" },
  { d: star4(890, 172, 6, 1.5), fill: "#f4f1ea" },
];

const FLOOR_TOP = 1380;
const FLOOR_BOT = 1600;
const floorSpan = (y: number) => {
  const t = (y - FLOOR_TOP) / (FLOOR_BOT - FLOOR_TOP);
  return { left: 414 + (6 - 414) * t, right: 776 + (1184 - 776) * t };
};
// Project two extra rows above the horizon edge. Scaling by two rows
// restores checker parity, so the wrap is invisible.
const vanishingY = FLOOR_TOP - (FLOOR_BOT - FLOOR_TOP) * 181 / 408;
const floorY = (i: number, rows: number) => {
  const vp = vanishingY;
  const d0 = FLOOR_TOP - vp;
  const d1 = FLOOR_BOT - vp;
  return vp + d0 * (d1 / d0) ** (i / rows);
};
const floorColumns = 8;
const floorRows = 6;
const floorX = (span: { left: number; right: number }, u: number) => span.left + (span.right - span.left) * u;
const floorDividers = [
  ...Array.from({ length: floorRows + 1 }, (_, i) => {
    const y = floorY(i - 1, floorRows);
    const { left, right } = floorSpan(y);
    return `M ${fmt(left)} ${fmt(y)} H ${fmt(right)}`;
  }),
  ...Array.from({ length: floorColumns - 1 }, (_, i) => {
    const start = floorY(-2, floorRows);
    const u = (i + 1) / floorColumns;
    return `M ${fmt(floorX(floorSpan(start), u))} ${start} L ${fmt(floorX(floorSpan(FLOOR_BOT), u))} ${FLOOR_BOT}`;
  }),
].join(" ");
const floorCells = (() => {
  const cells: { d: string; fill: string }[] = [];
  for (let r = -2; r < floorRows; r += 1) {
    const y0 = floorY(r, floorRows);
    const y1 = floorY(r + 1, floorRows);
    const a = floorSpan(y0);
    const b = floorSpan(y1);
    for (let c = 0; c < floorColumns; c += 1) {
      const u0 = c / floorColumns;
      const u1 = (c + 1) / floorColumns;
      const d = `M ${fmt(floorX(a, u0))} ${fmt(y0)} L ${fmt(floorX(a, u1))} ${fmt(y0)} L ${fmt(floorX(b, u1))} ${fmt(y1)} L ${fmt(floorX(b, u0))} ${fmt(y1)} Z`;
      cells.push({ d, fill: (r + c) % 2 === 0 ? C.floorA : C.floorB });
    }
  }
  return cells;
})();

const mulberry32 = (seed: number) => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const splatters = (() => {
  const rand = mulberry32(19);
  const palette = ["#f7f4ef", "#ffc2ce", "#1a1c08", "#ffffff", "#ffd5de", "#303004"];
  const dots: { x: number; y: number; r: number; fill: string; o: number }[] = [];
  for (let i = 0; i < 140; i += 1) {
    let x: number;
    let y: number;
    if (rand() < 0.62) {
      const ang = rand() * Math.PI;
      const rad = Math.sqrt(rand()) * (ARCH.rIn - 16);
      x = ARCH.cx + Math.cos(ang) * rad * (rand() < 0.5 ? -1 : 1);
      y = ARCH.cy - Math.sin(ang) * rad;
    } else {
      x = 20 + rand() * 1150;
      y = 40 + rand() * 1520;
    }
    dots.push({
      x,
      y,
      r: rand() < 0.82 ? 0.8 + rand() * 1.6 : 2.2 + rand() * 2.4,
      fill: palette[Math.floor(rand() * palette.length)],
      o: 0.35 + rand() * 0.55,
    });
  }
  return dots;
})();

type Ball = {
  x: number;
  y: number;
  r: number;
  base: string;
  cap: string;
  a0: number;
  a1: number;
  phase: number;
};

const balls: Ball[] = [
  { x: 893, y: 393, r: 50, base: C.yellow, cap: C.pink, a0: 0.05, a1: 2.35, phase: 0.4 },
  { x: 250, y: 537, r: 40, base: C.yellow, cap: C.cyan, a0: 0.7, a1: 3.4, phase: 1.6 },
  { x: 836, y: 863, r: 30, base: C.yellow, cap: C.green, a0: 2.45, a1: 4.4, phase: 2.5 },
];

const floor = ref<SVGGElement | null>(null);
const gazeL = ref<SVGGElement | null>(null);
const gazeR = ref<SVGGElement | null>(null);
let pointer: Pt | null = null;
let focus: Pt = [ARCH.cx, ARCH.cy];
let influence = 0;
let distanceTravelled = 0;

function track(event: PointerEvent) {
  if (!event.isPrimary || !posterRef.value) return;
  const rect = posterRef.value.getBoundingClientRect();
  pointer = [(event.clientX - rect.left) * DW / rect.width, (event.clientY - rect.top) * DH / rect.height];
}

function clearPointer() {
  pointer = null;
}

function endTouch(event: PointerEvent) {
  if (event.pointerType !== "mouse") clearPointer();
}

function moveGaze(eye: SVGGElement | null, x: number) {
  const dx = focus[0] - x;
  const dy = focus[1] - EYE.y;
  const strength = influence / Math.hypot(dx, dy, 120);
  eye?.setAttribute("transform", `translate(${dx * strength * 21} ${dy * strength * 15})`);
}

function updateScene(dt: number) {
  const blend = 1 - Math.exp(-dt * 10);
  if (pointer) {
    if (influence < 0.01) focus = [...pointer];
    focus[0] += (pointer[0] - focus[0]) * blend;
    focus[1] += (pointer[1] - focus[1]) * blend;
  }
  influence += ((pointer ? 1 : 0) - influence) * blend;
  moveGaze(gazeL.value, EYE.l.x);
  moveGaze(gazeR.value, EYE.r.x);

  const proximity = Math.max(0, 1 - Math.hypot(focus[0] - SUN.cx, focus[1] - SUN.cy) / 340);
  distanceTravelled = (distanceTravelled + dt * (0.8 + 2.4 * influence * proximity)) % 2;
  const scale = (floorY(distanceTravelled, floorRows) - vanishingY) / (FLOOR_TOP - vanishingY);
  floor.value?.setAttribute("transform", `translate(595 ${vanishingY}) scale(${scale}) translate(-595 ${-vanishingY})`);
}

const deform = (pts: Pt[], time: number, phase: number, amp: number, planets: Ball[]) => {
  const n = pts.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i += 1) {
    const prev = pts[(i + n - 1) % n];
    const next = pts[(i + 1) % n];
    const tx = next[0] - prev[0];
    const ty = next[1] - prev[1];
    const len = Math.hypot(tx, ty) || 1;
    const [x, y] = pts[i];
    const wave = Math.sin(y * 0.012 - time * 1.3 + phase) + 0.45 * Math.sin(x * 0.018 + time);
    const dx = x - focus[0];
    const dy = y - focus[1];
    const push = influence * 0.65 * Math.exp(-(dx * dx + dy * dy) / 22000);
    const wobble = wave * amp * Math.min(1, time);
    let offsetX = dx * push - ty / len * wobble;
    let offsetY = dy * push + tx / len * wobble;
    for (const planet of planets) {
      const px = x - planet.x;
      const py = y - planet.y;
      const pressure = Math.max(0, 1 - Math.hypot(px, py) / (planet.r * 3));
      offsetX += px * pressure ** 2;
      offsetY += py * pressure ** 2;
    }
    out.push([x + offsetX, y + offsetY]);
  }
  return out;
};

const drawRiver = (p: p5, time: number, lowerRiver: Path2D, planets: Ball[]) => {
  const outer = deform(riverOuter, time, 0.2, 7, planets);
  const holes = riverHoles.map((hole, index) => deform(hole, time, 1.1 + index, 5, planets));
  const river = new Path2D([outer, ...holes].map((points) => roundedPath(points, 0.47)).join(" "));
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  ctx.fillStyle = C.blue;
  // These lobes continue beneath the center arch, where its silhouette occludes them.
  const drift = Math.sin(time * 0.55) * 4;
  ctx.save();
  ctx.translate(drift, 0);
  ctx.fill(lowerRiver);
  ctx.restore();
  ctx.fill(river, "evenodd");
};

const orbit = (ball: Ball, time: number): Ball => {
  const x = ball.x + (Math.cos(time * 0.57 + ball.phase) - Math.cos(ball.phase)) * 12;
  const y = ball.y + (Math.sin(time * 0.73 + ball.phase) - Math.sin(ball.phase)) * 16;
  return { ...ball, x, y };
};

const drawBall = (p: p5, ball: Ball, time: number) => {
  const { x, y } = ball;
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  ctx.save();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  const disk = new Path2D();
  disk.arc(x, y, ball.r, 0, Math.PI * 2);
  ctx.fillStyle = ball.base;
  ctx.fill(disk);
  ctx.save();
  ctx.clip(disk);
  const angle = (ball.a0 + ball.a1) / 2 + time * (0.4 + ball.phase * 0.16);
  const cap = new Path2D();
  cap.arc(x + Math.cos(angle) * ball.r * 0.54, y + Math.sin(angle) * ball.r * 0.54, ball.r * 0.86, 0, Math.PI * 2);
  ctx.fillStyle = ball.cap;
  ctx.fill(cap);
  ctx.stroke(cap);
  ctx.restore();
  ctx.stroke(disk);
  ctx.restore();
};

const mountSketch = async () => {
  const host = sketchHost.value;
  const poster = posterRef.value;
  if (!host || !poster) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || still.value;
  const p5Module = await import("p5");
  if (posterRef.value !== poster) return;
  const P5 = p5Module.default;

  const resizeToHost = (instance: p5) => {
    const rect = host.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    if (instance.width !== width || instance.height !== height) {
      instance.resizeCanvas(width, height);
      return;
    }
    instance.redraw();
  };

  p5Instance = new P5((p: p5) => {
    // Match the SVG aperture exactly. Overlap beneath the frame to hide anti-aliased seams.
    const portalMask = new Path2D(archFill);
    const lowerRiver = new Path2D("M 395 1168 C 416 1137 421 1091 452 1070 C 475 1054 500 1067 520 1089 C 540 1113 550 1164 534 1193 L 482 1266 H 414 Z M 812 1140 C 795 1146 789 1164 777 1186 C 762 1218 750 1240 728 1263 H 812 Z");
    p.setup = () => {
      const rect = host.getBoundingClientRect();
      p.pixelDensity(Math.min(2, window.devicePixelRatio || 1));
      p.createCanvas(Math.max(1, Math.round(rect.width)), Math.max(1, Math.round(rect.height)));
      p.frameRate(30);
    };

    p.draw = () => {
      const time = reduce ? 0 : p.millis() / 1000;
      if (!reduce) updateScene(Math.min(p.deltaTime / 1000, 0.08));
      p.clear();
      const s = p.width / DW;
      p.push();
      p.scale(s);
      (p.drawingContext as CanvasRenderingContext2D).clip(portalMask);
      const planets = balls.map((ball) => orbit(ball, time));
      drawRiver(p, time, lowerRiver, reduce ? [] : planets);
      for (const ball of planets) drawBall(p, ball, time);
      p.pop();
      if (reduce) p.noLoop();
    };
  }, host);

  resizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      if (p5Instance) resizeToHost(p5Instance);
    });
  });
  resizeObserver.observe(poster);
};

onMounted(async () => {
  still.value = new URLSearchParams(window.location.search).has("still");
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
  await mountSketch();
});

onBeforeUnmount(() => {
  cancelAnimationFrame(resizeFrame);
  resizeObserver?.disconnect();
  resizeObserver = null;
  p5Instance?.remove();
  p5Instance = null;
});
</script>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.door-page {
  margin: -32px -28px -48px;
  min-height: 100dvh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 12px 12px 20px;
  box-sizing: border-box;
  background: #12110e;
}

.poster {
  touch-action: pinch-zoom;
  position: relative;
  width: min(100%, calc((100dvh - 32px) * 1190 / 1600));
  aspect-ratio: 1190 / 1600;
  background: #f4f4f2;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);
}

.sheet,
.sketch {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.sheet {
  display: block;
}

.sketch {
  z-index: 1;
  pointer-events: none;
}

.front {
  z-index: 2;
  pointer-events: none;
}

.sketch :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
}

.grain {
  pointer-events: none;
  opacity: 0.28;
  mix-blend-mode: multiply;
}

.blink {
  transform-box: fill-box;
  transform-origin: center;
  animation: blink 8.6s ease-in-out infinite;
}

.blink-r {
  animation-delay: 3.1s;
}

@keyframes blink {
  0%,
  88%,
  100% {
    transform: scaleY(1);
  }
  93% {
    transform: scaleY(0.06);
  }
}

@keyframes turn {
  to { transform: rotate(360deg); }
}

/* The parent reflection reverses the right wheel. */
.wheel {
  transform-origin: -26px 1117px;
  animation: turn 46s linear infinite;
}

.spin {
  transform-box: fill-box;
  transform-origin: center;
  animation: turn 24s linear infinite;
}

.reverse {
  animation-direction: reverse;
}

.center-spin {
  animation-duration: 13s;
}

.is-still :is(.blink, .spin, .wheel) {
  animation: none;
}

@media (max-width: 720px) {
  .door-page {
    margin: -24px -18px -40px;
    min-height: calc(100dvh - 96px);
    padding: 8px 0 20px;
  }

  .poster {
    width: 100%;
  }
}

@media (hover: hover) and (pointer: fine) {
  .door-page {
    min-height: 100dvh;
    align-items: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  :is(.blink, .spin, .wheel) {
    animation: none;
  }
}
</style>
