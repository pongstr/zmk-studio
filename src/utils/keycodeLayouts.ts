export type LayoutKey = {
  code: string;
  label: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
};

export type KeycodeLayout = {
  keys: LayoutKey[];
  splitX?: number;
};

const row = (
  keys: Array<{ code: string; label: string }>,
  x: number,
  y: number,
  step = 1,
): LayoutKey[] =>
  keys.map((key, i) => ({ ...key, x: x + i * step, y }));

const hid = (id: number) => `K7:${id}`;

const letter = (ch: string) => ({
  code: hid(ch.charCodeAt(0) - 61),
  label: ch,
});

const fBlock = (first: number, y: number): LayoutKey[] =>
  [0, 1, 2].flatMap((group) =>
    row(
      [0, 1, 2, 3].map((i) => {
        const n = first + group * 4 + i;
        return { code: hid(57 + n), label: `F${n}` };
      }),
      [2, 6.5, 11][group],
      y,
    ),
  );

export const BASIC_LAYOUT: KeycodeLayout = {
  splitX: 15.25,
  keys: [
    { code: hid(41), label: "Esc", x: 0, y: 0 },
    ...fBlock(1, 0),
    ...fBlock(13, 1),

    ...row(
      [
        { code: hid(53), label: "`" },
        { code: hid(30), label: "1" },
        { code: hid(31), label: "2" },
        { code: hid(32), label: "3" },
        { code: hid(33), label: "4" },
        { code: hid(34), label: "5" },
        { code: hid(35), label: "6" },
        { code: hid(36), label: "7" },
        { code: hid(37), label: "8" },
        { code: hid(38), label: "9" },
        { code: hid(39), label: "0" },
        { code: hid(45), label: "-" },
        { code: hid(46), label: "=" },
      ],
      0,
      2.5,
    ),
    { code: hid(42), label: "BkSp", x: 13, y: 2.5, w: 2 },

    { code: hid(43), label: "Tab", x: 0, y: 3.5, w: 1.5 },
    ...row("QWERTYUIOP".split("").map(letter), 1.5, 3.5),
    { code: hid(47), label: "[", x: 11.5, y: 3.5 },
    { code: hid(48), label: "]", x: 12.5, y: 3.5 },
    { code: hid(49), label: "\\", x: 13.5, y: 3.5, w: 1.5 },

    { code: hid(57), label: "Caps", x: 0, y: 4.5, w: 1.75 },
    ...row("ASDFGHJKL".split("").map(letter), 1.75, 4.5),
    { code: hid(51), label: ";", x: 10.75, y: 4.5 },
    { code: hid(52), label: "'", x: 11.75, y: 4.5 },
    { code: hid(40), label: "Enter", x: 12.75, y: 4.5, w: 2.25 },

    { code: hid(225), label: "Shift", x: 0, y: 5.5, w: 2.25 },
    ...row("ZXCVBNM".split("").map(letter), 2.25, 5.5),
    { code: hid(54), label: ",", x: 9.25, y: 5.5 },
    { code: hid(55), label: ".", x: 10.25, y: 5.5 },
    { code: hid(56), label: "/", x: 11.25, y: 5.5 },
    { code: hid(229), label: "Shift", x: 12.25, y: 5.5, w: 2.75 },

    { code: hid(224), label: "Ctrl", x: 0, y: 6.5, w: 1.25 },
    { code: hid(227), label: "GUI", x: 1.25, y: 6.5, w: 1.25 },
    { code: hid(226), label: "Alt", x: 2.5, y: 6.5, w: 1.25 },
    { code: hid(44), label: "Space", x: 3.75, y: 6.5, w: 6.25 },
    { code: hid(230), label: "Alt", x: 10, y: 6.5, w: 1.25 },
    { code: hid(231), label: "GUI", x: 11.25, y: 6.5, w: 1.25 },
    { code: hid(101), label: "Menu", x: 12.5, y: 6.5, w: 1.25 },
    { code: hid(228), label: "Ctrl", x: 13.75, y: 6.5, w: 1.25 },

    ...row(
      [
        { code: hid(70), label: "PrtSc" },
        { code: hid(71), label: "ScrLk" },
        { code: hid(72), label: "Pause" },
      ],
      15.25,
      0,
    ),
    ...row(
      [
        { code: hid(73), label: "Ins" },
        { code: hid(74), label: "Home" },
        { code: hid(75), label: "PgUp" },
      ],
      15.25,
      2.5,
    ),
    ...row(
      [
        { code: hid(76), label: "Del" },
        { code: hid(77), label: "End" },
        { code: hid(78), label: "PgDn" },
      ],
      15.25,
      3.5,
    ),
    { code: hid(82), label: "↑", x: 16.25, y: 5.5 },
    ...row(
      [
        { code: hid(80), label: "←" },
        { code: hid(81), label: "↓" },
        { code: hid(79), label: "→" },
      ],
      15.25,
      6.5,
    ),

    { code: "NONE", label: "", x: 18.5, y: 0 },
    { code: "TRANS", label: "▽", x: 19.5, y: 0 },
    ...row(
      [
        { code: hid(103), label: "=" },
        { code: hid(133), label: "," },
      ],
      18.5,
      1,
    ),

    ...row(
      [
        { code: hid(83), label: "Num" },
        { code: hid(84), label: "/" },
        { code: hid(85), label: "*" },
        { code: hid(86), label: "-" },
      ],
      18.5,
      2.5,
    ),
    ...row(
      [
        { code: hid(95), label: "7" },
        { code: hid(96), label: "8" },
        { code: hid(97), label: "9" },
      ],
      18.5,
      3.5,
    ),
    { code: hid(87), label: "+", x: 21.5, y: 3.5, h: 2 },
    ...row(
      [
        { code: hid(92), label: "4" },
        { code: hid(93), label: "5" },
        { code: hid(94), label: "6" },
      ],
      18.5,
      4.5,
    ),
    ...row(
      [
        { code: hid(89), label: "1" },
        { code: hid(90), label: "2" },
        { code: hid(91), label: "3" },
      ],
      18.5,
      5.5,
    ),
    { code: hid(88), label: "Ent", x: 21.5, y: 5.5, h: 2 },
    { code: hid(98), label: "0", x: 18.5, y: 6.5, w: 2 },
    { code: hid(99), label: ".", x: 20.5, y: 6.5 },
  ],
};

export const ISO_JIS_KEYS: Array<{ id: number; label: string; title: string }> =
  [
    { id: 50, label: "NUHS", title: "Non-US Hash" },
    { id: 100, label: "NUBS", title: "Non-US Backslash" },
    { id: 135, label: "Ro", title: "International1 Ro" },
    { id: 136, label: "Kana", title: "International2" },
    { id: 137, label: "Yen", title: "International3 Yen" },
    { id: 138, label: "Henkan", title: "International4" },
    { id: 139, label: "Muhenkan", title: "International5" },
    { id: 144, label: "LANG1", title: "Hangul/English" },
    { id: 145, label: "LANG2", title: "Hanja" },
    { id: 146, label: "LANG3", title: "Katakana" },
    { id: 147, label: "LANG4", title: "Hiragana" },
    { id: 148, label: "LANG5", title: "Zenkaku/Hankaku" },
  ];

export const MODIFIER_KEYS: Array<{ id: number; label: string; title: string }> =
  [
    { id: 224, label: "LCtrl", title: "Left Control" },
    { id: 225, label: "LShift", title: "Left Shift" },
    { id: 226, label: "LAlt", title: "Left Alt" },
    { id: 227, label: "LGUI", title: "Left GUI" },
    { id: 228, label: "RCtrl", title: "Right Control" },
    { id: 229, label: "RShift", title: "Right Shift" },
    { id: 230, label: "RAlt", title: "Right Alt" },
    { id: 231, label: "RGUI", title: "Right GUI" },
  ];

export const getLayoutSize = (keys: LayoutKey[]) => ({
  width: Math.max(...keys.map(({ x, w = 1 }) => x + w), 0),
  height: Math.max(...keys.map(({ y, h = 1 }) => y + h), 0),
});

export const wrapLayout = (
  { keys, splitX }: KeycodeLayout,
  gap = 0.5,
): LayoutKey[] => {
  if (splitX === undefined) {
    return keys;
  }

  const main = keys.filter(({ x }) => x < splitX);
  const mainHeight = getLayoutSize(main).height;
  return keys.map((key) =>
    key.x < splitX
      ? key
      : { ...key, x: key.x - splitX, y: key.y + mainHeight + gap },
  );
};
