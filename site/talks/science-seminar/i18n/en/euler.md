Euler's formula ties together the natural constant e, imaginary numbers, and trigonometric functions in a single equation. Far more than a mathematical curiosity, it has become a key foundation for understanding motion in nature, light, sound, quantum mechanics, and modern artificial intelligence.

## 1. Can Mathematics Be Beautiful?

<row align="center" gap={4}>
  <AsyncImage ref="euler-1" query="Leonhard Euler portrait Jakob Emanuel Handmann 1753 painting" aspectRatio="3:4" maxWidth="34%"/>
  <box flex={1}>
    **<Entity value="Leonhard Euler" category="people" disambig="Leonhard Euler Swiss mathematician"/>**

    1707–1783

    Swiss mathematician and physicist. He contributed to countless areas of modern mathematics, including analysis, number theory, geometry, and mechanics.

    In *Introductio in analysin infinitorum* (Introduction to the Analysis of the Infinite), published in 1748, he gave a systematic treatment of the relationship between exponential and trigonometric functions.
  </box>
</row>

**A Question for the Audience**

> Is mathematics a tool for describing the world? Or is the world itself built on mathematical order?

## 2. The Birth of Euler's Formula

<LearningViz type_id="EULER_FORMULA">e^{i\theta}=\cos(\theta)+i\sin(\theta)</LearningViz>

Several distinct mathematical concepts appear in this formula.

| Symbol | Meaning | Intuition |
|---|---|---|
| \(e\) | Natural constant | Growth and continuous change |
| \(i\) | Imaginary unit | Rotation in the complex plane |
| \(\theta\) | Angle | How far it has rotated |
| \(\cos\theta\) | Cosine | Horizontal coordinate |
| \(\sin\theta\) | Sine | Vertical coordinate |

If an exponential function with a real exponent describes growth and decay, an exponential function with a purely imaginary exponent describes rotation in the complex plane.

## 3. From the World of the Line to the World of the Plane

The real numbers we use every day can be laid out on a single line. The introduction of imaginary numbers, however, expanded the world of numbers into a two-dimensional plane.

<box gap={3}>
  <svg viewBox="0 0 340 105" width="100%">
    <text x="170" y="17" textAnchor="middle" fontSize="13" fill="currentColor">Real numbers · 1D</text>
    <path d="M20 56 H320 L312 51 M320 56 L312 61" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    {#each [-3,-2,-1,0,1,2,3] as v}
      <path d={`M${170+v*43} 50 v12`} stroke="currentColor"/>
      <text x={170+v*43} y="80" textAnchor="middle" fontSize="12" fill="currentColor">{v}</text>
    {/each}
  </svg>
  <row justify="center">
    <icon name="arrow-down" color="secondary" size="xl"/>
    **Introducing imaginary numbers**
  </row>
  <svg viewBox="0 0 340 245" width="100%">
    <text x="170" y="17" textAnchor="middle" fontSize="13" fill="currentColor">Complex numbers · 2D</text>
    {#each [-2,-1,0,1,2] as v}
      <path d={`M${170+v*42} 35 V220 M65 ${128+v*42} H275`} stroke="currentColor" opacity=".1"/>
    {/each}
    <path d="M40 128 H302 M170 225 V30" stroke="currentColor" strokeWidth="1.5"/>
    <text x="300" y="118" fontSize="12" fill="currentColor">Re</text>
    <text x="180" y="38" fontSize="12" fill="currentColor">Im</text>
    <path d="M170 128 L254 44" stroke="#C47D50" strokeWidth="3"/>
    <path d="M245 47 L254 44 L251 54" fill="none" stroke="#C47D50" strokeWidth="2"/>
    <path d="M254 44 V128 M170 44 H254" stroke="#789DAA" strokeDasharray="4 4" fill="none"/>
    <circle cx="254" cy="44" r="4" fill="#C47D50"/>
    <text x="262" y="45" fontSize="15" fill="#C47D50">2+2i</text>
    <text x="254" y="145" fontSize="12" fill="currentColor">2</text>
    <text x="150" y="49" fontSize="12" fill="currentColor">2i</text>
    <text x="155" y="145" fontSize="12" fill="currentColor">0</text>
  </svg>
</box>

\[
z=a+bi
\]

Imaginary numbers were born of mathematical imagination, yet they are remarkably useful for describing real natural phenomena.

**A humanistic perspective:** When a problem cannot be solved within the world as we know it, we can sometimes expand the very dimensions through which we see that world.

## 4. When Rotation Becomes a Wave

{@body const [angle,setAngle]=DIL.useState(120)}
{@body const rad=angle*Math.PI/180}
<card gap={3}>
  <svg viewBox="0 0 360 245" width="100%">
    <circle cx="77" cy="111" r="54" fill="#719EAE" fillOpacity=".06" stroke="#719EAE" strokeWidth="1.5"/>
    <path d="M12 111 H143 M77 45 V177" stroke="currentColor" opacity=".5"/>
    <path d={`M77 111 L${77+54*Math.cos(rad)} ${111-54*Math.sin(rad)}`} stroke="#C47D50" strokeWidth="2.5"/>
    <path d={`M${77+54*Math.cos(rad)} ${111-54*Math.sin(rad)} H${154+angle/360*188}`} stroke="#C47D50" strokeDasharray="4 4" fill="none" opacity=".7"/>
    <circle cx={77+54*Math.cos(rad)} cy={111-54*Math.sin(rad)} r="4" fill="#C47D50"/>
    <path d="M150 111 H347 M154 47 V175" stroke="currentColor" opacity=".4"/>
    <path d={Array.from({length:181},(_,i)=>`${i===0?"M":"L"}${154+i/180*188} ${111-54*Math.sin(i/180*2*Math.PI)}`).join(" ")} stroke="#548FA4" strokeWidth="2.5" fill="none"/>
    <circle cx={154+angle/360*188} cy={111-54*Math.sin(rad)} r="4.5" fill="#C47D50"/>
    {#each [0,90,180,270,360] as a}
      <text x={154+a/360*188} y="188" textAnchor="middle" fontSize="9" fill="currentColor">{a}°</text>
    {/each}
    <text x="77" y="209" textAnchor="middle" fontSize="12" fill="currentColor">Rotation on a circle</text>
    <text x="248" y="209" textAnchor="middle" fontSize="12" fill="currentColor">Sine wave</text>
  </svg>
  <row align="center">
    <label>Rotation angle</label>
    <spacer/>
    <title size="lg" color="default">{angle}°</title>
  </row>
  <slider min={0} max={360} step={1} value={angle} onChange={setAngle} marks={[{"value":0,"label":"0°"},{"value":180,"label":"180°"},{"value":360,"label":"360°"}]}/>
  <grid columns={2}>
    <grid-item>
      <caption>Real part · cos θ</caption>
      <title color="default" size="xl">{Math.cos(rad).toFixed(3)}</title>
    </grid-item>
    <grid-item>
      <caption>Imaginary part · sin θ</caption>
      <title color="default" size="xl">{Math.sin(rad).toFixed(3)}</title>
    </grid-item>
  </grid>
  <math block={true} value={`e^{i${angle}\\pi/180}=${Math.cos(rad).toFixed(3)}${Math.sin(rad)>=0?"+":"-"}${Math.abs(Math.sin(rad)).toFixed(3)}i`}/>
</card>

If you record a rotation around a circle over time, a wave appears. For a point rotating at a constant angular velocity, its horizontal coordinate traces a cosine wave and its vertical coordinate traces a sine wave.

Circles and waves look like entirely different phenomena, but mathematically they are the same motion viewed from different perspectives.

---

## 5. The Most Beautiful Equation in the World

Set the rotation angle in Euler's formula to \(\pi\), that is, 180 degrees, and you get Euler's identity.

<box border radius="lg" padding={5} gap={4}>
  <math block={true} value="e^{i\\pi}+1=0"/>
  <divider/>
  <grid columns={5} gap={1}>
    {#each [{s:"e",d:"Change"},{s:"i",d:"Rotation"},{s:"π",d:"Circle"},{s:"1",d:"Unity"},{s:"0",d:"Nothing"}] as item}
      <grid-item>
        <box align="center" gap={2}>
          <title size="2xl" color="default">{item.s}</title>
          <caption>{item.d}</caption>
        </box>
      </grid-item>
    {/each}
  </grid>
</box>

<svg viewBox="0 0 340 225" width="100%">
  <circle cx="170" cy="112" r="79" fill="#7299A9" fillOpacity=".06" stroke="#7299A9" strokeWidth="1.5"/>
  <path d="M35 112 H305 M170 15 V210" stroke="currentColor" strokeWidth="1.2"/>
  <path d="M249 112 A79 79 0 0 0 91 112" fill="none" stroke="#C47D50" strokeWidth="3"/>
  <path d="M85 102 L91 112 L97 102" fill="none" stroke="#C47D50" strokeWidth="2"/>
  <circle cx="249" cy="112" r="5" fill="#548FA4"/>
  <circle cx="91" cy="112" r="5" fill="#C47D50"/>
  <text x="249" y="135" textAnchor="middle" fontSize="15" fill="currentColor">1</text>
  <text x="91" y="135" textAnchor="middle" fontSize="15" fill="currentColor">−1</text>
  <text x="180" y="29" fontSize="13" fill="currentColor">i</text>
  <text x="170" y="93" textAnchor="middle" fontSize="15" fill="#C47D50">180° = π</text>
  <text x="170" y="221" textAnchor="middle" fontSize="14" fill="currentColor">eⁱᵖⁱ = −1</text>
</svg>

Five fundamental mathematical constants, the natural constant, the imaginary unit, pi, 1, and 0, meet in a single equation.

**A Question for the Audience**

> Numbers that humans studied in entirely different eras are connected by a single formula. Is that just a coincidence?

## 6. Euler's Formula and the Natural World

<row align="center">
  <AsyncImage ref="euler-2" query="concentric ripples on still water fine art photography minimalist" aspectRatio="4:3" maxWidth="36%"/>
  <box flex={1}>
    **Ripples and Waves**

    The oscillation, phase, and periodic motion of ripples can be expressed with complex exponential functions.
  </box>
</row>
<divider/>
<row align="center">
  <AsyncImage ref="euler-3" query="scientific illustration electromagnetic wave electric magnetic fields perpendicular sinusoidal" aspectRatio="4:3" maxWidth="36%"/>
  <box flex={1}>
    **Light and Electromagnetic Waves**

    It is used to analyze the oscillations of electric and magnetic fields and to calculate how electromagnetic waves propagate.
  </box>
</row>
<divider/>
<row align="center">
  <AsyncImage ref="euler-4" query="quantum mechanics electron orbital probability density scientific visualization" aspectRatio="4:3" maxWidth="36%"/>
  <box flex={1}>
    **Quantum Mechanics**

    Wave functions, written as complex numbers, explain the phase of quantum states and interference phenomena.
  </box>
</row>
<divider/>
<row align="center">
  <AsyncImage ref="euler-5" query="violin strings vibration acoustic musical instrument artistic closeup photography" aspectRatio="4:3" maxWidth="36%"/>
  <box flex={1}>
    **Music and the Human Voice**

    It allows complex sounds to be broken down into waves of many different frequencies.
  </box>
</row>

## 7. Euler's Formula and the Human Voice

The human voice contains a rich mix of frequency components, including the fundamental frequency, harmonics, and resonances.

Euler's formula is the mathematical foundation of the Fourier transform, which is used to analyze such complex speech signals.

{@body const [h2,setH2]=DIL.useState(true)}
{@body const [h3,setH3]=DIL.useState(true)}
{@body const wave=(fn,y,amp)=>Array.from({length:301},(_,k)=>`${k===0?"M":"L"}${24+k} ${y-amp*fn(k/300*4*Math.PI)}`).join(" ")}
<card gap={3}>
  <svg viewBox="0 0 350 310" width="100%">
    {#each [{y:40,n:"Fundamental · f",c:"#548FA4",f:1,a:1},{y:110,n:"2nd harmonic · 2f",c:"#C47D50",f:2,a:h2?.5:0},{y:180,n:"3rd harmonic · 3f",c:"#759F83",f:3,a:h3?.3:0}] as w}
      <text x="24" y={w.y-25} fontSize="11" fill="currentColor">{w.n}</text>
      <path d={`M24 ${w.y} H324`} stroke="currentColor" opacity=".15"/>
      <path d={wave(t=>w.a*Math.sin(w.f*t),w.y,21)} fill="none" stroke={w.c} strokeWidth="2"/>
    {/each}
    <path d="M24 217 H324" stroke="currentColor" strokeDasharray="4 4" opacity=".25"/>
    <text x="24" y="239" fontSize="12" fontWeight="bold" fill="currentColor">Combined complex wave</text>
    <path d="M24 273 H324" stroke="currentColor" opacity=".15"/>
    <path d={wave(t=>Math.sin(t)+(h2?.5*Math.sin(2*t):0)+(h3?.3*Math.sin(3*t):0),273,20)} fill="none" stroke="#548FA4" strokeWidth="2.5"/>
  </svg>
  <checkbox checked={h2} onChange={setH2}>Include 2nd harmonic</checkbox>
  <checkbox checked={h3} onChange={setH3}>Include 3rd harmonic</checkbox>
  <caption>A simplified model showing how the combination of harmonics changes the shape of the waveform.</caption>
</card>

The Fourier transform is written as follows.

\[
X(f)=\int_{-\infty}^{\infty}
x(t)e^{-i2\pi ft}\,dt
\]

With it, we can analyze the frequency components of a speech signal.

<AsyncImage ref="euler-6" query="human speech waveform and wideband spectrogram phonetics scientific visualization time frequency" aspectRatio="16:9"/>

This kind of frequency analysis underpins technologies such as speech recognition, speech synthesis, speaker recognition, and emotion recognition.

---

## 8. Euler's Formula and Modern Artificial Intelligence

### Transformers and RoPE

Rotary Position Embedding (RoPE), used in modern language models, encodes the position of each token by rotating vectors.

\[
z_m=(x_1+ix_2)e^{im\theta}
\]

<svg viewBox="0 0 360 160" width="100%">
  {#each [0,1,2,3] as k}
    <g transform={`translate(${48+k*88} 69)`}>
      <circle r="31" fill="#7299A9" fillOpacity=".05" stroke="#7299A9"/>
      <path d="M-36 0 H36 M0 -36 V36" stroke="currentColor" opacity=".25"/>
      <path d={`M0 0 L${29*Math.cos(k*Math.PI/4)} ${-29*Math.sin(k*Math.PI/4)}`} stroke="#C47D50" strokeWidth="3"/>
      <circle cx={29*Math.cos(k*Math.PI/4)} cy={-29*Math.sin(k*Math.PI/4)} r="3" fill="#C47D50"/>
      <text y="52" textAnchor="middle" fontSize="12" fill="currentColor">{["I","really","love","music"][k]}</text>
      <text y="69" textAnchor="middle" fontSize="10" fill="currentColor">m = {k}</text>
    </g>
  {/each}
</svg>
<caption>A simplified diagram of RoPE, which rotates vectors according to their position</caption>

By using the rotation principle of Euler's formula, relative position information can be built into the dot product between vectors.

An 18th-century mathematical discovery thus connects all the way to the language-processing technology of 21st-century artificial intelligence.

## 9. A Mathematical Proof of Euler's Formula (Appendix)

The Taylor series of the exponential function is as follows.

\[
e^x=1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\cdots
\]

Substituting \(x=i\theta\) gives

\[
e^{i\theta}
=1+i\theta-\frac{\theta^2}{2!}
-i\frac{\theta^3}{3!}
+\frac{\theta^4}{4!}+\cdots
\]

Now separate the real and imaginary parts.

\[
\begin{aligned}
e^{i\theta}
=&\left(1-\frac{\theta^2}{2!}
+\frac{\theta^4}{4!}-\cdots\right)\\
&+i\left(\theta-\frac{\theta^3}{3!}
+\frac{\theta^5}{5!}-\cdots\right)
\end{aligned}
\]

Since these are the Taylor series of the cosine and sine functions, respectively,

\[
\boxed{e^{i\theta}=\cos\theta+i\sin\theta}
\]

holds.

---

## 10. The Humanistic Meaning of Euler's Formula

<AsyncImage ref="euler-7" query="minimalist fine art photograph concentric water ripples reflecting night sky subtle abstract nature" aspectRatio="16:9"/>

Euler's formula invites us to reflect on three humanistic ideas.

**Unity**

Phenomena that seem entirely different can be connected by a single underlying principle.

**Imagination**

An abstract concept like the imaginary number can, surprisingly, describe the real world even more precisely.

**Beauty**

That a complex world can be captured in a single, concise equation makes us ask what mathematical beauty really is.

## Closing Thoughts

> Euler did not study this formula in order to build artificial intelligence.
>
> He simply wanted to understand the world of mathematics.
>
> Yet centuries later, his discovery is being used to analyze the human voice and to build artificial intelligence.
>
> So what is the value of pursuing knowledge that seems to have no immediate use?
