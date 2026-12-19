# Profile illustrations — raw Figma exports

Exported as SVG from the mobile file `ovXOmDH79pH2j8ly1p7I9b`, component set « Illustration de profil »
(131:107), one file per variant, untouched:

| File | Variant | Node |
| --- | --- | --- |
| `agent-terrain.svg` | Agent terrain | 131:40 |
| `producteur.svg` | Producteur | 131:71 |
| `membre.svg` | Membre | 131:106 |
| `plateforme-web.svg` | Plateforme web | 488:8827 |

`npm run profile-art` turns them into `src/ProfileIllustration/registry.tsx` (build output — never edit
it by hand). To change a drawing, re-export its variant from Figma over its file and run the script.
