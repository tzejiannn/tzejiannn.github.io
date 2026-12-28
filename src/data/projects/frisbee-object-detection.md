## Why I built this

I have played Ultimate Frisbee for Singapore, and I still found myself throwing for hours without a clear way to see what was wrong with my technique. Coaching is hard to come by in our community. A phone camera isn't.

The goal is a tool that watches you throw and tells you what to fix. The first step is finding the disc.

---

## The dataset

I built the training data myself:

- Recorded my own throwing footage
- Extracted frames with OpenCV
- Labelled the bounding boxes by hand
- Used augmentation to reach 5,800+ images

---

## The model

I fine-tuned YOLO26s for 100 epochs at 512 × 512.

| Metric | Result |
|---|---|
| Precision | 95.3% |
| Recall | 85.7% |
| mAP@50 | 90.2% |

When the model says it sees a disc, it is usually right. Recall is the weaker number: it still misses some.

---

## Where it fails

A white disc against a white or pale background is close to invisible to the detector. I didn't expect that, and it only appeared once I tried a wider range of footage.

I am testing two fixes: filming with a coloured disc, and adjusting the contrast of the footage.

---

## What's next

Pose estimation comes next, so the system can look at the thrower as well as the disc and give frame-by-frame feedback on throwing mechanics.
