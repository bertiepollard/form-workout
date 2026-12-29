// Side-view positions: head, shoulder, hip, knee, ankle, elbow and hand.
function figure(id, phase) {
  if (id === 0 || id === 1)
    return `<svg class="figure" role="img" aria-label="${moves[id][0]} position ${phase + 1}" viewBox="0 0 768 512" style="background:white;overflow:hidden"><image href="anatomy.png" width="1536" height="1024" x="${-768 * phase}" y="${-512 * id}"/></svg>`;
  const down = phase === 1;
  let pose,
    bench = "",
    equipment = "",
    focus = "arm";
  const ink = "#192d39",
    shirt = "#068778",
    accent = "#ff8050",
    skin = "#c3d1da";
  const line = (a, b, w, color) =>
    `<path d="M${a}L${b}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  const dot = ([x, y], r, color) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const bar = (a, b, w, c) => line(a, b, w + 2, ink) + line(a, b, w, c);
  const db = [0, 2, 5, 6, 10, 24, 25].includes(id);
  if ([0, 31, 109, 160, 260, 319].includes(id)) {
    bench =
      line([55, 96], [55, 132], 6, ink) +
      line([144, 96], [144, 132], 6, ink) +
      line([39, 95], [152, 95], 11, ink);
    pose = [
      [52, 78],
      [77, 77],
      [136, 80],
      [178, 83],
      [180, 130],
      ...(down
        ? [
            [100, 93],
            [100, 61],
          ]
        : [
            [80, 48],
            [83, 19],
          ]),
    ];
    focus = "chest";
    if ([109, 260].includes(id))
      bench += line([100, 9], [100, 132], 5, "#91a5af");
  } else if ([1, 6, 103, 112, 168].includes(id)) {
    pose = down
      ? [
          [120, 32],
          [108, 51],
          [79, 91],
          [127, 91],
          [110, 130],
          [130, 68],
          [152, 52],
        ]
      : [
          [113, 16],
          [110, 37],
          [109, 71],
          [111, 101],
          [110, 130],
          [130, 56],
          [152, 41],
        ];
    if (id === 6)
      pose.splice(
        5,
        2,
        [pose[1][0], pose[1][1] + 24],
        [pose[1][0], pose[1][1] + 48],
      );
    if ([103, 112, 168].includes(id))
      pose.splice(
        5,
        2,
        [129, pose[1][1] + 15],
        [id === 103 ? 99 : 124, pose[1][1] - 2],
      );
    focus = "leg";
  } else if ([2, 75, 224, 274, 335].includes(id)) {
    let bent = id === 2 || (id === 335 ? !down : down);
    pose = bent
      ? [
          [164, 47],
          [144, 56],
          [84, 82],
          [117, 99],
          [108, 130],
          [143, 85],
          [143, 115],
        ]
      : [
          [112, 16],
          [110, 36],
          [108, 71],
          [111, 101],
          [109, 130],
          [119, 64],
          [128, 92],
        ];
    if (id === 2 && down) pose.splice(5, 2, [110, 47], [118, 76]);
    focus = id === 2 ? "chest" : "leg";
  } else if ([3, 13].includes(id)) {
    const lift = id === 13 ? 35 : 0;
    if (lift)
      bench =
        line([135, 100], [212, 100], 9, ink) +
        line([193, 100], [193, 133], 7, ink);
    pose = down
      ? [
          [190, 108 - lift],
          [165, 108 - lift],
          [115, 113 - lift * 0.65],
          [74, 118 - lift * 0.32],
          [36, 126],
          [137, 120 - lift],
          [164, 131 - lift],
        ]
      : [
          [181, 72 - lift],
          [161, 79 - lift],
          [112, 95 - lift * 0.65],
          [74, 109 - lift * 0.32],
          [36, 126],
          [162, 105 - lift],
          [164, 131 - lift],
        ];
    focus = "chest";
  } else if ([5, 10, 24, 25, 62, 85, 156, 311, 334].includes(id)) {
    pose = [
      [108, 16],
      [106, 37],
      [105, 72],
      [108, 100],
      [106, 130],
      ...(down
        ? [
            [111, 64],
            [129, 40],
          ]
        : [
            [111, 64],
            [121, 91],
          ]),
    ];
    if (id === 24 && down) pose.splice(5, 2, [134, 38], [162, 39]);
    if (id === 25 && down)
      pose.splice(1, 1, [106, 30]), pose.splice(5, 2, [111, 57], [121, 84]);
  } else if (id === 8) {
    pose = [
      [36, 121],
      [60, 119],
      down ? [110, 97] : [110, 120],
      down ? [153, 77] : [143, 83],
      [166, 130],
      [87, 130],
      [116, 130],
    ];
    focus = "leg";
  } else return "";
  const [h, s, p, k, a, e, w] = pose;
  if (![1, 3, 8, 13].includes(id)) {
    const r = db ? 9 : id === 168 ? 12 : 16;
    equipment =
      dot(w, r, ink) + dot(w, r - 3, "#466171") + dot(w, 3, "#fafafa");
  }
  const foot = [a[0] + 14, 134];
  const limb = (joint, end, active) =>
    bar(joint, end, 10, active ? accent : skin);
  const far = `<g transform="translate(-8 -2)">${line(p, k, 15, "#748a99") + line(k, a, 11, "#748a99") + line(a, foot, 8, ink) + line(s, e, 12, "#748a99") + line(e, w, 9, "#748a99")}</g>`;
  return `<svg class="figure" role="img" aria-label="${moves[id][0]} position ${phase + 1}" viewBox="0 0 222 148">
    <ellipse cx="111" cy="137" rx="96" ry="5" fill="#e0e8ed"/>
    ${bench + far + bar(h, s, 10, skin) + dot(h, 11, ink) + dot(h, 9, skin) + bar(s, p, 23, shirt) + dot(s, 13, focus === "chest" ? accent : shirt) + limb(k, a, false) + bar(p, k, 16, focus === "leg" ? accent : ink) + line(p, [(p[0] + k[0]) / 2, (p[1] + k[1]) / 2], 20, ink) + line(a, foot, 8, ink) + limb(s, e, focus === "arm") + limb(e, w, false) + dot(w, 6, ink) + equipment}
  </svg>`;
}
