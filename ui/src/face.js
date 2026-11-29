/* Face landmarks for Face from photo (2.2): face-api (MIT, tfjs inside) with its models embedded, so it works offline.
   detect(canvas) -> {score, box:{x,y,w,h}, pts:[[x,y] x68]} or null. 68-point iBUG layout: 0-16 jaw, 17-26 brows, 27-35 nose, 36-47 eyes, 48-67 mouth. */
import * as faceapi from '@vladmandic/face-api/dist/face-api.esm.js';
import detBin from '../node_modules/@vladmandic/face-api/model/tiny_face_detector_model.bin';
import detMan from '../node_modules/@vladmandic/face-api/model/tiny_face_detector_model-weights_manifest.json';
import lmBin from '../node_modules/@vladmandic/face-api/model/face_landmark_68_model.bin';
import lmMan from '../node_modules/@vladmandic/face-api/model/face_landmark_68_model-weights_manifest.json';

let ready = null;
function init() {
  if (ready) return ready;
  ready = (async () => {
    const tf = faceapi.tf;
    try { await tf.setBackend('webgl'); await tf.ready(); } catch (_) { await tf.setBackend('cpu'); await tf.ready(); }
    const load = (net, bin, man) => {
      const buf = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength);
      net.loadFromWeightMap(tf.io.decodeWeights(buf, man.flatMap(g => g.weights)));
    };
    load(faceapi.nets.tinyFaceDetector, detBin, detMan);
    load(faceapi.nets.faceLandmark68Net, lmBin, lmMan);
    return tf.getBackend();
  })();
  return ready;
}

// try a few detector sizes; the largest-scoring face wins
async function detect(input) {
  await init();
  let best = null;
  for (const inputSize of [416, 320, 512, 608, 224]) {
    let r = null;
    try { r = await faceapi.detectSingleFace(input, new faceapi.TinyFaceDetectorOptions({ inputSize, scoreThreshold: 0.2 })).withFaceLandmarks(); } catch (_) { r = null; }
    if (r && (!best || r.detection.score > best.detection.score)) best = r;
    if (best && best.detection.score > 0.7) break;
  }
  if (!best) return null;
  const b = best.detection.box;
  return { score: best.detection.score, box: { x: b.x, y: b.y, w: b.width, h: b.height }, pts: best.landmarks.positions.map(p => [p.x, p.y]) };
}

// landmarks for a face we already know the rough box of (the 3D head render): skips the detector
async function landmarksIn(input, box) {
  await init();
  const det = new faceapi.FaceDetection(0.99, new faceapi.Rect(box.x, box.y, box.w, box.h), { width: input.width, height: input.height });
  const r = await faceapi.detectSingleFace(input, new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.05 })).withFaceLandmarks().catch(() => null);
  if (r) return { score: r.detection.score, box: { x: r.detection.box.x, y: r.detection.box.y, w: r.detection.box.width, h: r.detection.box.height }, pts: r.landmarks.positions.map(p => [p.x, p.y]) };
  // no detection: run the landmark net on the given box
  const lm = await faceapi.nets.faceLandmark68Net.detectLandmarks(faceapi.extractFaces ? (await faceapi.extractFaces(input, [det]))[0] : input);
  const s = box.w / 112, pts = lm.positions.map(p => [box.x + p.x * (box.w / lm.imageWidth), box.y + p.y * (box.h / lm.imageHeight)]);
  return { score: 0, box, pts, guessed: true, s };
}

export const Face = { init, detect, landmarksIn };
