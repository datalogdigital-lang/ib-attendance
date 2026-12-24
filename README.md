# IB Attendance

Attendance page for Invoice Book (v2.35). Blink check + selfie + face code (face-api by vladmandic, MIT, models in models/), all on the phone. Employees scan the QR on their ID card with a phone.
The scan is saved on the phone first (works without internet) and is sent to the office's own
Google script when the phone has internet. The office PC (Invoice Book) collects the scans.

This page holds no data and no keys. Each office's card QR carries its own Google script id.
