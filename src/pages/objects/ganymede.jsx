import { Link } from 'react-router-dom';
import HeroBackdrop from '../../components/ui/HeroBackdrop.jsx';
import DetailFavourite from '../../components/DetailFavourite.jsx';
import image0 from '../../../assets/images/ganymede.png';

export default function GanymedePage() {
  return (
    <main id="main" tabIndex={-1}>
        <article className="object type-moon" aria-labelledby="page-title">
            <header className="object-hero">
                <HeroBackdrop variant="article" />
                <div className="container">
                    <nav className="breadcrumb" aria-label="Breadcrumb">
                        <ol role="list">
                            <li><Link to="/explore">Explore</Link></li>
                            <li>Moons</li>
                            <li><span aria-current="page">Ganymede</span></li>
                        </ol>
                    </nav>
                    <div className="object-hero__grid">
                        <div>
                            <p className="category">Moon</p>
                            <h1 id="page-title" className="object-title">Ganymede</h1>
                            <p className="lede object-lede">The largest moon in the solar system — bigger than the planet Mercury — and the only moon with its own magnetic field.</p>
                            <p className="object-index">Object 10 of 26</p>
                            <DetailFavourite />
                        </div>
                        <figure className="object-visual">
                            <span className="object-visual__orbit" aria-hidden="true"></span>
                            <img src={image0} width="800" height="800" alt="Illustration of Ganymede, a grey-brown moon with light grooved bands against black space" />
                        </figure>
                    </div>
                </div>
            </header>

            <section className="facts-panel" aria-labelledby="facts-title">
                <div className="container">
                    <h2 id="facts-title" className="facts-panel__title">Key facts</h2>
                    <dl className="facts">
                        <div className="fact"><dt>Distance from Earth</dt><dd>781 million km (avg)</dd></div>
                        <div className="fact"><dt>Radius</dt><dd>2,634 km (largest moon)</dd></div>
                        <div className="fact"><dt>Surface gravity</dt><dd>1.43 m/s²</dd></div>
                        <div className="fact"><dt>Orbital period</dt><dd>7.15 days</dd></div>
                        <div className="fact"><dt>Surface temperature</dt><dd>-163°C</dd></div>
                        <div className="fact"><dt>Magnetic field</dt><dd>Yes — the only moon with one</dd></div>
                        <div className="fact"><dt>Internal ocean</dt><dd>Suspected, ~100 km deep</dd></div>
                        <div className="fact"><dt>Discovered</dt><dd>1610, Galileo Galilei</dd></div>
                    </dl>
                </div>
            </section>

            <div className="container object-body">
                <nav className="toc" aria-label="On this page">
                    <p className="toc__title">On this page</p>
                    <ol role="list">
                        <li><a href="#overview">Overview</a></li>
                        <li><a href="#ice-rock">Ice &amp; Rock</a></li>
                        <li><a href="#a-magnetic-field">A Magnetic Field</a></li>
                        <li><a href="#exploration">Exploration</a></li>
                    </ol>
                </nav>

                <div className="prose">
                    <section id="overview">
                        <h2>Overview</h2>
                        <p>Ganymede is the largest moon in the solar system and the only one bigger than the planet Mercury. If it orbited the Sun instead of Jupiter, it would rank as a respectable planet in its own right.</p>
                        <p>It is also the only moon known to generate its own magnetic field, which makes its environment unusually complex — a moon with a magnetosphere nested inside Jupiter's much larger one.</p>
                    </section>
                    <section id="ice-rock">
                        <h2>Ice &amp; Rock</h2>
                        <p>Ganymede is differentiated into an iron-rich core, a rocky mantle and an outer shell of ice and rock. Its surface records two terrain types: dark, ancient and heavily cratered, cut by lighter bands of grooved ice formed when the crust pulled apart and fresh material welled up.</p>
                        <p>Magnetic induction measurements point to a salty liquid water ocean lying about 150 kilometres down, possibly sandwiched between two layers of ice. It may be the largest body of liquid water in the solar system.</p>
                    </section>
                    <section id="a-magnetic-field">
                        <h2>A Magnetic Field</h2>
                        <p>Ganymede's magnetic field is generated by convection in its liquid iron core — the same process that produces Earth's field. Where it meets Jupiter's, it creates a small magnetosphere with aurorae that Hubble has observed as shifting bands of light.</p>
                        <p>Those auroral oscillations were used to infer the depth of the buried ocean: the magnetic field rocks the whole ice shell, and the timing of the wiggle reveals how thick and conductive the layer beneath must be.</p>
                    </section>
                    <section id="exploration">
                        <h2>Exploration</h2>
                        <p>Galileo, Voyager and New Horizons have all imaged Ganymede, but the detailed study is still ahead. ESA's JUICE spacecraft, launched in April 2023, is travelling through the Jupiter system now.</p>
                        <p>JUICE will make Ganymede the first moon ever orbited by a spacecraft, arriving in 2034 to survey the interior, the magnetic field and the surface over an extended mission.</p>
                    </section>
                </div>
            </div>
                        <nav className="object-nav" aria-label="More objects">
                <div className="container object-nav__grid">
                    <Link className="object-nav__link object-nav__link--prev" to="/objects/io">
                        <span className="object-nav__dir"><span className="arrow" aria-hidden="true">←</span> Previous object</span>
                        <span className="object-nav__name">Io</span>
                    </Link>
                    <Link className="btn btn--ghost object-nav__back" to="/explore">Back to Explore</Link>
                    <Link className="object-nav__link object-nav__link--next" to="/objects/saturn">
                        <span className="object-nav__dir">Next object <span className="arrow" aria-hidden="true">→</span></span>
                        <span className="object-nav__name">Saturn</span>
                    </Link>
                </div>
            </nav>
        </article>
    </main>
  );
}
