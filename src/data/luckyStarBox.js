/*
  Lucky Star BOX recreations: original artwork, sounds and music extracted from
  the owner's installed programs, published with permission, in
  public/lucky-star-box/.
*/

const base = `${import.meta.env.BASE_URL}lucky-star-box/`;

// Every program in the BOX carries the same 32x32 Konata icon.
const icon = `${base}fusen/icon.png`;

export const fusenAssets = {
  skin: `${base}fusen/konatabase.jpg`, // 300x100, from ls-fusenkn.exe
  icon
};

// らき☆すたタイピング１.exe (Konata) and ３.exe (Minami): same program, other art.
export const typingAssets = {
  icon,
  skins: {
    typing1: { base: `${base}typing/konatabase.jpg`, mask: `${base}typing/konatamask.bmp` },
    typing3: { base: `${base}typing/minamibase.jpg`, mask: `${base}typing/minamimask.bmp` }
  },
  item: `${base}typing/item.gif`,
  keyAbc: `${base}typing/keyabc.gif`,
  keyKana: `${base}typing/keykana.gif`,
  words: `${base}typing/dwords.txt`, // Shift-JIS
  sounds: {
    1: `${base}typing/push56.wav`, // button
    2: `${base}typing/on03.wav`, // right key
    3: `${base}typing/cursor07.wav`, // new question
    4: `${base}typing/pi41.wav` // wrong key
  }
};

// ls-musicplayerkn.exe: its ten tracks, titles and the play lengths written
// in the program (seconds; it moves on 5 seconds after each).
const lengths = [100, 61, 27, 96, 112, 82, 101, 99, 94, 95];
const files = ["02", "09", "10", "12", "13", "14", "16", "17", "18", "20"];

export const playerAssets = {
  icon,
  skin: `${base}player/konatabase.jpg`, // 300x272: normal above, pressed buttons below
  numbers: `${base}player/numbers.gif`,
  tracks: files.map((n, i) => ({
    src: `${base}player/bgm/luckystar_bgm_${n}.mp3`,
    title: `萌えドリルBGM${String(i + 1).padStart(2, "0")}`,
    length: lengths[i] + 5
  }))
};

// One switch per launcher: D: and the taskbar list only the programs set here.
export const available = { notes: true, typing1: true, typing3: true, player: true };
