# Portfolio workstation

The build remains static. Use Node 24, run `npm ci --ignore-scripts`, then run `node scripts/build.mjs` and serve `_site/` over HTTP. The existing Pages workflow builds from main.

## Replace proxy geometry

1. Export only work you can share publicly. Convert STEP or native CAD to triangulated glTF 2.0. Prefer self-contained GLB with normals, ordinary PBR materials and no external decoder requirements. Keep uncompressed glTF buffers and textures beside the file at their referenced relative paths.
2. Place the files inside `site/assets/`. Everything in this folder becomes publicly downloadable. The original CAD library in `Model/` is independent.
3. In `site/models.js`, set the relevant filename relative to that folder. For example, set `car: "solar/body.glb"` or `deck: "instrument/deck.gltf"`. Empty keys keep the built-in illustration. Each part loads independently when its station enters the viewport. A failed import leaves the illustration in place.
4. Rebuild and check framing, orientation, contact points, transparency and motion. Update the illustration label and descriptions in `scripts/stations.mjs` only when appropriate. Flow paths and joint angles remain illustrative.

## Local frames

These values describe the graphics coordinate system only. They are not dimensions or performance data for actual engineering hardware. Use Y up. Apply scale and rotation in the exporter and preserve the pivot at the origin of each part.

| Slot | Placement in scene units |
| --- | --- |
| car | Whole car centered along X, nose at −3, tail at +3, road at Y = 0. The inlet camera targets (−1, 0.65, 1.1). Adjust the camera and path control points in solar() for a different design. |
| base, deck, cover | Export separate layers centered on their local Y axis. Each origin is at the center of the layer’s mounting plate. The stacked offsets are 0, 0.29 and 0.97. Change the offsets and leader coordinates in lunar() together. |
| pedestal | Floor at Y = 0. Shoulder pivot at (0, 0.62, 0). |
| upper, forearm | Origin at the driving pivot. Each link runs 1.6 units along +X to the next pivot. Base rotation uses Y and both link rotations use local Z. |
| gripper | Wrist origin. Replace the housing only. The two animated fingers stay separate, with the block center at local (0, −0.37, 0). |

For different link lengths, also update the joint offsets, inverse kinematics in solve(), pad positions and angle limits. Inspect all poses before publishing. A single static assembly does not provide joint constraints.

## Component map

- `scripts/stations.mjs` generates the landing page, switches, project consoles and fallback content.
- `site/station.js` manages theme, optional sound, progressive entry and viewport loading. `site/station.css` contains responsive chrome, drafting and shutter transitions.
- `site/engine.js` shares rendering, resize handling and geometry helpers. A scene returns span(aspect) and update(deltaSeconds). Return true to request another frame. Hidden or offscreen scenes stop drawing.
- `site/campus.js` creates the landscape, merges static geometry and interpolates camera and lighting.
- `site/studies.js` handles loading, camera controls, mechanical motion and the three project studies.

## Regression checks

Check the home page, gallery, project anchors, model downloads and contact links at desktop, tablet and phone widths. Test arrow keys, Tab, touch dragging and Reset. Test both themes, reduced motion and a browser without WebGL. Check a full transfer in each direction. Verify the solar display in all three modes and the lunar selector with both end positions of its slider.
