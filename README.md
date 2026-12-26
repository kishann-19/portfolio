# Portfolio

Static site, no build step. Open `index.html`, or run `python3 -m http.server 8000` and visit http://localhost:8000.

- `assets/work.js`: the list of work shown on the page. Edit this to add projects.
- `stores/`: three sample stores. `stores/shared/` holds the bag and checkout code; each store's `products.js` holds its products.
- `demos/`: runnable copies of public repos. `demos/archsim` is a build made with `vite build --base=./`.

The stores are front-end samples. A real store also needs a payment provider and somewhere to save orders.

Live at https://kishann-19.github.io/portfolio/
