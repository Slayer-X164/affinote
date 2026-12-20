# A Christmas Together

Play the sample at `/christmas-together`. Create a gift at `/edit/christmas-together`. The existing checkout stores the configuration in `template_instance.data` and serves paid gifts at `/v/[id]`. Each Supabase environment needs a matching paid `templates` row for `christmas-together` with a price of ₹99.

The editor accepts 1–16 memories and 1–8 presents. Their order determines the board and box locations. The three sample postcards are original pixel artwork. The game loads R2 thumbnails for new uploads and ImageKit transformations for legacy photos into separate canvas textures, then loads the saved photo URL in the viewer. No photo is written back during play.

## Controls and progress

Use the D-pad, arrow keys or WASD to move. Interact with the A button, E, Enter or Space. Escape dismisses a panel. The book shows directions and progress.

- Walk west from the crossroads for the photo boards. Each additional board extends the lane by eight tiles.
- Cross the eastern bridge for the bench.
- Walk north for the tree. The presents are in two rows south of the tree. Pass either side of the tree, then return to the middle for the stairs.
- Each present can include a flower bouquet, chocolates, a teddy bear, hot cocoa or a strawberry cake. Choose **None** for a message alone. Older presents without a selection still show their original message.
- New gifts have music and snowfall enabled. Players can reach the fireworks without finding every photo and gift. Older gifts keep their saved settings.
- Finish the letter to unlock replay.

Progress and wishes stay in local storage at `affinote:christmas-together:v1:<instanceId>`. Replay clears this gift’s progress and wish. Previews use memory only. The discovery requirement is a gameplay rule. Paid recipients receive the entire configuration in their browser.

## Artwork

All game textures live in `public/christmas-together`. The two font licenses are included there.

- `terrain.png` uses 16 × 16 tiles. Snow uses IDs 0–7. Roads and ice start at 8 and 40 respectively, each with two sets of 16 edge combinations. The top, right, bottom and left edges use bits 1, 2, 4 and 8. The cliff and stairs use IDs 73 and 74. The sky is a continuous gradient above the cliff.
- `village.png` and `village.json` form the object and effects atlas. Positions in `villageMap.ts` use tile units at each sprite’s bottom center. Colliders use pixel dimensions.
- `couple.png` has 20 × 32 frames. Each of three haircut presets has four rows facing down, up, left and right. Columns represent idle, blink, left step, right step, sitting and celebration. Cyan shades and the peach skin tones are palette keys. Both sprites share a single physics body.
- D-pad, action, journal and audio icons are pixel PNGs. The score and sound effects are synthesized locally after a user gesture.

## Verification

Run `node --test components/templates/christmas-together/config.test.mjs` with Node 22.18+ for the configuration and save checks. For browser testing, play through each route above, tap A with a second finger while moving, cancel the movement pointer, and test a long letter. Switch between phone and desktop in the editor and verify that the same game stays active. Edit a memory or the letter to preview its dialogue. Check that restarting the preview uses the current draft and that two different gift URLs keep distinct saves.
