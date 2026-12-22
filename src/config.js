// テスト用:URL に ?speed=10 があるときだけ時間を速める
export const SPEED = Number(new URLSearchParams(location.search).get('speed')) || 1;
