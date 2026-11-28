# Part 1. A Shift in How We Understand the World

## 1. How Do Scientific Theories Change the World?

It is not only new tools and technologies that have changed the course of human history. Behind them, there has always been a new perspective and a new theory for looking at the world.

- Heliocentrism moved humanity away from the center of the universe.
- Newtonian mechanics made it possible to explain natural phenomena with mathematics.
- The theory of evolution changed how we look at life.
- Quantum mechanics overturned our common-sense notions of matter.
- Information theory made it possible to treat information mathematically.
- Artificial intelligence turned intelligence itself into an object of computation.

**A scientific revolution is more than the discovery of new facts — it is a change in the way we understand the world.**

## 2. 15 Scientific Theories That Changed the World

<box gap={3}>
  {#each [{era:"16th–17th c.",name:"The Scientific Revolution",items:[["1543","Heliocentrism","Copernicus"],["1687","Universal gravitation and classical mechanics","Newton"]]},{era:"18th–19th c.",name:"Understanding Matter, Energy, and Life",items:[["1789","Law of conservation of mass","Lavoisier"],["1803","Modern atomic theory","Dalton"],["19th c.","Thermodynamics","Carnot · Clausius"],["1838–1839","Cell theory","Schleiden · Schwann"],["1859","Theory of evolution","Darwin"],["1860s","Electromagnetic field theory","Maxwell"],["Late 19th c.","Germ theory","Pasteur · Koch"]]},{era:"20th c.",name:"The Birth of Modern Science",items:[["1905–1915","Theory of relativity","Einstein"],["1900s–1920s","Quantum mechanics","Planck · Heisenberg · Schrödinger"],["1927 onward","Big Bang theory","Lemaître"],["1948","Information theory","Shannon"],["1953","DNA double helix structure","Watson · Crick · Franklin · Wilkins"],["1960s","Plate tectonics","Modern Earth science"]]}] as group}
    <row align="center">
      <badge>{group.era}</badge>
      **{group.name}**
    </row>
    <box border={{left:{size:2,color:"#8b9bb4"}}} padding={{left:3}}>
      {#each group.items as item}
        <row align="start">
          <box width="100px"><caption>{item[0]}</caption></box>
          <box flex={1} gap=0>
            **{item[1]}**
            <caption>{item[2]}</caption>
          </box>
        </row>
      {/each}
    </box>
  {/each}
</box>

What these theories have in common is that each discovered a universal principle hidden within complex natural phenomena.

| Scientific theory | Change in worldview |
|---|---|
| Classical mechanics | Nature follows mathematical laws. |
| Thermodynamics | Changes in energy have a direction. |
| Theory of evolution | Life changes and adapts. |
| Theory of relativity | Time and space are not absolute. |
| Quantum mechanics | At its foundation, nature involves quantum probability and superposition. |
| Information theory | Information can be quantified. |

---

# Part 2. The Mathematical Language That Describes the World

## 3. Euler's Formula — The Most Beautiful Connection in Mathematics

*Euler's Formula, 1748*

\[
\boxed{e^{i\theta}=\cos\theta+i\sin\theta}
\]

In particular, when \(\theta=\pi\),

\[
\boxed{e^{i\pi}+1=0}
\]

Euler's identity links five of the most important constants in mathematics in a single equation.

| Constant | Meaning |
|---|---|
| \(0\) | Additive identity |
| \(1\) | Multiplicative identity |
| \(e\) | Base of the natural logarithm; exponential change |
| \(i\) | Imaginary unit |
| \(\pi\) | Circles and periodicity |

{@body const [theta,setTheta]=DIL.useState(45)}
<card gap={2}>
  <title>Euler's Formula on the Complex Plane</title>
  <svg viewBox="0 0 340 270" width="100%">
    {#each [-1,-0.5,0.5,1] as v}
      <line x1={170+v*94} y1="22" x2={170+v*94} y2="248" stroke="currentColor" opacity=".07"/>
      <line x1="40" y1={135+v*94} x2="300" y2={135+v*94} stroke="currentColor" opacity=".07"/>
    {/each}
    <circle cx="170" cy="135" r="94" fill="none" stroke="currentColor" opacity=".35" strokeDasharray="4 4"/>
    <path d="M28 135 H310 M170 252 V15" stroke="currentColor" opacity=".6"/>
    <text x="305" y="126" fontSize="12" fill="currentColor">Re</text>
    <text x="180" y="20" fontSize="12" fill="currentColor">Im</text>
    <text x="269" y="150" fontSize="11" fill="currentColor">1</text>
    <text x="58" y="150" fontSize="11" fill="currentColor">−1</text>
    <text x="180" y="43" fontSize="11" fill="currentColor">i</text>
    <text x="180" y="235" fontSize="11" fill="currentColor">−i</text>
    <path d={`M 198 135 A 28 28 0 ${theta>180?1:0} 0 ${170+28*Math.cos(theta*Math.PI/180)} ${135-28*Math.sin(theta*Math.PI/180)}`} stroke="#d97706" strokeWidth="2" fill="none"/>
    <path d={`M170 135 H${170+94*Math.cos(theta*Math.PI/180)} V${135-94*Math.sin(theta*Math.PI/180)}`} fill="none" stroke="#0d9488" strokeWidth="2" strokeDasharray="4 3"/>
    <line x1="170" y1="135" x2={170+94*Math.cos(theta*Math.PI/180)} y2={135-94*Math.sin(theta*Math.PI/180)} stroke="#6366f1" strokeWidth="3"/>
    <circle cx={170+94*Math.cos(theta*Math.PI/180)} cy={135-94*Math.sin(theta*Math.PI/180)} r="5" fill="#6366f1"/>
    <text x="182" y="158" fontSize="11" fill="#d97706">θ</text>
  </svg>
  <row align="center">
    <label>Rotation angle θ</label>
    <spacer/>
    <title size="lg" color="default">{theta}°</title>
  </row>
  <slider min={0} max={360} step={5} value={theta} onChange={setTheta} marks={[{"value":0,"label":"0°"},{"value":90,"label":"90°"},{"value":180,"label":"180°"},{"value":270,"label":"270°"},{"value":360,"label":"360°"}]}/>
  <grid columns={2}>
    <grid-item>
      <caption>Real part · cos θ</caption>
      <title size="xl">{Math.cos(theta*Math.PI/180).toFixed(3)}</title>
    </grid-item>
    <grid-item>
      <caption>Imaginary part · sin θ</caption>
      <title size="xl">{Math.sin(theta*Math.PI/180).toFixed(3)}</title>
    </grid-item>
  </grid>
</card>

The essence of Euler's formula is that exponential functions, trigonometric functions, and rotation in the complex plane are all connected.

This formula is used not only in electromagnetism, quantum mechanics, communications engineering, and speech signal processing, but also in positional encoding in modern AI.

## 4. The Fourier Transform — From a Complex World to Simple Waves

*Fourier Transform*

\[
X(f)=\int_{-\infty}^{\infty}x(t)e^{-i2\pi ft}\,dt
\]

The Fourier transform decomposes a complex signal into its frequency components.

<card gap={2}>
  <svg viewBox="0 0 340 320" width="100%">
    {#each [{y:44,label:"Complex signal",freq:0,color:"#6366f1"},{y:137,label:"Low-frequency component",freq:2,color:"#0d9488"},{y:208,label:"High-frequency component",freq:7,color:"#d97706"}] as wave}
      <text x="12" y={wave.y-25} fontSize="12" fill="currentColor">{wave.label}</text>
      <line x1="12" y1={wave.y} x2="328" y2={wave.y} stroke="currentColor" opacity=".15"/>
      <path d={Array.from({length:317},(_,x)=>`${x===0?"M":"L"}${x+12},${wave.y-(wave.freq===0?17*Math.sin(x/316*Math.PI*4)+9*Math.sin(x/316*Math.PI*14):wave.freq===2?17*Math.sin(x/316*Math.PI*4):9*Math.sin(x/316*Math.PI*14))}`).join(" ")} fill="none" stroke={wave.color} strokeWidth="1.8"/>
    {/each}
    <path d="M170 73 V93 M165 88 L170 94 L175 88" stroke="currentColor" fill="none" opacity=".6"/>
    <text x="182" y="87" fontSize="10" fill="currentColor">Decompose</text>
    <text x="12" y="249" fontSize="12" fill="currentColor">Frequency spectrum</text>
    <path d="M30 260 V302 H326" fill="none" stroke="currentColor" opacity=".5"/>
    <rect x="103" y="263" width="13" height="39" fill="#0d9488" rx="2"/>
    <rect x="253" y="281" width="13" height="21" fill="#d97706" rx="2"/>
    <text x="103" y="316" fontSize="10" fill="currentColor">f₁</text>
    <text x="253" y="316" fontSize="10" fill="currentColor">f₂</text>
  </svg>
  <caption>Conceptual diagram of decomposing a signal made of two frequency components</caption>
</card>

The key insight of the Fourier transform is that a complex phenomenon can reveal a clear structure when viewed in a different representation space.

Today, this principle underpins technologies such as:

- Automatic speech recognition (ASR) and text-to-speech (TTS)
- Image and video processing
- MRI medical imaging
- Communications and wireless signal processing
- Frequency-domain neural networks

## 5. Complex Numbers and Speech Signals

<AsyncImageGroup ref="science-1" query={["audio signal complex Fourier spectrum real imaginary magnitude phase scientific visualization","human speech audio spectrogram time frequency harmonic formant analysis"]} aspectRatio="16:9" layout="bento"/>

Transforming a speech signal into the complex domain lets us represent amplitude and phase information together.

\[
X(f)=A(f)e^{i\phi(f)}
\]

- \(A(f)\): Magnitude — the size of each frequency component
- \(\phi(f)\): Phase — the phase of each frequency component

Speech is not just a simple waveform; it is a composite signal that combines a wide range of frequency and phase information.

Modern speech AI analyzes and learns the structure of speech using representations such as the FFT, STFT, and Mel spectrogram. Some models even use phase or the complex spectrum directly.

**Complex numbers are not numbers that "don't exist" — they are a powerful mathematical language for describing the oscillations and rotations of nature.**

---

# Part 3. Connecting Life and Information

## 6. Genes and Complex Numbers

<row align="start">
  <AsyncImage ref="science-2" query="DNA double helix molecular scientific illustration dark background" aspectRatio="3:4" maxWidth="116px"/>
  <box flex={1}>
    **DNA — How Life Represents Information**

    DNA stores genetic information using four bases: A, T, G, and C. Converting these base sequences into mathematical signals opens the door to new kinds of analysis.
  </box>
</row>

For example, DNA bases can be mapped onto the complex plane as follows.

<card gap={2}>
  <svg viewBox="0 0 320 235" width="100%">
    <circle cx="160" cy="115" r="80" fill="none" stroke="currentColor" opacity=".2" strokeDasharray="4 4"/>
    <path d="M30 115 H290 M160 15 V215" stroke="currentColor" opacity=".5"/>
    {#each [{x:240,y:115,t:"A = 1",c:"#0d9488",dx:12,dy:-10},{x:80,y:115,t:"T = −1",c:"#d97706",dx:-53,dy:-10},{x:160,y:35,t:"G = i",c:"#6366f1",dx:12,dy:0},{x:160,y:195,t:"C = −i",c:"#db2777",dx:12,dy:5}] as p}
      <line x1="160" y1="115" x2={p.x} y2={p.y} stroke={p.c} strokeWidth="2.5"/>
      <circle cx={p.x} cy={p.y} r="5" fill={p.c}/>
      <text x={p.x+p.dx} y={p.y+p.dy} fill={p.c} fontSize="12" fontWeight="bold">{p.t}</text>
    {/each}
    <text x="278" y="135" fontSize="11" fill="currentColor">Re</text>
    <text x="169" y="16" fontSize="11" fill="currentColor">Im</text>
  </svg>
  <caption>An example of complex-number encoding of DNA base sequences. Complementary bases point in opposite directions.</caption>
</card>

Applying signal-processing techniques such as the Fourier transform to this representation enables analyses like:

- Analyzing periodicity in gene sequences
- Identifying features of protein-coding regions
- Analyzing repeated genetic patterns
- Representing gene sequences numerically

This does not mean that DNA itself is made of complex numbers. Complex numbers are just one of many mathematical representations for analyzing the structure of biological information.

Speech and genes are entirely different things, yet they share one thing in common: both can be analyzed mathematically from the perspective of information.

## 7. Information Theory — A Mathematical Definition of Information

*Claude Shannon, 1948*

\[
H(X)=-\sum_x p(x)\log_2p(x)
\]

Shannon quantified the uncertainty of information through the concept of entropy.

<card gap={3}>
  <title>Probability and Information Entropy</title>
  {#each [{p:50,h:1},{p:80,h:0.722},{p:99,h:0.081},{p:100,h:0}] as d}
    <box gap={1}>
      <row>
        <text size="sm">Probability {d.p}% / {100-d.p}%</text>
        <spacer/>
        **{d.h.toFixed(3)} bit**
      </row>
      <box height={10} radius="sm" background="surface-tertiary" clip>
        <box height={10} width={`${d.h*100}%`} background="#647db5" radius="sm"/>
      </box>
    </box>
  {/each}
  <caption>The more evenly balanced the probabilities of two events, the greater the uncertainty.</caption>
</card>

Information theory has had a major impact on communications, data compression, probabilistic modeling, and machine learning.

Cross-entropy loss, KL divergence, and perplexity, all used in modern AI, are also closely tied to information theory.

**Not only matter and energy, but information too, became something we can understand mathematically.**

---

# Part 4. The Scientific Theories That Gave Birth to AI

## 8. The Mathematical Lineage of Artificial Intelligence

Artificial intelligence did not appear out of nowhere. It is the result of combining mathematics, statistics, neuroscience, and information science accumulated over hundreds of years.

<box gap={0}>
  {#each [{year:"1763",name:"Bayesian Theory",desc:"Probabilistic reasoning under uncertainty"},{year:"1822",name:"Fourier Analysis",desc:"Decomposing and representing signals"},{year:"1936",name:"Turing Machine",desc:"A mathematical definition of computability"},{year:"1943",name:"Artificial Neuron",desc:"Mathematical modeling of biological neurons"},{year:"1948",name:"Information Theory",desc:"Quantifying information"},{year:"1957",name:"Perceptron",desc:"A trainable artificial neural network"},{year:"1986",name:"Backpropagation",desc:"Popularizing the training of multilayer networks"},{year:"1997",name:"LSTM",desc:"Learning long-range sequential information"},{year:"2012",name:"Deep Learning Revolution",desc:"Training on large-scale data with GPUs"},{year:"2017",name:"Transformer",desc:"Learning relationships through attention"},{year:"2020s",name:"Generative & Multimodal AI",desc:"Generating and integrating language, images, and speech"}] as item,i}
    <row align="stretch" gap={3}>
      <box width="76px" align="end" padding={{top:1}}>
        <text weight="medium" color="secondary">{item.year}</text>
      </box>
      <box width="14px" align="center" gap={0}>
        <box height="8px"/>
        <box size="10px" radius="full" background={i===9?"#6366f1":"#8b9bb4"}/>
        {#if i!==10}<box width="2px" flex={1} background="#8b9bb4"/>{/if}
      </box>
      <box flex={1} padding={{bottom:4}}>
        **{item.name}**
        <caption>{item.desc}</caption>
      </box>
    </row>
  {/each}
</box>

## 9. The Transformer — AI That Learns Relationships

*Attention Is All You Need, 2017*

\[
\operatorname{Attention}(Q,K,V)=
\operatorname{softmax}\left(
\frac{QK^T}{\sqrt{d_k}}
\right)V
\]

The core idea of the Transformer is learning the relationships between elements of the input data.

<card gap={2}>
  <svg viewBox="0 0 340 245" width="100%">
    <text x="170" y="18" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold">Self-Attention</text>
    {#each [0,1,2,3] as i}
      {#each [0,1,2,3] as j}
        <path d={`M${46+i*82} 177 C${46+i*82} 105 ${46+j*82} 105 ${46+j*82} 62`} fill="none" stroke="#818cf8" strokeWidth={[[2,1,1,3],[1,3,2,1],[1,2,3,1],[3,1,1,2]][i][j]} opacity={[[.4,.13,.13,.8],[.13,.7,.4,.13],[.13,.5,.7,.13],[.8,.13,.13,.4]][i][j]}/>
      {/each}
    {/each}
    {#each ["The","bird","can","fly"] as word,i}
      <rect x={12+i*82} y="177" width="68" height="32" rx="6" fill="#64748b" fillOpacity=".15" stroke="#64748b"/>
      <text x={46+i*82} y="197" fontSize="12" textAnchor="middle" fill="currentColor">{word}</text>
      <rect x={12+i*82} y="33" width="68" height="29" rx="6" fill="#6366f1" fillOpacity=".15" stroke="#818cf8"/>
      <text x={46+i*82} y="51" fontSize="11" textAnchor="middle" fill="currentColor">{word}′</text>
    {/each}
    <text x="170" y="233" fontSize="11" fill="currentColor" textAnchor="middle">Input tokens</text>
  </svg>
  <caption>Each token forms a new representation by incorporating its relationships with the other tokens. Connection strengths are illustrative only.</caption>
</card>

Earlier RNNs were built around processing information sequentially. The Transformer uses attention to compute relationships between input elements directly, which makes training much easier to parallelize.

This shift accelerated progress not only in large language models but also in image, speech, video, and multimodal AI.

## 10. Connecting the Transformer and Euler's Formula

*Rotary Position Embedding — RoPE*

RoPE, one of the most widely used ways to encode position in Transformers, works by rotating vectors.

\[
z_m=(x_1+ix_2)e^{im\theta}
\]

Expressed as a real-valued matrix, this becomes:

\[
R(m\theta)=
\begin{bmatrix}
\cos m\theta & -\sin m\theta\\
\sin m\theta & \cos m\theta
\end{bmatrix}
\]

<card gap={2}>
  <svg viewBox="0 0 340 200" width="100%">
    {#each [0,1,2,3] as i}
      <circle cx={47+i*82} cy="88" r="34" fill="none" stroke="currentColor" opacity=".2"/>
      <path d={`M${9+i*82} 88 H${85+i*82} M${47+i*82} 50 V126`} stroke="currentColor" opacity=".25"/>
      <line x1={47+i*82} y1="88" x2={47+i*82+30*Math.cos(i*Math.PI/4)} y2={88-30*Math.sin(i*Math.PI/4)} stroke="#6366f1" strokeWidth="3"/>
      <circle cx={47+i*82+30*Math.cos(i*Math.PI/4)} cy={88-30*Math.sin(i*Math.PI/4)} r="4" fill="#6366f1"/>
      <text x={47+i*82} y="147" fontSize="11" textAnchor="middle" fill="currentColor">Position {i}</text>
      <text x={47+i*82} y="165" fontSize="11" textAnchor="middle" fill="#818cf8">{i*45}°</text>
    {/each}
  </svg>
  <caption>A simplified view of RoPE, which rotates vectors according to token position</caption>
</card>

Euler's formula, established in the 18th century, connects directly to how 21st-century AI represents position.

This is a point worth emphasizing in the talk.

> Principles of pure mathematics discovered centuries ago are now at the heart of key AI technologies. The value of a mathematical discovery cannot be judged solely by its applicability at the time it was made.

---

# Part 5. The World After the Transformer

## 11. New Theories Beyond the Transformer

The Transformer is powerful, but it faces challenges in computational complexity, memory usage, long-context processing, and real-time processing.

A variety of mathematical approaches are being explored to address them.

<box gap={3}>
  <row align="start">
    <AsyncImage ref="science-3" query="Mamba selective state space model architecture diagram SSM" aspectRatio="4:3" maxWidth="120px" fit="contain"/>
    <box flex={1} gap={1}>
      **State Space Model (SSM)**

      Processes sequential information based on control theory and dynamical systems.

      <caption>S4 · Mamba · Mamba-2</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <AsyncImage ref="science-4" query="linear attention kernel feature map neural network architecture scientific diagram" aspectRatio="4:3" maxWidth="120px" fit="contain"/>
    <box flex={1} gap={1}>
      **Linear Attention**

      Reduces the cost of attention by restructuring kernel and matrix operations.

      <caption>Performer · Linear Transformer</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <AsyncImage ref="science-5" query="neural ordinary differential equation continuous hidden state trajectory visualization" aspectRatio="4:3" maxWidth="120px" fit="contain"/>
    <box flex={1} gap={1}>
      **Neural Differential Equation**

      Describes how a neural network's state evolves as a continuous differential equation.

      <caption>Neural ODE · Continuous-time models</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <AsyncImage ref="science-6" query="flow matching generative model probability distribution transport vector field diagram" aspectRatio="4:3" maxWidth="120px" fit="contain"/>
    <box flex={1} gap={1}>
      **Diffusion & Flow Matching**

      Generates data by learning probability distributions and continuous transformation processes.

      <caption>Diffusion Models · Rectified Flow · Flow Matching</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <AsyncImage ref="science-7" query="hybrid transformer mamba attention state space neural network architecture diagram" aspectRatio="4:3" maxWidth="120px" fit="contain"/>
    <box flex={1} gap={1}>
      **Hybrid Architecture**

      Combines the strengths of different computational structures such as attention, SSMs, and convolution.

      <caption>Jamba · Hybrid sequence models</caption>
    </box>
  </row>
</box>

## 12. State Space Models — The Mathematics of State and Time

An SSM uses the current state and input to describe the next state and the output.

\[
\frac{dh(t)}{dt}=Ah(t)+Bx(t)
\]

\[
y(t)=Ch(t)+Dx(t)
\]

In discrete time, this can be written as:

\[
h_t=\bar{A}h_{t-1}+\bar{B}x_t
\]

<card gap={2}>
  <svg viewBox="0 0 340 210" width="100%">
    <defs>
      <marker id="ssmarrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="#8b9bb4"/></marker>
    </defs>
    {#each [0,1,2,3] as i}
      <rect x={10+i*84} y="86" width="62" height="40" rx="7" fill="#6366f1" fillOpacity=".14" stroke="#818cf8"/>
      <text x={41+i*84} y="111" fontSize="14" textAnchor="middle" fill="currentColor">h{i+1}</text>
      <text x={41+i*84} y="190" fontSize="13" textAnchor="middle" fill="currentColor">x{i+1}</text>
      <text x={41+i*84} y="30" fontSize="13" textAnchor="middle" fill="currentColor">y{i+1}</text>
      <path d={`M${41+i*84} 170 V130 M${41+i*84} 82 V42`} stroke="#8b9bb4" strokeWidth="1.5" markerEnd="url(#ssmarrow)"/>
      {#if i<3}<path d={`M${74+i*84} 106 H${90+i*84}`} stroke="#8b9bb4" strokeWidth="1.5" markerEnd="url(#ssmarrow)"/>{/if}
    {/each}
    <text x="170" y="151" fontSize="10" textAnchor="middle" fill="currentColor" opacity=".65">Input</text>
    <text x="170" y="65" fontSize="10" textAnchor="middle" fill="currentColor" opacity=".65">Output</text>
  </svg>
  <caption>A sequential state space model that passes each state on to the next</caption>
</card>

| Aspect | Transformer | SSM |
|---|---|---|
| Core principle | Attention | State transition |
| Mathematical basis | Matrix operations, probability | Differential equations, control theory |
| Context representation | Relationships between tokens | Internal state |
| Standard sequence cost | \(O(N^2)\) | \(O(N)\) with a fixed state size |
| Strength | Direct reference to context | Efficient processing of long sequences |
| Speech AI | Learning contextual relationships | Continuous signals and streaming |

Progress after the Transformer is not only about building ever-larger models; it is also about discovering mathematical structures that represent and process information more efficiently.

That said, no single universal theory has yet emerged that fully replaces the Transformer.

---

# Part 6. Scientific Theories and Speech AI

## 13. Understanding the Human Voice Mathematically

*Mathematics of Human Voice*

<AsyncImageGroup ref="science-8" query={["source filter model human speech production glottal excitation vocal tract filter diagram","speech waveform spectrogram fundamental frequency harmonics formants scientific diagram"]} aspectRatio="16:9" layout="bento"/>

The human voice is a phenomenon where physics, biology, signal processing, and information theory come together.

Source-Filter Theory, a leading theory of speech production, describes speech as follows.

\[
s(t)=e(t)*h(t)
\]

In the frequency domain,

\[
S(f)=E(f)H(f)
\]

- \(e(t)\): the source, produced by vocal fold vibration
- \(h(t)\): the transfer characteristics of the vocal tract
- \(s(t)\): the resulting speech signal

The human voice carries not only linguistic information but also many other kinds of information, including speaker characteristics, emotion, prosody, and communicative intent.

## 14. Chimera Vocal Synth and the Mathematics of Speech Synthesis

Taking the recently discussed Chimera Vocal Synth as a starting point, let's look at the mathematical theories that can be applied to speech synthesis.

| Mathematical theory | Role in speech synthesis |
|---|---|
| Euler's formula | Representing oscillation and phase |
| Fourier transform | Analyzing frequency components |
| Harmonic functions and harmonic models | Representing voiced sounds and timbre |
| Source-Filter Theory | The physical structure of speech production |
| Differential equations | Continuous signals and state changes |
| Probability distributions | Variability and uncertainty in speech |
| Flow Matching | The generative process for speech data |
| Latent Space | Representing timbre, emotion, and speaking style |

Taking a harmonic representation of speech as an example,

\[
s(t)=\sum_{k=1}^{K}
A_k(t)\cos\left(
2\pi k\int_0^t f_0(\tau)d\tau+\phi_k
\right)
\]

This represents the structure of voiced sounds by combining the amplitudes and phases of multiple harmonics with the time-varying fundamental frequency.

Combining this with neural networks and probabilistic generative models makes it possible to model more complex and natural characteristics of speech.

Note, however, that the above describes general mathematical principles used in speech synthesis; it has not been confirmed that all of these theories are actually used in the internal implementation of Chimera Vocal Synth. The talk should be updated after reviewing the specific papers or source code for that technology.

## 15. AI That Expresses Emotion

*Emotional Intelligence in Speech AI*

Speech AI is evolving beyond simply converting text into speech, toward expressing human emotion and intent.

One mathematical approach to explaining this is vector arithmetic in latent space.

\[
z'_s=z_s+\alpha v_e
\]

- \(z_s\): latent representation of the original speech
- \(v_e\): direction vector for a particular emotion
- \(\alpha\): intensity of the emotional shift
- \(z'_s\): new latent representation with the emotion applied

{@body const [emotion,setEmotion]=DIL.useState(0.7)}
<card gap={2}>
  <svg viewBox="0 0 340 240" width="100%">
    <defs>
      <marker id="emarrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="#818cf8"/></marker>
    </defs>
    <ellipse cx="93" cy="159" rx="57" ry="39" fill="#64748b" opacity=".1"/>
    <ellipse cx="260" cy="49" rx="53" ry="34" fill="#d97706" opacity=".1"/>
    {#each Array.from({length:24},(_,i)=>({x:93+Math.sin(i*2.3)*45*(.5+(i%4)/8),y:159+Math.cos(i*1.9)*30})) as p}
      <circle cx={p.x} cy={p.y} r="2.5" fill="#64748b" opacity=".4"/>
    {/each}
    {#each Array.from({length:24},(_,i)=>({x:260+Math.sin(i*2.3)*40*(.5+(i%4)/8),y:49+Math.cos(i*1.9)*24})) as p}
      <circle cx={p.x} cy={p.y} r="2.5" fill="#d97706" opacity=".45"/>
    {/each}
    <text x="93" y="213" fontSize="12" textAnchor="middle" fill="currentColor">Neutral speech</text>
    <text x="260" y="12" fontSize="12" textAnchor="middle" fill="currentColor">Emotional speech</text>
    <path d="M93 159 L260 49" stroke="#818cf8" strokeDasharray="5 4" opacity=".5"/>
    <path d={`M93 159 L${93+167*emotion} ${159-110*emotion}`} stroke="#818cf8" strokeWidth="3" markerEnd="url(#emarrow)"/>
    <circle cx="93" cy="159" r="5" fill="#64748b"/>
    <circle cx={93+167*emotion} cy={159-110*emotion} r="6" fill="#6366f1"/>
    <text x={93+167*emotion+10} y={159-110*emotion+19} fill="#818cf8" fontSize="13">z′</text>
    <text x="80" y="149" fill="currentColor" fontSize="12">z</text>
  </svg>
  <row align="center">
    <label>Emotion intensity α</label>
    <spacer/>
    <title size="lg">{emotion.toFixed(2)}</title>
  </row>
  <slider min={0} max={1} step={0.05} value={emotion} onChange={setEmotion} marks={[{"value":0,"label":"Neutral"},{"value":1,"label":"Emotional"}]}/>
  <math value={`z'_s=z_s+${emotion.toFixed(2)}v_e`}/>
  <caption>A conceptual model of moving toward an emotion direction in latent space. These are not measurements from an actual speech model.</caption>
</card>

This approach can lead into research on emotional speech synthesis, speaker-characteristic control, and emotional speech-to-speech models.

In real models, emotion, speaker characteristics, and spoken content may not be fully disentangled, so separating and controlling them is itself an important research problem.

## 16. Speech-to-Speech — A New Interface Between Humans and AI

<card gap={3}>
  <title>Conventional Cascade Voice AI</title>
  <svg viewBox="0 0 340 115" width="100%">
    {#each [{x:2,w:55,t:"Speech"},{x:76,w:51,t:"ASR"},{x:146,w:51,t:"LLM"},{x:216,w:51,t:"TTS"},{x:286,w:52,t:"Speech"}] as n,i}
      <rect x={n.x} y="32" width={n.w} height="42" rx="6" fill={i===0||i===4?"#64748b":"#6366f1"} fillOpacity=".13" stroke={i===0||i===4?"#64748b":"#818cf8"}/>
      <text x={n.x+n.w/2} y="57" fontSize="11" textAnchor="middle" fill="currentColor">{n.t}</text>
      {#if i<4}<path d={`M${n.x+n.w+2} 53 h14 m-5 -4 l5 4 -5 4`} fill="none" stroke="currentColor" opacity=".6"/>{/if}
    {/each}
    <text x="137" y="94" textAnchor="middle" fontSize="10" fill="currentColor" opacity=".6">Text</text>
    <text x="207" y="94" textAnchor="middle" fontSize="10" fill="currentColor" opacity=".6">Text</text>
  </svg>
  <divider/>
  <title>Speech-to-Speech / Full-Duplex AI</title>
  <svg viewBox="0 0 340 165" width="100%">
    <rect x="111" y="20" width="118" height="125" rx="12" fill="#6366f1" fillOpacity=".12" stroke="#818cf8"/>
    <text x="170" y="65" fontSize="13" textAnchor="middle" fontWeight="bold" fill="currentColor">Speech AI</text>
    <text x="170" y="85" fontSize="11" textAnchor="middle" fill="currentColor">Understanding</text>
    <text x="170" y="101" fontSize="11" textAnchor="middle" fill="currentColor">Reasoning</text>
    <text x="170" y="117" fontSize="11" textAnchor="middle" fill="currentColor">Generation</text>
    {#each [0,1] as i}
      <path d={Array.from({length:83},(_,x)=>`${x===0?"M":"L"}${x+(i===0?8:249)},${62+Math.sin(x*.5)*Math.sin(x*.09)*19}`).join(" ")} fill="none" stroke="#0d9488" strokeWidth="1.8"/>
    {/each}
    <path d="M12 94 H101 m-6 -5 l6 5 -6 5 M328 94 H239 m6 -5 l-6 5 6 5" fill="none" stroke="#0d9488" strokeWidth="1.8"/>
    <text x="52" y="122" fontSize="10" textAnchor="middle" fill="currentColor">Speech input</text>
    <text x="288" y="122" fontSize="10" textAnchor="middle" fill="currentColor">Speech output</text>
  </svg>
  <caption>A conceptual comparison with models that handle speech input and output in an integrated way. Full-duplex refers to conversation in which input and output can happen simultaneously.</caption>
</card>

Future speech AI is expected to develop in the following directions:

- Real-time, two-way conversation
- Understanding of emotion and prosody
- Natural interruptions and turn-taking
- Integration of verbal and nonverbal information
- Persistent context and state

Achieving this will require mathematical principles from many fields, including signal processing, probability theory, dynamical systems, neural networks, and information theory.

---

# Part 7. Conclusion

## 17. What Scientific Theory Will Change the World Next?

<box border radius="lg" padding={3} gap={1}>
  <svg viewBox="0 0 320 440" width="100%">
    {#each [{t:"Nature",s:"Observing nature",c:"#64748b"},{t:"Mathematics",s:"Expressing nature mathematically",c:"#64748b"},{t:"Physics",s:"Understanding matter and energy",c:"#0d9488"},{t:"Information",s:"Quantifying information",c:"#0d9488"},{t:"Computation",s:"Computing and processing information",c:"#6366f1"},{t:"Intelligence",s:"Learning and generating intelligence",c:"#6366f1"},{t:"Beyond Intelligence?",s:"The next scientific paradigm",c:"#d97706"}] as n,i}
      <rect x="40" y={5+i*63} width="240" height="48" rx="7" fill={n.c} fillOpacity=".1" stroke={n.c} strokeOpacity=".6"/>
      <text x="160" y={24+i*63} textAnchor="middle" fontSize="14" fontWeight="bold" fill="currentColor">{n.t}</text>
      <text x="160" y={40+i*63} textAnchor="middle" fontSize="11" fill="currentColor" opacity=".7">{n.s}</text>
      {#if i<6}<path d={`M160 ${54+i*63} v12 m-4 -4 l4 4 4 -4`} fill="none" stroke="currentColor" opacity=".5"/>{/if}
    {/each}
  </svg>
  <caption textAlign="center">A conceptual progression from observing nature to artificial intelligence</caption>
</box>

Until now, humanity has observed nature, discovered the mathematical principles within it, and used them to create new technologies.

Key research questions going forward include:

| Research area | Fundamental question |
|---|---|
| Mathematics of intelligence | Is there a universal mathematical principle that explains intelligence? |
| Continuous-time AI | Can AI think in continuous time, as humans do? |
| World Model | Can AI understand the causal structure of the world? |
| Life and intelligence | What principles do biological and artificial intelligence share? |
| Emotion and cognition | Can the interplay between emotion and cognition be expressed mathematically? |
| Energy efficiency | Can complex intelligence be achieved with as little energy as the human brain uses? |

The theory that changes the world next may be a new AI architecture — or it may be a fundamentally new mathematical theory of information and intelligence.

## 18. Closing Message

> Humanity developed mathematics to understand nature, and through mathematics came to understand matter and energy, life and information.
>
> And now, through mathematics, we are trying to understand and build intelligence itself.
>
> Just as a single beautiful formula discovered by Euler is being used in AI technology centuries later, the mathematical principles we study today may become the new theory that changes the world of tomorrow.
>
> **What changes the world is not technology alone, but new ways of seeing the world.**
