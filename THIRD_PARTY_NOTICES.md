# Third-Party Notices

## LDraw Parts Library

The generated catalog under `public/ldraw/` is derived from **The LDraw Parts
Library**. Model files are loaded on demand from the version-pinned
`mrkrstphr/ldraw-parts` mirror through jsDelivr. The source files are licensed
under the Creative Commons Attribution 2.0 and/or 4.0 license identified in
each model file.

- Project: https://www.ldraw.org/
- Mirror: https://github.com/mrkrstphr/ldraw-parts
- License: https://creativecommons.org/licenses/by/2.0/
- License: https://creativecommons.org/licenses/by/4.0/
- Required library notice: `public/ldraw/CAreadme.txt`

Run `pnpm sync:ldraw` to download the official complete library into a
temporary directory and regenerate the compact searchable catalog and part
dimensions. The complete model archive is not committed to this repository.

LEGO is a trademark of the LEGO Group, which does not sponsor, authorize, or
endorse this project.
