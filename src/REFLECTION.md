# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?

With plain DOM code, we have to spell out every step to grab elements and change them ourself whenever something updates. In React, we just show what the screen should look like for the current state, and React handles updating the page behind the scenes. It saves us from tracking every small DOM change by hand.

2. Why must a component name start with a capital letter?\

A capital letter tells JSX that it is a custom React component instead of a regular HTML tag. If it starts lowercase, JSX treats it like a normal HTML element like `<div>` or `<p>`.

3. What does a fragment <>...</> do, and why not just use a <div>?

A fragment lets us return multiple elements side by side without adding an extra tag into the page. Dropping a `<div>` in instead can add unwanted wrapper nodes or mess up CSS layouts like flex and grid.

4. Name one benefit of splitting the UI into small components.

Breaking the UI into small components makes each part easier to test, fix, and reuse when something goes wrong. We also don't have to dig through one giant file just to change one small piece of the page.
