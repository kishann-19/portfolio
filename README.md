# Portfolio

Static site, no build step. Open `index.html`, or run `python3 -m http.server 8000` and visit http://localhost:8000.

- `assets/work.js`: the list of work shown on the page. Edit this to add projects.
- `FORM_KEY` in `assets/work.js`: a Web3Forms access key. With it, contact messages arrive by email; without it, the form opens the visitor's email app.
- `assets/scene.js`: the 3D laptop and phone in the first section, drawn with three.js (`assets/vendor/`, MIT licence). It needs the site to be served over http; opened as a file, a flat picture shows in its place.
- `assets/site.js`: the scroll tour, website carousel and tilting app screens.
- `store/`: Rovu, the sample store. `products.js` holds products and prices, `art.js` the drawings, `studio.js` the polaroid maker and 3D print estimate, `store.js` the bag and checkout.
- `demos/`: runnable copies of public repos. `demos/archsim` is a build made with `vite build --base=./`.

The store is a front-end sample. A real one also needs a payment provider, somewhere to save orders, and storage for uploaded photos and models.

Live at https://kishann-19.github.io/portfolio/
