import { Renderer as Canvas } from '../src/renderers/canvas.js';
import { Renderer as WebGL } from '../src/renderers/webgl.js';
import { RadialGradient } from '../src/effects/radial-gradient.js';
import { LinearGradient } from '../src/effects/linear-gradient.js';
import { read } from '../src/utils/interpret-svg.js';

const parent = {
  getBoundingClientRect() {
    return { width: 200, height: 100 };
  },
};

function fmt(values) {
  return values.map((v) => Number(v).toFixed(3)).join(' ');
}

function context() {
  const out = { line: '' };
  return {
    out,
    canvas: {
      getContext() {
        return {};
      },
    },
    createRadialGradient(...args) {
      out.line = fmt(args);
      return { addColorStop() {} };
    },
    createLinearGradient(...args) {
      out.line = fmt(args);
      return { addColorStop() {} };
    },
  };
}

function paint(utils, obj, kind) {
  const ctx = context();
  utils[kind].render.call(obj, ctx, parent);
  return ctx.out.line;
}

function node(attrs) {
  return {
    getAttribute(key) {
      return attrs[key] == null ? null : String(attrs[key]);
    },
    attributes: Object.entries(attrs).map(([nodeName, value]) => ({
      nodeName,
      value: String(value),
    })),
    children: [],
    childNodes: [],
    dataset: {},
  };
}

function placed(gradient) {
  return fmt([
    gradient.center.x,
    gradient.center.y,
    gradient.focal.x,
    gradient.focal.y,
    gradient.radius,
  ]);
}

const box = new RadialGradient(0, 0.5, 0.5, [], 1, 0.5);
box.units = 'objectBoundingBox';
console.log('box ' + paint(Canvas.Utils, box, 'radial-gradient'));

const wall = new RadialGradient(0, 0.5, 0.5, [], 1, 0.5);
wall.units = 'objectBoundingBox';
console.log('wall ' + paint(WebGL.Utils, wall, 'radial-gradient'));

const user = new RadialGradient(4, 5, 3, [], 8, 5);
user.units = 'userSpaceOnUse';
console.log('user ' + paint(Canvas.Utils, user, 'radial-gradient'));

const neg = read.radialgradient(
  node({
    gradientUnits: 'userSpaceOnUse',
    cx: -30,
    cy: -10,
    r: 8,
    fx: -10,
    fy: 10,
  })
);
console.log('neg ' + placed(neg));

const pos = read.radialgradient(
  node({
    gradientUnits: 'userSpaceOnUse',
    cx: 10,
    cy: 20,
    r: 4,
    fx: 30,
    fy: 20,
  })
);
console.log('pos ' + placed(pos));

const flat = new RadialGradient(4, 5, 3, [], 4, 5);
flat.units = 'userSpaceOnUse';
console.log('flat ' + paint(Canvas.Utils, flat, 'radial-gradient'));

const wash = new LinearGradient(0, 0, 1, 1, []);
wash.units = 'objectBoundingBox';
console.log('wash ' + paint(Canvas.Utils, wash, 'linear-gradient'));
