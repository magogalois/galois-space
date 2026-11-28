<callout>
  <caption>KEY POINT</caption>
  <title size="xl">요즘 음성 AI는 MFCC 대신 **Fbank80**을 입력으로 쓰고, 그 뒤는 **신경망**(Conformer)이 배웁니다.</title>
  <grid columns={3} gap={3}>
    <grid-item>
      <box class="kp">
        <caption>입력 특징</caption>
        <title size="lg">Fbank80</title>
        <text>25 ms 창 · 10 ms 이동 · 80개 Mel 필터의 log 에너지</text>
      </box>
    </grid-item>
    <grid-item>
      <box class="kp">
        <caption>길이 줄이기</caption>
        <title size="lg">Conv subsampling</title>
        <text>stride 2 합성곱 두 번으로 10 ms → 40 ms 프레임</text>
      </box>
    </grid-item>
    <grid-item>
      <box class="kp">
        <caption>인코더</caption>
        <title size="lg">Conformer</title>
        <text>Self-attention(전역) + Convolution(국소)을 한 블록에</text>
      </box>
    </grid-item>
  </grid>
</callout>

## 음성 신호 처리의 주요 과정

음성 신호 처리는 마이크로 입력되어 디지털로 변환된 신호를 처리하는 과정입니다. 최근의 end-to-end 음성인식에서는 다음과 같은 흐름이 표준입니다.

<Flow items={[["Pre-processing","리샘플링·정규화·VAD 등"],["Framing & Windowing","25 ms 창, 10 ms 이동"],["Fbank80","80차원 log-Mel 특징"],["SpecAugment","학습 시 마스킹 증강"],["Conv subsampling","프레임 길이 ×4"],["Conformer","인코더 → 텍스트"]]}/>

- Pre-processing: 원음 신호에 포함된 잡음이나 불필요한 성분을 제거하여, 분석과 처리가 용이하도록 신호를 정제하는 과정입니다.
- Framing & Windowing: 전체 음성 신호를 짧은 시간 단위의 프레임으로 나눈 뒤, 각 프레임에 윈도우 함수를 적용하여 경계에서 발생하는 왜곡을 줄이고 음성의 시간적 특성을 안정적으로 분석하는 과정입니다.
- Feature extraction: 프레임마다 FFT를 하고 Mel 필터뱅크를 거쳐 log를 취한 **Fbank(log-Mel) 특징**을 만듭니다.
- Neural front-end: 학습 시에는 SpecAugment로 특징을 무작위로 가리고, 모델 안에서는 합성곱(Conv subsampling)으로 프레임 수를 줄인 뒤 Conformer 같은 인코더가 특징을 학습합니다.
- Post-processing: 특징의 평균·분산을 맞추는 정규화(CMVN) 등을 수행합니다.

### MFCC는 어디로 갔을까?

전통적인 음성인식(GMM-HMM)에서는 Fbank에 DCT를 한 번 더 적용한 **MFCC**(Mel-Frequency Cepstral Coefficients)를 주로 썼습니다. DCT는 서로 상관된 필터뱅크 값을 상관없는 소수의 계수(보통 13개)로 압축해, 대각 공분산을 가정하는 GMM에 잘 맞았기 때문입니다. 하지만 신경망은 상관된 입력도 잘 다루고, DCT로 버려지는 정보까지 활용할 수 있어서 **DCT 이전 단계인 log-Mel Fbank를 그대로 쓰는 편이 더 좋은 성능**을 냅니다. 그래서 지금은 아래 그림에서 (e) Mel-scale filter bank와 (f) Log까지만 계산합니다.

<MFCCPipeline/>

## Pre-processing

Pre-processing은 원음 신호에 포함된 잡음이나 불필요한 성분을 제거하여, 분석과 처리가 용이하도록 신호를 정제하는 과정입니다.

- **Resampling**
  - 입력 오디오의 샘플링레이트를 모델/시스템 기준(예: 16 kHz)으로 통일하는 과정입니다.
  - 샘플링레이트가 다르면 특징 추출 결과가 달라질 수 있으므로, 안정적인 파이프라인을 위해 거의 항상 필요합니다.
- **DC Offset Removal**
  - 신호에 포함된 **직류 성분**(평균값)을 제거하여 파형이 0을 중심으로 오도록 맞추는 과정입니다.
  - 마이크·오디오 회로 영향으로 기준선이 위/아래로 치우칠 수 있는데, 이를 그대로 두면 에너지 계산이나 FFT 결과가 왜곡될 수 있습니다. DC offset을 제거하면 후속 처리의 안정성이 좋아집니다.
- **Pre-emphasis**
  - 신호의 고주파 성분을 상대적으로 강조하는 기법입니다.
  - 음성은 보통 저주파 에너지가 강해 고주파 정보(자음, 발음의 선명함)가 약해질 수 있는데, pre-emphasis는 스펙트럼을 완화(평탄화)하여 MFCC 같은 주파수 기반 특징이 더 잘 추출되도록 돕습니다.
- **Channel Conversion (Mono / Stereo)**
  - 스테레오 입력을 모노로 합치거나, 특정 채널만 선택하는 과정입니다.
  - ASR은 대개 모노 입력을 가정하는 경우가 많아 채널 처리가 중요합니다.
- **Band-pass / High-pass Filtering**
  - 특정 주파수 대역만 남기거나 제거하는 필터링입니다.
  - 예를 들어 저주파 럼블(진동/바람 소리)을 줄이기 위해 high-pass를 쓰기도 합니다.
  - 환경에 따라 간단한 필터만으로도 성능이 크게 안정될 수 있습니다.
- **Dereverberation (De-reverb)**
  - 실내 반사로 인해 생기는 **잔향**(reverberation)을 줄이는 과정입니다.
  - 잔향이 많으면 음성이 퍼져 들려 특징이 흐려지고, 원거리 ASR에서 성능이 저하될 수 있습니다.
- **Automatic Gain Control (AGC)**
  - 입력 음량이 너무 작거나 너무 큰 경우 자동으로 증폭/감쇠하여 적정 레벨을 유지하는 과정입니다.
  - 특히 on-device 환경에서 화자 거리 변화가 큰 경우 유용합니다. (단, 과한 AGC는 음질 왜곡을 유발할 수 있어 튜닝이 필요합니다.)
- **Clipping Detection / Handling**
  - 신호가 ADC 범위를 넘어서 클리핑이 발생했는지 탐지하고 완화하는 과정입니다.
  - 클리핑은 비선형 왜곡이라 복구가 어렵기 때문에, 탐지 후 해당 구간을 처리 전략(예: 마스킹/재녹음 유도)으로 다루는 것이 도움이 됩니다.
- **Normalization**
  - 신호의 진폭 스케일을 일정 기준으로 맞추는 과정입니다.
  - 화자 거리, 녹음 장비, 발화 습관에 따라 음량이 달라지면 모델이 불필요하게 음량 변화에 민감해질 수 있습니다.
  - 정규화를 통해 입력의 스케일을 통일하면 학습/추론이 안정적이고, 클리핑 위험도 줄일 수 있습니다.
- **Noise Reduction**
  - 배경 소음(팬 소리, 도로 소음, 전기 잡음 등)을 줄여 SNR을 개선하는 과정입니다.
  - 완벽히 제거하는 것이 목적이라기보다, 음성 성분을 최대한 보존하면서 잡음 영향을 낮추는 것이 핵심입니다.
  - 잡음이 줄면 스펙트럼/멜 필터뱅크 특징이 더 명확해져 인식 성능이 좋아집니다.
- **Echo Cancellation**
  - 스피커에서 출력된 소리가 다시 마이크로 들어와 생기는 에코(반향) 성분을 제거하는 과정입니다.
  - 통화나 Voice Agent 환경에서 자주 발생하며, 에코가 남으면 화자 음성이 섞여 인식 오류가 커집니다.
  - AEC는 스피커 출력 신호를 참고해 반향을 추정·상쇄하여 화자 음성을 더 깨끗하게 만듭니다.
- **Voice Activity Detection (VAD)**
  - 입력 신호에서 음성이 실제로 존재하는 구간만 검출하는 과정입니다.
  - 무음 구간까지 모두 처리하면 계산 비용이 커지고 잡음이 모델 입력에 들어갈 가능성이 높아집니다.
  - VAD로 발화 구간만 추려내면 처리 효율이 좋아지고 오인식도 줄어듭니다.
- **Beamforming**
  - 여러 개의 마이크(마이크 배열)를 이용해 특정 방향의 소리를 강화하고 다른 방향 소리를 억제하는 기술입니다.
  - 원거리 음성, 회의실, 스마트 스피커 환경에서 효과가 크며, 공간 정보를 이용해 "원하는 화자"를 상대적으로 선명하게 만들어 줍니다.
- **Voice Separation**
  - 음원으로부터 음성만을 분리하는 과정입니다.
  - 노이즈, 배경 소음을 제거하는 방식이 아닌 음성만을 분리하는 방식입니다.

## Framing & Windowing

Framing & Windowing은 전체 음성 신호를 짧은 시간 단위의 프레임으로 나눈 뒤, 각 프레임에 윈도우 함수를 적용하여 경계에서 발생하는 왜곡을 줄이고 음성의 시간적 특성을 안정적으로 분석하는 과정입니다. Framing 이후 Windowing을 하기 전에 Pre-processing을 할 수 있습니다.

- Framing: 신호를 짧은 시간 단위의 프레임으로 나누는 과정입니다.
- Pre-emphasis: 신호의 고주파 성분을 강조하여 인식 성능을 향상시키는 기법으로 프레임마다 적용할 수 있습니다. (Optional)
- Sliding Window: 프레임을 이동시키면서 윈도우 함수를 적용하여 경계에서 발생하는 왜곡을 줄이고 음성의 시간적 특성을 안정적으로 분석하는 과정입니다.
- Windowing: 각 프레임에 윈도우 함수를 적용하여 경계에서 발생하는 왜곡을 줄이고 음성의 시간적 특성을 안정적으로 분석하는 과정입니다.

아래에서 창 크기와 이동 간격, 윈도우 종류를 바꿔 보세요. 위쪽은 음성 신호 위에 놓인 프레임들이고, 아래쪽은 선택한 프레임에 윈도우를 곱한 결과입니다.

<FramingWindow/>

### Window function

Window function은 윈도우 함수를 적용하여 경계에서 발생하는 왜곡을 줄이고 음성의 시간적 특성을 안정적으로 분석하는 과정입니다. (\(n = 0, 1, \dots, N\))

| Window | 식 |
|---|---|
| Hamming window | \(w(n) = 0.54 - 0.46 \cos\left(\frac{2\pi n}{N}\right)\) |
| Hanning window | \(w(n) = 0.5 - 0.5 \cos\left(\frac{2\pi n}{N}\right)\) |
| Blackman window | \(w(n) = 0.42 - 0.5 \cos\left(\frac{2\pi n}{N}\right) + 0.08 \cos\left(\frac{4\pi n}{N}\right)\) |
| Kaiser window | \(w(n) = \dfrac{I_0\left(\beta \sqrt{1 - \left(\frac{2n}{N} - 1\right)^2}\right)}{I_0(\beta)}\) |
| Rectangular window | \(w(n) = 1\) |
| Bartlett window | \(w(n) = 1 - 2\left\lvert \frac{n}{N} - 0.5 \right\rvert\) |
| Welch window | \(w(n) = 1 - \left(\frac{2n}{N} - 1\right)^2\) |

### Window size and step size

Window size and step size는 음성신호 처리에 가장 중요한 파라미터입니다. 일반적으로 Window size는 20ms ~ 40ms 사이입니다. 그리고 Step size(Hop size)는 10ms ~ 20ms 사이입니다. 즉, Step size는 Window size의 1/2 ~ 1/4 사이입니다.

## Fbank80: 지금의 표준 입력

**Fbank80**은 프레임마다 80개의 Mel 필터 출력에 log를 취한 80차원 특징입니다. "log-Mel filterbank", "log-Mel spectrogram"이라고도 부르며, Conformer·Whisper 등 대부분의 최신 음성인식 모델이 이 형태를 입력으로 씁니다.

계산 순서는 다음과 같습니다.

1. 프레임마다 FFT로 파워 스펙트럼 \(|X(k)|^2\) 를 구합니다.
2. 사람의 청각을 흉내 낸 **Mel 척도**에 맞춰 놓은 삼각형 필터 80개를 곱해 더합니다.
3. 큰 값과 작은 값의 차이를 줄이기 위해 log를 취합니다.

$$
m = 2595 \log_{10}\left(1 + \frac{f}{700}\right), \qquad
\text{Fbank}_t(i) = \log\left(\sum_{k} H_i(k)\, |X_t(k)|^2\right)
$$

여기서 \(H_i(k)\) 는 \(i\)번째 Mel 필터, \(X_t(k)\) 는 \(t\)번째 프레임의 스펙트럼입니다.

<MelFilterbank/>

| 항목 | 일반적인 값 (16 kHz) |
|---|---|
| 창 크기 / 이동 | 25 ms (400 샘플) / 10 ms (160 샘플) |
| FFT 크기 | 512 (Whisper는 400) |
| Mel 필터 수 | 80 (Whisper large-v3는 128) |
| 주파수 범위 | 0 ~ 8 kHz (Kaldi 기본값은 20 Hz부터) |
| 출력 | 1초당 100프레임 × 80차원 |

```python
import torchaudio

wav, sr = torchaudio.load("speech.wav")          # 16 kHz, mono
fbank = torchaudio.compliance.kaldi.fbank(
    wav * 32768, num_mel_bins=80, frame_length=25, frame_shift=10,
    dither=0.0, sample_frequency=sr)              # (프레임 수, 80)
```

### MFCC와 Fbank80 비교

| | MFCC | Fbank80 (log-Mel) |
|---|---|---|
| 마지막 단계 | log 다음에 DCT | log까지 |
| 차원 | 보통 13 (+Δ, ΔΔ = 39) | 80 |
| 값들 사이의 관계 | 서로 상관 없음 (decorrelated) | 이웃 대역끼리 상관됨 |
| 잘 맞는 모델 | GMM-HMM | CNN · Transformer · Conformer |
| 시간 변화 정보 | Δ, ΔΔ를 따로 붙임 | 모델이 직접 학습 |

## SpecAugment: 특징 위에서 하는 데이터 증강

**SpecAugment**(Park et al., 2019)는 학습할 때 log-Mel 스펙트로그램의 일부를 무작위로 가리는 방법입니다. 간단하지만 효과가 커서, 지금은 거의 모든 음성인식 학습 레시피에 들어갑니다.

- **Frequency masking**: 연속된 Mel 대역 몇 개를 지웁니다. (예: 최대 27개 대역, 1~2번)
- **Time masking**: 연속된 프레임 몇 개를 지웁니다. (예: 최대 100프레임, 1~2번)
- **Time warping**: 시간 축을 살짝 늘이거나 줄입니다. 효과가 작아 생략하는 경우가 많습니다.

<SpecAugment/>

## Conv subsampling: 프레임 수 줄이기

Fbank80은 1초에 100프레임이라, 10초 음성이면 1,000프레임이 됩니다. Self-attention은 프레임 수의 제곱에 비례하는 계산이 필요하므로, 인코더에 넣기 전에 **stride 2인 2D 합성곱을 두 번** 적용해 길이를 1/4로 줄입니다. 이 단계를 **Conv subsampling**(Conv2dSubsampling)이라고 하며, 프레임 간격은 10 ms에서 40 ms가 됩니다.

<ConvSubsampling/>

| 모델 | 입력 | 서브샘플링 | 인코더 프레임 간격 |
|---|---|---|---|
| Conformer | Fbank80 | Conv2d ×2, ×4 | 40 ms |
| FastConformer (NeMo) | Fbank80 | Depthwise separable Conv, ×8 | 80 ms |
| Whisper | log-Mel 80 / 128 | Conv1d ×2 (두 번째만 stride 2), ×2 | 20 ms |
| wav2vec 2.0 / HuBERT | 원 파형 | CNN 7층, ×320 샘플 | 20 ms |

## Conformer와 Convolution 모듈

**Conformer**(Gulati et al., 2020)는 Transformer에 합성곱을 결합한 음성 인코더입니다. Self-attention은 발화 전체를 보는 **전역 문맥**에 강하고, 합성곱은 이웃 프레임 사이의 **국소 패턴**에 강합니다. 두 가지를 한 블록에 넣어, 발표 당시 LibriSpeech에서 외부 언어 모델 없이 WER 2.1% / 4.3%(test-clean / test-other)를 기록했습니다.

한 블록은 **½FFN → MHSA → Convolution → ½FFN → LayerNorm** 순서이며, 각 모듈은 residual 연결로 감싸져 있습니다. 아래에서 모듈을 눌러 보세요.

<ConformerBlock/>

Convolution 모듈의 핵심은 **Depthwise convolution**입니다. 채널마다 따로, 시간 축으로만 합성곱을 하므로 일반 합성곱보다 파라미터가 훨씬 적습니다.

$$
y_t^{(c)} = \sum_{k=-K}^{K} w_k^{(c)}\, x_{t+k}^{(c)}, \qquad
\mathrm{GLU}(a, b) = a \otimes \sigma(b)
$$

- **Pointwise conv + GLU**: 채널을 2배로 늘린 뒤 절반(\(b\))을 시그모이드 게이트로 써서 나머지 절반(\(a\))에서 필요한 정보만 통과시킵니다.
- **Depthwise conv**: 커널 크기는 보통 31입니다(논문에서는 32를 사용). 40 ms 프레임 기준으로 약 1.2초 범위의 이웃을 봅니다.
- **BatchNorm + Swish**: 학습을 안정시키고 비선형성을 더합니다.
- **Pointwise conv**: 채널 정보를 다시 섞습니다.

## 그 밖의 최신 흐름

- **원 파형에서 바로 배우기**: wav2vec 2.0, HuBERT, WavLM 같은 자기지도학습 모델은 Fbank 대신 원 파형을 CNN 특징 추출기에 넣습니다. 7층 CNN이 25 ms 범위를 보며 20 ms마다 특징 하나를 만듭니다.
- **Whisper**: 30초 단위로 80개(large-v3는 128개) log-Mel 특징을 만들고, Conv1d 두 층을 거친 뒤 Transformer 인코더에 넣습니다.
- **더 효율적인 인코더**: Zipformer, FastConformer, Squeezeformer 등은 층마다 프레임 간격을 다르게 하거나 서브샘플링을 늘려 계산량을 줄입니다.
- **뉴럴 코덱 토큰**: EnCodec, SoundStream, Mimi 같은 뉴럴 오디오 코덱은 음성을 잔차 벡터 양자화(RVQ)로 이산 토큰으로 바꿉니다. 음성 언어 모델과 Speech-to-Speech 모델(예: Mimi를 쓰는 Moshi, 12.5 Hz)은 이 토큰을 텍스트처럼 다룹니다.

## 분석용 음향 특징

음성인식 모델의 입력은 대부분 Fbank80이지만, 감정 인식·음성 바이오마커·음질 평가처럼 **소리의 성질을 해석해야 하는 분석**에서는 아래와 같은 음향 특징을 함께 계산합니다.

### Feature 종류

| Feature | 주요 특징 | 의미 / 해석 |
|---|---|---|
| **Energy** | 신호의 전체적인 크기(에너지)를 측정 | 발화/무음 구간 구분에 사용되며, VAD의 핵심 지표 |
| **Spectral Features** | 주파수 영역에서의 에너지 분포 특성 | 음색(timbre)과 소리의 질감을 설명하며, 화자·감정·환경 분석에 활용 |
| **Pitch** | 신호의 기본 주파수(F0) 측정 | 음의 높낮이(억양)를 나타내며, 감정·화자 특성 분석에 중요 |
| **Loudness** | 청각 특성을 반영한 음량 측정 | 단순 에너지보다 사람이 느끼는 "크고 작음"을 더 잘 반영 |
| **MFCC** | Mel scale + Cepstral 기반의 압축된 주파수 특징 | 인간 청각 구조를 반영한 대표적 특징으로, ASR의 표준 입력 |
| **Mel-spectrogram** | Mel scale로 변환된 스펙트로그램 | 저주파에 민감한 청각 특성을 반영하며, 딥러닝 모델 입력으로 널리 사용 |
| **Spectrogram** | 시간에 따른 주파수 에너지 분포 | 음성 구조를 시각적으로 표현, 패턴·이벤트 분석에 유용 |
| **Spectral Centroid** | 스펙트럼 에너지의 중심 주파수 | 소리의 밝음(brightness)을 나타냄 |
| **Spectral Bandwidth** | 스펙트럼 에너지의 퍼짐 정도 | 소리의 복잡도·거칠기를 설명 |
| **Spectral Rolloff** | 누적 에너지의 일정 비율이 되는 주파수 지점 | 고주파 성분의 존재 여부와 음색의 날카로움 판단 |
| **Spectral Flatness** | 스펙트럼의 평탄함 정도 | 잡음성 신호(높음) vs 하모닉 신호(낮음) 구분 |
| **Spectral Contrast** | 대역별 피크와 밸리의 차이 | 하모닉 구조의 뚜렷함과 음색 대비를 표현 |
| **Spectral Spread** | Centroid 기준 에너지 분산 정도 | 주파수 에너지가 얼마나 넓게 퍼져 있는지 설명 |
| **Spectral Skewness** | 스펙트럼 분포의 비대칭성 | 에너지가 저주파/고주파 중 어디에 치우쳤는지 판단 |
| **Spectral Kurtosis** | 스펙트럼 분포의 뾰족함(첨도) | 특정 주파수에 에너지가 집중되어 있는지 여부 |

## Post-processing

Post-processing은 Feature extraction 이후 단계에서 수행되는 처리로, 추출된 특징(feature)을 보다 안정적이고 일관된 형태로 정제하여 모델 학습과 추론 성능을 향상시키는 것을 목표로 합니다. 이 단계에서는 원 신호를 직접 변경하지 않고, **특징의 분포·스케일·시간적 특성**을 보정합니다.

- **Feature Normalization**
  - Feature Normalization은 추출된 특징 값의 범위를 일정하게 맞추는 과정입니다.
  - 프레임, 발화, 화자에 따라 특징 값의 크기가 달라질 경우 모델이 특정 스케일에 과도하게 의존할 수 있으므로, 이를 방지하기 위해 사용됩니다.
  - 정규화를 통해 모델은 입력 값의 상대적인 패턴에 집중할 수 있게 됩니다.
- **Mean / Variance Normalization (CMVN)**
  - CMVN은 특징의 평균(mean)을 0, 분산(variance)을 1로 맞추는 기법입니다.
  - 채널 특성, 녹음 환경, 화자 차이로 인해 발생하는 분포 편차를 효과적으로 줄여 주며, 음성 인식 시스템에서 가장 널리 사용되는 post-processing 기법 중 하나입니다.
  - Cepstral Mean Normalization(CMN)과 Cepstral Mean & Variance Normalization(CMVN)이 이에 해당됩니다.
- **Temporal Smoothing**
  - Temporal Smoothing은 시간 축 방향으로 특징 값을 부드럽게 만드는 처리입니다.
  - 프레임 단위에서 발생하는 급격한 변화나 순간적인 잡음을 완화하여, 보다 안정적인 시간적 패턴을 형성합니다.
  - 이동 평균이나 저역 통과 필터 방식이 일반적으로 사용됩니다.
- **Delta / Delta-Delta Features** (주로 MFCC 시대의 방식)
  - Delta와 Delta-Delta는 정적인 특징에 시간적 변화 정보를 추가하는 기법입니다.
  - Delta는 특징의 1차 변화량(속도), Delta-Delta는 2차 변화량(가속도)을 나타내며, 음성의 동적 특성을 효과적으로 반영합니다.
  - 이를 통해 발화의 흐름과 억양 변화가 모델 입력에 포함됩니다.
- **Feature Stacking / Splicing** (주로 GMM-HMM·초기 DNN 시대의 방식)
  - Feature Stacking 또는 Splicing은 인접한 여러 프레임의 특징을 하나의 벡터로 묶는 방식입니다.
  - 이를 통해 모델이 단일 프레임이 아닌 일정 시간 구간의 문맥 정보를 함께 활용할 수 있습니다.
  - 전통적인 GMM-HMM 및 초기 DNN 기반 ASR 시스템에서 자주 사용되었습니다.
- **Dimensionality Reduction**
  - Dimensionality Reduction은 특징 차원을 줄여 계산 비용과 모델 복잡도를 낮추는 과정입니다.
  - 중복되거나 중요도가 낮은 정보를 제거하여 과적합을 완화하고, 특히 on-device 환경에서 효율적인 처리를 가능하게 합니다.
  - PCA, LDA와 같은 기법이 대표적입니다.
- **Feature Selection**
  - Feature Selection은 모든 특징을 사용하는 대신, 모델 성능에 기여도가 높은 특징만 선택하는 과정입니다.
  - 불필요한 특징을 제거함으로써 모델의 일반화 성능을 향상시키고 학습 안정성을 높일 수 있습니다.
- **Outlier Handling**
  - Outlier Handling은 비정상적으로 큰 값이나 오류 프레임을 처리하는 단계입니다.
  - 센서 오류, 순간 잡음, 클리핑 등으로 인해 발생한 이상치는 특징 분포를 왜곡할 수 있으므로, 이를 완화하거나 제거하여 모델 입력의 신뢰성을 높입니다.
- **Padding / Truncation**
  - Padding과 Truncation은 입력 길이를 모델 요구 조건에 맞추기 위한 처리입니다.
  - 짧은 입력은 padding을 통해 길이를 보완하고, 긴 입력은 truncation을 통해 제한합니다.
  - 배치 처리와 실시간 추론 환경에서 필수적인 단계입니다.
- **Sequence Aggregation**
  - Sequence Aggregation은 프레임 단위 특징을 발화 단위 특징으로 요약하는 과정입니다.
  - 평균, 최대값, 통계량 기반 집계를 통해 하나의 발화를 대표하는 특징을 생성하며, 감정 인식이나 화자 인식에서 자주 활용됩니다.
