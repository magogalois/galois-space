<callout>
  <caption>KEY POINT</caption>
  <title size="xl">FFT는 DFT와 **똑같은 결과**를, 훨씬 **빠르게** 계산합니다.</title>
  <grid columns={2} gap={3}>
    <grid-item>
      <box class="kp">
        <caption>계산 결과</caption>
        <title size="lg">FFT = DFT</title>
        <text>근사가 아니라 수학적으로 완전히 같은 \(X[k]\)를 얻습니다.</text>
      </box>
    </grid-item>
    <grid-item>
      <box class="kp">
        <caption>계산량</caption>
        <title size="lg">\(O(N^2)\) → \(O(N \log N)\)</title>
        <text>N = 1,024이면 약 100배, 16,384이면 1,000배 이상 빠릅니다.</text>
      </box>
    </grid-item>
  </grid>
</callout>

## 함수의 이해

- 직선은 원의 특정 각도에서 원의 특정 점을 지나는 선입니다.
- 원은 직선의 집합입니다.
- 주기성을 가지는 함수는 Sine 함수의 집합으로 표현할 수 있습니다. (물론 모든 함수를 표현할 수 있지만, 많은 Sine 함수의 합으로 표현할 수 있습니다.)

{@body const [deg,setDeg]=DIL.useState(60)}
<card gap={3}>
  <caption>원 위를 도는 점의 높이가 Sine 함수가 됩니다</caption>
  <svg viewBox="0 0 520 220">
    <circle cx="110" cy="110" r="80" fill="none" stroke="currentColor" opacity=".3"/>
    <path d="M20 110 H200 M110 20 V200 M220 110 H510" stroke="currentColor" opacity=".25"/>
    <path d={Array.from({length:121},(_,k)=>`${k?"L":"M"}${220+k*2.4} ${110-80*Math.sin(k*3*Math.PI/180)}`).join(" ")} fill="none" stroke="currentColor" opacity=".25" strokeWidth="1.5"/>
    <path d={Array.from({length:Math.floor(deg/3)+1},(_,k)=>`${k?"L":"M"}${220+k*2.4} ${110-80*Math.sin(k*3*Math.PI/180)}`).join(" ")} fill="none" stroke="#f26d0f" strokeWidth="2.5"/>
    <line x1="110" y1="110" x2={110+80*Math.cos(deg*Math.PI/180)} y2={110-80*Math.sin(deg*Math.PI/180)} stroke="#3b82c4" strokeWidth="2.5"/>
    <line x1={110+80*Math.cos(deg*Math.PI/180)} y1={110-80*Math.sin(deg*Math.PI/180)} x2={220+deg/3*2.4} y2={110-80*Math.sin(deg*Math.PI/180)} stroke="currentColor" strokeDasharray="3 3" opacity=".5"/>
    <circle cx={110+80*Math.cos(deg*Math.PI/180)} cy={110-80*Math.sin(deg*Math.PI/180)} r="5" fill="#3b82c4"/>
    <circle cx={220+deg/3*2.4} cy={110-80*Math.sin(deg*Math.PI/180)} r="5" fill="#f26d0f"/>
    <text x="104" y="214" fontSize="12" fill="currentColor" opacity=".6">원</text>
    <text x="440" y="214" fontSize="12" fill="currentColor" opacity=".6">sin θ</text>
  </svg>
  <row><label>θ = {deg}°</label><spacer/><caption>sin θ = {Math.sin(deg*Math.PI/180).toFixed(3)}</caption></row>
  <slider min={0} max={360} step={3} value={deg} onChange={setDeg}/>
</card>

## Fourier Transform

푸리에 변환(Fourier Transform)은 시간이나 공간에 대한 함수(신호)를 다양한 주파수 성분(사인 및 코사인 함수)의 합으로 분해하여, 주파수 도메인에서 신호의 구성 요소를 분석하는 수학적 원리입니다. 복잡한 파동을 단순한 주기 함수들의 합으로 나타내어 신호 처리, 영상 처리 등에서 주파수 성분별 함량을 분석하는 데 활용됩니다.

$$
X(f) = \int_{-\infty}^{\infty} x(t)\, e^{-j2\pi ft}\, dt
$$

$$
O(N^2)\ \text{time complexity}
$$

<figure-image src="img/fourier-transform.png" caption="시간 영역(Time domain)의 신호는 여러 주파수의 Sine 파의 합이며, 주파수 영역(Frequency domain)에서는 각 성분의 크기로 나타납니다."/>

### 복소평면에서 주파수 성분을 추출하는 방법

푸리에 변환이 신호 속에서 특정 주파수를 찾아내는 원리는 **도는 바늘**과 **균형점**, 두 가지만 알면 그림으로 이해할 수 있습니다. 아래 다섯 단계를 차례로 넘겨 보세요.

<FourierSteps/>

#### 3D로 보기

같은 과정을 3D로 펼치면 더 분명해집니다. 바늘이 **시간축을 따라 앞으로 나아가면서** 돌면, 바늘 끝은 신호 크기만큼 굵어졌다 가늘어지는 **용수철 모양의 나선**을 그립니다. 이 나선을 **시간축 끝에서 들여다본 그림자**가 앞에서 본 2D의 "감은 모양"이고, 그 균형점이 \(X(f)\)입니다. 화면을 드래그해서 돌려 보고, 박자가 맞는 3 Hz와 맞지 않는 2.3 Hz를 비교해 보세요.

<FourierHelix3D/>

식의 각 부분은 그림에서 이렇게 대응됩니다.

| 식의 부분 | 그림에서 |
|---|---|
| \(e^{-j2\pi ft}\) | 1초에 f바퀴 도는 바늘 |
| \(x(t)\, e^{-j2\pi ft}\) | 길이가 신호 크기만큼 변하는 바늘 → 감은 모양 |
| \(\int \cdots \, dt\) (평균) | 감은 모양의 균형점 |
| \(\lvert X(f) \rvert\) | 균형점이 한가운데에서 떨어진 거리 |

$$
X(f) = \int x(t)\, e^{-j2\pi ft}\, dt
$$

{@body const [a1,setA1]=DIL.useState(1)}
{@body const [a3,setA3]=DIL.useState(0.5)}
{@body const [a5,setA5]=DIL.useState(0.3)}
<card gap={3}>
  <caption>직접 해 보기 · 세 개의 Sine 파를 더하면</caption>
  <grid columns={2} gap={4}>
    <grid-item>
      <caption>시간 영역 x(t)</caption>
      <svg viewBox="0 0 300 160">
        <path d="M0 80 H300" stroke="currentColor" opacity=".2"/>
        <path d={Array.from({length:151},(_,k)=>{const t=k/150*2*Math.PI*2;const y=a1*Math.sin(t)+a3*Math.sin(3*t)+a5*Math.sin(5*t);return `${k?"L":"M"}${k*2} ${80-y*34}`}).join(" ")} fill="none" stroke="#e5484d" strokeWidth="2.2"/>
      </svg>
    </grid-item>
    <grid-item>
      <caption>주파수 영역 |X(f)|</caption>
      <svg viewBox="0 0 300 160">
        <path d="M20 140 H290" stroke="currentColor" opacity=".35"/>
        {#each [[1,a1],[3,a3],[5,a5]] as [f,a]}
          <line x1={20+f*45} y1="140" x2={20+f*45} y2={140-a*110} stroke="#3b82c4" strokeWidth="6" strokeLinecap="round"/>
          <text x={20+f*45} y="156" fontSize="11" textAnchor="middle" fill="currentColor" opacity=".7">{f}f₀</text>
        {/each}
      </svg>
    </grid-item>
  </grid>
  <row><label>1f₀ 크기 {a1.toFixed(2)}</label></row>
  <slider min={0} max={1} step={0.05} value={a1} onChange={setA1}/>
  <row><label>3f₀ 크기 {a3.toFixed(2)}</label></row>
  <slider min={0} max={1} step={0.05} value={a3} onChange={setA3}/>
  <row><label>5f₀ 크기 {a5.toFixed(2)}</label></row>
  <slider min={0} max={1} step={0.05} value={a5} onChange={setA5}/>
  <caption>왼쪽의 복잡한 파형도 오른쪽처럼 몇 개의 주파수 성분으로 분해하면 단순하게 설명됩니다.</caption>
</card>

## DFT (Discrete Fourier Transform)

DFT는 Fourier Transform을 이산적으로 계산하는 방법입니다.

$$
X[k] = \sum_{n=0}^{N-1} x[n]\, e^{-j2\pi kn/N}
$$

**\(X[k]\) 를 출력하기 위해서는 모든 점의 값을 계산해야 합니다.**

$$
\text{알고리즘 복잡도: } O(N^2)
$$

## FFT (Fast Fourier Transform)

- FFT는 Fourier Transform을 빠르게 계산하는 알고리즘입니다. (DFT의 계산 복잡도를 줄이기 위해 사용되는 알고리즘입니다.)
- **DFT와 FFT의 결과는 완전히 일치합니다.**

### Even / Odd index decomposition

$$
X[k] = \sum_{m=0}^{\frac{N}{2}-1} x[2m]\; e^{-j \frac{2\pi}{N} k (2m)} + \sum_{m=0}^{\frac{N}{2}-1} x[2m+1]\; e^{-j \frac{2\pi}{N} k (2m+1)}
$$

$$
\text{알고리즘 복잡도: } O(N \log N)
$$

### Exponential simplification

짝수항:

$$
E[k] = e^{-j \frac{2\pi}{N} k (2m)} = e^{-j \frac{2\pi}{N/2} k m}
$$

홀수항:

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

\(X[k + \tfrac{N}{2}]\) 는 다시 계산할 필요 없이 \(X[k]\) 의 계산 결과를 사용하면 됩니다. 바뀌는 부분은 \(W_N^k\) 의 부호뿐입니다.

여기서,

$$
W_N^k = e^{-j \frac{2\pi}{N} k}
$$

$$
W_N^{k + \frac{N}{2}} = e^{-j \frac{2\pi}{N} (k + \frac{N}{2})} = e^{-j \frac{2\pi}{N} k}\, e^{-j \frac{2\pi}{N} \frac{N}{2}} = e^{-j \frac{2\pi}{N} k}\, e^{-j \pi} = -e^{-j \frac{2\pi}{N} k}
$$

아래 애니메이션은 \(N=8\) FFT가 3단계의 버터플라이로 계산되는 과정을 보여 줍니다. 각 버터플라이는 두 입력 \(E\), \(O\)를 받아 \(E + W_N^k O\) (위)와 \(E - W_N^k O\) (아래)를 동시에 만들어 냅니다.

<FFTButterfly/>

FFT는 위에서 보이는 것처럼 재귀적으로 계산됩니다. (재귀적으로 계산되기 때문에 계산 복잡도를 줄일 수 있습니다.)

- 예를 들어, \(N=8\) 인 경우, 총 3단계의 재귀 계산이 필요합니다.
  - 1단계: \(N/2=4\) 개의 점을 계산
  - 2단계: \(N/4=2\) 개의 점을 계산
  - 3단계: 1 개의 점을 계산

이렇게 계산하면 총 3단계의 재귀 계산이 필요합니다.

$$
\text{알고리즘 복잡도: } O(N \log N)
$$

### DFT와 FFT의 계산량 비교

| N | DFT \(N^2\) | FFT \(N \log_2 N\) | 차이 |
|---:|---:|---:|---:|
| 8 | 64 | 24 | 2.7배 |
| 1,024 | 1,048,576 | 10,240 | 102배 |
| 16,384 | 268,435,456 | 229,376 | 1,170배 |
| 65,536 | 4,294,967,296 | 1,048,576 | 4,096배 |

<Chart content={{"chartType":"line","xKey":"n","series":[{"dataKey":"dft","label":"DFT  N²"},{"dataKey":"fft","label":"FFT  N log₂N"}],"data":[{"n":"8","dft":64,"fft":24},{"n":"16","dft":256,"fft":64},{"n":"32","dft":1024,"fft":160},{"n":"64","dft":4096,"fft":384},{"n":"128","dft":16384,"fft":896},{"n":"256","dft":65536,"fft":2048}]}}/>

16kHz로 녹음한 음성 1초는 16,000개의 샘플입니다. 이 정도 길이만 되어도 FFT는 DFT보다 천 배 이상 빠르기 때문에, 음성 인식이나 스펙트로그램처럼 신호를 실시간으로 분석하는 작업이 가능해집니다.
