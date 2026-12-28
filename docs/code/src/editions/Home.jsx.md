# src/editions/Home.jsx

Home places the selected layout inside one shared site launcher. Each layout receives the brand, edition and settings buttons, search field, All sites button and optional weather chip. The weather chunk loads only for configured locations. A layout effect removes the boot shell as soon as the page can accept input.

In Bubble, the launcher contains the sites menu and makes the field inert while the grid is open. On the other start pages the menu sits beside the home screen and makes that screen inert. Closing the menu restores keyboard access. Sleeve Patch uses the original Stage in `src/app/App.jsx`.

Reviewed: 10905d30
