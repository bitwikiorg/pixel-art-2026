(() => {
  'use strict';
  const root = document.querySelector('#neuralFieldLab');
  if (!root) return;
  const Task = window.RelationTask;
  const status = root.querySelector('#neuralStatus');
  if (!Task) { status.textContent = 'Relation-task module failed to load.'; return; }
  if (typeof tf === 'undefined') { status.textContent = 'TensorFlow.js failed to load.'; return; }

  const N = 12, D = 12, CLASSES = Task.LABELS;
  const q = s => root.querySelector(s);
  const canvas = q('#neuralCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = N; canvas.height = N;
  let model = null, layers = null, currentExample = null, currentTrace = [], currentProbs = null;
  let modelSeed = 7, exampleCounter = 0, training = false;

  function setStatus(text, kind = 'ready') { q('#neuralStatus').innerHTML = `<span class="status-dot ${kind}"></span>${text}`; }
  function log(text) { const box = q('#trainingLog'); box.textContent += `${text}\n`; box.scrollTop = box.scrollHeight; }
  function clearLog() { q('#trainingLog').textContent = ''; }
  function clearMeasurements(reason = '') {
    q('#trainProgress').style.width = '0';
    q('#unseenPairs').textContent = 'Train to test both marker orders on positions excluded from training.';
    q('#splitReport').textContent = 'Train to check repeated pairs and compare with a rule that sees only marker A.';
    for (const id of ['nearAcc','farAcc','trainAcc','trainLoss','trainTime']) q(`#${id}`).textContent = '—';
    q('#distanceProfile').textContent = 'Train to measure accuracy at each distance. Near pairs may repeat training inputs.';
    if (reason) setStatus(reason, 'ready');
  }
  function lockTrainingControls(locked) {
    training = locked;
    for (const selector of ['#traceSlider','#samplingRecipe','#trainBtn','#newExampleBtn','#resetNeuralBtn','#epochs','#recurrentSteps','#farExample','#neuralShuffle']) q(selector).disabled = locked;
  }

  function init(seed, offset) { return tf.initializers.glorotUniform({ seed: seed + offset }); }
  function makeModel(steps = 6) {
    currentTrace.forEach(t => t.dispose?.()); currentTrace = [];
    if (currentProbs) { currentProbs.dispose(); currentProbs = null; }
    if (model) { model.optimizer.dispose(); model.dispose(); }
    traceId++; frameId++;
    const input = tf.input({ shape: [N, N, 2], name: 'field_input' });
    const writer = tf.layers.conv2d({ filters: D, kernelSize: 1, padding: 'same', activation: 'tanh', kernelInitializer: init(modelSeed, 11), biasInitializer: 'zeros', name: 'writer' });
    const local = tf.layers.conv2d({ filters: D, kernelSize: 3, padding: 'same', activation: 'relu', kernelInitializer: init(modelSeed, 23), biasInitializer: 'zeros', name: 'shared_local' });
    const delta = tf.layers.conv2d({ filters: D, kernelSize: 1, padding: 'same', activation: 'tanh', kernelInitializer: init(modelSeed, 37), biasInitializer: 'zeros', name: 'shared_update' });
    const readout = tf.layers.dense({ units: 4, activation: 'softmax', kernelInitializer: init(modelSeed, 53), biasInitializer: 'zeros', name: 'readout' });
    let state = writer.apply(input);
    for (let t = 0; t < steps; t++) {
      const proposal = delta.apply(local.apply(state));
      state = tf.layers.activation({ activation: 'tanh', name: `state_t${t + 1}` }).apply(tf.layers.add().apply([state, proposal]));
    }
    const pooled = tf.layers.globalMaxPooling2d({}).apply(state);
    model = tf.model({ inputs: input, outputs: readout.apply(pooled), name: 'local_vector_relation_field' });
    model.compile({ optimizer: tf.train.adam(0.003), loss: 'categoricalCrossentropy', metrics: ['accuracy'] });
    layers = { writer, local, delta, readout, steps };
    q('#paramCount').textContent = model.countParams().toLocaleString();
    q('#stepCountNeural').textContent = steps;
    return model;
  }

  function tensorDataset(count, minDist, maxDist, seed, balanced = true) {
    const data = Task.dataset({ count, grid: N, minDist, maxDist, seed, balanced });
    return { x: tf.tensor4d(data.xs, [count, N, N, 2]), y: tf.tensor2d(data.ys, [count, 4]), examples: data.examples };
  }

  async function evaluateDistance(distance, count = 128, last = distance) {
    const data = tensorDataset(count, distance, last, 800000 + distance * 1009, distance === last);
    const out = model.evaluate(data.x, data.y, { batchSize: 32, verbose: 0 });
    const ts = Array.isArray(out) ? out : [out];
    const vals = await Promise.all(ts.map(t => t.data()));
    ts.forEach(t => t.dispose()); data.x.dispose(); data.y.dispose();
    return { examples: data.examples, loss: vals[0][0], acc: vals[1] ? vals[1][0] : NaN };
  }

  async function checkBothOrders(training) {
    const rows=Task.unseenPairs(training,N);
    const guesses=[];
    for(let i=0;i<rows.length;i+=64) {
      const batch=rows.slice(i,i+64);
      const data=new Float32Array(batch.length*N*N*2);
      batch.forEach(({a,b},j)=>{
        const offset=j*N*N*2;
        data[offset+2*a]=1;
        data[offset+2*b+1]=1;
      });
      const result=tf.tidy(()=>model.predict(tf.tensor4d(data,[batch.length,N,N,2])).argMax(1));
      try { guesses.push(...await result.data()); } finally { result.dispose(); }
    }
    let correct=0,both=0;
    rows.forEach((r,i)=>{
      if(guesses[i]===r.label) {
        correct++;
        if(i%2 && guesses[i-1]===rows[i-1].label) both++;
      }
    });
    q('#unseenPairs').textContent=rows.length ?
      'Unseen near pairs · '+correct+'/'+rows.length+' correct. Both orders correct for '+both+'/'+(rows.length/2)+' pairs.' :
      'No unseen pairs remain for this training set.';
  }


  function reportSplit(training, near, far) {
    const n = Task.splitCheck(training, near, N);
    const f = Task.splitCheck(training, far, N);
    q('#splitReport').textContent = 'Near pairs also seen in training: ' + n.repeated + '/' + n.count +
      '. Far accuracy using only A: ' + f.correct + '/' + f.count + ' (' +
      (100*f.correct/f.count).toFixed(1) + '%).';
  }

  async function distanceProfile(training) {
    const rows = [];
    for (let d = 1; d <= 8; d++) rows.push({ d, ...(await evaluateDistance(d, 96)) });
    q('#distanceProfile').textContent = rows.map(r => `distance ${String(r.d).padStart(2, ' ')}  ${(r.acc * 100).toFixed(1).padStart(5, ' ')}%`).join('\n');
    const pairs = (lo,hi) => rows.filter(r => r.d>=lo && r.d<=hi).flatMap(r=>r.examples);
    reportSplit(training, pairs(2,4), pairs(5,8));
    const mean = (lo, hi) => rows.filter(r => r.d >= lo && r.d <= hi).reduce((s, r) => s + r.acc, 0) / (hi - lo + 1);
    q('#nearAcc').textContent = `${(mean(2, 4) * 100).toFixed(1)}%`;
    q('#farAcc').textContent = `${(mean(5, 8) * 100).toFixed(1)}%`;
  }

  function permuteState(state, seed) {
    return tf.tidy(() => {
      const random = Task.rng(seed), perm = Array.from({ length: N * N }, (_, i) => i);
      for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      return tf.gather(state.reshape([N * N, D]), perm).reshape([1, N, N, D]);
    });
  }

  async function traceExample(ex, shuffle = false) {
    frameId++;
    currentTrace.forEach(t => t.dispose?.()); currentTrace = [];
    if (currentProbs) { currentProbs.dispose(); currentProbs = null; }
    const input = tf.tensor4d(ex.x, [1, N, N, 2]);
    let state = layers.writer.apply(input);
    currentTrace.push(state.clone());
    for (let t = 0; t < layers.steps; t++) {
      if (shuffle) { const p = permuteState(state, 9000 + t); state.dispose(); state = p; }
      const next = tf.tidy(() => tf.tanh(state.add(layers.delta.apply(layers.local.apply(state)))));
      state.dispose(); state = next; currentTrace.push(state.clone());
    }
    const pooled = state.max([1, 2]); currentProbs = layers.readout.apply(pooled);
    const probs = await currentProbs.data();
    input.dispose(); pooled.dispose(); state.dispose();
    return Array.from(probs);
  }

  let frameId = 0;
  async function renderTrace(index) {
    if (!currentTrace.length) return;
    const step = Math.max(0, Math.min(currentTrace.length - 1, index));
    const request = ++frameId;
    const data = await currentTrace[step].data();
    if (request !== frameId) return;
    const image = ctx.createImageData(N, N);
    for (let i = 0; i < N * N; i++) {
      const k = i * D;
      image.data[i * 4] = (Math.tanh(data[k]) * .5 + .5) * 255;
      image.data[i * 4 + 1] = (Math.tanh(data[k + 1]) * .5 + .5) * 255;
      image.data[i * 4 + 2] = (Math.tanh(data[k + 2]) * .5 + .5) * 255;
      image.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    if (currentExample) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = .16; ctx.strokeRect(currentExample.a.x + .08, currentExample.a.y + .08, .84, .84);
      ctx.strokeStyle = '#ffe06a'; ctx.strokeRect(currentExample.b.x + .08, currentExample.b.y + .08, .84, .84);
    }
    q('#traceStep').textContent = step;
  }

  function updateScores(probs) {
    let best = 0;
    probs.forEach((p, i) => { q(`#score${i}`).textContent = `${CLASSES[i]} ${(p * 100).toFixed(1)}%`; if (p > probs[best]) best = i; });
    q('#prediction').textContent = CLASSES[best]; q('#truth').textContent = CLASSES[currentExample.label];
    q('#prediction').style.color = best === currentExample.label ? '#166447' : '#9a572d';
  }

  async function newExample() {
    const far = q('#farExample').checked, exampleIndex = exampleCounter++, random = Task.rng(100000 + modelSeed * 1000 + exampleIndex);
    currentExample = Task.sample({ grid: N, direction: exampleIndex % 4, minDist: far ? 5 : 2, maxDist: far ? 8 : 4, random });
    return rerunExample();
  }

  let traceId = 0;
  async function rerunExample() {
    if (!currentExample || !layers) return;
    const id = ++traceId;
    const probs = await traceExample(currentExample, q('#neuralShuffle').checked);
    if (id !== traceId) return;
    updateScores(probs);
    q('#distanceReadout').textContent = currentExample.dist;
    q('#pairReadout').textContent = 'A (' + currentExample.a.x + ', ' + currentExample.a.y +
      ')   B (' + currentExample.b.x + ', ' + currentExample.b.y + ')';
    q('#traceSlider').max = layers.steps; q('#traceSlider').value = layers.steps; await renderTrace(layers.steps);
  }

  // The earlier lab sampled class labels and mixed the order on every pass.
  // Use a separate deterministic stream for reordering, independent of the examples.
  async function sampledEpochs(data, epochs, onEpochEnd) {
    const rng = Task.rng(900000 + modelSeed);
    const order = data.examples.map((_, i) => i);
    for (let epoch = 0; epoch < epochs; epoch++) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const [x, y] = tf.tidy(() => [tf.gather(data.x, order), tf.gather(data.y, order)]);
      try {
        await model.fit(x, y, { epochs: 1, batchSize: 32, shuffle: false,
          callbacks: { onEpochEnd: (_, logs) => onEpochEnd(epoch, logs) } });
      } finally {
        x.dispose();
        y.dispose();
      }
    }
  }

  async function train() {
    if (training || !model) return;
    makeModel(+q('#recurrentSteps').value);
    ctx.clearRect(0,0,N,N);
    for (const id of ['pairReadout','prediction','truth','distanceReadout','traceStep','score0','score1','score2','score3']) q('#'+id).textContent = '—';
    lockTrainingControls(true); clearLog(); clearMeasurements(); setStatus(`training seeded model ${modelSeed}`, 'busy');
    const epochs = +q('#epochs').value, steps = layers.steps;
    const sampled = q('#samplingRecipe').value === 'sampled';
    const trainData = tensorDataset(sampled ? 640 : 768, 2, 4, 400000 + modelSeed, !sampled), started = performance.now();
    try {
      const onEpochEnd = async (epoch, logs) => {
          const acc = logs.acc ?? logs.accuracy ?? 0;
          q('#trainLoss').textContent = (logs.loss ?? 0).toFixed(3); q('#trainAcc').textContent = `${(acc * 100).toFixed(1)}%`;
          q('#trainProgress').style.width = `${((epoch + 1) / epochs) * 100}%`;
          if (epoch === 0 || (epoch + 1) % 5 === 0 || epoch === epochs - 1) log(`epoch ${String(epoch + 1).padStart(2, '0')}  loss ${(logs.loss ?? 0).toFixed(3)}  acc ${(acc * 100).toFixed(1)}%`);
          await tf.nextFrame();
      };
      if (sampled) {
        await sampledEpochs(trainData, epochs, onEpochEnd);
        const near = await evaluateDistance(2, 128, 4);
        const far = await evaluateDistance(5, 128, 8);
        q('#nearAcc').textContent = (near.acc * 100).toFixed(1) + '%';
        q('#farAcc').textContent = (far.acc * 100).toFixed(1) + '%';
        q('#distanceProfile').textContent = '128 randomly sampled pairs per range (2–4 and 5–8).';
        reportSplit(trainData.examples, near.examples, far.examples);
        log('Random labels, seeded epoch permutations, sampled range accuracy.');
      } else {
        await model.fit(trainData.x, trainData.y, { epochs, batchSize: 32, shuffle: false, callbacks: { onEpochEnd } });
        await distanceProfile(trainData.examples);
        log('Balanced profile by distance. Near examples can repeat training inputs.');
      }
      await checkBothOrders(trainData.examples);
      q('#trainTime').textContent = `${((performance.now() - started) / 1000).toFixed(1)} s`;
      setStatus(`trained · seed ${modelSeed} · ${epochs} epochs · ${steps} recurrent steps`, 'ready'); await newExample();
    } catch (err) {
      console.error(err); log(`error: ${err.message}`); clearMeasurements(); setStatus('training error — see log', 'error');
    } finally {
      trainData.x.dispose(); trainData.y.dispose(); lockTrainingControls(false);
    }
  }

  q('#samplingRecipe').addEventListener('change', async () => {
    if (training) return;
    exampleCounter = 0;
    makeModel(+q('#recurrentSteps').value);
    clearLog();
    clearMeasurements('Sampling protocol changed. Train the reinitialized model.');
    await newExample();
  });
  q('#trainBtn').addEventListener('click', train);
  q('#newExampleBtn').addEventListener('click', newExample);
  q('#resetNeuralBtn').addEventListener('click', async () => {
    if (training) return;
    modelSeed += 1; exampleCounter = 0; makeModel(+q('#recurrentSteps').value); clearLog(); clearMeasurements(`new deterministic initialization · seed ${modelSeed} · train to produce measurements`); await newExample();
  });
  q('#traceSlider').addEventListener('input', e => renderTrace(+e.target.value));
  q('#neuralShuffle').addEventListener('change', rerunExample); q('#farExample').addEventListener('change', newExample);
  q('#epochs').addEventListener('input', e => {
    q('[data-value="epochs"]').textContent = e.target.value;
    if (!training) clearMeasurements(`epoch setting changed to ${e.target.value} · train again to produce measurements`);
  });
  q('#recurrentSteps').addEventListener('input', e => q('[data-value="recurrentSteps"]').textContent = e.target.value);
  q('#recurrentSteps').addEventListener('change', async e => {
    if (training) return;
    makeModel(+e.target.value); clearLog(); clearMeasurements(`architecture rebuilt at ${e.target.value} recurrent steps · train to produce measurements`); await newExample();
  });

  tf.ready().then(async () => { q('#backend').textContent = tf.getBackend(); makeModel(+q('#recurrentSteps').value); clearMeasurements(`ready · deterministic seed ${modelSeed} · untrained`); await newExample(); });
})();
