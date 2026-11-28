<callout>
  <caption>KEY POINT</caption>
  <title size="xl">Sound has to be turned from **air pressure → electricity → numbers** before a computer can work with it.</title>
  <grid columns={3} gap={3}>
    <grid-item>
      <box class="kp">
        <caption>Sampling (Sampling rate)</caption>
        <title size="lg">How often to measure per second</title>
        <text>The standard for speech recognition is 16 kHz: 16,000 measurements per second.</text>
      </box>
    </grid-item>
    <grid-item>
      <box class="kp">
        <caption>Quantization</caption>
        <title size="lg">How finely to measure</title>
        <text>16 bit divides the amplitude into 65,536 levels.</text>
      </box>
    </grid-item>
    <grid-item>
      <box class="kp">
        <caption>Codec</caption>
        <title size="lg">How to store it</title>
        <text>Speech recognition uses lossless PCM (WAV) or FLAC.</text>
      </box>
    </grid-item>
  </grid>
</callout>

## How a Speech Signal Is Converted

An audio signal captured by a microphone goes through a chain of conversions: physical sound pressure → electrical signal → digital signal.

<Flow items={[["Physical sound pressure","Changes in air pressure (analog)"],["Microphone","Pressure → electrical signal"],["AFE","Amplification · filtering · gain control"],["ADC","Sampling · quantization · coding"],["DSP","Filtering · feature extraction"]]}/>

### Physical Sound Pressure

Sound traveling through air is carried by changes in air pressure. This sound wave is an analog signal that varies continuously over time.

The main physical quantities are:

- Frequency (Hz): the periodicity of the sound wave.
- Amplitude (dB): the strength of the sound wave.
- Phase (rad): the phase of the sound wave.

### Electrical Signal

These pressure changes are converted into an electrical signal according to the microphone's frequency response. The electrical signal is then converted into a digital signal so that a computer can process it.

A microphone is a sensor that converts sound into an electrical signal. A diaphragm sensor is a thin plate that turns changes in air pressure into an electrical signal.

<DynamicMic/>

**Microphone Types**

| Type | Principle | Characteristics | Main Use |
|---|---|---|---|
| Condenser microphone | Diaphragm + backplate → change in capacitance | High sensitivity, low noise, requires power (Phantom power) | Smartphones · IoT · high-end speech recognition |
| Dynamic microphone | Diaphragm + coil → electromagnetically induced signal | Low sensitivity, higher noise, no power required (Self-powered) | General-purpose microphones |
| MEMS microphone | Silicon-based miniature condenser microphone | High durability, noise reduction, low sensitivity | Small devices |

### Analog Front End (AFE)

The analog front end is the circuitry that picks up the signal from the microphone and conditions it as an electrical signal. Before the raw signal is converted to digital, it is cleaned up with a low-pass filter (LPF) and a high-pass filter (HPF).

- Pre-amplifier: a circuit that amplifies the microphone signal
- Anti-aliasing filter: a circuit that removes high-frequency components from the signal
- Gain control: a circuit that adjusts the signal level
- Bias tee: a circuit that supplies a bias to the signal
- Output buffer: a circuit that outputs the signal

## ADC (Analog-to-Digital Converter)

An ADC is a circuit that converts an analog signal into a digital signal. Before the conversion, the signal is cleaned up by the AFE.

- Sample and hold: a circuit that samples the signal
- Quantization: a circuit that quantizes the signal
- Coding: a circuit that encodes the signal into digital form

### Sampling rate (Hz)

The sampling rate is the rate at which an analog signal is converted into a digital signal, i.e. the number of samples taken per second. For example, 16kHz means 16,000 samples per second. The sampling rate is a key factor in audio quality: a higher sampling rate captures more information but also means more data to process.

<figure-image src="img/sampling-rate.png" caption="The same sound is recorded sparsely at a low sampling rate (left) and densely at a high sampling rate (right)." maxWidth="760px"/>

To understand the usable frequency range, you need the [Nyquist-Shannon sampling theorem](https://en.wikipedia.org/wiki/Nyquist%E2%80%93Shannon_sampling_theorem). The highest frequency that can be recorded at a sampling rate \(f_s\) is half of it, the **Nyquist frequency** \(f_s/2\).

$$
f_{\max} = \frac{f_s}{2}
$$

<figure-image src="img/nyquist.png" caption="Components above the Nyquist frequency (fs/2) fold back (folding) and wrongly appear as lower frequencies (aliasing)." maxWidth="520px"/>

Try changing the signal frequency and the sampling rate below. When the signal frequency exceeds the Nyquist frequency, the samples (blue dots) are wrongly recorded as a slower waveform than the original.

<SamplingAliasing/>

- **8 kHz**
  - **Suited to telephone speech recognition (Telephony ASR)**
  - Usable frequency band: **0 ~ 4 kHz**
  - Standard for landline telephone networks (PSTN), call centers, IVR, and ARS
  - Pros: small data size, well suited to real-time processing
  - Cons: loss of high-frequency content → limits on audio quality and recognition accuracy
  - Examples: call-center STT, call-recording analysis
- **16 kHz**
  - **The de facto standard for general speech recognition (ASR)**
  - Usable frequency band: **0 ~ 8 kHz**
  - Contains the key information in human speech (formants, most consonant components)
  - Default input for mobile apps, voice assistants, and Whisper/wav2vec-family models
  - The best balance between accuracy and computational cost
  - Examples: mobile STT, server-based voice AI services
- **44.1 kHz / 48 kHz**
  - **Suited to high-fidelity audio and detailed speech/acoustic analysis**
  - Usable frequency band: 44.1 kHz → **0 ~ 22.05 kHz**, 48 kHz → **0 ~ 24 kHz**
  - Standard for music (CD/broadcast) and studio recording
  - Enables analysis of fine spectral detail, harmonics, breathing, and noise in speech
  - Cons: little ASR gain over 16 kHz (downsampling is usually applied)
  - Examples: speech quality assessment, vocal biomarker analysis, content production
- **96 kHz / 192 kHz**
  - **For ultra-high-resolution acoustic analysis, research, and measurement**
  - Usable frequency band: 96 kHz → **0 ~ 48 kHz**, 192 kHz → **0 ~ 96 kHz**
  - Contains information beyond the human hearing range (≈20 kHz)
  - **Unnecessary** for speech recognition (ASR)
  - Main uses: acoustic measurement, ultrasound, precision phonography, TTS/vocoder research
  - Cons: very large data size and computational cost
  - Rarely used in production voice AI

### Quantization

Quantization is the process of dividing the magnitude (amplitude) of the analog audio signal captured by a microphone into fixed steps and representing it as numbers. An analog signal takes continuous values, but a digital system such as a computer cannot process it as-is, so the signal level at each point in time is converted to the nearest numeric value and stored.

The more bits are used, the finer the representable steps, and the more accurately the original sound can be represented. Conversely, with fewer bits, small changes in the sound cannot be represented well enough, causing small errors that show up as quantization noise.

<QuantizationBits/>

In short, quantization is the key step that turns analog sound into digital numbers, and its precision strongly affects not only the quality of the digital audio but also the performance of downstream speech recognition and signal processing.

Speech recognition typically uses 16bit quantization. 16bit quantization can represent 65,536 levels, which allows the loudness of sound to be represented very precisely.

### Codec

Coding is the process of converting quantized digital audio data, according to defined rules, into a form suitable for representation, storage, or transmission. Put simply, it is the step that decides what format and structure to use for an audio signal that has already been turned into numbers.

After quantization, an audio signal becomes a sequence of numbers (PCM data). This data can be used as-is, or re-expressed according to specific rules to save storage space or improve transmission efficiency. Those rules are the coding scheme. For example, saving PCM data to a file in WAV format records it in a structure that also includes the sample rate, bit depth, and channel information, which is one form of coding.

Coding is also closely tied to compression. Audio formats such as MP3 and AAC greatly reduce data size by discarding information people barely perceive or by efficiently representing repeated patterns. In speech recognition and signal processing, by contrast, uncompressed PCM coding or lossless coding such as FLAC is usually used to preserve as much of the original signal as possible.

In short, coding is the step that organizes the digitized audio signal into a format suitable for storage, transmission, and processing, and the coding scheme chosen here significantly affects audio quality, data size, and system performance.

### Codec Types

Codec is a blend of COder + DECoder and refers to the software or hardware that actually implements a coding scheme. For example, the WAV format refers to software or hardware that actually implements PCM coding.

| Criterion | Codec Type | Examples | Key Characteristics | Main Purpose |
|---|---|---|---|---|
| Compression | Uncompressed codec | PCM (WAV) | No quality loss · large data size · low computational load | Speech recognition (ASR) · signal analysis |
| | Lossless compression codec | FLAC, ALAC | Original fully recoverable · reduced size | Music storage · archiving |
| | Lossy compression codec | MP3, AAC, Opus | Very small size · some quality loss | Streaming · communications |
| Signal model | Waveform codec | PCM, ADPCM | Simple structure · low latency | Real-time processing · embedded |
| | Transform codec | MP3, AAC | Uses frequency transforms · high compression efficiency | Music services |
| | Speech-model codec | AMR, EVS, LPC | Speech-specific · ultra-low bitrate | Mobile networks · VoIP |
| Bitrate | Constant bitrate | CBR | Constant data rate · stable transmission | Broadcasting · communications |
| | Variable bitrate | VBR | Adapts to the signal · efficient size | Storage · streaming |
| Latency | Low-latency codec | PCM, Opus | Supports real-time conversation | Calls · Voice Agent |
| | High-latency codec | MP3, AAC | High compression efficiency · high latency | Music playback |

## Digital Signal Processing (DSP)

Digital signal processing is the circuitry that processes digital signals. Before the digital signal is processed, it is cleaned up with a low-pass filter (LPF) and a high-pass filter (HPF).

- Filtering: a circuit that filters the signal
- Feature extraction: a circuit that extracts features from the signal

How the digitized speech is refined and how features are extracted from it is covered in detail in the next chapter, **Speech Signal Processing**.
