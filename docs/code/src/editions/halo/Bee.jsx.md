# src/editions/halo/Bee.jsx

Two bees fly along separate paths in the lily pad drawings. The north bee visits the daisy and lotus. The south bee visits the pair of daisies and the one beside the sleeping frog.

`bee.css` holds the path distance constant for about two and a half seconds over each bloom. The feet are about 17 units below the body centre. At contact `--bee-rest` eases to one, the wings fold, the eyes close and the body settles. Separate numeric wing and hover animations can keep time while their range drops to zero. The wings open again as the bee lifts off.

The ride group follows the visited flower's wave displacement. Tapping near a bee briefly lifts a separate group and scatters pollen. The outer group continues along its path. Reduced motion and zero animation speed leave both bees in the opening pose. See `scripts/e2e/specs/halo.mjs` for contact, rest, takeoff and tap checks.

Reviewed: 4a908dd6
