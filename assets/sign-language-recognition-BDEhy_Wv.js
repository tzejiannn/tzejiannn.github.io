var e=`## Background\r
\r
I took an extra semester to write my honours thesis on skeleton-based isolated sign language recognition using computer vision models.\r
\r
My project originally aimed to build the first open-source, machine-learning-ready dataset for Singapore Sign Language. A few weeks in, the fluent signers I was going to record became unavailable, and since I am not fluent myself, I couldn't just record my own data. That is the same bottleneck that keeps many under-resourced sign languages off the map for ML research (and probably why it was still an open problem for an undergrad to attempt).\r
\r
So I pivoted. Instead of collecting a specialised dataset, I asked a question that still helps low-resource sign languages: **if you only have existing, inconsistently recorded video data, how much can preprocessing alone make a sign language model generalise across different recording conditions?**\r
\r
---\r
\r
## Why preprocessing?\r
\r
In isolated sign language recognition (ISLR), a model classifies a single sign clip into a closed vocabulary. Every pipeline has four parts: the video data, the input representation, the preprocessing choices, and the classifier.\r
\r
When you can't collect new video, the data is fixed, pose extraction is fairly standard, and redesigning architectures is expensive. Preprocessing is where you have the most room to make deliberate choices. Yet in prior literature, preprocessing is almost always bundled with a model architecture, so published comparisons can't separate what came from the model versus how the landmarks were prepared.\r
\r
I framed the study around two questions:\r
\r
1. **RQ1:** How accurately does a standard pose-based pipeline recognise signs from unseen signers — both within its own dataset and on a second dataset recorded under different conditions?\r
2. **RQ2:** Which preprocessing choices improve accuracy the most, and are the gains larger when recording conditions differ?\r
\r
---\r
\r
## Data, representation & baseline\r
\r
### Two deliberately different datasets\r
\r
- **ASL Citizen** (Microsoft Research): crowd-sourced on webcams with an on-screen framing guide, so signers fill the frame consistently. It includes a signer-independent split (no signer overlaps across train, validation, and test).\r
- **WLASL** (Word-Level ASL): compiled from public online sources with wide variation in camera angles, distance, and framing.\r
\r
Because ASL Citizen labels by specific sign while WLASL labels by English word (where one word can cover multiple signs), I matched them one-to-one into a shared closed vocabulary of **67 signs** (~2,050 clips from ASL Citizen and ~800 from WLASL). Models were trained on ASL Citizen and evaluated on both ASL Citizen's held-out signers and WLASL, using top-1 accuracy averaged across **three random seeds**.\r
\r
### Pose landmarks & ST-GCN baseline\r
\r
Rather than feeding raw RGB pixels (which are heavy to train and easy to overfit to backgrounds, lighting, and clothing), I extracted upper-body and hand skeleton coordinates with **Google MediaPipe**. MediaPipe also outputs an estimated depth coordinate ($z$) and per-landmark visibility confidence scores, both of which I tested directly.\r
\r
To anchor every comparison to a real research setup, I adapted the **OpenHands** ASL baseline configuration using a **Spatio-Temporal Graph Convolutional Network (ST-GCN)** — ten alternating spatial blocks (learning handshape across connected joints) and 9-frame temporal blocks (learning movement across time), followed by global average pooling over all joints and frames.\r
\r
![Diagram of how ST-GCN reads a sign: 27 skeleton joints updated spatially across connected neighbours, tracked temporally over a 9-frame window, stacked through 10 ST-GCN blocks, and global-average pooled to classify 67 signs.](/viz/st-gcn-architecture.svg)\r
*How ST-GCN turns 27 skeleton joints per frame into a sign prediction*\r
\r
| Baseline setting | Configuration |\r
|---|---|\r
| Landmarks | 27 total (7 upper body + 10 per hand) |\r
| Spatial normalisation | Shoulder-centred and scaled by shoulder width |\r
| Low-confidence points | Kept as-is (no masking) |\r
| Temporal alignment | Zero-padding to match batch length |\r
| Coordinates | 2D ($x, y$) only |\r
| Augmentation | Random rotations and shears |\r
\r
---\r
\r
## Cleaning the test set before touching the model\r
\r
Before trusting any cross-dataset numbers, I ran the baseline on WLASL and inspected anomalies grouped two ways: by sign label and by video source. That surfaced **52 unusable or mislabelled clips**, bringing WLASL from 843 clips down to 791.\r
\r
- **Semantic mismatches:** A clip labelled *"accident"* in ASL Citizen meant a collision, while a clip under the same English label in WLASL meant a mistake.\r
- **Broken timestamps (\`northtexas\`):** One source performed far worse than every other. Its videos were compilations with title cards, and the provided timestamps landed on the wrong segments — two clips labelled *"book"* actually showed a *"pencil"* title card and the sign for *"sit down"* ending on a *"door"* card. In the pose data alone, **~30% of frames from \`northtexas\` had no signer detected**, compared with at most **~1%** for every other source. I removed all 31 clips from that source.\r
\r
---\r
\r
## Results\r
\r
![Animation: accuracy is 74.4% on new signers from the same dataset and 44.1% on real-world video from a different dataset, a 30-point gap. The best preprocessing raises real-world accuracy to 57.8%.](/viz/thesis-accuracy-gap.mp4)\r
*The 30-point cross-dataset gap, and how much preprocessing alone recovered*\r
\r
### RQ1: Skeleton input alone does not generalise\r
\r
| Test set (67 signs, 3-seed mean) | Baseline top-1 accuracy |\r
|---|---|\r
| ASL Citizen (unseen signers, same dataset) | 74.4% |\r
| WLASL (different dataset & recording conditions) | 44.1% |\r
| Random guessing | 1.5% |\r
\r
Holding out signers within the same dataset made the model look strong. Testing on WLASL exposed a **~30-point drop**. Recording conditions, signers, and sign variants all change together across the two datasets, so skeleton extraction alone is not enough for cross-dataset robustness.\r
\r
### RQ2: Five preprocessing categories, 14 conditions\r
\r
I tested variations across five categories: spatial normalisation, low-confidence masking (zeroing points with confidence $< 0.5$), keypoint selection (with/without body; 10 vs. 21 landmarks per hand), temporal alignment (zero-padding vs. 64-frame resampling), and depth ($z$) + augmentation.\r
\r
- **Dropping body-referenced inputs drove the biggest gains.** Every top-five condition on WLASL gained **12 to 14 points** over the baseline, and all shared one trait: removing body references. Using **hands-only (10 landmarks per hand)** gained **+13.7 points** (reaching **57.8%** on WLASL), and simply removing shoulder normalisation gained **+12.1 points**.\r
- **Adding finer hand detail did not help.** Expanding from 10 to 21 landmarks per hand (adding middle finger joints) yielded no gain over the baseline and sometimes hurt accuracy when paired with the wrong settings.\r
- **Resampling beat zero-padding (+~7 points).** Resampling every clip to 64 frames outperformed batch zero-padding.\r
- **Estimated depth ($z$) added no value.** With augmentation on, depth made no difference; without augmentation, it reduced accuracy further.\r
- **Augmentation stabilised training.** Average accuracy barely moved, but without geometric rotations and shears, run-to-run variance was **2–5× larger**.\r
\r
Overall, the best preprocessing cut the error rate by **about a quarter on both datasets** — from **26% → 19%** on ASL Citizen, and from **56% → 42%** on WLASL. In raw percentage points, the gain was larger on WLASL (+14 pts), but as a proportion of errors, the reduction was similar on both: better preprocessing made the model stronger in general rather than specifically closing the domain gap.\r
\r
---\r
\r
## Making sense of the findings\r
\r
These explanations fit the results, though they were not tested directly in isolation:\r
\r
- **Why body references hurt:** Hands carry most of the discriminative motion. Clip-averaged shoulder normalisation depends on how the signer is framed and shifts as they move — adding framing noise rather than a clean anchor. *(Caveat: signs distinguished purely by location on the body, like "mother" at the chin vs. "father" at the forehead, may lose that cue without body landmarks.)*\r
- **Why 21 hand landmarks lost to 10:** Middle finger joints are tiny and frequently occluded in lower-quality WLASL clips. With only ~15 training clips per sign, doubling hand joints from 20 to 42 invites overfitting, while finger bases and tips (already in the 10-point set) capture most handshape information anyway.\r
- **Why resampling beat padding:** ST-GCN finishes by averaging over every frame. Zero-padding fills short clips with blank frames that dilute the temporal average; resampling ensures every frame comes from the actual sign.\r
- **Why depth and augmentation behaved as they did:** MediaPipe's $z$-coordinate is estimated from a single 2D frame rather than measured, injecting noise. Meanwhile, with ~15 clips per sign, individual runs easily latch onto incidental signing habits unless random rotations and shears disrupt them.\r
\r
---\r
\r
## Limitations & practical takeaways\r
\r
The study covers one pose estimator (MediaPipe), one architecture (ST-GCN), a 67-sign vocabulary, and three seeds per condition — enough to trust large gains, but not subtle differences near the baseline. Because ASL Citizen and WLASL differ across multiple recording factors at once, the experiments establish *what* helps rather than isolating *which* camera factor drives each gain.\r
\r
Even so, three practical lessons carry forward — especially for under-resourced sign languages like Singapore Sign Language:\r
\r
1. **Question inherited preprocessing defaults.** Standard configurations (like shoulder normalisation and batch zero-padding) can quietly hold a model back. Treat preprocessing as a first-class design choice.\r
2. **Evaluate on a second dataset.** Unseen signers are not the same as unseen recording conditions; within-dataset splits can make a model look far more robust than it really is.\r
3. **If you are recording new sign data, keep three basics consistent:** one sign per clip, both hands visible throughout, and a steady camera setup.\r
`;export{e as default};