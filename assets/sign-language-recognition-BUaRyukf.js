var e=`## The question\r
\r
A sign language model can look good on paper and still fail on a video it finds online. My honours thesis asked how large that gap is, what causes it, and how much can be recovered by changing only how the data is prepared.\r
\r
---\r
\r
## The pipeline\r
\r
The project processes 3,300+ videos end to end in Python and PyTorch:\r
\r
1. **Pose estimation** with MediaPipe, which turns each video into a sequence of body and hand landmarks\r
2. **Trimming** of idle frames, using hand detection\r
3. **Normalisation and augmentation** of the landmarks\r
4. **Classification** of 67 American Sign Language signs with a spatio-temporal graph network (ST-GCN, 3.1M parameters) adapted from OpenHands\r
\r
Working from skeletons rather than raw pixels means the model sees movement, not clothing or background.\r
\r
---\r
\r
## The 30-point drop\r
\r
![Animation: accuracy is 74.4% on new signers from the same dataset and 44.1% on real-world video from a different dataset, a 30-point gap. The best preprocessing raises real-world accuracy to 57.8%.](/viz/thesis-accuracy-gap.mp4)\r
*The gap, and how much of it better preprocessing recovered*\r
\r
| Test set | Top-1 accuracy |\r
|---|---|\r
| Unseen signers, same dataset | 74.4% ± 2.8 |\r
| WLASL, a different dataset of real-world video | 44.1% |\r
\r
Holding out signers is a standard test, and on that test the model looked fine. Only a second dataset revealed the problem.\r
\r
---\r
\r
## Checking the data before the model\r
\r
A bigger model was the obvious next step. I checked the test data first.\r
\r
Link rot had left only 62% of the original WLASL clips. I broke the model's failures down by source and by sign to look for anomalies, and one source had no signer detected in 30.6% of its frames. After reviewing each anomaly by hand, I removed 52 of 843 clips, including wrong labels and title cards.\r
\r
---\r
\r
## The experiments\r
\r
I ran 13 controlled preprocessing experiments against a baseline, each across three random seeds, so that one lucky run could not decide the result.\r
\r
- **Removing body-referenced features helped most.** Hands-only input without shoulder normalisation raised WLASL accuracy by 12 to 14 points.\r
- **Depth and finer hand detail did not help.**\r
- **The best result was 57.8% ± 1.0 on WLASL, up from 44.1%,** with no change to the model architecture.\r
\r
Shoulder normalisation is a common default. Here it made the model worse on new video.\r
\r
---\r
\r
## What I took from it\r
\r
The gap narrowed but did not close. Two habits stayed with me: question the data before the model, and only trust a result that holds across seeds.\r
`;export{e as default};