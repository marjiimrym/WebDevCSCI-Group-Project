// AI-assisted - see AI-USAGE.md #14.
import { Link } from 'react-router-dom';
import HeroBackdrop from '../components/ui/HeroBackdrop.jsx';
import ScrollReveal from '../components/motion/ScrollReveal.jsx';

export default function AboutPage() {
  return (
    <main id="main" tabIndex={-1}>
        <section className="page-hero" aria-labelledby="page-title">
            <HeroBackdrop variant="article" />
            <div className="container">
                <p className="eyebrow">About</p>
                <h1 id="page-title" className="page-hero__title">About Cosmic Explorer</h1>
                <p className="lede page-hero__lede">A single-page web application for exploring astronomy and space discovery data — designed, built and tested in stages across the term.</p>
            </div>
        </section>

        {/* At a glance */}
        <ScrollReveal as="section" className="section section--tight">
            <div className="container">
                <h2 id="glance-title" className="facts-panel__title">Project at a glance</h2>
                <dl className="facts">
                    <div className="fact"><dt>In the catalogue</dt><dd>26 objects</dd></div>
                    <div className="fact"><dt>Live data</dt><dd>4 NASA data sources</dd></div>
                    <div className="fact"><dt>Your favourites</dt><dd>Guest saves + account sync</dd></div>
                    <div className="fact"><dt>Works with</dt><dd>Keyboard, screen readers, reduced motion</dd></div>
                </dl>
            </div>
        </ScrollReveal>

        {/* 01 What is it */}
        <ScrollReveal as="section" className="section section--tight">
            <div className="container split">
                <div className="split__head">
                    <p className="section-label"><span className="section-label__num">01</span>The product</p>
                    <h2 id="what-title" className="section-title">What is Cosmic Explorer?</h2>
                </div>
                <div className="split__body">
                    <p className="lede">Cosmic Explorer is a single-page web application for exploring astronomy and space discovery data.</p>
                    <p className="text">Browse celestial objects from our solar system and beyond. Search, filter, and discover planets, moons, stars, galaxies, and nebulae — powered by NASA's open APIs.</p>
                    <ul className="tiles" role="list">
                        <li className="tile">
                            <p className="tile__index">Search &amp; Filter</p>
                            <h3 className="tile__title">Find anything</h3>
                            <p className="tile__text">Find objects by name, filter by type (planet, moon, star, galaxy, nebula), and sort by distance, size, or name.</p>
                        </li>
                        <li className="tile">
                            <p className="tile__index">Detail Pages</p>
                            <h3 className="tile__title">Go deeper</h3>
                            <p className="tile__text">Each object has a dedicated page with rich data: specs, exploration history, surface features, and more.</p>
                        </li>
                        <li className="tile">
                            <p className="tile__index">Favourites</p>
                            <h3 className="tile__title">Keep what you find</h3>
                            <p className="tile__text">Save favourites on this device as a guest, or access them across devices by signing in to the same account.</p>
                        </li>
                        <li className="tile">
                            <p className="tile__index">Responsive &amp; Accessible</p>
                            <h3 className="tile__title">Built for everyone</h3>
                            <p className="tile__text">Responsive layouts, semantic HTML, keyboard navigation, screen-reader labels, and reduced-motion support.</p>
                        </li>
                    </ul>
                </div>
            </div>
        </ScrollReveal>

        {/* 02 Why */}
        <ScrollReveal as="section" className="section section--tight section--alt">
            <div className="container split">
                <div className="split__head">
                    <p className="section-label"><span className="section-label__num">02</span>The reason</p>
                    <h2 id="why-title" className="section-title">Why was it built?</h2>
                </div>
                <div className="split__body">
                    <p className="lede">Cosmic Explorer is the group project for CSCI 3230U — Web Development.</p>
                    <p className="text">The course asks each team to design and build a single-page application that browses and acts on a collection of items drawn from a web service: a searchable, filterable collection of cards, each with a detail page, favourites, and data loaded from an API.</p>
                    <p className="text">Our team applied that brief to astronomy. Planets, moons, stars and galaxies form the collection; NASA's public API platform supplies several live data sources. Across the course milestones, the product has grown from a static prototype into a React application with live data, account features, and an independent motion concept.</p>
                </div>
            </div>
        </ScrollReveal>

        {/* 03 Data sources */}
        <ScrollReveal as="section" className="section section--tight">
            <div className="container split">
                <div className="split__head">
                    <p className="section-label"><span className="section-label__num">03</span>Data sources</p>
                    <h2 id="data-title" className="section-title">Powered by NASA Open APIs.</h2>
                </div>
                <div className="split__body">
                    <p className="text">Live data comes from NASA's public API platform at <a className="text-link" href="https://api.nasa.gov/" rel="external">api.nasa.gov</a>, through our own server, which keeps the API key private and caches responses:</p>
                    <ul className="tiles" role="list">
                        <li className="tile">
                            <p className="tile__index">01</p>
                            <h3 className="tile__title">APOD</h3>
                            <p className="tile__text">Astronomy Picture of the Day, on the Daily Image page.</p>
                        </li>
                        <li className="tile">
                            <p className="tile__index">02</p>
                            <h3 className="tile__title">Near Earth Objects</h3>
                            <p className="tile__text">NeoWs close approaches, on the Asteroids page.</p>
                        </li>
                        <li className="tile">
                            <p className="tile__index">03</p>
                            <h3 className="tile__title">Image and Video Library</h3>
                            <p className="tile__text">Mission photos and telescope imagery, on the Gallery page.</p>
                        </li>
                        <li className="tile">
                            <p className="tile__index">04</p>
                            <h3 className="tile__title">DONKI</h3>
                            <p className="tile__text">Solar flare reports, on the Space Weather page.</p>
                        </li>
                    </ul>
                    <p className="nasa__note">The Missions page also uses three open, non-NASA sources: <a className="text-link" href="https://wheretheiss.at/" rel="external">Where the ISS at?</a> for the station's position, <a className="text-link" href="https://thespacedevs.com/llapi" rel="external">Launch Library 2</a> for upcoming launches and <a className="text-link" href="https://spaceflightnewsapi.net/" rel="external">Spaceflight News API</a> for news.</p>
                </div>
            </div>
        </ScrollReveal>

        {/* 04 Technology */}
        <ScrollReveal as="section" className="section section--tight section--alt">
            <div className="container split">
                <div className="split__head">
                    <p className="section-label"><span className="section-label__num">04</span>Technology</p>
                    <h2 id="tech-title" className="section-title">How the project has evolved.</h2>
                </div>
                <div className="split__body">
                    <div className="tech">
                        <div className="tech__panel">
                            <p className="status status--complete">Milestone 1 · Complete</p>
                            <h3 className="tech__title">Static prototype</h3>
                            <ul className="tech__list" role="list">
                                <li>HTML5 — semantic, accessible markup <span>M1</span></li>
                                <li>CSS3 — custom properties, Grid, Flexbox <span>M1</span></li>
                                <li>Responsive from 375px to wide desktop <span>M1</span></li>
                            </ul>
                        </div>
                        <div className="tech__panel">
                            <p className="status status--complete">Milestone 2 · Complete</p>
                            <h3 className="tech__title">React foundation</h3>
                            <ul className="tech__list" role="list">
                                <li>React + Vite components and state <span>M2</span></li>
                                <li>Client-side routes and shared application shell <span>M2</span></li>
                                <li>Reusable components and responsive layouts <span>M2</span></li>
                            </ul>
                        </div>
                        <div className="tech__panel">
                            <p className="status status--complete">Milestone 3 · Complete</p>
                            <h3 className="tech__title">Working data and accounts</h3>
                            <ul className="tech__list" role="list">
                                <li>NASA data with loading, cache, and error states <span>M3</span></li>
                                <li>Account favourites sync through Firestore <span>M3</span></li>
                                <li>Guest favourites remain on this device <span>M3</span></li>
                                <li>Unit and browser tests run in CI on pushes and pull requests <span>M3</span></li>
                            </ul>
                        </div>
                        <div className="tech__panel">
                            <p className="status status--current">Current · Milestone 4</p>
                            <h3 className="tech__title">Motion for React</h3>
                            <ul className="tech__list" role="list">
                                <li>Shared 180 ms pathname transitions <span>M4</span></li>
                                <li>Viewport reveals and staggered content lists <span>M4</span></li>
                                <li>Animated modal and object-card interactions <span>M4</span></li>
                                <li>Reduced-motion support across the application <span>M4</span></li>
                                <li>ISS marker animates between received positions <span>M4</span></li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </ScrollReveal>

        {/* 05 Team */}
        <ScrollReveal as="section" className="section">
            <div className="container">
                <div className="section-head">
                    <div>
                        <p className="section-label"><span className="section-label__num">05</span>The team</p>
                        <h2 id="team-title" className="section-title">Team Cosmic Explorer</h2>
                    </div>
                    <div className="section-head__aside">
                        <p className="text">Each member owns a vertical slice of the product, built on a shared app shell.</p>
                    </div>
                </div>
                <ul className="team" role="list">
                    <li className="member">
                        <span className="member__avatar" aria-hidden="true">M</span>
                        <h3 className="member__name">Maryam</h3>
                        <p className="member__role">Project Lead / Frontend</p>
                        <p className="member__text">Coordinates project structure, builds main Explore page, implements reusable UI components.</p>
                    </li>
                    <li className="member">
                        <span className="member__avatar" aria-hidden="true">D</span>
                        <h3 className="member__name">Dhruv</h3>
                        <p className="member__role">API / Data &amp; Search</p>
                        <p className="member__text">Integrates NASA APIs, defines data structures, handles data mapping, implements search, filter, and sort.</p>
                    </li>
                    <li className="member">
                        <span className="member__avatar" aria-hidden="true">N</span>
                        <h3 className="member__name">Nithin</h3>
                        <p className="member__role">Object Details / Missions</p>
                        <p className="member__text">Builds astronomical object detail pages, designs mission-related interfaces, creates detailed views.</p>
                    </li>
                    <li className="member">
                        <span className="member__avatar" aria-hidden="true">G</span>
                        <h3 className="member__name">Gamze</h3>
                        <p className="member__role">UI / Accessibility</p>
                        <p className="member__text">Develops responsive layouts, implements accessibility requirements, builds favourites and saved interfaces.</p>
                    </li>
                </ul>
            </div>
        </ScrollReveal>
    </main>
  );
}
