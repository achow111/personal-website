# Aaron Chow’s personal website

Build the production site using [the approved interactive mockup](mockups/preview.html) as the visual and behavioral reference. Open it directly in a browser. It works offline without a server or build step. The repository is intentionally at the design handoff stage.

## Approved design

A quiet, single-page personal site with chess as the central interaction. The editorial typography and warmth come from [Abhinav Ramesh](https://abhinavramesh.com/). The personal introduction, logo rows, and hover interactions draw on [Amin Hassan](https://aminsubki.com/). Follow the local mockup when details differ.

- Use the warm paper background `#fbfaf6`, dark text `#242821`, forest green links `#365c46`, muted olive and ivory board, and restrained separators. Georgia for names and prose, system sans for supporting text, monospace for dates and small labels. Match the mockup’s spacing, sizes, and focus styles.
- Center two equal columns in a grid up to 1080px wide. Both scroll together. First row pairs the profile and experience with the game and ratings. Second row aligns Selected projects with Rating trends. Third row aligns contact links with the chess profile. Keep the small independent-site disclosure centered below both columns.
- At 800px and below stack the profile, experience, projects, contact links, chessboard, ratings, trends, chess profile, and disclosure. Preserve readable labels and touch targets at phone widths.
- No top bar, tabs, separate project gallery, or sticky side panel. Use four arrow buttons for first, previous, next, and last. This replaces the mockup’s two-button navigation.

## Content

Use the exact copy, dates, links, and artwork in the HTML as the starting point. The short experience and education excerpts are draft copy Aaron may refine. Keep the role titles, including Software Engineer Intern, and omit employment-type labels, locations, and repeated company names in the excerpts.

- Aaron Chow studies Systems Design Engineering at the University of Waterloo, class of 2028, and builds AI systems and infrastructure.
- Contact links are [email](mailto:as3chow@uwaterloo.ca), [GitHub](https://github.com/achow111) and [LinkedIn](https://www.linkedin.com/in/aaron-sl-chow/).
- The mockup’s `jobs` array lists both 8090 Solutions terms separately, Fairfax Financial, Home Hardware, Shen Capital, PE Gate, and Waterloo. Preserve that order.
- The `projects` array lists Sibyl, Rosetta, and Go-Phish. Show each logo, name, and brief subtitle. Reveal the description, award where applicable, and Devpost, demo, and code links on expansion.
- Use one shared disclosure component for all ten rows. Open on mouse hover or keyboard focus, collapse on exit, toggle on touch, and close with Escape. Keep links accessible while focus moves into a panel. Match the subtle logo tilt and height transition. Respect reduced motion.

## Chess

The preview embeds a snapshot for [ruzzer_popeyes](https://www.chess.com/member/ruzzer_popeyes). Production should refresh automatically. The approved feature is a viewer for completed games.

1. Feature the most recent standard Rapid, Blitz, or Bullet **win** by game end time. Show the format, opponent, and game link. Orient Aaron’s pieces at the bottom. Start on the final position and highlight the last move. Handle resignation, timeout, and checkmate accurately.
2. The inner arrows, Left/Right keys, and horizontal swipes step one half-move without wrapping. The outer buttons and Home/End keys jump to the first and final positions. Disable both controls in the direction of a reached endpoint. Animate moves in both directions, fade captured pieces, and crossfade promotions and jumps. Respect reduced motion. Avoid a visible move counter or replay caption.
3. Display Rapid, Blitz, and Bullet with their icons, current rating, and all-time peak with a mountain icon. Below, show one sparkline per format for the **last 30 rated standard games in that format**, ordered oldest to newest. Use Aaron’s rating from each game and display the signed difference between the last and first samples. Green for gains, muted rust for losses. Keep the source game and profile links.
4. Keep “This site is not affiliated with Chess.com.” in the standalone footer. Follow the [Chess.com public API guidelines](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it).

## Implementation decisions

- Next.js App Router, TypeScript, Tailwind CSS, Motion for subtle transitions, and Vercel. Prioritize fast first paint. Pre-render the page, keep client JavaScript small, and serve assets locally. Use Next.js server-side fetching with incremental static regeneration. No separate backend, database, or Chess.com credentials needed.
- Aim for a 12-hour revalidation interval. Refresh in the background on eligible requests, retain the last successful snapshot on failure, and avoid making visitors wait on Chess.com. Account for upstream caching and rate limits.
- Fetch [player stats](https://api.chess.com/pub/player/ruzzer_popeyes/stats) and [archive URLs](https://api.chess.com/pub/player/ruzzer_popeyes/games/archives). Fetch months serially from newest backwards until each format has enough games and the latest win is known. Cache historical results. Compare usernames case-insensitively and use the correct player color. Handle sparse histories gracefully.
- Use chess.js to parse PGN and generate legal positions. Use react-chessboard for the board with the mockup’s SVG pieces, orientation, colors, and highlights. Keep playback local. The mockup’s hardcoded Black orientation, ratings, position strings, and SVG plots are example data.
- To recover local artwork, the mockup’s `loadAssets()` returns a filename-to-data-URL map. Decode the base64 payloads into local files. Preserve the bundled credits and license notices in the HTML’s `licenses` block, including Colin M. L. Burnett’s chess pieces and Lucide icons. Employer and project logos belong to their respective owners.

## Updating the résumé

Run `npm run resume` to prepare `public/resume.pdf` from `~/Downloads/Aaron_Chow_Resume.pdf`.
This local command uses uv and pypdf to remove the phone number from the current
LaTeX contact header and recenter the links. It leaves the original PDF untouched.
If the layout changes, export a phone-free version before running the command.
For another filename, use `npm run resume -- "/path/to/my file.pdf"`.
Review the [local PDF](http://127.0.0.1:3000/resume.pdf) for personal details before publishing.
Include the updated file in the next deployment. The public link stays at `/resume.pdf`.
Changing a file in Downloads alone never updates the live website.

## Verify the build

Compare desktop and phone layouts against the mockup. Check all ten disclosures, links, both board orientations, keyboard and touch playback, reduced motion, and a failed API refresh. The [snapshot game](https://www.chess.com/game/live/189463224858) has 110 half-moves. Aaron played Black and promoted on c1 before White resigned. Use it as a playback regression test, including both castles and the promotion. Verify all three trend deltas against the underlying games.
