var e=`## Why I built this\r
\r
I have played Ultimate Frisbee for Singapore, and I still found myself throwing for hours without a clear way to see what was wrong with my technique. Coaching is hard to come by in our community. A phone camera isn't.\r
\r
The goal is a tool that watches you throw and tells you what to fix. The first step is finding the disc.\r
\r
---\r
\r
## The dataset\r
\r
I built the training data myself:\r
\r
- Recorded my own throwing footage\r
- Extracted frames with OpenCV\r
- Labelled the bounding boxes by hand\r
- Used augmentation to reach 5,800+ images\r
\r
---\r
\r
## The model\r
\r
I fine-tuned YOLO26s for 100 epochs at 512 × 512.\r
\r
| Metric | Result |\r
|---|---|\r
| Precision | 95.3% |\r
| Recall | 85.7% |\r
| mAP@50 | 90.2% |\r
\r
When the model says it sees a disc, it is usually right. Recall is the weaker number: it still misses some.\r
\r
---\r
\r
## Where it fails\r
\r
A white disc against a white or pale background is close to invisible to the detector. I didn't expect that, and it only appeared once I tried a wider range of footage.\r
\r
I am testing two fixes: filming with a coloured disc, and adjusting the contrast of the footage.\r
\r
---\r
\r
## What's next\r
\r
Pose estimation comes next, so the system can look at the thrower as well as the disc and give frame-by-frame feedback on throwing mechanics.\r
`;export{e as default};