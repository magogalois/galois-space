<callout>
  <caption>KEY POINT</caption>
  <title size="xl">Today's speech AI uses **Fbank80** as input instead of MFCC, and everything after that is learned by a **neural network** (Conformer).</title>
  <grid columns={3} gap={3}>
    <grid-item>
      <box class="kp">
        <caption>Input features</caption>
        <title size="lg">Fbank80</title>
        <text>25 ms window · 10 ms hop · log energies of 80 Mel filters</text>
      </box>
    </grid-item>
    <grid-item>
      <box class="kp">
        <caption>Shortening the sequence</caption>
        <title size="lg">Conv subsampling</title>
        <text>Two stride-2 convolutions turn 10 ms frames into 40 ms frames</text>
      </box>
    </grid-item>
    <grid-item>
      <box class="kp">
        <caption>Encoder</caption>
        <title size="lg">Conformer</title>
        <text>Self-attention (global) + Convolution (local) in a single block</text>
      </box>
    </grid-item>
  </grid>
</callout>

## Main Stages of Speech Signal Processing

Speech signal processing is the processing of a signal that has been captured by a microphone and converted to digital form. In modern end-to-end speech recognition, the following flow is standard.

<Flow items={[["Pre-processing","Resampling, normalization, VAD, etc."],["Framing & Windowing","25 ms window, 10 ms hop"],["Fbank80","80-dimensional log-Mel features"],["SpecAugment","Masking augmentation during training"],["Conv subsampling","Frame length ×4"],["Conformer","Encoder → text"]]}/>

- Pre-processing: The stage that cleans the signal by removing noise and unwanted components from the raw signal, making it easier to analyze and process.
- Framing & Windowing: The stage that splits the whole speech signal into short frames and applies a window function to each frame, reducing distortion at the frame edges so that the temporal characteristics of speech can be analyzed reliably.
- Feature extraction: Each frame goes through an FFT and a Mel filterbank, and taking the log produces **Fbank (log-Mel) features**.
- Neural front-end: During training, SpecAugment randomly masks parts of the features; inside the model, convolution (Conv subsampling) reduces the number of frames, and then an encoder such as Conformer learns from the features.
- Post-processing: Performs normalization that matches the mean and variance of the features (CMVN), among other steps.

### Where did MFCC go?

Traditional speech recognition (GMM-HMM) mainly used **MFCC** (Mel-Frequency Cepstral Coefficients), which applies one more DCT on top of Fbank. The DCT compresses the mutually correlated filterbank values into a small number of uncorrelated coefficients (usually 13), which suited GMMs that assume diagonal covariance. Neural networks, however, handle correlated inputs well and can also exploit the information the DCT throws away, so **using the log-Mel Fbank from the stage before the DCT as is gives better performance**. That is why today we compute only up to (e) Mel-scale filter bank and (f) Log in the figure below.

<MFCCPipeline/>

## Pre-processing

Pre-processing is the stage that cleans the signal by removing noise and unwanted components from the raw signal, making it easier to analyze and process.

- **Resampling**
  - Unifies the sampling rate of the input audio to the model/system standard (e.g., 16 kHz).
  - Because a different sampling rate can change the feature extraction results, it is almost always needed for a stable pipeline.
- **DC Offset Removal**
  - Removes the **DC component** (mean value) from the signal so that the waveform is centered on 0.
  - The microphone and audio circuitry can shift the baseline up or down; left as is, this can distort energy calculations and FFT results. Removing the DC offset improves the stability of subsequent processing.
- **Pre-emphasis**
  - A technique that relatively boosts the high-frequency components of the signal.
  - Speech usually has strong low-frequency energy, which can weaken high-frequency information (consonants, articulation clarity); pre-emphasis tilts (flattens) the spectrum so that frequency-based features such as MFCC are extracted more effectively.
- **Channel Conversion (Mono / Stereo)**
  - Mixes a stereo input down to mono, or selects a specific channel.
  - ASR often assumes mono input, so channel handling matters.
- **Band-pass / High-pass Filtering**
  - Filtering that keeps or removes only specific frequency bands.
  - For example, a high-pass filter may be used to reduce low-frequency rumble (vibration/wind noise).
  - Depending on the environment, even a simple filter can greatly stabilize performance.
- **Dereverberation (De-reverb)**
  - Reduces **reverberation** caused by reflections in a room.
  - Heavy reverberation makes speech sound smeared, blurs the features, and can degrade performance in far-field ASR.
- **Automatic Gain Control (AGC)**
  - Automatically amplifies or attenuates the input when its level is too low or too high, keeping it at a suitable level.
  - Especially useful in on-device settings where the speaker's distance varies widely. (However, excessive AGC can distort audio quality, so tuning is required.)
- **Clipping Detection / Handling**
  - Detects and mitigates clipping that occurs when the signal exceeds the ADC range.
  - Clipping is a nonlinear distortion that is hard to undo, so it helps to detect it and then handle the affected segments with a strategy (e.g., masking or prompting a re-recording).
- **Normalization**
  - Adjusts the amplitude scale of the signal to a fixed reference.
  - If the level varies with the speaker's distance, recording equipment, or speaking habits, the model can become needlessly sensitive to level changes.
  - Unifying the input scale through normalization stabilizes training and inference and also reduces the risk of clipping.
- **Noise Reduction**
  - Reduces background noise (fan noise, road noise, electrical noise, etc.) to improve the SNR.
  - The goal is not to remove noise completely but to lower its impact while preserving the speech components as much as possible.
  - With less noise, spectrum/mel filter bank features become clearer and recognition performance improves.
- **Echo Cancellation**
  - Removes the echo components that arise when sound played from the loudspeaker re-enters the microphone.
  - This is common in calls and Voice Agent settings; residual echo mixes with the speaker's voice and increases recognition errors.
  - AEC uses the loudspeaker output signal as a reference to estimate and cancel the echo, making the speaker's voice cleaner.
- **Voice Activity Detection (VAD)**
  - Detects only the segments of the input signal where speech is actually present.
  - Processing the silent segments as well raises computational cost and makes it more likely that noise enters the model input.
  - Keeping only the utterance segments with VAD improves processing efficiency and reduces misrecognition.
- **Beamforming**
  - A technique that uses multiple microphones (a microphone array) to enhance sound from a specific direction and suppress sound from other directions.
  - It is highly effective for far-field speech, meeting rooms, and smart speakers, using spatial information to make the "target speaker" relatively clearer.
- **Voice Separation**
  - Separates only the speech from an audio source.
  - Rather than removing noise or background sound, it works by separating out the speech alone.

## Framing & Windowing

Framing & Windowing is the stage that splits the whole speech signal into short frames and applies a window function to each frame, reducing distortion at the frame edges so that the temporal characteristics of speech can be analyzed reliably. Pre-processing can be performed after framing and before windowing.

- Framing: Splits the signal into short frames.
- Pre-emphasis: A technique that boosts the high-frequency components of the signal to improve recognition performance; it can be applied per frame. (Optional)
- Sliding Window: Moves across the frames while applying the window function, reducing distortion at the frame edges so that the temporal characteristics of speech can be analyzed reliably.
- Windowing: Applies a window function to each frame, reducing distortion at the frame edges so that the temporal characteristics of speech can be analyzed reliably.

Try changing the window size, hop size, and window type below. The top shows the frames laid over the speech signal, and the bottom shows the selected frame multiplied by the window.

<FramingWindow/>

### Window function

A window function is applied to reduce distortion at the frame edges so that the temporal characteristics of speech can be analyzed reliably. (\(n = 0, 1, \dots, N\))

| Window | Formula |
|---|---|
| Hamming window | \(w(n) = 0.54 - 0.46 \cos\left(\frac{2\pi n}{N}\right)\) |
| Hanning window | \(w(n) = 0.5 - 0.5 \cos\left(\frac{2\pi n}{N}\right)\) |
| Blackman window | \(w(n) = 0.42 - 0.5 \cos\left(\frac{2\pi n}{N}\right) + 0.08 \cos\left(\frac{4\pi n}{N}\right)\) |
| Kaiser window | \(w(n) = \dfrac{I_0\left(\beta \sqrt{1 - \left(\frac{2n}{N} - 1\right)^2}\right)}{I_0(\beta)}\) |
| Rectangular window | \(w(n) = 1\) |
| Bartlett window | \(w(n) = 1 - 2\left\lvert \frac{n}{N} - 0.5 \right\rvert\) |
| Welch window | \(w(n) = 1 - \left(\frac{2n}{N} - 1\right)^2\) |

### Window size and step size

Window size and step size are the most important parameters in speech signal processing. The window size is typically between 20 ms and 40 ms, and the step size (hop size) is between 10 ms and 20 ms. In other words, the step size is between 1/2 and 1/4 of the window size.

## Fbank80: Today's Standard Input

**Fbank80** is an 80-dimensional feature obtained by taking the log of the outputs of 80 Mel filters for each frame. It is also called a "log-Mel filterbank" or "log-Mel spectrogram", and most modern speech recognition models, such as Conformer and Whisper, use it as input.

It is computed in the following order.

1. For each frame, compute the power spectrum \(|X(k)|^2\) with an FFT.
2. Multiply by 80 triangular filters laid out on the **Mel scale**, which mimics human hearing, and sum.
3. Take the log to reduce the gap between large and small values.

$$
m = 2595 \log_{10}\left(1 + \frac{f}{700}\right), \qquad
\text{Fbank}_t(i) = \log\left(\sum_{k} H_i(k)\, |X_t(k)|^2\right)
$$

Here \(H_i(k)\) is the \(i\)-th Mel filter and \(X_t(k)\) is the spectrum of the \(t\)-th frame.

<MelFilterbank/>

| Item | Typical value (16 kHz) |
|---|---|
| Window size / hop | 25 ms (400 samples) / 10 ms (160 samples) |
| FFT size | 512 (400 for Whisper) |
| Number of Mel filters | 80 (128 for Whisper large-v3) |
| Frequency range | 0 – 8 kHz (Kaldi default starts at 20 Hz) |
| Output | 100 frames per second × 80 dimensions |

```python
import torchaudio

wav, sr = torchaudio.load("speech.wav")          # 16 kHz, mono
fbank = torchaudio.compliance.kaldi.fbank(
    wav * 32768, num_mel_bins=80, frame_length=25, frame_shift=10,
    dither=0.0, sample_frequency=sr)              # (num_frames, 80)
```

### MFCC vs. Fbank80

| | MFCC | Fbank80 (log-Mel) |
|---|---|---|
| Final step | DCT after log | Up to log |
| Dimensions | Usually 13 (+Δ, ΔΔ = 39) | 80 |
| Relationship between values | Uncorrelated (decorrelated) | Neighboring bands are correlated |
| Best-suited models | GMM-HMM | CNN · Transformer · Conformer |
| Temporal change information | Δ, ΔΔ appended separately | Learned directly by the model |

## SpecAugment: Data Augmentation on the Features

**SpecAugment** (Park et al., 2019) randomly masks parts of the log-Mel spectrogram during training. It is simple but highly effective, and is now part of almost every speech recognition training recipe.

- **Frequency masking**: Erases several consecutive Mel bands. (e.g., up to 27 bands, 1–2 times)
- **Time masking**: Erases several consecutive frames. (e.g., up to 100 frames, 1–2 times)
- **Time warping**: Slightly stretches or compresses the time axis. Its effect is small, so it is often omitted.

<SpecAugment/>

## Conv subsampling: Reducing the Number of Frames

Fbank80 has 100 frames per second, so 10 seconds of speech becomes 1,000 frames. Because self-attention requires computation proportional to the square of the number of frames, **two 2D convolutions with stride 2** are applied before the encoder to cut the length to 1/4. This step is called **Conv subsampling** (Conv2dSubsampling), and the frame interval goes from 10 ms to 40 ms.

<ConvSubsampling/>

| Model | Input | Subsampling | Encoder frame interval |
|---|---|---|---|
| Conformer | Fbank80 | Conv2d ×2, ×4 | 40 ms |
| FastConformer (NeMo) | Fbank80 | Depthwise separable Conv, ×8 | 80 ms |
| Whisper | log-Mel 80 / 128 | Conv1d ×2 (only the second has stride 2), ×2 | 20 ms |
| wav2vec 2.0 / HuBERT | Raw waveform | 7-layer CNN, ×320 samples | 20 ms |

## Conformer and the Convolution Module

**Conformer** (Gulati et al., 2020) is a speech encoder that combines convolution with the Transformer. Self-attention is strong at **global context** that spans the whole utterance, while convolution is strong at **local patterns** between neighboring frames. By putting both into a single block, it achieved WER of 2.1% / 4.3% (test-clean / test-other) on LibriSpeech without an external language model at the time of publication.

A block follows the order **½FFN → MHSA → Convolution → ½FFN → LayerNorm**, and each module is wrapped in a residual connection. Click the modules below.

<ConformerBlock/>

The core of the Convolution module is **Depthwise convolution**. It convolves each channel separately and only along the time axis, so it has far fewer parameters than a regular convolution.

$$
y_t^{(c)} = \sum_{k=-K}^{K} w_k^{(c)}\, x_{t+k}^{(c)}, \qquad
\mathrm{GLU}(a, b) = a \otimes \sigma(b)
$$

- **Pointwise conv + GLU**: Doubles the channels, then uses one half (\(b\)) as a sigmoid gate so that only the needed information passes through from the other half (\(a\)).
- **Depthwise conv**: The kernel size is usually 31 (the paper uses 32). With 40 ms frames, it looks at neighbors over a range of about 1.2 seconds.
- **BatchNorm + Swish**: Stabilizes training and adds nonlinearity.
- **Pointwise conv**: Mixes the channel information again.

## Other Recent Trends

- **Learning directly from the raw waveform**: Self-supervised learning models such as wav2vec 2.0, HuBERT, and WavLM feed the raw waveform, instead of Fbank, into a CNN feature extractor. A 7-layer CNN looks at a 25 ms range and produces one feature every 20 ms.
- **Whisper**: Computes 80 (128 for large-v3) log-Mel features over 30-second chunks, passes them through two Conv1d layers, and feeds them into a Transformer encoder.
- **More efficient encoders**: Zipformer, FastConformer, Squeezeformer, and others reduce computation by using different frame intervals per layer or by increasing subsampling.
- **Neural codec tokens**: Neural audio codecs such as EnCodec, SoundStream, and Mimi convert speech into discrete tokens with residual vector quantization (RVQ). Speech language models and Speech-to-Speech models (e.g., Moshi, which uses Mimi, at 12.5 Hz) treat these tokens like text.

## Acoustic Features for Analysis

Most speech recognition models take Fbank80 as input, but for **analyses that need to interpret the properties of sound**, such as emotion recognition, vocal biomarkers, and audio quality assessment, the acoustic features below are computed as well.

### Feature Types

| Feature | Key characteristic | Meaning / interpretation |
|---|---|---|
| **Energy** | Measures the overall magnitude (energy) of the signal | Used to distinguish speech from silence; the key indicator for VAD |
| **Spectral Features** | Characteristics of the energy distribution in the frequency domain | Describe timbre and sound texture; used for speaker, emotion, and environment analysis |
| **Pitch** | Measures the fundamental frequency (F0) of the signal | Represents pitch height (intonation); important for emotion and speaker analysis |
| **Loudness** | Level measurement that reflects auditory characteristics | Reflects perceived "loud vs. soft" better than raw energy |
| **MFCC** | Compressed frequency features based on the Mel scale + cepstrum | A representative feature reflecting the human auditory system; the standard input for ASR |
| **Mel-spectrogram** | Spectrogram converted to the Mel scale | Reflects the auditory system's sensitivity to low frequencies; widely used as input to deep learning models |
| **Spectrogram** | Distribution of frequency energy over time | Visualizes the structure of speech; useful for pattern and event analysis |
| **Spectral Centroid** | Center frequency of the spectral energy | Indicates the brightness of a sound |
| **Spectral Bandwidth** | Spread of the spectral energy | Describes the complexity and roughness of a sound |
| **Spectral Rolloff** | Frequency below which a given fraction of the cumulative energy lies | Indicates the presence of high-frequency components and the sharpness of the timbre |
| **Spectral Flatness** | Flatness of the spectrum | Distinguishes noise-like signals (high) from harmonic signals (low) |
| **Spectral Contrast** | Difference between peaks and valleys per band | Expresses the clarity of harmonic structure and timbral contrast |
| **Spectral Spread** | Dispersion of energy around the centroid | Describes how widely the frequency energy is spread |
| **Spectral Skewness** | Asymmetry of the spectral distribution | Indicates whether the energy is skewed toward low or high frequencies |
| **Spectral Kurtosis** | Peakedness (kurtosis) of the spectral distribution | Whether energy is concentrated at specific frequencies |

## Post-processing

Post-processing is performed after feature extraction and aims to refine the extracted features into a more stable and consistent form, improving model training and inference performance. This stage does not modify the original signal directly; instead, it corrects the **distribution, scale, and temporal characteristics of the features**.

- **Feature Normalization**
  - Feature Normalization brings the range of the extracted feature values to a consistent scale.
  - When feature magnitudes vary across frames, utterances, or speakers, the model can become overly dependent on a particular scale; normalization prevents this.
  - Normalization lets the model focus on the relative patterns of the input values.
- **Mean / Variance Normalization (CMVN)**
  - CMVN is a technique that sets the mean of the features to 0 and the variance to 1.
  - It effectively reduces distribution shifts caused by channel characteristics, recording environments, and speaker differences, and is one of the most widely used post-processing techniques in speech recognition systems.
  - Cepstral Mean Normalization (CMN) and Cepstral Mean & Variance Normalization (CMVN) fall into this category.
- **Temporal Smoothing**
  - Temporal Smoothing smooths feature values along the time axis.
  - It mitigates abrupt frame-to-frame changes and momentary noise, producing more stable temporal patterns.
  - Moving averages or low-pass filters are commonly used.
- **Delta / Delta-Delta Features** (mainly an MFCC-era technique)
  - Delta and Delta-Delta add temporal change information to static features.
  - Delta represents the first-order change (velocity) of the features and Delta-Delta the second-order change (acceleration), effectively capturing the dynamic characteristics of speech.
  - This brings the flow of the utterance and changes in intonation into the model input.
- **Feature Stacking / Splicing** (mainly a GMM-HMM / early-DNN-era technique)
  - Feature Stacking, or Splicing, concatenates the features of several adjacent frames into a single vector.
  - This lets the model use contextual information from a span of time rather than a single frame.
  - It was frequently used in traditional GMM-HMM and early DNN-based ASR systems.
- **Dimensionality Reduction**
  - Dimensionality Reduction lowers computational cost and model complexity by reducing the feature dimension.
  - Removing redundant or less important information mitigates overfitting and enables efficient processing, especially on-device.
  - Techniques such as PCA and LDA are typical.
- **Feature Selection**
  - Feature Selection selects only the features that contribute most to model performance instead of using all of them.
  - Removing unnecessary features can improve the model's generalization and training stability.
- **Outlier Handling**
  - Outlier Handling deals with abnormally large values or erroneous frames.
  - Outliers caused by sensor errors, momentary noise, clipping, and so on can distort the feature distribution, so mitigating or removing them makes the model input more reliable.
- **Padding / Truncation**
  - Padding and Truncation adjust the input length to meet the model's requirements.
  - Short inputs are extended with padding, and long inputs are limited with truncation.
  - This step is essential for batch processing and real-time inference.
- **Sequence Aggregation**
  - Sequence Aggregation summarizes frame-level features into utterance-level features.
  - Aggregation based on the mean, maximum, or other statistics produces features that represent a single utterance; this is often used in emotion recognition and speaker recognition.
