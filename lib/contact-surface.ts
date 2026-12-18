const plateSource = '/assets/contact-water-room.webp';
const waveSamples = 768;
const sampleDensity = 160;

export function createContactSurface(onReady: () => void) {
  const water = document.createElement('canvas');
  const raster = water.getContext('2d', {willReadFrequently: true});
  const plate = new Image();
  let dimensions = {width: 0, depth: 0, waterline: 0, markWidth: 0};
  let source: Uint8ClampedArray | undefined;
  let frame: ImageData | undefined;
  let distance: Float32Array;
  let sideways: Float32Array;
  const heightField = new Float32Array(waveSamples);
  const slopeField = new Float32Array(waveSamples);

  function prepare() {
    const {width, depth, waterline, markWidth} = dimensions;
    if (!raster || !plate.naturalWidth || !width || !depth || !markWidth) return;
    water.width = Math.min(440, Math.round(width));
    water.height = Math.max(1, Math.round(depth * water.width / width));
    const scale = water.width / width;
    const plateHeight = waterline / .73;
    const cover = Math.max(width / plate.naturalWidth, plateHeight / plate.naturalHeight);
    const photoWidth = plate.naturalWidth * cover;
    const photoHeight = plate.naturalHeight * cover;
    raster.drawImage(plate, (width - photoWidth) * .5 * scale,
      ((plateHeight - photoHeight) * .5 - waterline) * scale, photoWidth * scale, photoHeight * scale);
    source = raster.getImageData(0, 0, water.width, water.height).data;
    frame = raster.createImageData(water.width, water.height);

    distance = new Float32Array(water.width * water.height);
    sideways = new Float32Array(distance.length);
    for (let y = 0; y < water.height; y++) {
      const z = (y / scale - 2) / (markWidth * .25);
      for (let x = 0; x < water.width; x++) {
        const dx = (x / scale - width * .5 + markWidth * .07) / (markWidth * .90);
        const radius = Math.hypot(dx, z);
        const angle = Math.atan2(z, dx);
        const index = y * water.width + x;
        distance[index] = (radius + Math.sin(angle * 5 + radius * 8) * .045 + Math.sin(angle * 9) * .025) * sampleDensity;
        sideways[index] = dx / Math.max(radius, .12);
      }
    }
  }
  plate.onload = () => {
    prepare();
    onReady();
  };
  plate.src = plateSource;

  return {
    resize(width: number, depth: number, waterline: number, markWidth: number) {
      dimensions = {width, depth, waterline, markWidth};
      prepare();
    },
    paint(ctx: CanvasRenderingContext2D, time: number) {
      if (!raster || !source || !frame || time < 0 || time > 2.5) return;
      const decay = Math.min(1, time / .10) * Math.exp(-time * 1.05);
      const front = .08 + time * 1.64;
      for (let i = 0; i < waveSamples; i++) {
        const offset = i / sampleDensity - front;
        const envelope = Math.exp(-((offset + .12) ** 2) / .13) * decay;
        heightField[i] = Math.sin(offset * 18) * envelope;
        slopeField[i] = Math.cos(offset * 18) * envelope;
      }

      const {data} = frame;
      const {width, height} = water;
      const feather = Math.max(1, 9 * width / dimensions.width);
      for (let y = 0; y < height; y++) {
        const blend = Math.min(1, y / feather);
        for (let x = 0; x < width; x++) {
          const pixel = y * width + x;
          const output = pixel * 4;
          const sample = Math.round(distance[pixel]);
          const displacement = heightField[sample] ?? 0;
          const slope = slopeField[sample] ?? 0;
          const amount = Math.abs(slope) * .9 + Math.abs(displacement) * .65;
          if (amount < .025) {
            data[output + 3] = 0;
            continue;
          }
          const sx = Math.min(width - 1, Math.max(0, Math.round(x - sideways[pixel] * slope * 19)));
          const sy = Math.min(height - 1, Math.max(0, Math.round(y + displacement * 19)));
          const input = (sy * width + sx) * 4;
          const crest = Math.max(0, slope) ** 1.5 * 185;
          const trough = Math.min(0, slope) * 18;
          data[output] = source[input] + crest * .75 + trough;
          data[output + 1] = source[input + 1] + crest * .88 + trough;
          data[output + 2] = source[input + 2] + crest + trough;
          data[output + 3] = Math.min(1, amount) * 220 * blend;
        }
      }
      raster.putImageData(frame, 0, 0);
      ctx.drawImage(water, 0, 0, dimensions.width, dimensions.depth);
    },
    dispose() {
      plate.onload = null;
    },
  };
}
