// 2つの現場の中身(設計のまとめ 5・6・6-2)。
export const BUTTONS = {
  safety: '危ないところを先に話し合う',
  quality: '検査をする',
  schedule: '段取りを組む',
  cost: '必要な量を手配する',
};
export const METER_LABELS = { safety: '安全', quality: '品質', schedule: '工程', cost: '原価' };

export const SITES = {
  building: {
    name: 'ビル',
    stages: ['基礎', '鉄骨の骨組み', '外壁・窓', '完成'],
    stageTexture: 'bld_',
    main: { x: 640, y: 470 },
    zones: {
      safety: { x: 500, y: 430 },
      quality: { x: 790, y: 420 },
      schedule: { x: 430, y: 545 },
      cost: { x: 880, y: 545 },
    },
    lines: {
      safety: '作業の前に、危ないところをみんなで予想して話し合います。これを「危険予知」といいます',
      quality: '検査の人が、図面どおりにできているかを確かめます',
      schedule: '作業の順番を整えると、待ち時間がなくなります',
      cost: '必要な材料・人・機械を、必要なときに届くよう手配します',
    },
    bad: { safety: '手すりがない…', quality: 'ゆがんでいる', schedule: '待ちぼうけ', cost: '資材が来ない' },
    done: '4つの管理がそろうと、現場は安全に、早く、きれいに仕上がります',
  },
  road: {
    name: '道路',
    flat: true,
    stages: ['掘る', '路盤(砂利)を敷く', 'アスファルト舗装', '白線を引いて開通'],
    stageTexture: 'road_',
    main: { x: 640, y: 330 },
    zones: {
      safety: { x: 470, y: 300 },
      quality: { x: 650, y: 335 },
      schedule: { x: 430, y: 545 },
      cost: { x: 880, y: 530 },
    },
    lines: {
      safety: '作業の前に、危ないところをみんなで予想して話し合います。これを「危険予知」といいます',
      quality: '検査の人が確かめ、ローラーでしっかり締め固めて、平らに仕上げます',
      schedule: '作業の順番を整えると、待ち時間がなくなります',
      cost: '必要なアスファルト・人・機械を、必要なときに届くよう手配します',
    },
    bad: { safety: '誘導員さんがいない', quality: 'でこぼこ', schedule: '待ちぼうけ', cost: 'アスファルトが来ない' },
    done: '4つの管理がそろうと、道路は安全に、早く、平らに仕上がります',
  },
};
