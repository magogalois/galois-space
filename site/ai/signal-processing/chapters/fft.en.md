<callout>
  <caption>KEY POINT</caption>
  <title size="xl">The FFT computes **exactly the same result** as the DFT, only much **faster**.</title>
  <grid columns={2} gap={3}>
    <grid-item>
      <box class="kp">
        <caption>Result</caption>
        <title size="lg">FFT = DFT</title>
        <text>Not an approximation: you get mathematically identical \(X[k]\).</text>
      </box>
    </grid-item>
    <grid-item>
      <box class="kp">
        <caption>Computational cost</caption>
        <title size="lg">\(O(N^2)\) → \(O(N \log N)\)</title>
        <text>For N = 1,024 it is about 100× faster; for 16,384, more than 1,000× faster.</text>
      </box>
    </grid-item>
  </grid>
</callout>

## Understanding Functions

- A line is drawn through a specific point on a circle at a specific angle of the circle.
- A circle is a collection of lines.
- A periodic function can be expressed as a set of sine functions. (Indeed, any function can be represented this way, as a sum of many sine functions.)

{@body const [deg,setDeg]=DIL.useState(60)}
<card gap={3}>
  <caption>The height of a point moving around a circle traces a sine function</caption>
  <svg viewBox="0 0 520 220">
    <circle cx="110" cy="110" r="80" fill="none" stroke="currentColor" opacity=".3"/>
    <path d="M20 110 H200 M110 20 V200 M220 110 H510" stroke="currentColor" opacity=".25"/>
    <path d={Array.from({length:121},(_,k)=>`${k?"L":"M"}${220+k*2.4} ${110-80*Math.sin(k*3*Math.PI/180)}`).join(" ")} fill="none" stroke="currentColor" opacity=".25" strokeWidth="1.5"/>
    <path d={Array.from({length:Math.floor(deg/3)+1},(_,k)=>`${k?"L":"M"}${220+k*2.4} ${110-80*Math.sin(k*3*Math.PI/180)}`).join(" ")} fill="none" stroke="#f26d0f" strokeWidth="2.5"/>
    <line x1="110" y1="110" x2={110+80*Math.cos(deg*Math.PI/180)} y2={110-80*Math.sin(deg*Math.PI/180)} stroke="#3b82c4" strokeWidth="2.5"/>
    <line x1={110+80*Math.cos(deg*Math.PI/180)} y1={110-80*Math.sin(deg*Math.PI/180)} x2={220+deg/3*2.4} y2={110-80*Math.sin(deg*Math.PI/180)} stroke="currentColor" strokeDasharray="3 3" opacity=".5"/>
    <circle cx={110+80*Math.cos(deg*Math.PI/180)} cy={110-80*Math.sin(deg*Math.PI/180)} r="5" fill="#3b82c4"/>
    <circle cx={220+deg/3*2.4} cy={110-80*Math.sin(deg*Math.PI/180)} r="5" fill="#f26d0f"/>
    <text x="104" y="214" fontSize="12" fill="currentColor" opacity=".6">circle</text>
    <text x="440" y="214" fontSize="12" fill="currentColor" opacity=".6">sin θ</text>
  </svg>
  <row><label>θ = {deg}°</label><spacer/><caption>sin θ = {Math.sin(deg*Math.PI/180).toFixed(3)}</caption></row>
  <slider min={0} max={360} step={3} value={deg} onChange={setDeg}/>
</card>

## Fourier Transform

The Fourier Transform is a mathematical principle that decomposes a function (signal) of time or space into a sum of frequency components (sine and cosine functions), so that the signal's constituents can be analyzed in the frequency domain. By representing a complex wave as a sum of simple periodic functions, it is used in signal processing, image processing, and other fields to analyze how much of each frequency component a signal contains.

$$
X(f) = \int_{-\infty}^{\infty} x(t)\, e^{-j2\pi ft}\, dt
$$

$$
O(N^2)\ \text{time complexity}
$$

<figure-image src="img/fourier-transform.png" caption="A signal in the time domain is a sum of sine waves at several frequencies; in the frequency domain, it appears as the magnitude of each component."/>

### Extracting Frequency Components in the Complex Plane

How the Fourier transform finds a particular frequency inside a signal can be understood as a picture with just two ideas: a **spinning needle** and a **balance point**. Step through the five stages below.

<FourierSteps/>

#### Seeing it in 3D

Spreading the same process out in 3D makes it even clearer. As the needle turns while **moving forward along the time axis**, its tip traces a **spring-like helix** that bulges and narrows with the signal. The **shadow of that helix, seen from the end of the time axis,** is the 2D "wound shape" from the steps above, and its balance point is \(X(f)\). Drag the scene to rotate it, and compare 3 Hz (in step) with 2.3 Hz (out of step).

<FourierHelix3D/>

Each part of the formula corresponds to the picture like this.

| Part of the formula | In the picture |
|---|---|
| \(e^{-j2\pi ft}\) | A needle turning f times per second |
| \(x(t)\, e^{-j2\pi ft}\) | A needle whose length follows the signal → the wound shape |
| \(\int \cdots \, dt\) (average) | The balance point of the wound shape |
| \(\lvert X(f) \rvert\) | How far the balance point is from the middle |

$$
X(f) = \int x(t)\, e^{-j2\pi ft}\, dt
$$

{@body const [a1,setA1]=DIL.useState(1)}
{@body const [a3,setA3]=DIL.useState(0.5)}
{@body const [a5,setA5]=DIL.useState(0.3)}
<card gap={3}>
  <caption>Try it yourself · Adding three sine waves</caption>
  <grid columns={2} gap={4}>
    <grid-item>
      <caption>Time domain x(t)</caption>
      <svg viewBox="0 0 300 160">
        <path d="M0 80 H300" stroke="currentColor" opacity=".2"/>
        <path d={Array.from({length:151},(_,k)=>{const t=k/150*2*Math.PI*2;const y=a1*Math.sin(t)+a3*Math.sin(3*t)+a5*Math.sin(5*t);return `${k?"L":"M"}${k*2} ${80-y*34}`}).join(" ")} fill="none" stroke="#e5484d" strokeWidth="2.2"/>
      </svg>
    </grid-item>
    <grid-item>
      <caption>Frequency domain |X(f)|</caption>
      <svg viewBox="0 0 300 160">
        <path d="M20 140 H290" stroke="currentColor" opacity=".35"/>
        {#each [[1,a1],[3,a3],[5,a5]] as [f,a]}
          <line x1={20+f*45} y1="140" x2={20+f*45} y2={140-a*110} stroke="#3b82c4" strokeWidth="6" strokeLinecap="round"/>
          <text x={20+f*45} y="156" fontSize="11" textAnchor="middle" fill="currentColor" opacity=".7">{f}f₀</text>
        {/each}
      </svg>
    </grid-item>
  </grid>
  <row><label>1f₀ amplitude {a1.toFixed(2)}</label></row>
  <slider min={0} max={1} step={0.05} value={a1} onChange={setA1}/>
  <row><label>3f₀ amplitude {a3.toFixed(2)}</label></row>
  <slider min={0} max={1} step={0.05} value={a3} onChange={setA3}/>
  <row><label>5f₀ amplitude {a5.toFixed(2)}</label></row>
  <slider min={0} max={1} step={0.05} value={a5} onChange={setA5}/>
  <caption>Even the complex waveform on the left becomes simple to describe once it is decomposed into a few frequency components, as on the right.</caption>
</card>

## DFT (Discrete Fourier Transform)

The DFT is a method for computing the Fourier Transform discretely.

$$
X[k] = \sum_{n=0}^{N-1} x[n]\, e^{-j2\pi kn/N}
$$

**To output \(X[k]\), the values at all points must be computed.**

$$
\text{Algorithm complexity: } O(N^2)
$$

## FFT (Fast Fourier Transform)

- The FFT is an algorithm for computing the Fourier Transform quickly. (It is used to reduce the computational complexity of the DFT.)
- **The results of the DFT and the FFT are exactly identical.**

### Even / Odd index decomposition

$$
X[k] = \sum_{m=0}^{\frac{N}{2}-1} x[2m]\; e^{-j \frac{2\pi}{N} k (2m)} + \sum_{m=0}^{\frac{N}{2}-1} x[2m+1]\; e^{-j \frac{2\pi}{N} k (2m+1)}
$$

$$
\text{Algorithm complexity: } O(N \log N)
$$

### Exponential simplification

Even terms:

$$
E[k] = e^{-j \frac{2\pi}{N} k (2m)} = e^{-j \frac{2\pi}{N/2} k m}
$$

Odd terms:

$$
O[k] = e^{-j \frac{2\pi}{N} k (2m+1)} = e^{-j \frac{2\pi}{N/2} k m}\, e^{-j \frac{2\pi}{N} k}
$$

### Recursive decomposition

$$
X[k] = E[k] + W_N^k\, O[k]
$$

$$
X\!\left[k + \tfrac{N}{2}\right] = E[k] - W_N^k\, O[k]
$$

\(X[k + \tfrac{N}{2}]\) does not need to be computed again; you can simply reuse the result computed for \(X[k]\). The only thing that changes is the sign of \(W_N^k\).

Here,

$$
W_N^k = e^{-j \frac{2\pi}{N} k}
$$

$$
W_N^{k + \frac{N}{2}} = e^{-j \frac{2\pi}{N} (k + \frac{N}{2})} = e^{-j \frac{2\pi}{N} k}\, e^{-j \frac{2\pi}{N} \frac{N}{2}} = e^{-j \frac{2\pi}{N} k}\, e^{-j \pi} = -e^{-j \frac{2\pi}{N} k}
$$

The animation below shows how an \(N=8\) FFT is computed in 3 stages of butterflies. Each butterfly takes two inputs \(E\) and \(O\) and produces \(E + W_N^k O\) (top) and \(E - W_N^k O\) (bottom) at the same time.

<FFTButterfly/>

As shown above, the FFT is computed recursively. (Because it is computed recursively, the computational complexity can be reduced.)

- For example, when \(N=8\), a total of 3 stages of recursive computation are needed.
  - Stage 1: compute \(N/2=4\) points
  - Stage 2: compute \(N/4=2\) points
  - Stage 3: compute 1 point

Computed this way, a total of 3 stages of recursive computation are needed.

$$
\text{Algorithm complexity: } O(N \log N)
$$

### Comparing the Computational Cost of DFT and FFT

| N | DFT \(N^2\) | FFT \(N \log_2 N\) | Speedup |
|---:|---:|---:|---:|
| 8 | 64 | 24 | 2.7× |
| 1,024 | 1,048,576 | 10,240 | 102× |
| 16,384 | 268,435,456 | 229,376 | 1,170× |
| 65,536 | 4,294,967,296 | 1,048,576 | 4,096× |

<Chart content={{"chartType":"line","xKey":"n","series":[{"dataKey":"dft","label":"DFT  N²"},{"dataKey":"fft","label":"FFT  N log₂N"}],"data":[{"n":"8","dft":64,"fft":24},{"n":"16","dft":256,"fft":64},{"n":"32","dft":1024,"fft":160},{"n":"64","dft":4096,"fft":384},{"n":"128","dft":16384,"fft":896},{"n":"256","dft":65536,"fft":2048}]}}/>

One second of speech recorded at 16 kHz is 16,000 samples. Even at this length, the FFT is more than a thousand times faster than the DFT, which makes real-time signal analysis such as speech recognition and spectrograms possible.
