SOFLO + DRAFTKINGS + CELTICS CASE STUDY UPDATE

1. Merge ALL files in this ZIP into your existing flat website folder. Replace matches; keep existing media and .enc files.
2. Upload the files to the ROOT of your GitHub repository. Include _config.yml, clean-urls.js, CNAME and every route-*.html file. The route files are needed even though you do not open them locally.
3. GitHub Settings > Pages must publish from your website branch, / (root), using the built-in Jekyll build. If the repository contains .nojekyll, remove that file because it disables the required build. A custom static-only Actions upload must be changed to use Jekyll before these routes can publish.
4. Wait for the Pages deployment to finish. Visit /cases/, /soflo-case-study/, /draftkings-case-study/, /celtics-case-study/, /about/, and refresh each page.

This package stays flat. Jekyll creates the clean route directories during publishing. Original .html files remain as compatibility/local-preview files. Visiting an old .html URL redirects to its clean route while keeping query parameters and anchors. Local file previews retain .html links because they are not hosted routes. The View Vault preloader now uses /views/ on the website.

Media: all SoFlo, DraftKings and Celtics case-study assets used in the delivered updates are included. The Baller MP4 is the same large file already on your Hockey page; keep its existing GitHub copy rather than uploading it again through the browser. Do not delete other existing website media. This is an update package, not the entire portfolio media library.

Validation: clean internal navigation/canonical URLs, generated route definitions, local asset references and ZIP integrity checked. Desktop layouts, hover titles, continuous 3D credential rotation and the Celtics mobile layout checked in a local browser. The live GitHub deployment has not been verified. Real clean paths require the publishing settings above.
