const vendorDirectory = new URL('../vendor/', import.meta.url);
const personModelPath = new URL('../model/selfie-multiclass.tflite', import.meta.url);
const petModelPath = new URL('../model/deeplab-v3.tflite', import.meta.url);
const refineModelPath = new URL('../model/magic-touch.tflite', import.meta.url);
// DeepLab-V3 / Pascal VOC classes that count as pets or other animals.
const PET_CLASSES = new Set([3, 8, 10, 12, 13, 17]); // bird, cat, cow, dog, horse, sheep

let runtimePromise;
let personPromise;
let petPromise;
let refinePromise;

async function loadRuntime() {
  runtimePromise ??= (async () => {
    const runtime = await import(new URL('vision_bundle.mjs', vendorDirectory));
    const fileset = await runtime.FilesetResolver.forVisionTasks(vendorDirectory.href.replace(/\/$/, ''));
    return {runtime, fileset};
  })().catch(error => {
    runtimePromise = undefined;
    throw error;
  });
  return runtimePromise;
}
async function loadPersonSegmenter() {
  personPromise ??= (async () => {
    const {runtime, fileset} = await loadRuntime();
    return runtime.ImageSegmenter.createFromOptions(fileset, {
      baseOptions: {modelAssetPath: personModelPath.href, delegate: 'CPU'},
      runningMode: 'IMAGE',
      outputCategoryMask: false,
      outputConfidenceMasks: true,
    });
  })().catch(error => {
    personPromise = undefined;
    throw error;
  });
  return personPromise;
}
async function loadPetSegmenter() {
  petPromise ??= (async () => {
    const {runtime, fileset} = await loadRuntime();
    return runtime.ImageSegmenter.createFromOptions(fileset, {
      baseOptions: {modelAssetPath: petModelPath.href, delegate: 'CPU'},
      runningMode: 'IMAGE',
      outputCategoryMask: false,
      outputConfidenceMasks: true,
    });
  })().catch(error => {
    petPromise = undefined;
    throw error;
  });
  return petPromise;
}
async function loadRefineSegmenter() {
  refinePromise ??= (async () => {
    const {runtime, fileset} = await loadRuntime();
    return runtime.InteractiveSegmenter.createFromOptions(fileset, {
      baseOptions: {modelAssetPath: refineModelPath.href, delegate: 'CPU'},
      runningMode: 'IMAGE',
      outputCategoryMask: false,
      outputConfidenceMasks: true,
    });
  })().catch(error => {
    refinePromise = undefined;
    throw error;
  });
  return refinePromise;
}
function workingCanvas(image, maxEdge = 512) {
  const working = document.createElement('canvas');
  const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
  working.width = Math.max(1, Math.round(image.naturalWidth * scale));
  working.height = Math.max(1, Math.round(image.naturalHeight * scale));
  working.getContext('2d').drawImage(image, 0, 0, working.width, working.height);
  return working;
}
async function estimatePerson(working) {
  const segmenter = await loadPersonSegmenter();
  let matte = null;
  // Hair, skin, clothing, and accessories are all foreground in the multiclass model.
  segmenter.segment(working, result => {
    const background = result.confidenceMasks?.[0];
    if (!background) throw new Error('Missing background confidence mask');
    const confidence = background.getAsFloat32Array();
    const canvas = document.createElement('canvas');
    canvas.width = background.width;
    canvas.height = background.height;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(canvas.width, canvas.height);
    let solidPixels = 0;
    for (let i = 0; i < confidence.length; i++) {
      const person = 1 - confidence[i];
      const alpha = Math.max(0, Math.min(1, (person - 0.30) / 0.40));
      pixels.data[i * 4 + 3] = Math.round(255 * alpha);
      if (person >= 0.70) solidPixels++;
    }
    if (solidPixels < confidence.length * 0.002) return;
    ctx.putImageData(pixels, 0, 0);
    matte = canvas;
  });
  return matte;
}
async function locatePets(working) {
  const segmenter = await loadPetSegmenter();
  let result = null;
  segmenter.segment(working, output => {
    const masks = output.confidenceMasks;
    const petMasks = masks ? [...PET_CLASSES].map(index => masks[index]?.getAsFloat32Array()).filter(Boolean) : [];
    if (!petMasks.length) throw new Error('Missing pet confidence masks');
    const width = masks[0].width;
    const height = masks[0].height;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(width, height);
    let solidPixels = 0;
    let bestConfidence = 0;
    let bestIndex = -1;
    for (let i = 0; i < width * height; i++) {
      let confidence = 0;
      for (const mask of petMasks) if (mask[i] > confidence) confidence = mask[i];
      if (confidence > bestConfidence) {
        bestConfidence = confidence;
        bestIndex = i;
      }
      const alpha = Math.max(0, Math.min(1, (confidence - 0.45) / 0.30));
      pixels.data[i * 4 + 3] = Math.round(255 * alpha);
      if (confidence >= 0.75) solidPixels++;
    }
    if (solidPixels < width * height * 0.002 || bestIndex < 0) return;
    ctx.putImageData(pixels, 0, 0);
    result = {
      matte: canvas,
      seed: {
        x: ((bestIndex % width) + 0.5) / width,
        y: (Math.floor(bestIndex / width) + 0.5) / height,
      },
    };
  });
  return result;
}
async function refinePet(image, seed) {
  const segmenter = await loadRefineSegmenter();
  const detail = workingCanvas(image, 1024);
  let matte = null;
  segmenter.segment(detail, {keypoint: seed}, result => {
    const mask = result.confidenceMasks?.[0];
    if (!mask) return;
    const confidence = mask.getAsFloat32Array();
    const width = mask.width;
    const height = mask.height;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(width, height);
    let solidPixels = 0;
    for (let i = 0; i < confidence.length; i++) {
      const alpha = Math.max(0, Math.min(1, (confidence[i] - 0.30) / 0.40));
      pixels.data[i * 4 + 3] = Math.round(255 * alpha);
      if (confidence[i] >= 0.70) solidPixels++;
    }
    if (solidPixels < width * height * 0.002) return;
    ctx.putImageData(pixels, 0, 0);
    matte = canvas;
  });
  return matte;
}
async function estimatePets(working, image) {
  const located = await locatePets(working);
  if (!located) return null;
  try {
    const refined = await refinePet(image, located.seed);
    if (refined) return refined;
  } catch {
    // Fall back to the coarse DeepLab mask when the iterative refiner is unavailable.
  }
  return located.matte;
}
function combineMasks(person, pets) {
  if (!person) return pets;
  if (!pets) return person;
  const width = Math.max(person.width, pets.width);
  const height = Math.max(person.height, pets.height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(person, 0, 0, width, height);
  ctx.drawImage(pets, 0, 0, width, height);
  return canvas;
}
export async function estimateSubject(image, mode = 'person') {
  const working = workingCanvas(image);
  if (mode === 'pet') return estimatePets(working, image);
  if (mode === 'both') {
    const person = await estimatePerson(working).catch(() => null);
    const pets = await estimatePets(working, image).catch(() => null);
    return combineMasks(person, pets);
  }
  return estimatePerson(working);
}
