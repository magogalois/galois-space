> Did humans invent numbers, or did we discover something that already existed in nature?

## 1. Numbers and Mathematical Concepts That Changed the World

<box gap={3}>
  {#each [{s:"0",n:"Zero",d:"Expressing nothingness."},{s:"π",n:"Pi",d:"A common ratio hidden in every circle."},{s:"√2",n:"Irrational number",d:"A world that cannot be expressed as a ratio of integers."},{s:"e",n:"Euler's number",d:"Expressing the laws of growth and decay."},{s:"log",n:"Logarithm",d:"Taming enormous numbers and complex calculations."},{s:"i",n:"Imaginary unit",d:"Opening a new dimension beyond the real numbers."},{s:"φ",n:"Golden ratio",d:"Understanding geometric proportion and pattern."},{s:"∞",n:"Infinity",d:"Exploring the idea of endlessness mathematically."}] as item}
    <row align="center" gap={4}>
      <box background="#F0F3F2" radius="md" size="76px" align="center" justify="center" theme="light">
        <title size="2xl" color="#234C53">{item.s}</title>
      </box>
      <box flex={1} gap={1}>
        **{item.n}**
        {item.d}
      </box>
    </row>
    <divider color="subtle"/>
  {/each}
</box>

Strictly speaking, the logarithm is a function, and infinity is not an ordinary real number. Here we look at both numbers and mathematical concepts that expanded human thought.

## 2. Zero (0) — Expressing What Does Not Exist

<row align="center">
  <AsyncImage ref="numbers-1" query="ancient Indian Bakhshali manuscript zero mathematical dot historical manuscript" aspectRatio="4:3" maxWidth="44%"/>
  <box flex={1}>
    **A Question for the Audience**

    Why was expressing "nothing" as a number such a great discovery?
  </box>
</row>

In ancient India, zero was developed into a number in its own right, and in 628 Brahmagupta systematically set out arithmetic rules that included zero.

Zero became a crucial foundation for place-value notation, algebra, and the binary system used by computers.

**Humanistic meaning:** Humans can assign meaning not only to what exists but also to what does not.

---

## 3. Pi (π) — The Order Hidden in Nature

<box>
  <svg viewBox="0 0 340 205" width="100%">
    <circle cx="170" cy="91" r="72" fill="#739DAD" fillOpacity=".09" stroke="#54899C" strokeWidth="2.5"/>
    <path d="M98 91 H242" stroke="#C27B48" strokeWidth="2.5"/>
    <circle cx="170" cy="91" r="3" fill="currentColor"/>
    <text x="170" y="81" fontSize="13" textAnchor="middle" fill="#C27B48">Diameter (d)</text>
    <path d="M98 91 A72 72 0 0 1 170 19" fill="none" stroke="#54899C" strokeWidth="5"/>
    <text x="252" y="39" fontSize="12" fill="currentColor">Circumference</text>
    <path d="M247 43 L222 48" stroke="currentColor" strokeWidth="1"/>
    <text x="170" y="191" textAnchor="middle" fontSize="17" fill="currentColor">C = πd</text>
  </svg>
  <title size="xl" textAlign="center" color="default">3.14159265358979…</title>
</box>

**A Question for the Audience**

Why can we find the same ratio in a small coin on Earth and in the vast circular orbits of the cosmos?

\[
\pi=\frac{\text{Circumference}}{\text{Diameter}}
\]

Ancient Egypt and Babylonia already used approximations of pi. In the 3rd century BCE, Archimedes used polygons to systematically bound its value.

<grid columns={3} gap={2}>
  <grid-item>
    <AsyncImage ref="numbers-2" query="concentric water ripples minimalist photography" aspectRatio="4:3"/>
    <caption>Ripples and waves</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="numbers-3" query="astronomical planetary orbital paths scientific illustration" aspectRatio="4:3"/>
    <caption>Motion of celestial bodies</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="numbers-4" query="acoustic sound wave visualization scientific" aspectRatio="4:3"/>
    <caption>Sound and frequency</caption>
  </grid-item>
</grid>

**Humanistic meaning:** Even among very different natural phenomena, we can discover a shared order.

---

## 4. Irrational Numbers (√2) — A Crack in a World Believed to Be Perfect

<box>
  <svg viewBox="0 0 340 195" width="100%">
    <rect x="102" y="20" width="140" height="140" fill="#7299A9" fillOpacity=".08" stroke="#7299A9" strokeWidth="2"/>
    <path d="M102 160 L242 20" stroke="#C47B48" strokeWidth="3"/>
    <path d="M102 146 H116 V160" fill="none" stroke="currentColor" strokeWidth="1"/>
    <text x="85" y="95" fontSize="16" fill="currentColor">1</text>
    <text x="172" y="181" fontSize="16" textAnchor="middle" fill="currentColor">1</text>
    <text x="159" y="78" fontSize="22" fill="#C47B48" transform="rotate(-45 159 78)">√2</text>
  </svg>
  <title size="lg" textAlign="center">1.41421356237309…</title>
</box>

**A Question for the Audience**

Why does a square whose sides are both 1 contain a length that cannot be expressed as a ratio of integers?

\[
\sqrt{2}=\sqrt{1^2+1^2}
\]

The Pythagoreans of ancient Greece sought to understand the world through numbers and ratios of integers. The discovery of irrational numbers, however, exposed the limits of that worldview.

**Humanistic meaning:** New discoveries sometimes shatter the world we believed to be perfect.

---

## 5. Euler's Number (e) — The Language of Growth and Change

<title size="2xl" textAlign="center">2.71828182845904…</title>

**A Question for the Audience**

Can the growth of living things, the growth of money, and the decay of radioactive material all be explained by a single mathematical principle?

Euler's number \(e\) emerged from the study of compound interest and continuous change. After Jacob Bernoulli's work on compound interest in the 17th century, Euler systematized its properties in the 18th century.

\[
e=\lim_{n\to\infty}\left(1+\frac{1}{n}\right)^n
\]

{@body const [n,setN]=DIL.useState("12")}
<card gap={3}>
  **What if ₩1,000,000 were compounded at 100% annual interest for one year?**
  <caption>A hypothetical experiment to illustrate the principle behind Euler's number</caption>
  <radio-group direction="col" value={n} onChange={setN}>
    <radio value="1">Once a year</radio>
    <radio value="2">Every six months</radio>
    <radio value="12">Monthly</radio>
    <radio value="365">Daily</radio>
    <radio value="inf">Continuously</radio>
  </radio-group>
  <divider/>
  <caption>Amount after one year</caption>
  <title size="2xl" color="default" tabularNums={true}>₩{Math.round(1000000*(n==="inf"?Math.E:Math.pow(1+1/Number(n),Number(n)))).toLocaleString("ko-KR")}</title>
  <box height="12px" background="surface-tertiary" radius="full" clip={true}>
    <box height="12px" background="#54899C" width={`${(n==="inf"?Math.E:Math.pow(1+1/Number(n),Number(n)))/3*100}%`} radius="full"/>
  </box>
</card>

<Chart content={{"chartType":"line","xKey":"x","series":[{"dataKey":"growth","label":"Exponential growth"},{"dataKey":"decay","label":"Exponential decay"}],"data":[{"x":0,"growth":1,"decay":1},{"x":0.5,"growth":1.649,"decay":0.607},{"x":1,"growth":2.718,"decay":0.368},{"x":1.5,"growth":4.482,"decay":0.223},{"x":2,"growth":7.389,"decay":0.135},{"x":2.5,"growth":12.182,"decay":0.082},{"x":3,"growth":20.086,"decay":0.05}]}}/>

Euler's number appears in bacterial growth, compound interest, radioactive decay, and the probability calculations of neural networks.

**Humanistic meaning:** The world is not just a collection of fixed things; it is also a process of ceaseless change.

---

## 6. Logarithms (log) — Bringing a Vast World Down to Human Scale

<row align="center">
  <AsyncImage ref="numbers-5" query="John Napier historical engraved portrait logarithm mathematician" aspectRatio="3:4" maxWidth="30%"/>
  <box flex={1}>
    **John Napier (1550–1617)**

    In 1614 he published his work on logarithms. By turning complex multiplication into addition, logarithms greatly eased the burden of calculation in astronomy and navigation.
  </box>
</row>

**A Question for the Audience**

How are humans able to handle numbers so large or so small that they are almost unimaginable?

<LearningViz type_id="LOGARITHM_INVERSE_EXPONENTIAL" initial_values={{"base":2,"input":1}}/>

The logarithm is the inverse of the exponential function. It lets us express enormous numbers on a comparatively small scale.

| Original number | Common logarithm |
|---:|---:|
| 1 | 0 |
| 10 | 1 |
| 100 | 2 |
| 1,000 | 3 |
| 1,000,000 | 6 |
| 1,000,000,000 | 9 |

### Natural Logarithm

The logarithm with base \(e\), Euler's number, is called the natural logarithm.

\[
\ln x=\log_e x
\]

\[
\ln e=1
\]

<grid columns={3} gap={2}>
  <grid-item>
    <AsyncImage ref="numbers-6" query="earthquake seismograph recording scientific photograph" aspectRatio="4:3"/>
    **Earthquake magnitude**
    <caption>The size of earthquakes</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="numbers-7" query="professional audio mixing console decibel level meter" aspectRatio="4:3"/>
    **Decibels (dB)**
    <caption>The loudness of sound</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="numbers-8" query="deep learning neural network training loss curve scientific visualization" aspectRatio="4:3"/>
    **Artificial intelligence**
    <caption>Probability and loss functions</caption>
  </grid-item>
</grid>

**Humanistic meaning:** To understand the world, we sometimes need to change not the world itself but the scale through which we view it.

---

## 7. Imaginary Numbers (i) — Imagination Explains Reality

**A Question for the Audience**

How can a number once thought not to exist in reality explain real physical phenomena?

\[
i^2=-1
\]

In the 16th century, the work of Cardano, Bombelli, and others began to develop the concept of imaginary numbers and the rules for calculating with them.

<svg viewBox="0 0 340 230" width="100%">
  <circle cx="170" cy="110" r="76" stroke="#7799A7" strokeWidth="1.5" fill="#7799A7" fillOpacity=".06"/>
  <path d="M35 110 H310 M170 210 V8" stroke="currentColor" strokeWidth="1.3"/>
  <path d="M304 106 L310 110 L304 114 M166 14 L170 8 L174 14" stroke="currentColor" fill="none"/>
  <path d="M170 110 L246 110" stroke="#54899C" strokeWidth="3"/>
  <path d="M170 110 L170 34" stroke="#C47B48" strokeWidth="3"/>
  <path d="M220 110 A50 50 0 0 0 170 60" stroke="#C47B48" strokeWidth="2" fill="none"/>
  <path d="M165 67 L170 60 L176 67" fill="none" stroke="#C47B48" strokeWidth="2"/>
  {#each [[246,110,"1",254,128],[94,110,"−1",75,129],[170,34,"i",181,30],[170,186,"−i",181,200]] as p}
    <circle cx={p[0]} cy={p[1]} r="4" fill="#54899C"/>
    <text x={p[3]} y={p[4]} fill="currentColor" fontSize="15">{p[2]}</text>
  {/each}
  <text x="300" y="99" fontSize="12" fill="currentColor">Re</text>
  <text x="182" y="13" fontSize="12" fill="currentColor">Im</text>
  <text x="207" y="65" fontSize="13" fill="#C47B48">90°</text>
</svg>

In the complex plane, multiplying by \(i\) is the same as rotating 90 degrees counterclockwise.

Today, complex numbers play a central role in electronics, quantum mechanics, speech signal processing, the Fourier transform, and more.

**Humanistic meaning:** Human imagination is both the ability to step beyond reality and the ability to understand reality more deeply.

---

## 8. The Golden Ratio (φ) — Is There Mathematics in Beauty?

<svg viewBox="0 0 340 220" width="100%">
  <g transform="translate(24 20)">
    <rect width="288" height="178" fill="#D4B17B" fillOpacity=".08" stroke="#A58B62" strokeWidth="1.3"/>
    <path d="M178 0 V178 M178 110 H288 M220 110 V178 M178 136 H220 M204 110 V136" fill="none" stroke="#A58B62" strokeWidth="1"/>
    <path d="M0 178 A178 178 0 0 1 178 0 A110 110 0 0 1 288 110 A68 68 0 0 1 220 178 A42 42 0 0 1 178 136 A26 26 0 0 1 204 110 A16 16 0 0 1 220 126" stroke="#4E8391" strokeWidth="2.5" fill="none"/>
  </g>
</svg>
<title size="xl" textAlign="center">1.61803398874989…</title>

\[
\varphi=\frac{1+\sqrt5}{2}
\]

**A Question for the Audience**

Is there a common mathematical order behind the things we find beautiful?

<grid columns={3} gap={2}>
  <grid-item>
    <AsyncImage ref="numbers-9" query="sunflower seed fibonacci spiral macro photography" aspectRatio="1:1"/>
    <caption>The arrangement of sunflower seeds</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="numbers-10" query="pine cone spiral phyllotaxis macro natural photography" aspectRatio="1:1"/>
    <caption>The pattern of a pine cone</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="numbers-11" query="golden rectangle minimalist architectural composition photography" aspectRatio="1:1"/>
    <caption>Proportion in art and architecture</caption>
  </grid-item>
</grid>

The golden ratio was studied in ancient Greek geometry and is closely related to the Fibonacci sequence.

However, the claim that all beauty in nature and art follows the golden ratio has not been scientifically proven.

**Humanistic meaning:** Does beauty arise from an objective order, or from subjective human experience?

---

## 9. Infinity (∞) — How Far Can Human Thought Reach?

<AsyncImage ref="numbers-12" query="deep universe distant galaxies Hubble deep field astronomy" aspectRatio="16:9"/>

**A Question for the Audience**

Can finite human beings understand something that has no end?

\[
1,2,3,4,5,\ldots
\]

\[
\lim_{n\to\infty}\frac{1}{n}=0
\]

In the 19th century, Georg Cantor showed mathematically that there are different sizes of infinity.

The concept of infinity is a key foundation of calculus, set theory, and modern mathematics and physics.

**Humanistic meaning:** Human life is finite, but human thought can explore the infinite.

---

## 10. Euler's Identity — Where Different Worlds Meet

<box border radius="lg" padding={5} gap={4}>
  <math block={true} value="e^{i\\pi}+1=0"/>
  <divider/>
  <grid columns={5} gap={1}>
    {#each [{s:"e",d:"Change"},{s:"i",d:"Rotation"},{s:"π",d:"Circles and cycles"},{s:"1",d:"Unity"},{s:"0",d:"Nothingness"}] as item}
      <grid-item>
        <box align="center" gap={2}>
          <title size="2xl" color="default">{item.s}</title>
          <caption>{item.d}</caption>
        </box>
      </grid-item>
    {/each}
  </grid>
</box>

Five mathematical constants that seem to have nothing to do with one another meet in a single equation.

- Euler's number \(e\): growth and change
- Imaginary unit \(i\): the complex plane and rotation
- Pi \(\pi\): circles and periodicity
- \(1\): the multiplicative identity
- \(0\): the additive identity

**A Question for the Audience**

What does it tell us about the nature of the world that such different concepts are linked in a single equation?

---

## 11. The Numbers Humanity Discovered and Artificial Intelligence

These mathematical discoveries are not merely a legacy of the past; they have become the foundation of modern artificial intelligence.

| Mathematical concept | Use in artificial intelligence |
|---|---|
| 0 and 1 | Digital computers and binary representation |
| π | Periodic signals and positional encoding |
| √ | Vector distance and normalization |
| e | Softmax, probability distributions, activation functions |
| log, ln | Information entropy, cross-entropy |
| i | Speech signal processing, FFT, complex-valued models |
| ∞ | Limits, convergence, continuous modeling |

In particular, Euler's number \(e\) appears in the Softmax function used in Transformers.

\[
\mathrm{Softmax}(z_i)=
\frac{e^{z_i}}{\sum_j e^{z_j}}
\]

Logarithms appear in information theory and in how AI models learn.

\[
H(X)=-\sum_x p(x)\log_2p(x)
\]

And in the signal processing behind speech AI, Euler's number, the imaginary unit, and pi all appear together.

\[
X(f)=\int_{-\infty}^{\infty}
x(t)e^{-i2\pi ft}\,dt
\]

Discoveries in pure mathematics made hundreds of years ago have become the technical foundation of today's artificial intelligence.

---

## A Final Question

> Did humanity come to understand the world by discovering numbers?
>
> Or did we begin to see the world differently by inventing a new language called number?
