const VALID_STATES = new Set(["idle", "attack", "special", "hurt", "asleep"]);

function validateStateConfig(state, config) {
  if (
    !config || !Number.isInteger(config.frameWidth) || config.frameWidth <= 0 ||
    !Number.isInteger(config.frameHeight) || config.frameHeight <= 0 ||
    !Number.isInteger(config.frames) || config.frames <= 0 ||
    !Number.isFinite(config.fps) || config.fps <= 0 ||
    typeof config.loop !== "boolean" ||
    (config.row !== undefined && (!Number.isInteger(config.row) || config.row < 0))
  ) {
    throw new TypeError(`Invalid frame configuration for sprite state "${state}".`);
  }
  return config;
}

export function createSpriteAnimator(canvas, image, stateConfigs) {
  const context = canvas?.getContext?.("2d");
  if (!context) throw new TypeError("A canvas with a 2D rendering context is required.");
  if (!image) throw new TypeError("A loaded sprite image is required.");
  if (!stateConfigs || typeof stateConfigs !== "object") {
    throw new TypeError("Per-state frame configuration is required.");
  }

  const configs = Object.fromEntries(
    [...VALID_STATES].map(state => [state, validateStateConfig(state, stateConfigs[state])])
  );
  const imageWidth = image.naturalWidth || image.width;
  const imageHeight = image.naturalHeight || image.height;
  if (Number.isFinite(imageWidth) && Number.isFinite(imageHeight)) {
    for (const [state, config] of Object.entries(configs)) {
      const sourceBottom = ((config.row ?? 0) + 1) * config.frameHeight;
      if (config.frames * config.frameWidth > imageWidth || sourceBottom > imageHeight) {
        throw new RangeError(`Frame configuration for "${state}" exceeds the sprite image bounds.`);
      }
    }
  }
  let frameRequest = null;
  let activeState = "idle";
  let completionCallback = null;
  let startedAt = 0;
  let lastFrame = -1;

  function drawFrame(frameIndex, state) {
    const config = configs[state];
    const row = config.row ?? 0;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(
      image,
      frameIndex * config.frameWidth,
      row * config.frameHeight,
      config.frameWidth,
      config.frameHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );
  }

  function stopFrameRequest() {
    if (frameRequest !== null) cancelAnimationFrame(frameRequest);
    frameRequest = null;
  }

  function playState(state, onComplete) {
    if (!VALID_STATES.has(state)) throw new RangeError(`Unknown sprite state: ${state}`);
    stopFrameRequest();
    activeState = state;
    completionCallback = typeof onComplete === "function" ? onComplete : null;
    startedAt = null;
    lastFrame = -1;

    const render = timestamp => {
      if (startedAt === null) startedAt = timestamp;
      const config = configs[activeState];
      const frameDuration = 1000 / config.fps;
      const elapsed = timestamp - startedAt;
      const totalDuration = frameDuration * config.frames;
      const complete = !config.loop && elapsed >= totalDuration;
      const frameIndex = complete
        ? config.frames - 1
        : Math.floor(elapsed / frameDuration) % config.frames;

      if (frameIndex !== lastFrame) {
        drawFrame(frameIndex, activeState);
        lastFrame = frameIndex;
      }

      if (complete) {
        const callback = completionCallback;
        completionCallback = null;
        playState("idle");
        callback?.();
        return;
      }
      frameRequest = requestAnimationFrame(render);
    };

    frameRequest = requestAnimationFrame(render);
  }

  playState("idle");
  return {
    playState,
    getState: () => activeState,
    destroy() {
      stopFrameRequest();
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
}

export { VALID_STATES as SPRITE_STATES };
