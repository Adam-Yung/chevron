# src/app/LayoutButton.jsx

Sleeve Patch uses this corner button to remember a first visit per `id`. The visited style fades until hover. Touch screens keep the control visible.

Both reading and writing the `Visited` flag tolerate blocked storage. The action still runs if the browser refuses to save that decorative state.

Reviewed: 395d433e
