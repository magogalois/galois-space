## Why are so many of the numbers we use infinite decimals?

Among the numbers that describe the fundamental laws of nature in particular, many are irrational numbers whose digits go on forever without repeating.

| Number | Value | Meaning |
|---|---|---|
| \(\pi\) | 3.14159265358979… | Circles, rotation, periodicity |
| \(e\) | 2.71828182845904… | Growth and change |
| \(\sqrt{2}\) | 1.41421356237309… | Space and distance |
| \(\varphi\) | 1.61803398874989… | Proportion and self-similarity |
| \(\ln 2\) | 0.69314718055994… | Exponential change and time |

Why do the important numbers that describe nature never end like this?

### 1. Humans count discretely, but nature changes continuously

When we count apples, people, or days, we use integers. In classical physics, however, many natural phenomena are expressed as continuous quantities.

<grid columns={2} gap={3}>
  <grid-item>
    <box border radius="lg" padding={3}>
      <svg viewBox="0 0 180 125" width="100%">
        {#each [0,1,2,3,4] as k}
          <rect x={12+k*32} y={100-k*18} width="24" height={15+k*18} rx="2" fill="#6995A6"/>
          <text x={24+k*32} y="123" textAnchor="middle" fontSize="10" fill="currentColor">{k+1}</text>
        {/each}
      </svg>
      **The discrete world**
      <caption>Counts, integers, digital information</caption>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3}>
      <svg viewBox="0 0 180 125" width="100%">
        <path d="M8 65 H172" stroke="currentColor" opacity=".2"/>
        <path d={Array.from({length:161},(_,k)=>`${k===0?"M":"L"}${10+k} ${65-43*Math.sin(k/160*2*Math.PI)}`).join(" ")} fill="none" stroke="#6995A6" strokeWidth="2.5"/>
      </svg>
      **The continuous world**
      <caption>Waves, distance, time, motion</caption>
    </box>
  </grid-item>
</grid>

When we describe continuous phenomena mathematically, values that cannot be written as a ratio of integers arise naturally.

That said, continuous phenomena do not necessarily produce irrational numbers, and whether nature itself is fundamentally continuous is still an open question in physics.

### 2. Infinite numbers appear even in simple shapes

Consider a square whose width and height are both 1.

<svg viewBox="0 0 340 230" width="100%">
  <rect x="80" y="20" width="180" height="180" fill="#719BAB" fillOpacity=".08" stroke="#719BAB" strokeWidth="2"/>
  <path d="M80 200 L260 20" stroke="#C5824F" strokeWidth="3"/>
  <text x="64" y="110" textAnchor="middle" fontSize="17" fill="currentColor">1</text>
  <text x="170" y="222" textAnchor="middle" fontSize="17" fill="currentColor">1</text>
  <text x="154" y="91" transform="rotate(-45 154 91)" fontSize="22" fill="#C5824F">√2</text>
</svg>

\[
d=\sqrt{1^2+1^2}=\sqrt{2}
\]

A square is a very simple, finite shape. The length of its diagonal is finite, too.

Yet written as a decimal, that length never ends.

\[
\sqrt{2}=1.4142135623730950488\cdots
\]

**The fact that it takes infinitely many digits to express a finite length** is fascinating.

### 3. The laws of nature are simple, but their results can be infinite

Consider \(\pi\).

{@body const [sides,setSides]=DIL.useState(6)}
{@body const lower=sides*Math.sin(Math.PI/sides)}
{@body const upper=sides*Math.tan(Math.PI/sides)}
<card gap={3}>
  <svg viewBox="0 0 340 245" width="100%">
    <circle cx="170" cy="119" r="91" fill="#719BAB" fillOpacity=".05" stroke="#719BAB" strokeWidth="2"/>
    <polygon points={Array.from({length:sides},(_,k)=>`${170+91*Math.cos(k*2*Math.PI/sides)} ${119+91*Math.sin(k*2*Math.PI/sides)}`).join(" ")} fill="#719BAB" fillOpacity=".13" stroke="#54899C" strokeWidth="1.5"/>
    <polygon points={Array.from({length:sides},(_,k)=>`${170+91/Math.cos(Math.PI/sides)*Math.cos((k+.5)*2*Math.PI/sides)} ${119+91/Math.cos(Math.PI/sides)*Math.sin((k+.5)*2*Math.PI/sides)}`).join(" ")} fill="none" stroke="#C5824F" strokeWidth="1.5"/>
    <circle cx="170" cy="119" r="2.5" fill="currentColor"/>
  </svg>
  <row align="center">
    <label>Number of polygon sides</label>
    <spacer/>
    <title size="lg" color="default">{sides}</title>
  </row>
  <slider min={3} max={200} step={1} value={sides} onChange={setSides}/>
  <grid columns={2}>
    <grid-item>
      <caption>Inscribed polygon · lower bound</caption>
      <title size="lg" color="#54899C" tabularNums={true}>{lower.toFixed(10)}</title>
    </grid-item>
    <grid-item>
      <caption>Circumscribed polygon · upper bound</caption>
      <title size="lg" color="#C5824F" tabularNums={true}>{upper.toFixed(10)}</title>
    </grid-item>
  </grid>
  <divider/>
  <caption>Actual value of π</caption>
  <title size="xl" color="default">3.14159265358979…</title>
  <caption>Try increasing the number of sides. The estimates from the two polygons' perimeters close in on π.</caption>
</card>

Archimedes used this kind of geometric method to bound the value of π.

A circle is a very simple shape, yet the ratio of its circumference to its diameter cannot be written as a terminating decimal.

Euler's number \(e\) likewise starts from a very simple rule.

\[
e=\lim_{n\to\infty}\left(1+\frac{1}{n}\right)^n
\]

| n | Result |
|---:|---:|
| 1 | 2.000000 |
| 10 | 2.593742 |
| 100 | 2.704814 |
| 1,000 | 2.716924 |
| 1,000,000 | 2.718280 |
| ∞ (limit) | 2.718281828459… |

**A rule being simple and its result being expressible as a finite number are entirely different matters.**

### 4. Infinite decimals also depend on the notation humans chose

We normally use base 10. But nature has no particular reason to follow base 10.

For example,

\[
\frac{1}{3}=0.333333333\cdots
\]

is an infinite decimal in base 10, but in base 3 it is written simply as follows.

\[
\frac{1}{3}=0.1_3
\]

| Number | Base 10 | Base 3 |
|---|---|---|
| 1/3 | 0.3333… | 0.1 |
| 1/9 | 0.1111… | 0.01 |
| 1/2 | 0.5 | 0.1111… |

A fraction in lowest terms becomes a terminating decimal in base 10 when its denominator has no prime factors other than 2 and 5, because 10 is \(2\times5\).

But \(\pi\), \(e\), and \(\sqrt{2}\) are not merely infinite decimals; they are **irrational numbers**. No matter which integer base you use, they can never be written as terminating or repeating decimals.

### 5. In fact, most real numbers are irrational

Mathematically speaking, it is terminating and repeating decimals that are the special ones.

<box border radius="lg" padding={3} gap={2}>
  <svg viewBox="0 0 340 180" width="100%">
    <rect x="10" y="10" width="320" height="160" rx="10" fill="#719BAB" fillOpacity=".15" stroke="#719BAB"/>
    <text x="26" y="34" fontSize="13" fontWeight="bold" fill="currentColor">Real numbers</text>
    <rect x="25" y="48" width="142" height="106" rx="7" fill="#719BAB" fillOpacity=".18" stroke="#719BAB"/>
    <text x="96" y="67" textAnchor="middle" fontSize="12" fill="currentColor">Rationals</text>
    <rect x="37" y="79" width="118" height="61" rx="5" fill="#719BAB" fillOpacity=".23" stroke="#719BAB"/>
    <text x="96" y="98" textAnchor="middle" fontSize="12" fill="currentColor">Integers</text>
    <rect x="49" y="108" width="94" height="23" rx="4" fill="#719BAB" fillOpacity=".35"/>
    <text x="96" y="124" textAnchor="middle" fontSize="11" fill="currentColor">Naturals</text>
    <rect x="180" y="48" width="135" height="106" rx="7" fill="#C5824F" fillOpacity=".12" stroke="#C5824F"/>
    <text x="247" y="69" textAnchor="middle" fontSize="12" fill="currentColor">Irrationals</text>
    <text x="247" y="103" textAnchor="middle" fontSize="22" fill="#C5824F">π  e  √2</text>
    <text x="247" y="132" textAnchor="middle" fontSize="18" fill="#C5824F">φ  ln 2</text>
  </svg>
  <caption>A conceptual diagram of how the number sets nest; the areas do not represent the sizes of the sets.</caption>
</box>

In the 19th century, the mathematician Georg Cantor showed that infinities come in different sizes.

| Set of numbers | Kind of infinity |
|---|---|
| Natural numbers | Countably infinite |
| Integers | Countably infinite |
| Rational numbers | Countably infinite |
| Irrational numbers | Uncountably infinite |
| Real numbers | Uncountably infinite |

If you pick a real number uniformly at random between 0 and 1, the probability that it is irrational is 100%.

Irrational numbers, then, are not exceptions in mathematics; they make up most of the world of real numbers.

### 6. Humans express infinite numbers with finite formulas

This is the most beautiful point of connection with Euler's formula.

<box border radius="lg" padding={4} gap={3}>
  <caption textAlign="center">Euler's number and π, going on forever</caption>
  <title size="lg" textAlign="center" color="secondary">2.718281828459045…</title>
  <title size="lg" textAlign="center" color="secondary">3.141592653589793…</title>
  <row justify="center">
    <icon name="arrow-down" size="xl" color="secondary"/>
  </row>
  <math block={true} value="e^{i\\pi}+1=0"/>
  <caption textAlign="center">One finite, exact mathematical relationship</caption>
</box>

Euler's number and π are both irrational numbers whose digits never end; more than that, they are transcendental numbers, which cannot be roots of any polynomial equation with integer coefficients.

Yet combined with the imaginary unit, they produce exactly the integer -1.

This shows that even without knowing all of their infinitely many digits, humans can understand the essential relationships between these numbers exactly.

---

### 7. Does nature have infinite precision?

This question goes beyond mathematics into physics and philosophy.

<grid columns={3} gap={2}>
  <grid-item>
    <AsyncImage ref="more-1" query="earth horizon planet curvature from space scientific photography" aspectRatio="4:3"/>
    **The macroscopic world**
    <caption>Space and the motion of celestial bodies</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="more-2" query="concentric ripples water macro fine art photography" aspectRatio="4:3"/>
    **The continuous world**
    <caption>Waves and change in nature</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="more-3" query="quantum interference double slit experiment scientific interference pattern" aspectRatio="4:3"/>
    **The microscopic world**
    <caption>Quantum mechanics and matter</caption>
  </grid-item>
</grid>

In mathematics, π can be defined to infinite precision, but in reality no physical object can be measured to infinite precision.

A perfect circle exists mathematically, but real round objects are made of matter, and measurement has its limits.

So is mathematical infinity a property of nature itself, or a concept that emerged as humans idealized nature in order to understand it?

This is a philosophical question that still has no definitive answer.

---

### 8. Finite humans, infinite world

**Finite Humans, Infinite World**
*Finite Humans, Infinite World*

> Humans are finite beings.
>
> Yet among the numbers we have discovered, some never end.
>
> A circle is simple, yet π never ends; a square is finite, yet its diagonal, written as a decimal, never ends.
>
> Even so, without computing every one of those infinite digits, humans can grasp their essence with a single symbol and a single formula.
>
> Perhaps the greatness of mathematics lies not in the ability to compute the infinite in full, but in the ability to understand the infinite in a finite language.

**Did we discover infinity, or did we invent a language that lets us imagine it?**

## The meaning of the natural logarithm

The natural logarithm (*logarithmus naturalis*) is today usually just called the **natural log** and written ln. It is the logarithm with base Euler's number \(e=2.718281828459\cdots\).

\[
\boxed{\ln x=\log_e x}
\]

The important question, though, is why we use the never-ending irrational number \(e\) as the base, rather than 2 or 10.

### 1. Euler's number e and the natural logarithm

If Euler's number \(e\) expresses continuous growth and change, the natural logarithm works backward to compute how much of that change has accumulated.

\[
e^t=x \quad\Longleftrightarrow\quad \ln x=t
\]

<svg viewBox="0 0 360 240" width="100%">
  {#each [1,2,3,4,5,6,7] as k}
    <path d={`M42 ${204-k*24} H330 M${42+k*40} 24 V204`} stroke="currentColor" opacity=".07"/>
  {/each}
  <path d="M20 156 H337 M42 215 V15" stroke="currentColor" strokeWidth="1.2"/>
  <path d="M20 169 L173 16" stroke="currentColor" strokeDasharray="4 4" opacity=".35"/>
  <path d={Array.from({length:120},(_,k)=>{const x=-.5+k/119*2.48;return `${k===0?"M":"L"}${42+40*x} ${156-24*Math.exp(x)}`}).join(" ")} stroke="#548FA4" strokeWidth="2.8" fill="none"/>
  <path d={Array.from({length:160},(_,k)=>{const x=.09+k/159*7;return `${k===0?"M":"L"}${42+40*x} ${156-24*Math.log(x)}`}).join(" ")} stroke="#C47D50" strokeWidth="2.8" fill="none"/>
  <circle cx="42" cy="132" r="4" fill="#548FA4"/>
  <circle cx="82" cy="156" r="4" fill="#C47D50"/>
  <text x="135" y="28" fontSize="15" fill="#548FA4">y = eˣ</text>
  <text x="257" y="95" fontSize="15" fill="#C47D50">y = ln x</text>
  <text x="28" y="151" fontSize="11" fill="currentColor">0</text>
  <text x="82" y="173" textAnchor="middle" fontSize="11" fill="currentColor">1</text>
  <text x="329" y="173" fontSize="12" fill="currentColor">x</text>
  <text x="29" y="20" fontSize="12" fill="currentColor">y</text>
</svg>

| Natural exponential | Natural logarithm |
|---|---|
| \(e^0=1\) | \(\ln 1=0\) |
| \(e^1=2.718\ldots\) | \(\ln e=1\) |
| \(e^2=7.389\ldots\) | \(\ln e^2=2\) |
| \(e^3=20.085\ldots\) | \(\ln e^3=3\) |

If the exponential function tells you the result of change, the logarithm tells you the exponent needed to reach that result.

### 2. Why is it called "natural"?

The most important property of Euler's number \(e\) is that its exponential function is its own derivative.

\[
\boxed{\frac{d}{dx}e^x=e^x}
\]

In other words, the current value equals the instantaneous rate of change.

<Chart content={{"chartType":"line","xKey":"x","series":[{"dataKey":"y","label":"y = eˣ"}],"data":[{"x":-2,"y":0.1353},{"x":-1.5,"y":0.2231},{"x":-1,"y":0.3679},{"x":-0.5,"y":0.6065},{"x":0,"y":1},{"x":0.5,"y":1.6487},{"x":1,"y":2.7183},{"x":1.5,"y":4.4817},{"x":2,"y":7.3891},{"x":2.5,"y":12.1825},{"x":3,"y":20.0855}]}}/>

Phenomena that change in proportion to the current amount are common in nature.

- The multiplication of organisms and bacteria
- The decay of radioactive material
- The cooling of objects
- The charging and discharging of electric circuits
- The damping of sound waves

Under certain conditions, these phenomena are described by the following differential equation.

\[
\frac{dy}{dt}=ky
\]

Its solution is as follows.

\[
y(t)=y_0e^{kt}
\]

What matters is that this is not a constant humans picked arbitrarily; it is one that arises naturally from the mathematical structure of continuous change.

### 3. The geometric meaning of the natural logarithm

The natural logarithm is not only the inverse of the exponential function; it can also be defined as an area under a curve.

\[
\boxed{\ln x=\int_1^x\frac{1}{t}\,dt}
\]

{@body const [v,setV]=DIL.useState(Math.E)}
<card gap={3}>
  <svg viewBox="0 0 360 230" width="100%">
    <path d="M30 190 H340 M30 200 V10" stroke="currentColor" strokeWidth="1.2"/>
    {#each [1,2,3,4,5] as k}
      <path d={`M${30+k*58} 25 V190`} stroke="currentColor" opacity=".08"/>
      <text x={30+k*58} y="209" textAnchor="middle" fontSize="11" fill="currentColor">{k}</text>
    {/each}
    <path d={`M88 190 ${Array.from({length:101},(_,k)=>{const x=1+(v-1)*k/100;return `L${30+x*58} ${190-95/x}`}).join(" ")} L${30+v*58} 190 Z`} fill="#C58A53" fillOpacity=".3"/>
    <path d={Array.from({length:180},(_,k)=>{const x=.55+k/179*4.7;return `${k===0?"M":"L"}${30+x*58} ${190-95/x}`}).join(" ")} stroke="#548FA4" strokeWidth="2.5" fill="none"/>
    <path d={`M${30+v*58} 190 V${190-95/v}`} stroke="#C47D50" strokeDasharray="4 3"/>
    <text x="134" y="58" fontSize="15" fill="#548FA4">y = 1/x</text>
    <text x={30+(1+v)/2*58} y="177" fontSize="13" textAnchor="middle" fill="#C47D50">ln x</text>
  </svg>
  <row align="center">
    <label>Upper limit of the area</label>
    <spacer/>
    <title size="lg" color="default">x = {v.toFixed(4)}</title>
  </row>
  <slider min={1} max={5} step={0.001} value={v} onChange={setV}/>
  <row align="center">
    <box flex={1}>
      <caption>Area of the shaded region</caption>
      <title size="2xl" color="default">{Math.log(v).toFixed(6)}</title>
    </box>
    <button variant="outline" onClick={()=>setV(Math.E)}>x = e</button>
  </row>
</card>

Under the curve \(y=1/x\), the area from 1 to \(e\) is exactly 1.

\[
\int_1^e\frac{1}{x}\,dx=1
\]

This shows that Euler's number and the natural logarithm are deeply related geometrically as well.

### 4. The natural logarithm measures relative change

Differentiating the natural logarithm gives the following.

\[
\frac{d}{dx}\ln x=\frac{1}{x}
\]

Applied to a quantity that changes over time,

\[
\frac{d}{dt}\ln y(t)=\frac{y'(t)}{y(t)}
\]

The right-hand side is the rate of change relative to the current value.

For example, going from 1 million won to 2 million won and going from 100 million won to 200 million won involve very different absolute increases, but the change measured in natural logarithms is the same.

<grid columns={2} gap={3}>
  <grid-item>
    <box border radius="lg" padding={3}>
      <caption>1 million won → 2 million won</caption>
      <box height="16px" width="50%" background="#789EAC" radius="sm"/>
      <box height="16px" width="100%" background="#548FA4" radius="sm"/>
      <math block={true} value="\\ln\\frac{200}{100}=\\ln 2"/>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3}>
      <caption>100 million won → 200 million won</caption>
      <box height="16px" width="50%" background="#789EAC" radius="sm"/>
      <box height="16px" width="100%" background="#548FA4" radius="sm"/>
      <math block={true} value="\\ln\\frac{2}{1}=\\ln 2"/>
    </box>
  </grid-item>
</grid>

In both cases, the change in the natural logarithm is about 0.693.

The natural logarithm is a mathematical language suited to understanding **relative change** rather than absolute size.

### 5. The natural logarithm and human perception

<row align="center">
  <AsyncImage ref="more-4" query="scientific sound waveform acoustic pressure microphone studio minimalist" aspectRatio="4:3" maxWidth="35%"/>
  <box flex={1}>
    **Hearing**

    Under certain conditions, human perception of loudness behaves logarithmically. The decibel, too, is a logarithmic scale.
  </box>
</row>
<divider/>
<row align="center">
  <AsyncImage ref="more-5" query="photography exposure aperture lens light optical minimalist closeup" aspectRatio="4:3" maxWidth="35%"/>
  <box flex={1}>
    **Vision and photography**

    Exposure stops in photography form a logarithmic scale in which each step doubles or halves the amount of light.
  </box>
</row>
<divider/>
<row align="center">
  <AsyncImage ref="more-6" query="scientific neural network probability distribution visualization" aspectRatio="4:3" maxWidth="35%"/>
  <box flex={1}>
    **Artificial intelligence**

    The natural logarithm is used to compute probabilities, information content, entropy, loss functions, and more.
  </box>
</row>

Hearing and photographic exposure mostly use the common logarithm and the base-2 logarithm, but these differ from the natural logarithm only by a constant factor.

### 6. The natural logarithm and Euler's formula

The natural logarithm also extends into the world of complex numbers.

From Euler's formula,

\[
e^{i\theta}=\cos\theta+i\sin\theta
\]

one possible value of the complex logarithm is the following.

\[
\log(e^{i\theta})=i\theta
\]

On the complex plane, however, going once around the circle brings you back to the same point, so the complex logarithm can take many values.

\[
\log z=\ln|z|+i(\theta+2k\pi),
\quad k\in\mathbb Z
\]

<svg viewBox="0 0 340 225" width="100%">
  <circle cx="170" cy="105" r="75" fill="#719BAB" fillOpacity=".07" stroke="#719BAB" strokeWidth="1.5"/>
  <path d="M30 105 H310 M170 15 V195" stroke="currentColor" opacity=".6"/>
  <path d="M170 105 L222 51" stroke="#548FA4" strokeWidth="3"/>
  <circle cx="222" cy="51" r="5" fill="#548FA4"/>
  <path d="M245 105 A75 75 0 1 0 222 51" stroke="#C47D50" strokeWidth="2" strokeDasharray="5 4" fill="none"/>
  <path d="M203 105 A33 33 0 0 0 193 81" stroke="#548FA4" strokeWidth="2" fill="none"/>
  <text x="207" y="91" fontSize="14" fill="#548FA4">θ</text>
  <text x="232" y="44" fontSize="13" fill="currentColor">z</text>
  <text x="170" y="218" textAnchor="middle" fontSize="14" fill="currentColor">θ, θ + 2π, θ + 4π, …</text>
</svg>

The natural logarithm, which describes growth and change among the real numbers, comes to describe magnitude, rotation, and even phase among the complex numbers.

---

### 7. The natural logarithm from a humanistic perspective

<box border radius="lg" padding={4} gap={3}>
  <title size="lg" textAlign="center">Two languages of growth and change</title>
  <grid columns={2}>
    <grid-item>
      <box align="center">
        <math block={true} value="e^x"/>
        **Natural exponential function**
        <caption>The result that change produces</caption>
      </box>
    </grid-item>
    <grid-item>
      <box align="center">
        <math block={true} value="\\ln x"/>
        **Natural logarithm**
        <caption>The amount of change contained in a result</caption>
      </box>
    </grid-item>
  </grid>
</box>

> If Euler's number is the language that describes how the world changes, the natural logarithm is the language that reads that process of change in reverse.

\(\pi\) describes the order of space and periodicity, Euler's number \(e\) and the natural logarithm describe the order of change, and the imaginary unit \(i\) opens up the world of rotation.

And Euler's formula unites these different mathematical worlds into one.

\[
\boxed{e^{i\pi}+1=0}
\]

**Is nature made of separate laws, or of a single fundamental order that we have yet to discover?**

## Do cells grow 2.718 times as fast?

No. Euler's number does not mean that cells always grow by a factor of 2.718.

**Euler's number \(e\) is not a growth rate in itself; it is a mathematical constant that describes continuous growth in proportion to the current amount.**

### 1. How do cells multiply?

Suppose a single cell divides into two every hour.

<svg viewBox="0 0 360 240" width="100%">
  {#each [0,1,2,3] as level}
    {#each Array.from({length:2**level},(_,i)=>i) as k}
      {#if level>0}
        <path d={`M${30+(Math.floor(k/2)+.5)*300/2**(level-1)} ${25+(level-1)*58+11} L${30+(k+.5)*300/2**level} ${25+level*58-11}`} stroke="#8EA8AE" strokeWidth="1.2"/>
      {/if}
      <circle cx={30+(k+.5)*300/2**level} cy={25+level*58} r="11" fill="#83AD99" fillOpacity=".3" stroke="#548B75" strokeWidth="1.5"/>
      <circle cx={30+(k+.5)*300/2**level} cy={25+level*58} r="3.5" fill="#548B75"/>
    {/each}
    <text x="4" y={29+level*58} fontSize="10" fill="currentColor">{level}h</text>
    <text x="351" y={29+level*58} textAnchor="end" fontSize="11" fill="currentColor">{2**level} cells</text>
  {/each}
</svg>

| Time | Number of cells |
|---:|---:|
| 0 h | 1 |
| 1 h | 2 |
| 2 h | 4 |
| 3 h | 8 |
| 4 h | 16 |
| 5 h | 32 |
| 10 h | 1,024 |

Written as a formula, this is the following.

\[
N(t)=N_0\,2^t
\]

But the same formula can also be written using Euler's number \(e\).

\[
N(t)=N_0e^{(\ln 2)t}
\]

Here \(\ln 2\approx0.693147\).

In other words, using Euler's number \(e\) does not mean the cells necessarily grow by a factor of 2.718.

### 2. When does Euler's number e appear?

If we assume that the instantaneous increase of a cell population is proportional to the current number of cells,

\[
\frac{dN}{dt}=rN
\]

the solution of this differential equation is the following.

\[
\boxed{N(t)=N_0e^{rt}}
\]

- \(N_0\): initial number of cells
- \(N(t)\): number of cells at time \(t\)
- \(r\): relative growth rate
- \(e\): Euler's number
- \(t\): elapsed time

What actually determines how fast the population grows is not \(e\) but **the growth rate \(r\)**.

### 3. Cell counts at different growth rates

{@body const [r,setR]=DIL.useState(Math.log(2))}
{@body const [t,setT]=DIL.useState(5)}
<card gap={3}>
  <caption>100 initial cells · idealized continuous growth model</caption>
  <svg viewBox="0 0 350 230" width="100%">
    {#each [0,.25,.5,.75,1] as k}
      <path d={`M47 ${190-k*165} H330`} stroke="currentColor" opacity=".1"/>
      <text x="41" y={194-k*165} textAnchor="end" fontSize="9" fill="currentColor">{Math.round(k*100*Math.exp(r*t)).toLocaleString()}</text>
    {/each}
    <path d="M47 15 V190 H335" stroke="currentColor" fill="none"/>
    <path d={`M47 190 ${Array.from({length:151},(_,i)=>`L${47+i/150*283} ${190-165*Math.exp(r*t*(i/150-1))}`).join(" ")} L330 190 Z`} fill="#659C87" fillOpacity=".12"/>
    <path d={Array.from({length:151},(_,i)=>`${i===0?"M":"L"}${47+i/150*283} ${190-165*Math.exp(r*t*(i/150-1))}`).join(" ")} stroke="#548B75" strokeWidth="2.8" fill="none"/>
    {#each [0,1,2,3,4,5] as k}
      <text x={47+k/5*283} y="207" textAnchor="middle" fontSize="10" fill="currentColor">{(t*k/5).toFixed(0)}h</text>
    {/each}
    <circle cx="330" cy="25" r="4" fill="#548B75"/>
  </svg>
  <row align="center">
    <label>Growth rate r (per hour)</label>
    <spacer/>
    **{r.toFixed(3)}**
  </row>
  <slider min={0} max={1.5} step={0.01} value={r} onChange={setR}/>
  <row align="center">
    <label>Elapsed time</label>
    <spacer/>
    **{t} h**
  </row>
  <slider min={1} max={10} step={1} value={t} onChange={setT}/>
  <divider/>
  <grid columns={2}>
    <grid-item>
      <caption>Projected number of cells</caption>
      <title size="2xl" color="default" tabularNums={true}>{Math.round(100*Math.exp(r*t)).toLocaleString()} cells</title>
    </grid-item>
    <grid-item>
      <caption>Growth factor per hour</caption>
      <title size="2xl" color="default">×{Math.exp(r).toFixed(3)}</title>
    </grid-item>
  </grid>
  <row wrap="wrap">
    <button variant="outline" size="sm" onClick={()=>setR(Math.log(2))}>Double (×2)</button>
    <button variant="outline" size="sm" onClick={()=>setR(1)}>×e growth</button>
    <button variant="outline" size="sm" onClick={()=>setR(Math.log(3))}>Triple (×3)</button>
  </row>
</card>

| Growth rate \(r\) (per hour) | Factor after 1 hour |
|---:|---:|
| 0.1 | ×1.105 |
| 0.5 | ×1.649 |
| 0.693147… | ×2 |
| 1.0 | ×2.718 |
| 1.098612… | ×3 |
| 2.0 | ×7.389 |

Only when the growth rate is exactly 1 per hour does the population become \(e\) times larger after one hour.

### 4. Why use Euler's number?

The key lies in the derivative of the natural exponential function.

\[
\frac{d}{dt}e^{rt}=re^{rt}
\]

The more cells there are, the more cells are available to divide, and so the total increase grows as well.

<box gap={2}>
  <svg viewBox="0 0 340 165" width="100%">
    {#each [0,1,2] as k}
      {#each Array.from({length:Math.pow(2,k+1)},(_,i)=>i) as j}
        <circle cx={20+k*115+(j%4)*20} cy={35+Math.floor(j/4)*23} r="7" fill="#83AD99" fillOpacity=".45" stroke="#548B75"/>
      {/each}
    {/each}
    <path d="M83 46 H119 M112 40 L119 46 L112 52 M198 46 H234 M227 40 L234 46 L227 52" stroke="currentColor" fill="none" opacity=".6"/>
    <text x="30" y="105" fontSize="13" textAnchor="middle" fill="currentColor">2 cells</text>
    <text x="165" y="105" fontSize="13" textAnchor="middle" fill="currentColor">4 cells</text>
    <text x="280" y="105" fontSize="13" textAnchor="middle" fill="currentColor">8 cells</text>
    <text x="30" y="127" fontSize="11" textAnchor="middle" fill="#548B75">+2</text>
    <text x="165" y="127" fontSize="11" textAnchor="middle" fill="#548B75">+4</text>
    <text x="280" y="127" fontSize="11" textAnchor="middle" fill="#548B75">+8</text>
    <text x="170" y="155" fontSize="12" textAnchor="middle" fill="currentColor">The larger the current amount, the larger the increase</text>
  </svg>
</box>

Euler's number \(e\) appears whenever we express this law of change proportional to itself.

### 5. Cell growth in real nature

Real cells are constrained by nutrients, space, temperature, and so on, so they do not keep growing exponentially forever.

<Chart content={{"chartType":"line","xKey":"t","series":[{"dataKey":"exp","label":"Ideal exponential growth"},{"dataKey":"logistic","label":"Resource-limited growth"}],"data":[{"t":0,"exp":10,"logistic":10},{"t":1,"exp":16,"logistic":16},{"t":2,"exp":27,"logistic":25},{"t":3,"exp":45,"logistic":38},{"t":4,"exp":74,"logistic":54},{"t":5,"exp":122,"logistic":70},{"t":6,"exp":201,"logistic":82},{"t":7,"exp":331,"logistic":91},{"t":8,"exp":546,"logistic":95}]}}/>

The growth of a population with limited resources is often described by a mathematical model called logistic growth. The graph above is an illustrative model, not actual measurements.

---

### The essence of Euler's number

> \(\pi\) is a geometric constant that appears regardless of a circle's size, while Euler's number \(e\) is a mathematical constant that arises in phenomena that change continuously in proportion to the current amount.

| Constant | Core meaning |
|---|---|
| \(\pi\) | The order of space and periodicity |
| \(e\) | The order of continuous change |
| \(\ln\) | The measure of relative change |
| \(i\) | The expression of rotation and phase |

**Euler's number does not mean that nature grows by a factor of 2.718; it is the most fundamental mathematical language for expressing continuous growth and decay in nature.**

## The meaning of the golden ratio

**The golden ratio** is a special mathematical ratio in which the same proportion repeats between the whole and its parts. It is denoted by the Greek letter \(\varphi\) (phi).

\[
\boxed{\varphi=\frac{1+\sqrt{5}}{2}=1.618033988749895\cdots}
\]

If \(\pi\) describes the order of circles and rotation, and Euler's number \(e\) the order of continuous change, the golden ratio \(\varphi\) is the quintessential number describing **the proportion between parts and the whole, and self-similarity**.

### 1. The essence of the golden ratio

Let's divide a line segment into a longer part \(a\) and a shorter part \(b\).

<box border radius="lg" padding={3} gap={3}>
  <svg viewBox="0 0 340 160" width="100%">
    <path d="M20 30 V20 H320 V30" stroke="currentColor" strokeWidth="1.2" fill="none"/>
    <text x="170" y="13" fontSize="14" textAnchor="middle" fill="currentColor">a + b</text>
    <rect x="20" y="46" width="185.41" height="35" rx="2" fill="#568D9E"/>
    <rect x="205.41" y="46" width="114.59" height="35" rx="2" fill="#D3A16A"/>
    <text x="112.7" y="69" fontSize="16" textAnchor="middle" fill="#FFFFFF">a</text>
    <text x="262.7" y="69" fontSize="16" textAnchor="middle" fill="#FFFFFF">b</text>
    <path d="M20 94 V104 H205.41 V94 M205.41 94 V104 H320 V94" stroke="currentColor" fill="none"/>
    <text x="112.7" y="124" textAnchor="middle" fontSize="14" fill="#568D9E">61.803%</text>
    <text x="262.7" y="124" textAnchor="middle" fontSize="14" fill="#C18A50">38.197%</text>
  </svg>
  <math block={true} value="\\frac{a+b}{a}=\\frac{a}{b}=\\varphi"/>
</box>

The golden ratio is the point at which the following two ratios become equal.

- The ratio of the whole length to the longer part
- The ratio of the longer part to the shorter part

In other words, **the proportion found in the whole appears identically in the part**.

### 2. Why does the number 1.618 come out?

If the shorter part has length 1 and the longer part has length \(x\),

\[
\frac{x+1}{x}=\frac{x}{1}
\]

Rearranging,

\[
x^2=x+1
\]

The positive solution of this equation is exactly the golden ratio.

\[
x=\frac{1+\sqrt{5}}{2}
\]

The golden ratio is not some number humans arbitrarily chose because they found it beautiful. It arises inevitably from satisfying a particular proportional condition.

### 3. The golden rectangle and self-similarity

<box border radius="lg" padding={3} gap={2}>
  <svg viewBox="0 0 360 240" width="100%">
    <rect x="18" y="18" width="323.6" height="200" fill="#D2A26C" fillOpacity=".07" stroke="currentColor" strokeWidth="1.5"/>
    <rect x="18" y="18" width="200" height="200" fill="#548FA4" fillOpacity=".14" stroke="currentColor" strokeWidth="1"/>
    <rect x="218" y="18" width="123.6" height="123.6" fill="#D2A26C" fillOpacity=".25" stroke="currentColor"/>
    <rect x="265.2" y="141.6" width="76.4" height="76.4" fill="#548FA4" fillOpacity=".19" stroke="currentColor"/>
    <rect x="218" y="170.8" width="47.2" height="47.2" fill="#D2A26C" fillOpacity=".3" stroke="currentColor"/>
    <rect x="218" y="141.6" width="29.2" height="29.2" fill="#548FA4" fillOpacity=".25" stroke="currentColor"/>
    <rect x="247.2" y="141.6" width="18" height="18" fill="#D2A26C" fillOpacity=".3" stroke="currentColor"/>
    <path d="M18 218 A200 200 0 0 1 218 18 A123.6 123.6 0 0 1 341.6 141.6 A76.4 76.4 0 0 1 265.2 218 A47.2 47.2 0 0 1 218 170.8 A29.2 29.2 0 0 1 247.2 141.6 A18 18 0 0 1 265.2 159.6" fill="none" stroke="#C18447" strokeWidth="2.5"/>
    <text x="118" y="120" fontSize="19" textAnchor="middle" fill="currentColor">1 × 1</text>
    <text x="280" y="78" fontSize="12" textAnchor="middle" fill="currentColor">0.618</text>
  </svg>
  <caption>Repeated subdivision of a golden rectangle and an approximation of its spiral</caption>
</box>

If you remove a square from a rectangle whose sides are in the ratio 1.618:1, the remaining rectangle is also a golden rectangle.

This process can be repeated forever.

\[
\varphi=1+\frac{1}{\varphi}
\]

This property is called self-similarity. The size changes, but the shape and proportions are preserved.

### 4. The Fibonacci sequence and the golden ratio

The golden ratio also appears in the sequence that the 13th-century mathematician Fibonacci introduced to Europe.

\[
1,\;1,\;2,\;3,\;5,\;8,\;13,\;21,\;34,\;55,\cdots
\]

The rule is simple: adding the two previous numbers gives the next one.

Yet when you compute the ratio of consecutive numbers, a remarkable result appears.

<Chart content={{"chartType":"line","xKey":"pair","series":[{"dataKey":"ratio","label":"Ratio of Fibonacci numbers"},{"dataKey":"phi","label":"Golden ratio"}],"data":[{"pair":"2/1","ratio":2,"phi":1.618034},{"pair":"3/2","ratio":1.5,"phi":1.618034},{"pair":"5/3","ratio":1.666667,"phi":1.618034},{"pair":"8/5","ratio":1.6,"phi":1.618034},{"pair":"13/8","ratio":1.625,"phi":1.618034},{"pair":"21/13","ratio":1.615385,"phi":1.618034},{"pair":"34/21","ratio":1.619048,"phi":1.618034},{"pair":"55/34","ratio":1.617647,"phi":1.618034},{"pair":"89/55","ratio":1.618182,"phi":1.618034},{"pair":"144/89","ratio":1.617978,"phi":1.618034}]}}/>

\[
\lim_{n\to\infty}\frac{F_{n+1}}{F_n}=\varphi
\]

The irrational golden ratio emerges from nothing more than repeated addition.

### 5. Why does nature use the golden ratio?

<grid columns={2} gap={3}>
  <grid-item>
    <AsyncImage ref="more-7" query="sunflower seed head spiral phyllotaxis macro botanical photography" aspectRatio="4:3"/>
    **Sunflowers**
    <caption>Spiral arrangement of seeds</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="more-8" query="pine cone spiral pattern top view botanical macro photography" aspectRatio="4:3"/>
    **Pine cones**
    <caption>Spirals running in opposite directions</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="more-9" query="succulent aloe polyphylla spiral plant top view natural photography" aspectRatio="4:3"/>
    **Plant leaves**
    <caption>An arrangement that reduces leaf overlap</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="more-10" query="romanesco broccoli fractal spiral macro photography" aspectRatio="4:3"/>
    **Romanesco**
    <caption>Spirals and self-similar growth</caption>
  </grid-item>
</grid>

In some plants, each new leaf or seed forms at a rotation of about 137.5° from the previous one.

This is called the **golden angle**.

\[
\theta=\frac{360^\circ}{\varphi^2}
\approx137.507764^\circ
\]

{@body const [angle,setAngle]=DIL.useState(137.507764)}
{@body const [count,setCount]=DIL.useState(220)}
<card gap={3}>
  <title size="md">Plant growth and the golden angle: an experiment</title>
  <svg viewBox="0 0 340 340" width="100%">
    {#each Array.from({length:count},(_,i)=>i) as k}
      <circle cx={170+148*Math.sqrt(k/500)*Math.cos(k*angle*Math.PI/180)} cy={170+148*Math.sqrt(k/500)*Math.sin(k*angle*Math.PI/180)} r={2.5+1.4*Math.sqrt(k/500)} fill={k%2===0?"#BD964E":"#8B9C58"} opacity=".9"/>
    {/each}
  </svg>
  <row align="center">
    <label>Rotation angle</label>
    <spacer/>
    <title size="lg" color="default">{angle.toFixed(4)}°</title>
  </row>
  <slider min={120} max={150} step={0.01} value={angle} onChange={setAngle}/>
  <row align="center">
    <label>Number of seeds</label>
    <spacer/>
    **{count}**
  </row>
  <slider min={20} max={500} step={1} value={count} onChange={setCount}/>
  <row wrap="wrap">
    <button size="sm" variant="outline" onClick={()=>setAngle(120)}>120°</button>
    <button size="sm" variant="outline" onClick={()=>setAngle(135)}>135°</button>
    <button size="sm" variant="outline" onClick={()=>setAngle(137.507764)}>Golden angle</button>
    <button size="sm" variant="outline" onClick={()=>setAngle(140)}>140°</button>
  </row>
  <caption>Try changing the angle. At the golden angle, the seeds do not keep bunching up in particular directions but spread out fairly evenly. This is a simplified mathematical model of real plant growth.</caption>
</card>

Plants do not know mathematics. Such arrangements can emerge from the process of plant growth and from physical and biological interactions.

Not every plant follows the golden ratio.

### 6. The golden ratio in art and photography

<grid columns={2} gap={3}>
  <grid-item>
    <AsyncImage ref="more-11" query="Leonardo da Vinci Vitruvian Man original drawing parchment" aspectRatio="4:5" fit="contain"/>
    **The human body and proportion**
    <caption>Renaissance studies of human proportion</caption>
  </grid-item>
  <grid-item>
    <AsyncImage ref="more-12" query="minimalist fine art landscape photography golden ratio composition solitary tree negative space" aspectRatio="4:5"/>
    **Photography and composition**
    <caption>Balancing subject placement and negative space</caption>
  </grid-item>
</grid>

In photography, the golden ratio can be one way to arrange the relationship between the subject and the empty space around it.

<svg viewBox="0 0 360 165" width="100%">
  {#each [0,1] as k}
    <rect x={5+k*180} y="8" width="170" height="113" fill="#829D9B" fillOpacity=".1" stroke="currentColor" opacity=".8"/>
    <path d={`M${5+k*180} 87 H${175+k*180}`} stroke="#829D9B"/>
    <path d={`M${5+k*180+(k===0?170/3:170*.381966)} 8 V121 M${5+k*180+(k===0?170*2/3:170*.618034)} 8 V121 M${5+k*180} ${8+113*(k===0?1/3:.381966)} H${175+k*180} M${5+k*180} ${8+113*(k===0?2/3:.618034)} H${175+k*180}`} stroke="#BC9158" strokeDasharray="4 3" fill="none"/>
    <path d={`M${5+k*180+(k===0?170*2/3:170*.618034)} 58 V88`} stroke="#527D69" strokeWidth="3"/>
    <circle cx={5+k*180+(k===0?170*2/3:170*.618034)} cy="54" r="15" fill="#527D69" fillOpacity=".8"/>
  {/each}
  <text x="90" y="143" fontSize="13" textAnchor="middle" fill="currentColor">Rule of thirds</text>
  <text x="270" y="143" fontSize="13" textAnchor="middle" fill="currentColor">Golden ratio composition</text>
  <text x="90" y="159" fontSize="10" textAnchor="middle" fill="currentColor">33.3% / 66.7%</text>
  <text x="270" y="159" fontSize="10" textAnchor="middle" fill="currentColor">38.2% / 61.8%</text>
</svg>

But the golden ratio does not guarantee beauty. Popular claims that the Parthenon, the Mona Lisa, the human body, the nautilus shell, and so on follow the golden ratio exactly are largely exaggerated.

In art, proportion is a tool of expression, not an absolute law of beauty.

### 7. The golden ratio and Euler's number

Through the logarithmic spiral, the golden ratio is also connected to Euler's number \(e\), the natural logarithm \(\ln\), and \(\pi\).

<box border radius="lg" padding={3}>
  <svg viewBox="0 0 340 280" width="100%">
    {#each [30,60,90,120] as r}
      <circle cx="170" cy="140" r={r} stroke="currentColor" opacity=".08" fill="none"/>
    {/each}
    <path d="M20 140 H320 M170 10 V270" stroke="currentColor" opacity=".15"/>
    <path d={Array.from({length:650},(_,k)=>{const t=-18+k/649*21.2;const r=46*Math.exp(2*Math.log((1+Math.sqrt(5))/2)/Math.PI*t);return `${k===0?"M":"L"}${170+r*Math.cos(t)} ${140-r*Math.sin(t)}`}).join(" ")} stroke="#B98950" strokeWidth="2.5" fill="none"/>
    <circle cx="170" cy="140" r="2.5" fill="currentColor"/>
  </svg>
  <math block={true} value="r(\\theta)=r_0e^{\\frac{2\\ln\\varphi}{\\pi}\\theta}"/>
  <caption textAlign="center">Golden spiral</caption>
</box>

The golden spiral is a special logarithmic spiral whose distance from the center grows by a factor of \(\varphi\) with every 90° turn.

In a single formula, mathematical constants describing growth, rotation, and proportion appear together.

### 8. The golden ratio from a humanistic perspective

Organized by meaning, the numbers covered so far in this seminar are as follows.

| Number | Mathematical meaning | Humanistic interpretation |
|---|---|---|
| \(0\) | Additive identity | Nothingness and existence |
| \(\pi\) | Ratio of circumference to diameter | Space and cycles |
| \(e\) | Continuous exponential change | Growth and change |
| \(\ln\) | Accumulation of relative change | Understanding change |
| \(\varphi\) | Self-similar proportion | Harmony of part and whole |
| \(i\) | Complex numbers and rotation | Imagination and the expansion of dimensions |
| \(\infty\) | The concept of infinity | The limits and possibilities of human understanding |

What is most fascinating about the golden ratio is not the number 1.618 itself but **the fact that the part and the whole share the same relationship**.

> Is nature beautiful because a mathematical order exists within it?
>
> Or do humans feel beauty when they discover order in nature?

The golden ratio is a good starting point for thinking about the connections among mathematics, nature, art, and the human sense of beauty.