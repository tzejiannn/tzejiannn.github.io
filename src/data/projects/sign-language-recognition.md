## Background

I took an extra semester to write my honours thesis on skeleton-based isolated sign language recognition using computer vision models.

My project originally aimed to build the first open-source, machine-learning-ready dataset for Singapore Sign Language. A few weeks in, the fluent signers I was going to record became unavailable, and since I am not fluent myself, I couldn't just record my own data. That is the same bottleneck that keeps many under-resourced sign languages off the map for ML research (and probably why it was still an open problem for an undergrad to attempt).

So I pivoted. Instead of collecting a specialised dataset, I asked a question that still helps low-resource sign languages: **if you only have existing, inconsistently recorded video data, how much can preprocessing alone make a sign language model generalise across different recording conditions?**

---

## Why preprocessing?

In isolated sign language recognition (ISLR), a model classifies a single sign clip into a closed vocabulary. Every pipeline has four parts: the video data, the input representation, the preprocessing choices, and the classifier.

When you can't collect new video, the data is fixed, pose extraction is fairly standard, and redesigning architectures is expensive. Preprocessing is where you have the most room to make deliberate choices. Yet in prior literature, preprocessing is almost always bundled with a model architecture, so published comparisons can't separate what came from the model versus how the landmarks were prepared.

I framed the study around two questions:

1. **RQ1:** How accurately does a standard pose-based pipeline recognise signs from unseen signers — both within its own dataset and on a second dataset recorded under different conditions?
2. **RQ2:** Which preprocessing choices improve accuracy the most, and are the gains larger when recording conditions differ?

---

## Data, representation & baseline

### Two deliberately different datasets

- **ASL Citizen** (Microsoft Research): crowd-sourced on webcams with an on-screen framing guide, so signers fill the frame consistently. It includes a signer-independent split (no signer overlaps across train, validation, and test).
- **WLASL** (Word-Level ASL): compiled from public online sources with wide variation in camera angles, distance, and framing.

Because ASL Citizen labels by specific sign while WLASL labels by English word (where one word can cover multiple signs), I matched them one-to-one into a shared closed vocabulary of **67 signs** (~2,050 clips from ASL Citizen and ~800 from WLASL). Models were trained on ASL Citizen and evaluated on both ASL Citizen's held-out signers and WLASL, using top-1 accuracy averaged across **three random seeds**.

### Pose landmarks & ST-GCN baseline

Rather than feeding raw RGB pixels (which are heavy to train and easy to overfit to backgrounds, lighting, and clothing), I extracted upper-body and hand skeleton coordinates with **Google MediaPipe**. MediaPipe also outputs an estimated depth coordinate ($z$) and per-landmark visibility confidence scores, both of which I tested directly.

To anchor every comparison to a real research setup, I adapted the **OpenHands** ASL baseline configuration using a **Spatio-Temporal Graph Convolutional Network (ST-GCN)** — ten alternating spatial blocks (learning handshape across connected joints) and 9-frame temporal blocks (learning movement across time), followed by global average pooling over all joints and frames.

![Diagram of how ST-GCN reads a sign: 27 skeleton joints updated spatially across connected neighbours, tracked temporally over a 9-frame window, stacked through 10 ST-GCN blocks, and global-average pooled to classify 67 signs.](/viz/st-gcn-architecture.svg)
*How ST-GCN turns 27 skeleton joints per frame into a sign prediction*

| Baseline setting | Configuration |
|---|---|
| Landmarks | 27 total (7 upper body + 10 per hand) |
| Spatial normalisation | Shoulder-centred and scaled by shoulder width |
| Low-confidence points | Kept as-is (no masking) |
| Temporal alignment | Zero-padding to match batch length |
| Coordinates | 2D ($x, y$) only |
| Augmentation | Random rotations and shears |

---

## Cleaning the test set before touching the model

Before trusting any cross-dataset numbers, I ran the baseline on WLASL and inspected anomalies grouped two ways: by sign label and by video source. That surfaced **52 unusable or mislabelled clips**, bringing WLASL from 843 clips down to 791.

- **Semantic mismatches:** A clip labelled *"accident"* in ASL Citizen meant a collision, while a clip under the same English label in WLASL meant a mistake.
- **Broken timestamps (`northtexas`):** One source performed far worse than every other. Its videos were compilations with title cards, and the provided timestamps landed on the wrong segments — two clips labelled *"book"* actually showed a *"pencil"* title card and the sign for *"sit down"* ending on a *"door"* card. In the pose data alone, **~30% of frames from `northtexas` had no signer detected**, compared with at most **~1%** for every other source. I removed all 31 clips from that source.

---

## Results

![Animation: accuracy is 74.4% on new signers from the same dataset and 44.1% on real-world video from a different dataset, a 30-point gap. The best preprocessing raises real-world accuracy to 57.8%.](/viz/thesis-accuracy-gap.mp4)
*The 30-point cross-dataset gap, and how much preprocessing alone recovered*

### RQ1: Skeleton input alone does not generalise

| Test set (67 signs, 3-seed mean) | Baseline top-1 accuracy |
|---|---|
| ASL Citizen (unseen signers, same dataset) | 74.4% |
| WLASL (different dataset & recording conditions) | 44.1% |
| Random guessing | 1.5% |

Holding out signers within the same dataset made the model look strong. Testing on WLASL exposed a **~30-point drop**. Recording conditions, signers, and sign variants all change together across the two datasets, so skeleton extraction alone is not enough for cross-dataset robustness.

### RQ2: Five preprocessing categories, 14 conditions

I tested variations across five categories: spatial normalisation, low-confidence masking (zeroing points with confidence $< 0.5$), keypoint selection (with/without body; 10 vs. 21 landmarks per hand), temporal alignment (zero-padding vs. 64-frame resampling), and depth ($z$) + augmentation.

- **Dropping body-referenced inputs drove the biggest gains.** Every top-five condition on WLASL gained **12 to 14 points** over the baseline, and all shared one trait: removing body references. Using **hands-only (10 landmarks per hand)** gained **+13.7 points** (reaching **57.8%** on WLASL), and simply removing shoulder normalisation gained **+12.1 points**.
- **Adding finer hand detail did not help.** Expanding from 10 to 21 landmarks per hand (adding middle finger joints) yielded no gain over the baseline and sometimes hurt accuracy when paired with the wrong settings.
- **Resampling beat zero-padding (+~7 points).** Resampling every clip to 64 frames outperformed batch zero-padding.
- **Estimated depth ($z$) added no value.** With augmentation on, depth made no difference; without augmentation, it reduced accuracy further.
- **Augmentation stabilised training.** Average accuracy barely moved, but without geometric rotations and shears, run-to-run variance was **2–5× larger**.

Overall, the best preprocessing cut the error rate by **about a quarter on both datasets** — from **26% → 19%** on ASL Citizen, and from **56% → 42%** on WLASL. In raw percentage points, the gain was larger on WLASL (+14 pts), but as a proportion of errors, the reduction was similar on both: better preprocessing made the model stronger in general rather than specifically closing the domain gap.

---

## Making sense of the findings

These explanations fit the results, though they were not tested directly in isolation:

- **Why body references hurt:** Hands carry most of the discriminative motion. Clip-averaged shoulder normalisation depends on how the signer is framed and shifts as they move — adding framing noise rather than a clean anchor. *(Caveat: signs distinguished purely by location on the body, like "mother" at the chin vs. "father" at the forehead, may lose that cue without body landmarks.)*
- **Why 21 hand landmarks lost to 10:** Middle finger joints are tiny and frequently occluded in lower-quality WLASL clips. With only ~15 training clips per sign, doubling hand joints from 20 to 42 invites overfitting, while finger bases and tips (already in the 10-point set) capture most handshape information anyway.
- **Why resampling beat padding:** ST-GCN finishes by averaging over every frame. Zero-padding fills short clips with blank frames that dilute the temporal average; resampling ensures every frame comes from the actual sign.
- **Why depth and augmentation behaved as they did:** MediaPipe's $z$-coordinate is estimated from a single 2D frame rather than measured, injecting noise. Meanwhile, with ~15 clips per sign, individual runs easily latch onto incidental signing habits unless random rotations and shears disrupt them.

---

## Limitations & practical takeaways

The study covers one pose estimator (MediaPipe), one architecture (ST-GCN), a 67-sign vocabulary, and three seeds per condition — enough to trust large gains, but not subtle differences near the baseline. Because ASL Citizen and WLASL differ across multiple recording factors at once, the experiments establish *what* helps rather than isolating *which* camera factor drives each gain.

Even so, three practical lessons carry forward — especially for under-resourced sign languages like Singapore Sign Language:

1. **Question inherited preprocessing defaults.** Standard configurations (like shoulder normalisation and batch zero-padding) can quietly hold a model back. Treat preprocessing as a first-class design choice.
2. **Evaluate on a second dataset.** Unseen signers are not the same as unseen recording conditions; within-dataset splits can make a model look far more robust than it really is.
3. **If you are recording new sign data, keep three basics consistent:** one sign per clip, both hands visible throughout, and a steady camera setup.
