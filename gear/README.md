# Gear pictures
Our own 3D models, built and lit in code, rendered with Blender's Cycles. The app only needs the `.webp` files.

```
pip install bpy pillow
FONT=anton.ttf python gear.py renders 768 72     # all of them, or add names: plate mat rings
python towebp.py renders .
```
`FONT` is a TTF copy of `fonts/anton.woff2`, for the lettering. After changing a picture, bump `CACHE` in `sw.js`.
