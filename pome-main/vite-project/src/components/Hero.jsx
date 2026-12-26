import React, { useRef, useEffect, useState } from 'react';
import './Hero.css';
import { GiFruitTree } from "react-icons/gi";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TiTick } from "react-icons/ti";
import { HiOutlineMenuAlt3, HiOutlineX } from "react-icons/hi";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 48;
const getFrameSrc = (index) =>
  `/frames/frame-${String(index + 1).padStart(3, '0')}.webp`;

const drawImageCover = (ctx, img, canvasW, canvasH) => {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = canvasW / canvasH;
  let drawW;
  let drawH;
  let offsetX;
  let offsetY;

  if (canvasRatio > imgRatio) {
    drawW = canvasW;
    drawH = canvasW / imgRatio;
    offsetX = 0;
    offsetY = (canvasH - drawH) / 2;
  } else {
    drawH = canvasH;
    drawW = canvasH * imgRatio;
    offsetX = (canvasW - drawW) / 2;
    offsetY = 0;
  }

  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
};

const Hero = () => {
  const wrapperRef = useRef(null);
  const contentRef = useRef(null);
  const canvasRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !content || !canvas) return;

    const ctx2d = canvas.getContext('2d', { alpha: false });
    if (!ctx2d) return;

    const frames = new Array(TOTAL_FRAMES);
    const loaded = new Array(TOTAL_FRAMES).fill(false);
    let currentFrame = 0;
    let lastDrawn = -1;
    let isMounted = true;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = wrapper.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        lastDrawn = -1;
        renderFrame(currentFrame);
      }
    };

    const findNearestLoaded = (target) => {
      if (loaded[target]) return target;
      for (let dist = 1; dist < TOTAL_FRAMES; dist += 1) {
        if (target - dist >= 0 && loaded[target - dist]) return target - dist;
        if (target + dist < TOTAL_FRAMES && loaded[target + dist]) return target + dist;
      }
      return -1;
    };

    const renderFrame = (index) => {
      const drawIdx = findNearestLoaded(index);
      if (drawIdx === -1 || drawIdx === lastDrawn) return;
      const img = frames[drawIdx];
      if (!img || !img.complete || img.naturalWidth === 0) return;
      drawImageCover(ctx2d, img, canvas.width, canvas.height);
      lastDrawn = drawIdx;
    };

    const loadFrame = (index, onReady) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (!isMounted) return;
        loaded[index] = true;
        if (index === 0 || Math.abs(index - currentFrame) < Math.abs(lastDrawn - currentFrame) || lastDrawn === -1) {
          renderFrame(currentFrame);
        }
        if (onReady) onReady();
      };
      img.src = getFrameSrc(index);
      frames[index] = img;
    };

    resizeCanvas();
    // Load first frame immediately, then remaining frames in parallel
    loadFrame(0, () => {
      for (let i = 1; i < TOTAL_FRAMES; i += 1) {
        loadFrame(i);
      }
    });

    window.addEventListener('resize', resizeCanvas);

    const ctx = gsap.context(() => {
      const state = { frame: 0 };

      gsap.to(state, {
        frame: TOTAL_FRAMES - 1,
        ease: "none",
        snap: "frame",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: () => (window.innerWidth < 768 ? "+=450" : "+=650"),
          scrub: 0.3,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: () => {
            const next = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(state.frame)));
            if (next !== currentFrame) {
              currentFrame = next;
              renderFrame(currentFrame);
            }
          },
        },
      });

      gsap.to(content, {
        y: -80,
        opacity: 0,
        ease: "power1.out",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: "+=300",
          scrub: 0.3,
          onLeave: () => {
            if (contentRef.current) contentRef.current.style.visibility = "hidden";
          },
          onEnterBack: () => {
            if (contentRef.current) contentRef.current.style.visibility = "visible";
          },
        },
      });
    }, wrapper);

    return () => {
      isMounted = false;
      window.removeEventListener('resize', resizeCanvas);
      ctx.revert();
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="hero" id="home">
        <div className="hero-wrapper" ref={wrapperRef}>
          <nav className="navbar" aria-label="Main navigation">
            <a href="#home" className="logo" onClick={closeMenu}>
              <GiFruitTree className="logo-icon" />
              <span className="logo-text">POMEGRANATE</span>
            </a>

            <ul className="nav-links">
              <li><a href="#home">Home</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#why-us">Why Us?</a></li>
              <li><a href="#products">Products</a></li>
              <li><a href="#contact" className="nav-contact-btn">Contact</a></li>
            </ul>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <HiOutlineX size={26} /> : <HiOutlineMenuAlt3 size={26} />}
            </button>

            <ul className={`mobile-nav ${menuOpen ? 'open' : ''}`}>
              <li><a href="#home" onClick={closeMenu}>Home</a></li>
              <li><a href="#about" onClick={closeMenu}>About</a></li>
              <li><a href="#why-us" onClick={closeMenu}>Why Us?</a></li>
              <li><a href="#products" onClick={closeMenu}>Products</a></li>
              <li><a href="#contact" className="nav-contact-btn" onClick={closeMenu}>Contact</a></li>
            </ul>
          </nav>

          <div className="hero-content" ref={contentRef}>
            <h2 className="organic">ORGANIC</h2>
            <h1 className="headline">THE PERFECT POMEGRANATE JUICE</h1>
          </div>

          <div className="hero-powered">
            <a
              href="https://falconface.com"
              target="_blank"
              rel="noopener noreferrer"
              className="powered-pill"
            >
              Powered by <strong>falconface.com</strong>
            </a>
          </div>

          <div className="sequence-container">
            <img
              src="/frames/frame-001.webp"
              alt=""
              className="sequence-poster"
              fetchPriority="high"
            />
            <canvas ref={canvasRef} className="sequence-canvas" />
          </div>
          <div className="hero-overlay" />
          <img src="/images/leaf.webp" alt="" className="leaf" decoding="async" fetchPriority="high" />
          <img src="/images/leaf1.webp" alt="" className="leaf1" decoding="async" fetchPriority="high" />
        </div>
      </header>

      <main className="juice-wrapper" id="about">
        <section className="juice-section">
          <div className="juice-header">
            <div>
              <span className="juice-tag">BEST JUICE 🍹</span>
              <h2 className="juice-title">DRINK YOUR JUICE. IT’S LIKE LIQUID SUNSHINE FOR YOUR BODY</h2>
            </div>
            <div>
              <p className="juice-desc">
                Pomegranate is a nutrient-rich fruit packed with antioxidants and vitamins.
                Known for its juicy seeds and tangy-sweet flavor, it&apos;s a symbol of vitality and health.
              </p>

              <div className="juice-rating">
                <div>
                  <span className="juice-stars" aria-label="5 out of 5 stars">⭐️⭐️⭐️⭐️⭐️</span>
                  <p className="juice-rating-text">
                    4.5/5<br />
                    <small>More than +12,000 customers</small>
                  </p>
                </div>
                <div className="juice-avatars">
                  <img src="/images/user1.webp" alt="Happy customer 1" width="48" height="48" decoding="async" />
                  <img src="/images/user2.webp" alt="Happy customer 2" width="48" height="48" decoding="async" />
                  <img src="/images/user3.webp" alt="Happy customer 3" width="48" height="48" decoding="async" />
                  <div className="more">+12k</div>
                </div>
              </div>
            </div>
          </div>

          <div className="row1" id="products">
            <div className="juice-grid">
              <div className="juice-card">
                <img src="/images/pom1.webp" alt="Fresh organic pomegranate juice" decoding="async" />
                <button type="button" className="explore-btn">Explore More</button>
              </div>

              <div className="juice-info" id="why-us">
                <h3>It’s like liquid sunshine for your body</h3>
                <div className="juice-divider" />
                <ul className="juice-features">
                  <li><TiTick /> Lorem ipsum dolor amsut</li>
                  <li><TiTick /> Ut wisi enim ad minim veniam</li>
                  <li><TiTick /> Quis nostrud exerci tation ullamcorper</li>
                  <li><TiTick /> Ut wisi enim ad minim veniam</li>
                </ul>
              </div>

              <div className="juice-card">
                <img src="/images/pom2.webp" alt="Chilled pomegranate bottle" decoding="async" />
                <button type="button" className="explore-btn">Explore More</button>
              </div>
            </div>

            <div className="juice-grid-wide">
              <div className="juice-card1">
                <img src="/images/pom3.webp" alt="Natural pomegranate fruit selection" decoding="async" />
                <button type="button" className="explore-btn">Explore More</button>
              </div>

              <div className="juice-info">
                <h3>The Bold Taste of Nature</h3>
                <div className="juice-divider" />
                <ul className="juice-features">
                  <li><TiTick /> Lorem ipsum dolor amsut</li>
                  <li><TiTick /> Ut wisi enim ad minim veniam</li>
                  <li><TiTick /> Quis nostrud exerci tation ullamcorper</li>
                  <li><TiTick /> Ut wisi enim ad minim veniam</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="footer-inner">
          <div className="footer-top">
            <a href="#home" className="logo">
              <GiFruitTree className="logo-icon" />
              <span className="logo-text">POMEGRANATE</span>
            </a>

            <ul className="footer-links">
              <li><a href="#home">Home</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#why-us">Why Us?</a></li>
              <li><a href="#products">Products</a></li>
            </ul>
          </div>

          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} Pomegranate. All rights reserved.</p>
            <a
              href="https://falconface.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-powered"
            >
              Powered by <strong>falconface.com</strong>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Hero;
