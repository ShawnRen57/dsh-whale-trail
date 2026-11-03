export interface Placement {id:string;name:string;fixed:boolean;agile:boolean;width:number;depth:number;rig:string;route:number[];period:number;}
export const PLACEMENTS:readonly Placement[]=[
 {
  "id": "c1-whale",
  "name": "小蓝鲸",
  "fixed": false,
  "agile": false,
  "width": 155,
  "depth": 0.8,
  "rig": "whale",
  "route": [
   0.37,
   0.2,
   0.17,
   0.065,
   88,
   2.55
  ],
  "period": 2.7
 },
 {
  "id": "c1-clownfish",
  "name": "小丑鱼",
  "fixed": false,
  "agile": true,
  "width": 46,
  "depth": 0.6,
  "rig": "fish",
  "route": [
   0.33,
   0.48,
   0.095,
   0.13,
   35,
   2.2
  ],
  "period": 1.1
 },
 {
  "id": "c1-kelp",
  "name": "摇曳海带",
  "fixed": true,
  "agile": false,
  "width": 95,
  "depth": 0.95,
  "rig": "kelp",
  "route": [
   0.08,
   0.68
  ],
  "period": 8
 },
 {
  "id": "c1-shell",
  "name": "珍珠贝",
  "fixed": true,
  "agile": false,
  "width": 69,
  "depth": 0.95,
  "rig": "shell",
  "route": [
   0.145,
   0.37
  ],
  "period": 8
 },
 {
  "id": "c2-ray",
  "name": "鳐鱼",
  "fixed": false,
  "agile": false,
  "width": 180,
  "depth": 0.6,
  "rig": "ray",
  "route": [
   0.67,
   0.41,
   0.105,
   0.16,
   64,
   0.7
  ],
  "period": 2.3
 },
 {
  "id": "c2-tang",
  "name": "蓝倒吊",
  "fixed": false,
  "agile": true,
  "width": 52,
  "depth": 0.6,
  "rig": "fish",
  "route": [
   0.65,
   0.49,
   0.12,
   0.135,
   38,
   0.6
  ],
  "period": 1.1
 },
 {
  "id": "c2-coral",
  "name": "鹿角珊瑚",
  "fixed": true,
  "agile": false,
  "width": 106,
  "depth": 0.95,
  "rig": "coral",
  "route": [
   0.145,
   0.515
  ],
  "period": 8
 },
 {
  "id": "c2-anemone",
  "name": "海葵花园",
  "fixed": true,
  "agile": false,
  "width": 100,
  "depth": 0.95,
  "rig": "anemone",
  "route": [
   0.23,
   0.517
  ],
  "period": 8
 },
 {
  "id": "c3-turtle",
  "name": "远行海龟",
  "fixed": false,
  "agile": false,
  "width": 103,
  "depth": 0.6,
  "rig": "turtle",
  "route": [
   0.4,
   0.43,
   0.135,
   0.18,
   84,
   2.4
  ],
  "period": 2.3
 },
 {
  "id": "c3-sardines",
  "name": "银色沙丁鱼群",
  "fixed": false,
  "agile": true,
  "width": 125,
  "depth": 0.6,
  "rig": "fish",
  "route": [
   0.43,
   0.51,
   0.185,
   0.16,
   42,
   1.5
  ],
  "period": 1.1
 },
 {
  "id": "c3-seahorse",
  "name": "海马",
  "fixed": false,
  "agile": false,
  "width": 43,
  "depth": 0.6,
  "rig": "seahorse",
  "route": [
   0.29,
   0.57,
   0.022,
   0.058,
   31,
   1.7
  ],
  "period": 2.3
 },
 {
  "id": "c3-starfish",
  "name": "海星",
  "fixed": true,
  "agile": false,
  "width": 55,
  "depth": 0.95,
  "rig": "starfish",
  "route": [
   0.12,
   0.745
  ],
  "period": 8
 },
 {
  "id": "c4-dolphin",
  "name": "跃浪海豚",
  "fixed": false,
  "agile": false,
  "width": 180,
  "depth": 0.8,
  "rig": "dolphin",
  "route": [
   0.6,
   0.25,
   0.19,
   0.12,
   58,
   5.05
  ],
  "period": 2.3
 },
 {
  "id": "c4-moonfish",
  "name": "翻车鱼",
  "fixed": false,
  "agile": false,
  "width": 73,
  "depth": 0.6,
  "rig": "moonfish",
  "route": [
   0.73,
   0.46,
   0.048,
   0.105,
   64,
   4.2
  ],
  "period": 2.3
 },
 {
  "id": "c4-jellyfish",
  "name": "月光水母",
  "fixed": false,
  "agile": false,
  "width": 87,
  "depth": 0.35,
  "rig": "jellyfish",
  "route": [
   0.72,
   0.6,
   0.035,
   0.16,
   51,
   0.7
  ],
  "period": 2.3
 },
 {
  "id": "c4-lighthouse",
  "name": "海岸灯塔",
  "fixed": true,
  "agile": false,
  "width": 71,
  "depth": 0.95,
  "rig": "lighthouse",
  "route": [
   0.07,
   0.37
  ],
  "period": 8
 },
 {
  "id": "c5-humpback",
  "name": "座头鲸",
  "fixed": false,
  "agile": false,
  "width": 230,
  "depth": 0.8,
  "rig": "whale",
  "route": [
   0.39,
   0.405,
   0.125,
   0.14,
   110,
   4
  ],
  "period": 2.7
 },
 {
  "id": "c5-manta",
  "name": "蝠鲼",
  "fixed": false,
  "agile": false,
  "width": 220,
  "depth": 0.6,
  "rig": "manta",
  "route": [
   0.54,
   0.48,
   0.18,
   0.17,
   76,
   3.35
  ],
  "period": 2.3
 },
 {
  "id": "c5-nautilus",
  "name": "鹦鹉螺",
  "fixed": false,
  "agile": false,
  "width": 64,
  "depth": 0.35,
  "rig": "nautilus",
  "route": [
   0.35,
   0.7,
   0.06,
   0.062,
   90,
   0.7
  ],
  "period": 2.3
 },
 {
  "id": "c5-reef",
  "name": "珊瑚礁",
  "fixed": true,
  "agile": false,
  "width": 151,
  "depth": 0.95,
  "rig": "reef",
  "route": [
   0.255,
   0.795
  ],
  "period": 8
 },
 {
  "id": "c6-orca",
  "name": "虎鲸",
  "fixed": false,
  "agile": false,
  "width": 210,
  "depth": 0.8,
  "rig": "whale",
  "route": [
   0.67,
   0.295,
   0.12,
   0.115,
   87,
   0.6
  ],
  "period": 2.7
 },
 {
  "id": "c6-lanternfish",
  "name": "灯笼鱼",
  "fixed": false,
  "agile": true,
  "width": 56,
  "depth": 0.35,
  "rig": "fish",
  "route": [
   0.63,
   0.7,
   0.1,
   0.09,
   53,
   3.1
  ],
  "period": 1.1
 },
 {
  "id": "c6-squid",
  "name": "深海鱿鱼",
  "fixed": false,
  "agile": false,
  "width": 79,
  "depth": 0.35,
  "rig": "squid",
  "route": [
   0.53,
   0.65,
   0.12,
   0.18,
   39,
   2.3
  ],
  "period": 2.3
 },
 {
  "id": "c6-seafan",
  "name": "紫色海扇",
  "fixed": true,
  "agile": false,
  "width": 100,
  "depth": 0.95,
  "rig": "seafan",
  "route": [
   0.94,
   0.825
  ],
  "period": 8
 },
 {
  "id": "c7-spermwhale",
  "name": "抹香鲸",
  "fixed": false,
  "agile": false,
  "width": 230,
  "depth": 0.35,
  "rig": "whale",
  "route": [
   0.49,
   0.715,
   0.12,
   0.08,
   124,
   1.8
  ],
  "period": 2.7
 },
 {
  "id": "c7-hammerhead",
  "name": "双髻鲨",
  "fixed": false,
  "agile": false,
  "width": 200,
  "depth": 0.6,
  "rig": "shark",
  "route": [
   0.55,
   0.47,
   0.23,
   0.13,
   68,
   5.1
  ],
  "period": 2.3
 },
 {
  "id": "c7-flyingfish",
  "name": "飞鱼",
  "fixed": false,
  "agile": true,
  "width": 130,
  "depth": 0.8,
  "rig": "fish",
  "route": [
   0.58,
   0.2,
   0.17,
   0.09,
   39,
   3.5
  ],
  "period": 1.1
 },
 {
  "id": "c7-shipwreck",
  "name": "沉船遗迹",
  "fixed": true,
  "agile": false,
  "width": 151,
  "depth": 0.95,
  "rig": "shipwreck",
  "route": [
   0.8,
   0.785
  ],
  "period": 8
 },
 {
  "id": "c8-bluewhale",
  "name": "蓝鲸",
  "fixed": false,
  "agile": false,
  "width": 350,
  "depth": 0.8,
  "rig": "whale",
  "route": [
   0.51,
   0.215,
   0.245,
   0.105,
   138,
   4.2
  ],
  "period": 2.7
 },
 {
  "id": "c8-whaleshark",
  "name": "鲸鲨",
  "fixed": false,
  "agile": false,
  "width": 230,
  "depth": 0.6,
  "rig": "shark",
  "route": [
   0.55,
   0.52,
   0.18,
   0.16,
   102,
   0.05
  ],
  "period": 2.3
 },
 {
  "id": "c8-oarfish",
  "name": "皇带鱼",
  "fixed": false,
  "agile": false,
  "width": 69,
  "depth": 0.35,
  "rig": "ribbon",
  "route": [
   0.45,
   0.67,
   0.035,
   0.18,
   79,
   3.4
  ],
  "period": 2.3
 },
 {
  "id": "c8-vent",
  "name": "深海热泉",
  "fixed": true,
  "agile": false,
  "width": 93,
  "depth": 0.95,
  "rig": "vent",
  "route": [
   0.925,
   0.755
  ],
  "period": 8
 },
 {
  "id": "c9-beluga",
  "name": "白鲸",
  "fixed": false,
  "agile": false,
  "width": 160,
  "depth": 0.8,
  "rig": "whale",
  "route": [
   0.59,
   0.455,
   0.13,
   0.16,
   94,
   1.5
  ],
  "period": 2.7
 },
 {
  "id": "c9-coelacanth",
  "name": "腔棘鱼",
  "fixed": false,
  "agile": false,
  "width": 81,
  "depth": 0.35,
  "rig": "fish",
  "route": [
   0.52,
   0.75,
   0.13,
   0.065,
   97,
   3.5
  ],
  "period": 1.1
 },
 {
  "id": "c9-tuna",
  "name": "蓝鳍金枪鱼",
  "fixed": false,
  "agile": false,
  "width": 160,
  "depth": 0.6,
  "rig": "fish",
  "route": [
   0.54,
   0.42,
   0.2,
   0.17,
   55,
   4.6
  ],
  "period": 1.1
 },
 {
  "id": "c9-observatory",
  "name": "海底观测站",
  "fixed": true,
  "agile": false,
  "width": 132,
  "depth": 0.95,
  "rig": "observatory",
  "route": [
   0.63,
   0.848
  ],
  "period": 8
 }
];
